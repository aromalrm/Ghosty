import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/db/database.types";
import { getPublicEnv } from "@/lib/env";
import { isAppRoute, isAuthRoute } from "@/lib/routes";
import { isUiPreview } from "@/lib/preview/mode";

// Runs on every request (see proxy.ts). It refreshes the Supabase session cookie and
// does a fast, optimistic redirect. Real access checks happen on the server (getCurrentUser + RLS).
export async function updateSession(request: NextRequest) {
  // The design preview has no sessions: everyone is the sample user, and the sign-in
  // pages stay open so their design can be checked too.
  if (isUiPreview()) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const env = getPublicEnv();

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
          for (const [key, value] of Object.entries(headers)) {
            response.headers.set(key, value);
          }
        },
      },
    },
  );

  // getClaims verifies the access token and refreshes it if needed. Don't put code between
  // creating the client and this call, or users can be signed out at random.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims?.sub);
  const path = request.nextUrl.pathname;

  if (!isSignedIn && isAppRoute(path)) {
    return redirectKeepingCookies(request, response, "/sign-in");
  }
  if (isSignedIn && isAuthRoute(path)) {
    return redirectKeepingCookies(request, response, "/chat");
  }

  return response;
}

function redirectKeepingCookies(request: NextRequest, from: NextResponse, path: string) {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  for (const cookie of from.cookies.getAll()) {
    redirect.cookies.set(cookie);
  }
  return redirect;
}
