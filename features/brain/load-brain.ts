import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Brain } from "@/lib/ai/prompts/chat";
import type { Database } from "@/lib/db/database.types";
import { storedRulesSchema } from "./voice-schemas";

// The most memories put into one prompt. Older ones still show on the Brain page.
const MAX_MEMORIES = 40;

// Loads what the agent knows about the user. It takes the caller's user-scoped client and
// the user id from the session, and filters by it as well as relying on RLS.
export async function loadBrain(supabase: SupabaseClient<Database>, userId: string): Promise<Brain> {
  const [profile, voice, memories] = await Promise.all([
    supabase
      .from("profiles")
      .select("role, audience, goals, off_limits_topics, timezone")
      .eq("user_id", userId)
      .single(),
    supabase
      .from("voice_profiles")
      .select("summary, rules, do_examples, dont_examples")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("memories")
      .select("content")
      .eq("user_id", userId)
      .is("archived_at", null)
      .order("created_at", { ascending: false })
      .limit(MAX_MEMORIES),
  ]);
  if (profile.error || voice.error || memories.error) throw new Error("We couldn't load your Brain.");

  const rules = voice.data ? storedRulesSchema.safeParse(voice.data.rules) : null;

  return {
    role: profile.data.role,
    audience: profile.data.audience,
    goals: profile.data.goals,
    offLimitsTopics: profile.data.off_limits_topics,
    timezone: profile.data.timezone,
    voiceSummary: voice.data?.summary || null,
    voiceRules: rules?.success ? rules.data.map((rule) => rule.text) : [],
    doExamples: voice.data?.do_examples ?? [],
    dontExamples: voice.data?.dont_examples ?? [],
    memories: memories.data.map((memory) => memory.content),
  };
}
