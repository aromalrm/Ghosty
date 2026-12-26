import type { Network } from "@/features/drafts/rules";
import { containsUrl } from "@/features/drafts/rules";
import type { PublishResult, SocialPublisher } from "@/lib/social/types";
import { freshCredentials, type AccountCredentials, type TokenDeps } from "./tokens";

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

export type { AccountCredentials } from "./tokens";

export type PostUpdate =
  | { status: "published"; externalPostId: string; externalUrl: string | null }
  | { status: "scheduled"; runAt?: Date; error: string }
  | { status: "failed"; error: string }
  | { status: "needs_check"; error: string };

export type PublishJobDeps = TokenDeps & {
  liveMode: boolean;
  claim(limit: number): Promise<ClaimedPost[]>;
  loadContent(post: ClaimedPost): Promise<string | null>;
  publisher(network: Network): SocialPublisher;
  finish(post: ClaimedPost, update: PostUpdate): Promise<void>;
  recordPostCost(post: ClaimedPost, costUsd: number): Promise<void>;
};

// Approved posts that sat paused for longer than this are not sent late.
const MAX_LATENESS_MS = 24 * 60 * 60 * 1000;
// Retries (rate limits) stop after this many attempts.
const MAX_ATTEMPTS = 5;
// X's pay-per-use prices (PROJECT.md section 3).
const X_POST_COST = 0.015;
const X_POST_WITH_URL_COST = 0.2;

export type JobSummary = {
  claimed: number;
  published: number;
  retried: number;
  paused: number;
  failed: number;
  needsCheck: number;
  deferred: number;
};

// The route may run for 300 seconds, and one post can take about 45 (a token refresh and
// a publish call, 20 seconds each at most). No new post is started after this much time,
// so a run is never cut off with posts it claimed but didn't send.
export const PUBLISH_TIME_BUDGET_MS = 180 * 1000;

export async function runPublishJob(deps: PublishJobDeps, limit = 20, budgetMs = PUBLISH_TIME_BUDGET_MS): Promise<JobSummary> {
  const summary: JobSummary = { claimed: 0, published: 0, retried: 0, paused: 0, failed: 0, needsCheck: 0, deferred: 0 };
  const startedAt = deps.now().getTime();
  const posts = await deps.claim(limit);
  summary.claimed = posts.length;

  for (const post of posts) {
    if (deps.now().getTime() - startedAt > budgetMs) {
      // Nothing was sent for this post, so it goes back in the queue for the next run.
      await deps.finish(post, { status: "scheduled", error: "Waiting for the next run." });
      summary.deferred++;
      continue;
    }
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
    const ready = await freshCredentials(deps, post, loaded);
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
