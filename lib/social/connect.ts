import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { NETWORKS, type Network } from "@/features/drafts/rules";

// Helpers for the OAuth connect flow. The state (and X's PKCE verifier) live in a short,
// httpOnly cookie scoped to the callback, so a callback can be matched to the browser
// that started it.

export const networkSchema = z.enum(NETWORKS);

export function cookieName(network: Network) {
  return `ghosty_oauth_${network}`;
}

export const pendingSchema = z.object({ state: z.string().min(20), verifier: z.string().min(43).optional() });
export type Pending = z.infer<typeof pendingSchema>;

export function newPending(network: Network): Pending & { challenge?: string } {
  const state = randomBytes(24).toString("base64url");
  if (network !== "x") return { state };
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  return { state, verifier, challenge };
}

export function sameState(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function redirectUri(origin: string, network: Network) {
  return `${origin}/api/connect/${network}/callback`;
}
