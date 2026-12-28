import "server-only";
import { cache } from "react";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { weeklyReviewSchema, type WeeklyReview } from "@/lib/ai/weekly-review";
import { loadResults } from "./data";
import { reviewFactsSchema, type ReviewFacts } from "./facts";

// Reads for the Results page. Call inside <Suspense>.

// Wrapped in React's cache(), so the summary and the list on one page share one read.
export const listMyResults = cache(async (days: number = 30) => {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  return loadResults(supabase, user.id, { since: new Date(Date.now() - days * 24 * 60 * 60 * 1000) });
});

export type SavedReview = { review: WeeklyReview; facts: ReviewFacts; createdAt: string };

export async function getMyWeeklyReview(weekStart: string): Promise<SavedReview | null> {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("weekly_reviews")
    .select("content, facts, updated_at")
    .eq("user_id", user.id)
    .eq("week_start", weekStart)
    .maybeSingle();
  if (error) throw new Error("We couldn't load this week's review.");
  if (!data) return null;
  // Stored JSON is checked before use, like any other outside input.
  const review = weeklyReviewSchema.safeParse(data.content);
  const facts = reviewFactsSchema.safeParse(data.facts);
  return review.success && facts.success ? { review: review.data, facts: facts.data, createdAt: data.updated_at } : null;
}
