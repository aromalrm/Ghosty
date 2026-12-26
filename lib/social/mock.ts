import type { Network } from "@/features/drafts/rules";
import type { PublishResult, SocialPublisher } from "./types";

// Used whenever PUBLISH_MODE isn't "live", so development and tests never touch real
// accounts (AGENTS.md hard rule 3). It remembers idempotency keys, so publishing the same
// approval twice returns the first post instead of a second one.
//
// For trying failure paths by hand, put one of these markers in a draft:
//   [mock:timeout]    -> unknown (becomes needs_check)
//   [mock:ratelimit]  -> retry later
//   [mock:reject]     -> failed

const published = new Map<string, string>();

export function createMockPublisher(network: Network): SocialPublisher & { count(): number } {
  return {
    network,
    count: () => published.size,
    async publish({ text, idempotencyKey }): Promise<PublishResult> {
      const existing = published.get(idempotencyKey);
      if (existing) return { kind: "published", externalId: existing, url: null };
      if (text.includes("[mock:timeout]")) return { kind: "unknown", reason: "Mock timeout." };
      if (text.includes("[mock:ratelimit]")) return { kind: "retry", retryAfterSeconds: 900, reason: "Mock rate limit." };
      if (text.includes("[mock:reject]")) return { kind: "failed", reason: "Mock rejection.", reconnect: false };
      const externalId = `mock-${network}-${published.size + 1}`;
      published.set(idempotencyKey, externalId);
      return { kind: "published", externalId, url: null };
    },
  };
}

export function resetMockPublisher() {
  published.clear();
}
