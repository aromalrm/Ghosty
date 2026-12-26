import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";

export type CurrentUser = {
  id: string;
  email: string;
};

// The one place pages ask "who is signed in?" (the Data Access Layer pattern).
// It reads cookies, so callers must sit inside a <Suspense> boundary.
export async function getCurrentUser(): Promise<CurrentUser> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) {
    redirect("/sign-in");
  }

  return {
    id: claims.sub,
    email: typeof claims.email === "string" ? claims.email : "",
  };
}
