import type { Network } from "@/features/drafts/rules";
import type { TokenSet } from "@/lib/social/types";

// Loading and refreshing a user's network tokens, shared by the publish and metrics jobs.

// One user's account on one network. A ClaimedPost is one too.
export type AccountKey = { userId: string; network: Network };

export type AccountCredentials = {
  accountId: string;
  externalId: string;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
};

export type TokenDeps = {
  now(): Date;
  loadCredentials(account: AccountKey): Promise<AccountCredentials | null>;
  refreshTokens(network: Network, refreshToken: string): Promise<TokenSet>;
  saveTokens(account: AccountKey, credentials: AccountCredentials, tokens: TokenSet): Promise<void>;
  markAccountExpired(account: AccountKey): Promise<void>;
};

// Refresh a token this long before it expires.
export const REFRESH_MARGIN_MS = 5 * 60 * 1000;

// Returns usable credentials, or null when the account has to be reconnected (its queue
// is then paused, and the post waits). Any refresh failure counts: X refresh tokens are
// single use, so after a failed or timed-out refresh the old one may already be spent.
export async function freshCredentials(deps: TokenDeps, account: AccountKey, credentials: AccountCredentials) {
  const expiresSoon = credentials.expiresAt !== null && credentials.expiresAt.getTime() - deps.now().getTime() < REFRESH_MARGIN_MS;
  if (!expiresSoon) return credentials;
  if (!credentials.refreshToken) {
    await deps.markAccountExpired(account);
    return null;
  }
  try {
    const tokens = await deps.refreshTokens(account.network, credentials.refreshToken);
    await deps.saveTokens(account, credentials, tokens);
    return { ...credentials, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken ?? credentials.refreshToken, expiresAt: tokens.expiresAt };
  } catch {
    // Another run may have refreshed the same account a moment ago, spending the refresh
    // token we used. If a newer token is stored now, use it instead of pausing the account.
    const latest = await deps.loadCredentials(account).catch(() => null);
    const fresh =
      latest &&
      latest.refreshToken !== credentials.refreshToken &&
      (latest.expiresAt === null || latest.expiresAt.getTime() - deps.now().getTime() >= REFRESH_MARGIN_MS);
    if (latest && fresh) return latest;
    await deps.markAccountExpired(account);
    return null;
  }
}
