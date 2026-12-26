"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { hasUsageLeft, recordUsage } from "@/lib/ai/usage";
import { generateWeeklyReview, WEEKLY_REVIEW_MODEL } from "@/lib/ai/weekly-review";
import { loadBrain } from "@/features/brain/load-brain";
import { addDays, isDateKey, isValidTimeZone, weekStart, zonedDateKey, zonedTimeToUtc } from "@/lib/time";
import { findPostForRow, readMetricsCsv } from "./csv";
import { loadResults } from "./data";
import { buildReviewFacts } from "./facts";

export type FormState = { error?: string; message?: string };

// An empty box means "not known", which is different from 0.
const countField = z
  .string()
  .transform((value) => value.replace(/[,\s]/g, ""))
  .refine((value) => value === "" || /^\d{1,10}$/.test(value))
  .transform((value) => (value === "" ? null : Number(value)))
  .refine((value) => value === null || value <= 1_000_000_000);

const metricsSchema = z.object({
  scheduledPostId: z.uuid(),
  impressions: countField,
  likes: countField,
  comments: countField,
  shares: countField,
});

// Numbers typed in by the user for one of their published posts. RLS only lets them add
// numbers to their own published posts, and only as manual or CSV readings.
export async function addMetrics(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = metricsSchema.safeParse({
    scheduledPostId: formData.get("scheduledPostId"),
    impressions: formData.get("impressions") ?? "",
    likes: formData.get("likes") ?? "",
    comments: formData.get("comments") ?? "",
    shares: formData.get("shares") ?? "",
  });
  if (!parsed.success) return { error: "Use whole numbers, like 1200." };
  const { scheduledPostId, ...numbers } = parsed.data;
  if (Object.values(numbers).every((value) => value === null)) return { error: "Add at least one number." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("post_metrics").insert({ user_id: user.id, scheduled_post_id: scheduledPostId, source: "manual", ...numbers });
  if (error) return { error: "We couldn't save those numbers. Only posts that went out can have numbers." };
  revalidatePath("/results");
  return { message: "Saved." };
}

const MAX_CSV_BYTES = 200_000;

export async function importMetricsCsv(_prev: FormState, formData: FormData): Promise<FormState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a CSV file." };
  if (file.size > MAX_CSV_BYTES) return { error: "That file is too big. Keep it under 200 KB." };
  const read = readMetricsCsv(await file.text());
  if ("error" in read) return { error: read.error };
  if (read.rows.length === 0) return { error: "No rows with a post link and numbers were found." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data: posts, error } = await supabase
    .from("scheduled_posts")
    .select("id, external_post_id, external_url, published_at")
    .eq("user_id", user.id)
    .eq("network", "linkedin")
    .eq("status", "published");
  if (error) return { error: "We couldn't load your posts. Try again." };
  const profile = await supabase.from("profiles").select("timezone").eq("user_id", user.id).maybeSingle();
  const zone = profile.data?.timezone && isValidTimeZone(profile.data.timezone) ? profile.data.timezone : "UTC";
  const candidates = posts.map((item) => ({
    id: item.id,
    externalPostId: item.external_post_id,
    externalUrl: item.external_url,
    dateKey: item.published_at ? zonedDateKey(new Date(item.published_at), zone) : "",
  }));

  const inserts = [];
  let unmatched = 0;
  for (const row of read.rows) {
    const post = findPostForRow(row, read.rows, candidates);
    if (!post) {
      unmatched++;
      continue;
    }
    inserts.push({
      user_id: user.id,
      scheduled_post_id: post.id,
      source: "csv",
      impressions: row.impressions,
      likes: row.likes,
      comments: row.comments,
      shares: row.shares,
    });
  }
  if (inserts.length > 0) {
    const saved = await supabase.from("post_metrics").insert(inserts);
    if (saved.error) return { error: "We couldn't save those numbers. Try again." };
  }
  revalidatePath("/results");
  const skipped = unmatched > 0 ? ` ${unmatched} ${unmatched === 1 ? "row didn't" : "rows didn't"} match a post Ghosty published.` : "";
  return { message: `Imported numbers for ${inserts.length} ${inserts.length === 1 ? "post" : "posts"}.${skipped}` };
}

const reviewSchema = z.object({ week: z.string().refine(isDateKey) });

export async function writeWeeklyReview(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = reviewSchema.safeParse({ week: formData.get("week") });
  if (!parsed.success) return { error: "Pick a week." };
  const monday = weekStart(parsed.data.week);

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  if (!(await hasUsageLeft(supabase, user.id, "weekly_review"))) {
    return { error: "You've written a lot of reviews today. Try again tomorrow." };
  }

  const profile = await supabase.from("profiles").select("timezone").eq("user_id", user.id).maybeSingle();
  const zone = profile.data?.timezone && isValidTimeZone(profile.data.timezone) ? profile.data.timezone : "UTC";
  const start = zonedTimeToUtc(`${monday}T00:00`, zone);
  const end = zonedTimeToUtc(`${addDays(monday, 7)}T00:00`, zone);
  const previous = zonedTimeToUtc(`${addDays(monday, -7)}T00:00`, zone);
  if (!start || !end || !previous) return { error: "Pick a week." };

  let facts;
  try {
    const [week, before] = await Promise.all([
      loadResults(supabase, user.id, { since: start, until: end }),
      loadResults(supabase, user.id, { since: previous, until: start }),
    ]);
    facts = buildReviewFacts(week, before, monday);
  } catch {
    return { error: "We couldn't load your results. Try again." };
  }
  if (facts.totals.posts === 0) return { error: "Nothing was posted that week, so there's nothing to review yet." };
  if (facts.totals.withNumbers === 0) return { error: "Add numbers for at least one post first, so the review has real results to use." };

  const brain = await loadBrain(supabase, user.id);
  const result = await generateWeeklyReview(facts, brain);
  const tokens = result.usage.reduce(
    (sum, item) => ({ inputTokens: sum.inputTokens + item.inputTokens, outputTokens: sum.outputTokens + item.outputTokens }),
    { inputTokens: 0, outputTokens: 0 },
  );
  await recordUsage(supabase, user.id, { kind: "weekly_review", model: WEEKLY_REVIEW_MODEL, ...tokens });

  if (result.status === "refused") return { error: "I can't write a review for this week. Try again later." };
  if (result.status !== "ok") return { error: "I couldn't write a review that sticks to your real numbers. Try again." };

  const saved = await supabase.from("weekly_reviews").upsert(
    {
      user_id: user.id,
      week_start: monday,
      content: result.review,
      facts,
      prompt_version: result.promptVersion,
      model: WEEKLY_REVIEW_MODEL,
    },
    { onConflict: "user_id,week_start" },
  );
  if (saved.error) return { error: "The review was written but couldn't be saved. Try again." };
  revalidatePath("/results");
  return { message: "Review written." };
}
