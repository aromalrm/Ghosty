import type { Network } from "@/features/drafts/rules";
import { containsUrl } from "@/features/drafts/rules";
import type { PublishResult, SocialPublisher, TokenSet } from "@/lib/social/types";

// The publish job, written against small dependencies so it can be tested without a
// database or a network. lib/jobs/publish-deps.ts wires in Supabase and the real publishers.
//
// Rules (AGENTS.md): posts are claimed atomically before any network call; only results
// that prove nothing was posted are retried; an unclear result becomes needs_check; a
// token that can't be refreshed pauses that account's queue until the user reconnects.

export type ClaimedPost = {
  id: string;
  userId: string;
  draftId: string;
  draftVersionId: string;
  network: Network;
  socialAccountId: string | null;
  runAt: Date;
  attempts: number;
  idempotencyKey: string;
};

export type AccountCredentials = {
  accountId: string;
  externalId: string;
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
};

export type PostUpdate =
  | { status: "published"; externalPostId: string; externalUrl: string | null }
  | { status: "scheduled"; runAt?: Date; error: string }
  | { status: "failed"; error: string }
  | { status: "needs_check"; error: string };

export type PublishJobDeps = {
  now(): Date;
  liveMode: boolean;
  claim(limit: number): Promise<ClaimedPost[]>;
  loadContent(post: ClaimedPost): Promise<string | null>;
  loadCredentials(post: ClaimedPost): Promise<AccountCredentials | null>;
  refreshTokens(network: Network, refreshToken: string): Promise<TokenSet>;
  saveTokens(post: ClaimedPost, credentials: AccountCredentials, tokens: TokenSet): Promise<void>;
  markAccountExpired(post: ClaimedPost): Promise<void>;
  publisher(network: Network): SocialPublisher;
  finish(post: ClaimedPost, update: PostUpdate): Promise<void>;
  recordPostCost(post: ClaimedPost, costUsd: number): Promise<void>;
};

// Approved posts that sat paused for longer than this are not sent late.
const MAX_LATENESS_MS = 24 * 60 * 60 * 1000;
// Refresh a token this long before it expires.
const REFRESH_MARGIN_MS = 5 * 60 * 1000;
// Retries (rate limits) stop after this many attempts.
const MAX_ATTEMPTS = 5;
// X's pay-per-use prices (PROJECT.md section 3).
const X_POST_COST = 0.015;
const X_POST_WITH_URL_COST = 0.2;

export type JobSummary = { claimed: number; published: number; retried: number; paused: number; failed: number; needsCheck: number };

export async function runPublishJob(deps: PublishJobDeps, limit = 20): Promise<JobSummary> {
  const summary: JobSummary = { claimed: 0, published: 0, retried: 0, paused: 0, failed: 0, needsCheck: 0 };
  const posts = await deps.claim(limit);
  summary.claimed = posts.length;

  for (const post of posts) {
    let update: PostUpdate;
    try {
      update = await publishOne(deps, post);
    } catch {
      // Something failed in our own code after the claim. We can't be sure the network
      // wasn't called, so this is needs_check, never a silent retry.
      update = { status: "needs_check", error: "Something went wrong while publishing. Check the network before trying again." };
    }
    await deps.finish(post, update);
    if (update.status === "published") summary.published++;
    else if (update.status === "failed") summary.failed++;
    else if (update.status === "needs_check") summary.needsCheck++;
    else if (update.runAt) summary.retried++;
    else summary.paused++;
  }
  return summary;
}

async function publishOne(deps: PublishJobDeps, post: ClaimedPost): Promise<PostUpdate> {
  const now = deps.now();
  if (now.getTime() - post.runAt.getTime() > MAX_LATENESS_MS) {
    return { status: "failed", error: "This post missed its time by more than a day, so it wasn't sent. Approve a new time." };
  }

  const content = await deps.loadContent(post);
  if (!content) return { status: "failed", error: "The approved version couldn't be found." };

  let credentials: AccountCredentials;
  if (deps.liveMode) {
    const loaded = await deps.loadCredentials(post);
    if (!loaded) return { status: "failed", error: `Connect your ${post.network === "x" ? "X" : "LinkedIn"} account, then approve again.` };
    const ready = await ensureFreshToken(deps, post, loaded);
    if (!ready) {
      return { status: "scheduled", error: "Reconnect this account. The post will go out once you do." };
    }
    credentials = ready;
  } else {
    credentials = { accountId: "mock", externalId: "mock", accessToken: "mock", refreshToken: null, expiresAt: null };
  }

  const result = await deps.publisher(post.network).publish({
    accessToken: credentials.accessToken,
    externalId: credentials.externalId,
    text: content,
    idempotencyKey: post.idempotencyKey,
  });

  if (result.kind === "published" && deps.liveMode && post.network === "x") {
    await deps.recordPostCost(post, containsUrl(content) ? X_POST_WITH_URL_COST : X_POST_COST);
  }
  return updateFor(deps, post, result, now);
}

// Returns usable credentials, or null when the account has to be reconnected (its queue
// is then paused, and the post waits). Any refresh failure counts: X refresh tokens are
// single use, so after a failed or timed-out refresh the old one may already be spent.
// No publish call was made, so nothing can have gone out.
async function ensureFreshToken(deps: PublishJobDeps, post: ClaimedPost, credentials: AccountCredentials) {
  const expiresSoon = credentials.expiresAt !== null && credentials.expiresAt.getTime() - deps.now().getTime() < REFRESH_MARGIN_MS;
  if (!expiresSoon) return credentials;
  if (!credentials.refreshToken) {
    await deps.markAccountExpired(post);
    return null;
  }
  try {
    const tokens = await deps.refreshTokens(post.network, credentials.refreshToken);
    await deps.saveTokens(post, credentials, tokens);
    return { ...credentials, accessToken: tokens.accessToken, refreshToken: tokens.refreshToken ?? credentials.refreshToken, expiresAt: tokens.expiresAt };
  } catch {
    // Another run may have refreshed the same account a moment ago, spending the refresh
    // token we used. If a newer token is stored now, use it instead of pausing the account.
    const latest = await deps.loadCredentials(post).catch(() => null);
    const fresh =
      latest &&
      latest.refreshToken !== credentials.refreshToken &&
      (latest.expiresAt === null || latest.expiresAt.getTime() - deps.now().getTime() >= REFRESH_MARGIN_MS);
    if (latest && fresh) return latest;
    await deps.markAccountExpired(post);
    return null;
  }
}

async function updateFor(deps: PublishJobDeps, post: ClaimedPost, result: PublishResult, now: Date): Promise<PostUpdate> {
  switch (result.kind) {
    case "published":
      return { status: "published", externalPostId: result.externalId, externalUrl: result.url };
    case "retry":
      if (post.attempts >= MAX_ATTEMPTS) return { status: "failed", error: `Gave up after ${post.attempts} tries: ${result.reason}` };
      return { status: "scheduled", runAt: new Date(now.getTime() + result.retryAfterSeconds * 1000), error: `${result.reason} Trying again later.` };
    case "failed":
      if (result.reconnect) {
        await deps.markAccountExpired(post);
        return { status: "scheduled", error: "Reconnect this account. The post will go out once you do." };
      }
      return { status: "failed", error: result.reason };
    case "unknown":
      return { status: "needs_check", error: `${result.reason} It may have posted: check your profile, then tell me what happened.` };
  }
}
