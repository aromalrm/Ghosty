import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { cookieName, networkSchema, newPending, redirectUri } from "@/lib/social/connect";
import { LINKEDIN_AUTHORIZE_URL, LINKEDIN_SCOPES } from "@/lib/social/linkedin";
import { oauthClient } from "@/lib/social/oauth-config";
import { X_AUTHORIZE_URL, X_SCOPES } from "@/lib/social/x";

// Starts connecting a LinkedIn or X account through the network's own OAuth page.
export async function GET(request: Request, context: { params: Promise<{ network: string }> }) {
  const origin = new URL(request.url).origin;
  const back = (query: string) => NextResponse.redirect(`${origin}/calendar?${query}`);

  const parsed = networkSchema.safeParse((await context.params).network);
  if (!parsed.success) return back("connect_error=unknown");
  const network = parsed.data;

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims.sub) return NextResponse.redirect(`${origin}/sign-in`);

  const client = oauthClient(network);
  if (!client) return back(`connect_error=not_configured&network=${network}`);

  const pending = newPending(network);
  const params = new URLSearchParams({
    response_type: "code",
    client_id: client.clientId,
    redirect_uri: redirectUri(origin, network),
    state: pending.state,
    scope: network === "x" ? X_SCOPES : LINKEDIN_SCOPES,
  });
  if (pending.challenge) {
    params.set("code_challenge", pending.challenge);
    params.set("code_challenge_method", "S256");
  }

  const response = NextResponse.redirect(`${network === "x" ? X_AUTHORIZE_URL : LINKEDIN_AUTHORIZE_URL}?${params}`);
  response.cookies.set(cookieName(network), JSON.stringify({ state: pending.state, verifier: pending.verifier }), {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax",
    path: `/api/connect/${network}`,
    maxAge: 600,
  });
  return response;
}
