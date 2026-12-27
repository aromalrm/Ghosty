"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { MODELS } from "@/lib/ai/models";
import { hasUsageLeft, recordUsage } from "@/lib/ai/usage";
import { generateVoiceProfile } from "@/lib/ai/voice-profile";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { MIN_POSTS } from "@/features/onboarding/schemas";
import { voiceEditSchema, type VoiceFormState } from "./voice-schemas";

type SupabaseClient = Awaited<ReturnType<typeof createSupabaseServerClient>>;

// Saved as the prompt version of a profile the user wrote by hand, with no model involved.
const HAND_WRITTEN = "hand-written";

type VoiceFields = {
  summary: string;
  rules: { text: string; evidence: string | null }[];
  do_examples: string[];
  dont_examples: string[];
  prompt_version?: string;
};

// Save a new version: the first save is version 1, and every save after that adds one.
// If two requests both try to create the first version, the loser saves as an update instead.
async function saveVersion(supabase: SupabaseClient, userId: string, fields: VoiceFields, retry = true): Promise<boolean> {
  const existing = await supabase.from("voice_profiles").select("version, prompt_version").eq("user_id", userId).maybeSingle();
  if (existing.error) return false;

  if (existing.data) {
    const { error } = await supabase
      .from("voice_profiles")
      .update({ ...fields, version: existing.data.version + 1 })
      .eq("user_id", userId);
    return !error;
  }
  const { error } = await supabase
    .from("voice_profiles")
    .insert({ ...fields, user_id: userId, prompt_version: fields.prompt_version ?? HAND_WRITTEN });
  if (error?.code === "23505" && retry) return saveVersion(supabase, userId, fields, false);
  return !error;
}

// Reads the user's answers and pasted posts, and asks the model to describe their voice.
// It takes no form fields, so it ignores what useActionState passes in.
export async function writeMyVoiceProfile(): Promise<VoiceFormState> {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();

  if (!process.env.ANTHROPIC_API_KEY) {
    return { error: "Learning your voice isn't switched on here yet. Your answers are saved." };
  }
  if (!(await hasUsageLeft(supabase, user.id, "voice_profile"))) {
    return { error: "That's enough rewrites for today. Edit the profile by hand, or try again tomorrow." };
  }

  const [profile, posts] = await Promise.all([
    supabase.from("profiles").select("role, audience, goals, off_limits_topics").eq("user_id", user.id).single(),
    supabase.from("source_posts").select("content").eq("user_id", user.id).order("created_at"),
  ]);
  if (profile.error || posts.error) return { error: "We couldn't load your answers. Try again in a minute." };
  if (!profile.data.role || !profile.data.audience || !profile.data.goals) {
    return { error: "A few answers are missing. Fill them in first." };
  }
  if (posts.data.length < MIN_POSTS) return { error: `Paste at least ${MIN_POSTS} posts first.` };

  const result = await generateVoiceProfile({
    role: profile.data.role,
    audience: profile.data.audience,
    goals: profile.data.goals,
    offLimitsTopics: profile.data.off_limits_topics,
    posts: posts.data.map((post) => post.content),
  });

  // Save the profile before logging usage, so a failed log line never loses a finished profile.
  const saved =
    result.status === "ok"
      ? await saveVersion(supabase, user.id, {
          summary: result.profile.summary,
          rules: result.profile.rules,
          do_examples: result.profile.doExamples,
          dont_examples: result.profile.dontExamples,
          prompt_version: result.profile.promptVersion,
        })
      : false;

  for (const usage of result.usage) {
    await recordUsage(supabase, user.id, { kind: "voice_profile", model: MODELS.voice, ...usage });
  }

  if (result.status !== "ok") {
    return {
      error:
        result.status === "refused"
          ? "I couldn't read these posts. Try swapping a few of them for others."
          : "I couldn't finish reading your posts. Try again in a minute.",
    };
  }

  if (!saved) return { error: "We couldn't save your voice profile. Try again in a minute." };

  redirect("/onboarding/voice");
}

// Checks and saves the review form as a new version. Shared by onboarding and the Brain page.
async function saveVoiceEdits(formData: FormData): Promise<VoiceFormState & { userId?: string }> {
  const parsed = voiceEditSchema.safeParse({
    summary: formData.get("summary"),
    ruleTexts: formData.getAll("rule"),
    ruleEvidence: formData.getAll("rule_evidence"),
    doExamples: formData.getAll("do_example"),
    dontExamples: formData.getAll("dont_example"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your voice profile." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const saved = await saveVersion(supabase, user.id, {
    summary: parsed.data.summary,
    rules: parsed.data.rules,
    do_examples: parsed.data.doExamples,
    dont_examples: parsed.data.dontExamples,
  });
  if (!saved) return { error: "We couldn't save your changes. Try again in a minute." };
  return { saved: true, userId: user.id };
}

// Saves the user's edits and finishes onboarding.
export async function saveMyVoiceProfile(_previous: VoiceFormState, formData: FormData): Promise<VoiceFormState> {
  const result = await saveVoiceEdits(formData);
  if (!result.userId) return { error: result.error };

  const supabase = await createSupabaseServerClient();
  const finished = await supabase.from("profiles").update({ onboarding_status: "completed" }).eq("user_id", result.userId);
  if (finished.error) return { error: "We couldn't save your changes. Try again in a minute." };

  redirect("/chat");
}

// Saves edits from the Brain page and stays there.
export async function updateMyVoiceProfile(_previous: VoiceFormState, formData: FormData): Promise<VoiceFormState> {
  const result = await saveVoiceEdits(formData);
  if (!result.userId) return { error: result.error };
  revalidatePath("/brain");
  return { saved: true };
}
