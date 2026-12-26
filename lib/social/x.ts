import "server-only";
import { z } from "zod";
import {
  REQUEST_TIMEOUT_MS,
  resultForFetchError,
  resultForStatus,
  type AccountIdentity,
  type PublishResult,
  type SocialPublisher,
  type TokenSet,
} from "./types";

// X API v2 with OAuth 2.0 authorization code + PKCE, as a confidential client.
// Access tokens last about 2 hours; refresh tokens are single use and rotate, so the new
// one must be saved every time. Checked 26 December 2026.

export const X_AUTHORIZE_URL = "https://x.com/i/oauth2/authorize";
const TOKEN_URL = "https://api.x.com/2/oauth2/token";
const ME_URL = "https://api.x.com/2/users/me";
const POSTS_URL = "https://api.x.com/2/tweets";
export const X_SCOPES = "tweet.read tweet.write users.read offline.access";

const tokenSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().int().positive(),
  refresh_token: z.string().min(1).optional(),
  scope: z.string().optional(),
});

function basicAuth(clientId: string, clientSecret: string) {
  return `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`;
}

async function requestToken(params: Record<string, string>, clientId: string, clientSecret: string): Promise<TokenSet> {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: basicAuth(clientId, clientSecret) },
    body: new URLSearchParams(params),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new XTokenError(response.status);
  const token = tokenSchema.parse(await response.json());
  return {
    accessToken: token.access_token,
    refreshToken: token.refresh_token ?? null,
    expiresAt: new Date(Date.now() + token.expires_in * 1000),
    scopes: token.scope ?? X_SCOPES,
  };
}

export class XTokenError extends Error {
  constructor(readonly status: number) {
    super(`X token request failed (${status}).`);
    this.name = "XTokenError";
  }
}

export function exchangeXCode(input: { code: string; redirectUri: string; codeVerifier: string; clientId: string; clientSecret: string }) {
  return requestToken(
    { grant_type: "authorization_code", code: input.code, redirect_uri: input.redirectUri, code_verifier: input.codeVerifier },
    input.clientId,
    input.clientSecret,
  );
}

export function refreshXToken(input: { refreshToken: string; clientId: string; clientSecret: string }) {
  return requestToken({ grant_type: "refresh_token", refresh_token: input.refreshToken }, input.clientId, input.clientSecret);
}

const meSchema = z.object({ data: z.object({ id: z.string().min(1).max(200), username: z.string().max(200) }) });

export async function xIdentity(accessToken: string): Promise<AccountIdentity> {
  const response = await fetch(ME_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`X profile lookup failed (${response.status}).`);
  const me = meSchema.parse(await response.json());
  return { externalId: me.data.id, displayName: `@${me.data.username}` };
}

const createdSchema = z.object({ data: z.object({ id: z.string().min(1).max(200) }) });

export const xPublisher: SocialPublisher = {
  network: "x",
  async publish({ accessToken, text }): Promise<PublishResult> {
    let response: Response;
    try {
      response = await fetch(POSTS_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      return resultForFetchError(error);
    }
    const problem = resultForStatus(response.status, response.headers.get("retry-after"));
    if (problem) return problem;
    const created = createdSchema.safeParse(await response.json().catch(() => null));
    if (!created.success) return { kind: "unknown", reason: "X accepted the post but its reply couldn't be read." };
    return { kind: "published", externalId: created.data.data.id, url: `https://x.com/i/status/${created.data.data.id}` };
  },
};

// Public metrics for up to 100 of the user's posts. A read of your own posts is billed at
// X's owned-data rate (PROJECT.md section 3).
const metricsSchema = z.object({
  data: z
    .array(
      z.object({
        id: z.string(),
        public_metrics: z.object({
          impression_count: z.number().int().nonnegative(),
          like_count: z.number().int().nonnegative(),
          reply_count: z.number().int().nonnegative(),
          retweet_count: z.number().int().nonnegative(),
          quote_count: z.number().int().nonnegative().optional(),
        }),
      }),
    )
    .optional(),
});

export type PostNumbers = { impressions: number; likes: number; comments: number; shares: number };

export async function fetchXMetrics(accessToken: string, ids: string[]): Promise<Map<string, PostNumbers>> {
  const result = new Map<string, PostNumbers>();
  if (ids.length === 0) return result;
  const url = `${POSTS_URL}?${new URLSearchParams({ ids: ids.slice(0, 100).join(","), "tweet.fields": "public_metrics" })}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`X metrics failed (${response.status}).`);
  const parsed = metricsSchema.parse(await response.json());
  for (const post of parsed.data ?? []) {
    const m = post.public_metrics;
    result.set(post.id, {
      impressions: m.impression_count,
      likes: m.like_count,
      comments: m.reply_count,
      shares: m.retweet_count + (m.quote_count ?? 0),
    });
  }
  return result;
}
