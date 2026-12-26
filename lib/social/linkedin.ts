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

// LinkedIn "Share on LinkedIn" (w_member_social) with the versioned Posts API, and
// "Sign in with LinkedIn using OpenID Connect" for the member id.
// Checked against learn.microsoft.com on 26 December 2026.
// Versions are retired about a year after release: re-check LINKEDIN_VERSION before then.
const LINKEDIN_VERSION = "202611";

export const LINKEDIN_AUTHORIZE_URL = "https://www.linkedin.com/oauth/v2/authorization";
const TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken";
const USERINFO_URL = "https://api.linkedin.com/v2/userinfo";
const POSTS_URL = "https://api.linkedin.com/rest/posts";
export const LINKEDIN_SCOPES = "openid profile w_member_social";

const tokenSchema = z.object({
  access_token: z.string().min(1),
  expires_in: z.number().int().positive(),
  refresh_token: z.string().min(1).optional(),
  scope: z.string().optional(),
});

export async function exchangeLinkedInCode(input: {
  code: string;
  redirectUri: string;
  clientId: string;
  clientSecret: string;
}): Promise<TokenSet> {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code: input.code,
      client_id: input.clientId,
      client_secret: input.clientSecret,
      redirect_uri: input.redirectUri,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`LinkedIn token exchange failed (${response.status}).`);
  const token = tokenSchema.parse(await response.json());
  return {
    accessToken: token.access_token,
    // Self-serve apps don't get refresh tokens; the user reconnects when this expires (~60 days).
    refreshToken: token.refresh_token ?? null,
    expiresAt: new Date(Date.now() + token.expires_in * 1000),
    scopes: token.scope ?? LINKEDIN_SCOPES,
  };
}

const userinfoSchema = z.object({ sub: z.string().min(1).max(200), name: z.string().max(200).optional() });

export async function linkedInIdentity(accessToken: string): Promise<AccountIdentity> {
  const response = await fetch(USERINFO_URL, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`LinkedIn profile lookup failed (${response.status}).`);
  const user = userinfoSchema.parse(await response.json());
  return { externalId: user.sub, displayName: user.name ?? "LinkedIn member" };
}

// The Posts API reads `commentary` as LinkedIn's "little" text format, where these
// characters are markup. Escaping them posts the text exactly as written.
const LITTLE_RESERVED = /[\\|{}@[\]()<>#*_~]/g;

export function escapeLittleText(text: string) {
  return text.replace(LITTLE_RESERVED, (character) => `\\${character}`);
}

export const linkedInPublisher: SocialPublisher = {
  network: "linkedin",
  async publish({ accessToken, externalId, text }): Promise<PublishResult> {
    let response: Response;
    try {
      response = await fetch(POSTS_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          "Linkedin-Version": LINKEDIN_VERSION,
          "X-Restli-Protocol-Version": "2.0.0",
        },
        body: JSON.stringify({
          author: `urn:li:person:${externalId}`,
          commentary: escapeLittleText(text),
          visibility: "PUBLIC",
          distribution: { feedDistribution: "MAIN_FEED", targetEntities: [], thirdPartyDistributionChannels: [] },
          lifecycleState: "PUBLISHED",
          isReshareDisabledByAuthor: false,
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (error) {
      return resultForFetchError(error);
    }
    const problem = resultForStatus(response.status, response.headers.get("retry-after"));
    if (problem) return problem;
    const postId = response.headers.get("x-restli-id");
    if (!postId) return { kind: "unknown", reason: "LinkedIn accepted the post but didn't return its id." };
    return { kind: "published", externalId: postId, url: `https://www.linkedin.com/feed/update/${encodeURIComponent(postId)}/` };
  },
};
