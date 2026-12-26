import "server-only";
import { NETWORKS, type Network } from "@/features/drafts/rules";
import { decryptToken, encryptToken, tokenOwner } from "@/lib/crypto/tokens";
import { createSupabaseAdminClient } from "@/lib/db/supabase-admin";
import { getPublisher, isLiveMode } from "@/lib/social";
import { oauthClient } from "@/lib/social/oauth-config";
import { refreshXToken } from "@/lib/social/x";
import type { ClaimedPost, PublishJobDeps } from "./publish";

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
    now: () => new Date(),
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

    // The user's current account for the network, not the one linked at approval: a user
    // who disconnects and reconnects gets a new account row, and their posts still go out.
    async loadCredentials(post) {
      const account = await db
        .from("social_accounts")
        .select("id, external_id, expires_at, status")
        .eq("user_id", post.userId)
        .eq("network", post.network)
        .maybeSingle();
      if (!account.data || account.data.status !== "active") return null;
      const tokens = await db
        .from("social_account_tokens")
        .select("access_token_encrypted, refresh_token_encrypted")
        .eq("social_account_id", account.data.id)
        .eq("user_id", post.userId)
        .maybeSingle();
      if (!tokens.data) return null;
      const owner = tokenOwner(post.userId, post.network);
      return {
        accountId: account.data.id,
        externalId: account.data.external_id,
        accessToken: decryptToken(tokens.data.access_token_encrypted, owner),
        refreshToken: tokens.data.refresh_token_encrypted ? decryptToken(tokens.data.refresh_token_encrypted, owner) : null,
        expiresAt: account.data.expires_at ? new Date(account.data.expires_at) : null,
      };
    },

    async refreshTokens(network, refreshToken) {
      const client = oauthClient(network);
      // LinkedIn self-serve apps get no refresh tokens, so only X is refreshed here.
      if (network !== "x" || !client) throw new Error("This account can't be refreshed.");
      return refreshXToken({ refreshToken, ...client });
    },

    async saveTokens(post, credentials, tokens) {
      const owner = tokenOwner(post.userId, post.network);
      // X refresh tokens rotate: the new one must be saved before anything else.
      const saved = await db
        .from("social_account_tokens")
        .update({
          access_token_encrypted: encryptToken(tokens.accessToken, owner),
          refresh_token_encrypted: encryptToken(tokens.refreshToken ?? credentials.refreshToken ?? "", owner),
        })
        .eq("social_account_id", credentials.accountId)
        .eq("user_id", post.userId);
      if (saved.error) throw new Error(`token save failed (${saved.error.code})`);
      await db
        .from("social_accounts")
        .update({ expires_at: tokens.expiresAt?.toISOString() ?? null, scopes: tokens.scopes })
        .eq("id", credentials.accountId)
        .eq("user_id", post.userId);
    },

    async markAccountExpired(post) {
      await db.from("social_accounts").update({ status: "expired" }).eq("user_id", post.userId).eq("network", post.network);
    },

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
      // Only a row this run still holds is changed.
      const result = await base.update(changes).eq("id", post.id).eq("user_id", post.userId).eq("status", "publishing");
      if (result.error) console.error("publish result not saved", result.error.code);
      await setDraftStatus(post, update.status);
    },

    async recordPostCost(post, costUsd) {
      await db.from("usage_events").insert({ user_id: post.userId, kind: "x_post", model: "x-api-v2", cost_usd: costUsd });
    },
  };
}
