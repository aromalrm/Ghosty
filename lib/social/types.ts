import type { Network } from "@/features/drafts/rules";

// Every network implements SocialPublisher (AGENTS.md). Results say what we know for sure,
// because the job must never retry a post that may already be live.
export type PublishResult =
  // It went out.
  | { kind: "published"; externalId: string; url: string | null }
  // It certainly did not go out and can be tried again later (for example a rate limit).
  | { kind: "retry"; retryAfterSeconds: number; reason: string }
  // It certainly did not go out, and trying again won't help. `reconnect` means the token
  // was refused, so the account needs the user to sign in again.
  | { kind: "failed"; reason: string; reconnect: boolean }
  // We can't tell (a timeout or a server error): it may be live. Never retried.
  | { kind: "unknown"; reason: string };

export type PublishInput = {
  accessToken: string;
  // The network's id for the account: a LinkedIn member id or an X user id.
  externalId: string;
  text: string;
  // Stable for one approval, so a repeat call can be spotted.
  idempotencyKey: string;
};

export interface SocialPublisher {
  network: Network;
  publish(input: PublishInput): Promise<PublishResult>;
}

// The shape of a token from a network's OAuth endpoint, already validated.
export type TokenSet = {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
  scopes: string;
};

export type AccountIdentity = { externalId: string; displayName: string };

export const REQUEST_TIMEOUT_MS = 20_000;

// Maps a fetch failure to a result. An abort or network error after sending may still
// have posted, so it is "unknown", never "retry".
export function resultForFetchError(error: unknown): PublishResult {
  const name = error instanceof Error ? error.name : "unknown";
  return { kind: "unknown", reason: name === "TimeoutError" ? "The network didn't answer in time." : "The connection dropped." };
}

// Shared mapping of HTTP status codes for a publish call.
export function resultForStatus(status: number, retryAfterHeader: string | null): PublishResult | null {
  if (status === 429) {
    const seconds = Number(retryAfterHeader);
    return { kind: "retry", retryAfterSeconds: Number.isFinite(seconds) && seconds > 0 ? Math.min(seconds, 3600) : 900, reason: "Rate limited." };
  }
  if (status === 401) return { kind: "failed", reason: "The account's sign-in was refused.", reconnect: true };
  if (status === 403) return { kind: "failed", reason: "The network refused this post (permission or content rules).", reconnect: false };
  if (status >= 500) return { kind: "unknown", reason: `The network had an error (${status}).` };
  if (status >= 400) return { kind: "failed", reason: `The network rejected the post (${status}).`, reconnect: false };
  return null;
}
