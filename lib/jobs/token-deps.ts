import "server-only";
import { decryptToken, encryptToken, tokenOwner } from "@/lib/crypto/tokens";
import type { SupabaseAdminClient } from "@/lib/db/supabase-admin";
import { oauthClient } from "@/lib/social/oauth-config";
import { refreshXToken } from "@/lib/social/x";
import type { TokenDeps } from "./tokens";

// Token storage for the jobs (service role). Every query filters by the account's user_id.
export function supabaseTokenDeps(db: SupabaseAdminClient): TokenDeps {
  return {
    now: () => new Date(),

    // The user's current account for the network, not the one linked at approval: a user
    // who disconnects and reconnects gets a new account row, and their posts still go out.
    async loadCredentials(account) {
      const row = await db
        .from("social_accounts")
        .select("id, external_id, expires_at, status")
        .eq("user_id", account.userId)
        .eq("network", account.network)
        .maybeSingle();
      if (!row.data || row.data.status !== "active") return null;
      const tokens = await db
        .from("social_account_tokens")
        .select("access_token_encrypted, refresh_token_encrypted")
        .eq("social_account_id", row.data.id)
        .eq("user_id", account.userId)
        .maybeSingle();
      if (!tokens.data) return null;
      const owner = tokenOwner(account.userId, account.network);
      return {
        accountId: row.data.id,
        externalId: row.data.external_id,
        accessToken: decryptToken(tokens.data.access_token_encrypted, owner),
        refreshToken: tokens.data.refresh_token_encrypted ? decryptToken(tokens.data.refresh_token_encrypted, owner) : null,
        expiresAt: row.data.expires_at ? new Date(row.data.expires_at) : null,
      };
    },

    async refreshTokens(network, refreshToken) {
      const client = oauthClient(network);
      // LinkedIn self-serve apps get no refresh tokens, so only X is refreshed here.
      if (network !== "x" || !client) throw new Error("This account can't be refreshed.");
      return refreshXToken({ refreshToken, ...client });
    },

    async saveTokens(account, credentials, tokens) {
      const owner = tokenOwner(account.userId, account.network);
      // X refresh tokens rotate: the new one must be saved before anything else.
      const saved = await db
        .from("social_account_tokens")
        .update({
          access_token_encrypted: encryptToken(tokens.accessToken, owner),
          refresh_token_encrypted: encryptToken(tokens.refreshToken ?? credentials.refreshToken ?? "", owner),
        })
        .eq("social_account_id", credentials.accountId)
        .eq("user_id", account.userId);
      if (saved.error) throw new Error(`token save failed (${saved.error.code})`);
      await db
        .from("social_accounts")
        .update({ expires_at: tokens.expiresAt?.toISOString() ?? null, scopes: tokens.scopes })
        .eq("id", credentials.accountId)
        .eq("user_id", account.userId);
    },

    async markAccountExpired(account) {
      await db.from("social_accounts").update({ status: "expired" }).eq("user_id", account.userId).eq("network", account.network);
    },
  };
}
