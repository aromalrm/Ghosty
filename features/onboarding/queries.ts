import "server-only";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { networkSchema, onboardingStatusSchema } from "./schemas";

// Reads for the onboarding screens. They use the user-scoped client, so RLS applies, and
// also filter by the signed-in user's id. They read cookies: call them inside <Suspense>.

export async function getMyProfile() {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("role, audience, goals, off_limits_topics, onboarding_status")
    .eq("user_id", user.id)
    .single();
  if (error) throw new Error("We couldn't load your profile.");

  return { ...data, onboarding_status: onboardingStatusSchema.parse(data.onboarding_status) };
}

export async function getMySourcePosts() {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("source_posts")
    .select("id, network, content")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });
  if (error) throw new Error("We couldn't load your posts.");

  return data.map((post) => ({ ...post, network: networkSchema.parse(post.network) }));
}

export async function countMySourcePosts() {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { count, error } = await supabase
    .from("source_posts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);
  if (error) throw new Error("We couldn't load your posts.");

  return count ?? 0;
}
