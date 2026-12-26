import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db/database.types";
import { NETWORKS, type Network } from "@/features/drafts/rules";

// Published posts with their latest numbers. Shared by the Results page, the agent's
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
    .limit(1, { referencedTable: "post_metrics" })
    .limit(options.limit ?? 50);
  if (options.since) query = query.gte("published_at", options.since.toISOString());
  if (options.until) query = query.lt("published_at", options.until.toISOString());

  const { data, error } = await query;
  if (error) throw new Error("We couldn't load your results.");

  return data.flatMap((row) => {
    const network = NETWORKS.find((item) => item === row.network);
    if (!network || !row.published_at) return [];
    const latest = row.post_metrics[0];
    return [
      {
        scheduledPostId: row.id,
        draftId: row.draft_id,
        network,
        title: row.drafts?.title ?? "Untitled draft",
        publishedAt: row.published_at,
        url: row.external_url,
        impressions: latest?.impressions ?? null,
        likes: latest?.likes ?? null,
        comments: latest?.comments ?? null,
        shares: latest?.shares ?? null,
        measuredAt: latest?.captured_at ?? null,
        source: latest?.source ?? null,
      },
    ];
  });
}
