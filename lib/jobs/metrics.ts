import type { PostNumbers } from "@/lib/social/x";
import { freshCredentials, type TokenDeps } from "./tokens";

// Daily sync of X numbers for published posts. LinkedIn numbers are entered by the user
// (PROJECT.md section 3), so only X is read here. In test mode nothing is read: mock posts
// don't exist on X, and Ghosty never makes numbers up.

export type MetricsTarget = { scheduledPostId: string; userId: string; externalPostId: string };

export type MetricsReading = PostNumbers & { scheduledPostId: string; userId: string };

export type MetricsJobDeps = TokenDeps & {
  liveMode: boolean;
  // Published X posts from `since` on with no API reading after `staleBefore`.
  dueXPosts(since: Date, staleBefore: Date, limit: number): Promise<MetricsTarget[]>;
  fetchMetrics(accessToken: string, externalIds: string[]): Promise<Map<string, PostNumbers>>;
  saveReadings(readings: MetricsReading[]): Promise<void>;
  recordReadCost(userId: string, costUsd: number): Promise<void>;
};

// Posts are followed for 30 days and read at most about once a day.
const FOLLOW_FOR_MS = 30 * 24 * 60 * 60 * 1000;
const READ_EVERY_MS = 20 * 60 * 60 * 1000;
// X's price for reading the user's own posts (PROJECT.md section 3).
const X_OWN_READ_COST = 0.001;
const X_POST_ID = /^\d{1,19}$/;
// X allows up to 100 ids in one lookup.
const BATCH = 100;

export type MetricsSummary = { users: number; posts: number; read: number; skippedUsers: number };

export async function runMetricsJob(deps: MetricsJobDeps, limit = 1000): Promise<MetricsSummary> {
  const summary: MetricsSummary = { users: 0, posts: 0, read: 0, skippedUsers: 0 };
  if (!deps.liveMode) return summary;

  const now = deps.now().getTime();
  const targets = await deps.dueXPosts(new Date(now - FOLLOW_FOR_MS), new Date(now - READ_EVERY_MS), limit);
  summary.posts = targets.length;

  const byUser = new Map<string, MetricsTarget[]>();
  // Only real X post ids: posts from test mode have mock ids, and one id X can't read
  // makes it refuse the whole lookup.
  const real = targets.filter((target) => X_POST_ID.test(target.externalPostId));
  for (const target of real) byUser.set(target.userId, [...(byUser.get(target.userId) ?? []), target]);

  for (const [userId, posts] of byUser) {
    summary.users++;
    try {
      const account = { userId, network: "x" as const };
      const loaded = await deps.loadCredentials(account);
      const credentials = loaded ? await freshCredentials(deps, account, loaded) : null;
      if (!credentials) {
        summary.skippedUsers++;
        continue;
      }
      for (let index = 0; index < posts.length; index += BATCH) {
        const batch = posts.slice(index, index + BATCH);
        const numbers = await deps.fetchMetrics(credentials.accessToken, batch.map((post) => post.externalPostId));
        const readings = batch.flatMap((post) => {
          const found = numbers.get(post.externalPostId);
          return found ? [{ ...found, scheduledPostId: post.scheduledPostId, userId }] : [];
        });
        if (readings.length > 0) {
          await deps.saveReadings(readings);
          await deps.recordReadCost(userId, Math.round(readings.length * X_OWN_READ_COST * 1_000_000) / 1_000_000);
        }
        summary.read += readings.length;
      }
    } catch {
      // One user's failure (a deleted post, a network error) must not stop the others.
      summary.skippedUsers++;
    }
  }
  return summary;
}
