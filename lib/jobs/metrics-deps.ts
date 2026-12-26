import "server-only";
import { createSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { isLiveMode } from "@/lib/social";
import { fetchXMetrics } from "@/lib/social/x";
import type { MetricsJobDeps } from "./metrics";
import { supabaseTokenDeps } from "./token-deps";

// Wires the metrics job to Supabase (service role). Every query filters by user_id.
export function supabaseMetricsDeps(): MetricsJobDeps {
  const db = createSupabaseAdminClient();
  return {
    ...supabaseTokenDeps(db),
    liveMode: isLiveMode(),

    async dueXPosts(since, staleBefore, limit) {
      const { data, error } = await db
        .from("scheduled_posts")
        .select("id, user_id, external_post_id, post_metrics(captured_at, source)")
        .eq("network", "x")
        .eq("status", "published")
        .gte("published_at", since.toISOString())
        .not("external_post_id", "is", null)
        .eq("post_metrics.source", "x_api")
        .gte("post_metrics.captured_at", staleBefore.toISOString())
        // Keep only posts with no recent API reading. This filter runs in the database,
        // before the limit, so posts already read can't crowd out the ones that are due.
        .is("post_metrics", null)
        .order("published_at", { ascending: true })
        .limit(limit);
      if (error) throw new Error(`metrics targets failed (${error.code})`);
      return data.flatMap((row) =>
        row.external_post_id
          ? [{ scheduledPostId: row.id, userId: row.user_id, externalPostId: row.external_post_id }]
          : [],
      );
    },

    fetchMetrics: fetchXMetrics,

    async saveReadings(readings) {
      const { error } = await db.from("post_metrics").insert(
        readings.map((reading) => ({
          user_id: reading.userId,
          scheduled_post_id: reading.scheduledPostId,
          impressions: reading.impressions,
          likes: reading.likes,
          comments: reading.comments,
          shares: reading.shares,
          source: "x_api",
        })),
      );
      if (error) throw new Error(`metrics save failed (${error.code})`);
    },

    async recordReadCost(userId, costUsd) {
      await db.from("usage_events").insert({ user_id: userId, kind: "x_read", model: "x-api-v2", cost_usd: costUsd });
    },
  };
}
