import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db/database.types";
import { NETWORKS, type Network } from "@/features/drafts/rules";

// Published posts with their latest known numbers. Shared by the Results page, the agent's
// getResults tool and the weekly review, so all three see the same figures.

export type ResultRow = {
  scheduledPostId: string;
  draftId: string;
  network: Network;
  title: string;
  publishedAt: string;
  url: string | null;
  // null until a reading exists.
  impressions: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  measuredAt: string | null;
  source: string | null;
};

const READINGS_PER_POST = 60;

type Reading = {
  impressions: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  captured_at: string;
  source: string;
};

// Readings can be partial (a box left blank is saved as null), so each number comes from
// the newest reading that has it. The readings must be sorted newest first.
export function latestNumbers(readings: Reading[]) {
  const newest = (key: "impressions" | "likes" | "comments" | "shares") =>
    readings.find((reading) => reading[key] !== null)?.[key] ?? null;
  return {
    impressions: newest("impressions"),
    likes: newest("likes"),
    comments: newest("comments"),
    shares: newest("shares"),
    measuredAt: readings[0]?.captured_at ?? null,
    source: readings[0]?.source ?? null,
  };
}

export async function loadResults(
  supabase: SupabaseClient<Database>,
  userId: string,
  options: { since?: Date; until?: Date; limit?: number } = {},
): Promise<ResultRow[]> {
  let query = supabase
    .from("scheduled_posts")
    .select("id, draft_id, network, published_at, external_url, drafts(title), post_metrics(impressions, likes, comments, shares, captured_at, source)")
    .eq("user_id", userId)
    .eq("status", "published")
    .not("published_at", "is", null)
    .order("published_at", { ascending: false })
    .order("captured_at", { referencedTable: "post_metrics", ascending: false })
    // Enough readings to cover a daily sync for 30 days plus any the user entered.
    .limit(READINGS_PER_POST, { referencedTable: "post_metrics" })
    .limit(options.limit ?? 50);
  if (options.since) query = query.gte("published_at", options.since.toISOString());
  if (options.until) query = query.lt("published_at", options.until.toISOString());

  const { data, error } = await query;
  if (error) throw new Error("We couldn't load your results.");

  return data.flatMap((row) => {
    const network = NETWORKS.find((item) => item === row.network);
    if (!network || !row.published_at) return [];
    return [
      {
        scheduledPostId: row.id,
        draftId: row.draft_id,
        network,
        title: row.drafts?.title ?? "Untitled draft",
        publishedAt: row.published_at,
        url: row.external_url,
        ...latestNumbers(row.post_metrics),
      },
    ];
  });
}
