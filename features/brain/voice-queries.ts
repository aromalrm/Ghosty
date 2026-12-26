import "server-only";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { storedRulesSchema } from "./voice-schemas";

// The signed-in user's voice profile, or null before one is written. Call inside <Suspense>.
export async function getMyVoiceProfile() {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("voice_profiles")
    .select("summary, rules, do_examples, dont_examples, version, prompt_version")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error("We couldn't load your voice profile.");
  if (!data) return null;

  return { ...data, rules: storedRulesSchema.parse(data.rules) };
}
