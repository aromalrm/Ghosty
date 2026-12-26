import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";

// The confirmation email links here with a one-time `code`.
// We swap it for a session cookie, then send the user into the app.
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");

  if (code) {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL("/chat", request.url));
    }
  }

  return NextResponse.redirect(new URL("/auth/error", request.url));
}
