import "server-only";
import { NETWORKS, type Network } from "@/features/drafts/rules";
import { createSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { getPublisher, isLiveMode } from "@/lib/social";
import type { ClaimedPost, PublishJobDeps } from "./publish";
import { supabaseTokenDeps } from "./token-deps";

// Wires the publish job to Supabase (service role) and the publishers. Every query
// filters by the post's user_id, as AGENTS.md requires for the service-role client.

function isNetwork(value: string): value is Network {
  return NETWORKS.some((network) => network === value);
}

export function supabasePublishDeps(): PublishJobDeps {
  const db = createSupabaseAdminClient();

  async function setDraftStatus(post: ClaimedPost, status: string) {
    await db.from("drafts").update({ status }).eq("id", post.draftId).eq("user_id", post.userId);
  }

  return {
    liveMode: isLiveMode(),

    async claim(limit) {
      const { data, error } = await db.rpc("claim_due_posts", { p_limit: limit });
      if (error) throw new Error(`claim failed (${error.code})`);
      return data.flatMap((row) =>
        isNetwork(row.network)
          ? [
              {
                id: row.id,
                userId: row.user_id,
                draftId: row.draft_id,
                draftVersionId: row.draft_version_id,
                network: row.network,
                socialAccountId: row.social_account_id,
                runAt: new Date(row.run_at),
                attempts: row.attempts,
                idempotencyKey: row.idempotency_key,
              },
            ]
          : [],
      );
    },

    async loadContent(post) {
      const { data } = await db
        .from("draft_versions")
        .select("content")
        .eq("id", post.draftVersionId)
        .eq("draft_id", post.draftId)
        .eq("user_id", post.userId)
        .maybeSingle();
      return data?.content ?? null;
    },

    ...supabaseTokenDeps(db),

    publisher: (network) => getPublisher(network),

    async finish(post, update) {
      const base = db.from("scheduled_posts");
      const now = new Date().toISOString();
      const changes =
        update.status === "published"
          ? { status: "published", published_at: now, external_post_id: update.externalPostId, external_url: update.externalUrl, error: null }
          : update.status === "scheduled"
            ? { status: "scheduled", error: update.error, ...(update.runAt ? { run_at: update.runAt.toISOString() } : {}) }
            : { status: update.status, error: update.error };
      // Only a row this run still holds is changed. If a later run already marked it
      // needs_check, the draft keeps that status too.
      const result = await base
        .update(changes)
        .eq("id", post.id)
        .eq("user_id", post.userId)
        .eq("status", "publishing")
        .select("id");
      if (result.error) {
        console.error("publish result not saved", result.error.code);
        return;
      }
      if (result.data.length === 0) return;
      await setDraftStatus(post, update.status);
    },

    async recordPostCost(post, costUsd) {
      await db.from("usage_events").insert({ user_id: post.userId, kind: "x_post", model: "x-api-v2", cost_usd: costUsd });
    },
  };
}
