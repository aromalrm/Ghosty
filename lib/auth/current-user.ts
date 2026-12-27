import "server-only";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { isUiPreview, PREVIEW_USER } from "@/lib/preview/mode";

export type CurrentUser = {
  id: string;
  email: string;
};

// The one place pages ask "who is signed in?" (the Data Access Layer pattern).
// It reads cookies, so callers must sit inside a <Suspense> boundary.
export async function getCurrentUser(): Promise<CurrentUser> {
  if (isUiPreview()) {
    // A real session check reads cookies and may call Supabase; do the same here so
    // pages render at request time exactly as they would when signed in.
    await createSupabaseServerClient();
    await io();
    return { id: PREVIEW_USER.id, email: PREVIEW_USER.email };
  }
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
