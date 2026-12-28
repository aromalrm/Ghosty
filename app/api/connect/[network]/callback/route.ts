import { NextResponse, type NextRequest } from "next/server";
import { encryptToken, tokenOwner } from "@/lib/crypto/tokens";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { cookieName, networkSchema, pendingSchema, redirectUri, sameState } from "@/lib/social/connect";
import { exchangeLinkedInCode, linkedInIdentity } from "@/lib/social/linkedin";
import { oauthClient } from "@/lib/social/oauth-config";
import type { AccountIdentity, TokenSet } from "@/lib/social/types";
import { exchangeXCode, xIdentity } from "@/lib/social/x";

// The network sends the user back here. We check the state, swap the code for tokens,
// encrypt them, and save the account for the signed-in user.
export async function GET(request: NextRequest, context: { params: Promise<{ network: string }> }) {
  const url = new URL(request.url);
  const origin = url.origin;
  const parsed = networkSchema.safeParse((await context.params).network);
  if (!parsed.success) return NextResponse.redirect(`${origin}/accounts?connect_error=unknown`);
  const network = parsed.data;

  const finish = (query: string) => {
    const response = NextResponse.redirect(`${origin}/accounts?${query}`);
    response.cookies.delete({ name: cookieName(network), path: `/api/connect/${network}` });
    return response;
  };

  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims.sub;
  if (!userId) return NextResponse.redirect(`${origin}/sign-in`);

  // The user said no on the network's page.
  if (url.searchParams.get("error")) return finish(`connect_error=denied&network=${network}`);

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  let pendingJson: unknown = null;
  try {
    pendingJson = JSON.parse(request.cookies.get(cookieName(network))?.value ?? "null");
  } catch {
    pendingJson = null;
  }
  const pending = pendingSchema.safeParse(pendingJson);
  if (!code || !state || !pending.success || !sameState(state, pending.data.state)) {
    return finish(`connect_error=expired&network=${network}`);
  }

  const client = oauthClient(network);
  if (!client) return finish(`connect_error=not_configured&network=${network}`);

  let tokens: TokenSet;
  let identity: AccountIdentity;
  try {
    if (network === "x") {
      if (!pending.data.verifier) return finish(`connect_error=expired&network=${network}`);
      tokens = await exchangeXCode({ code, redirectUri: redirectUri(origin, network), codeVerifier: pending.data.verifier, ...client });
      identity = await xIdentity(tokens.accessToken);
    } else {
      tokens = await exchangeLinkedInCode({ code, redirectUri: redirectUri(origin, network), ...client });
      identity = await linkedInIdentity(tokens.accessToken);
    }
  } catch (error) {
    // Log the error type only: never a code or token.
    console.error("connect failed", network, error instanceof Error ? error.name : "unknown");
    return finish(`connect_error=failed&network=${network}`);
  }

  const owner = tokenOwner(userId, network);
  const { error } = await supabase.rpc("save_social_account", {
    p_network: network,
    p_external_id: identity.externalId,
    p_display_name: identity.displayName,
    p_scopes: tokens.scopes,
    p_expires_at: tokens.expiresAt?.toISOString() ?? null,
    p_access_token_encrypted: encryptToken(tokens.accessToken, owner),
    p_refresh_token_encrypted: tokens.refreshToken ? encryptToken(tokens.refreshToken, owner) : null,
  });
  if (error) {
    console.error("connect save failed", error.code);
    return finish(`connect_error=failed&network=${network}`);
  }
  return finish(`connected=${network}`);
}
