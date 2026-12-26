"use server";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { aboutSchema, goalsSchema, postsSchema, type StepFormState } from "./schemas";

// One server action per onboarding step. Each checks the form with Zod, saves with the
// user-scoped client (RLS applies) and moves on to the next step.
// The user id always comes from the session, never from the form.

const SAVE_FAILED = "We couldn't save that. Try again in a minute.";

type SupabaseClient = Awaited<ReturnType<typeof createSupabaseServerClient>>;

// The first saved step moves the profile from not_started to in_progress.
async function markStarted(supabase: SupabaseClient, userId: string) {
  await supabase
    .from("profiles")
    .update({ onboarding_status: "in_progress" })
    .eq("user_id", userId)
    .eq("onboarding_status", "not_started");
}

export async function saveAbout(_previous: StepFormState, formData: FormData): Promise<StepFormState> {
  const parsed = aboutSchema.safeParse({
    role: formData.get("role"),
    audience: formData.get("audience"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your answers." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("user_id", user.id);
  if (error) return { error: SAVE_FAILED };

  await markStarted(supabase, user.id);
  redirect("/onboarding/goals");
}

export async function saveGoals(_previous: StepFormState, formData: FormData): Promise<StepFormState> {
  const parsed = goalsSchema.safeParse({
    goals: formData.get("goals"),
    off_limits_topics: formData.get("off_limits_topics"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your answers." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("user_id", user.id);
  if (error) return { error: SAVE_FAILED };

  await markStarted(supabase, user.id);
  redirect("/onboarding/posts");
}

// Pasted posts are stored as data. Nothing here (or later) treats their text as instructions.
export async function savePosts(_previous: StepFormState, formData: FormData): Promise<StepFormState> {
  const parsed = postsSchema.safeParse({
    network: formData.get("network"),
    posts: formData.getAll("post"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your posts." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();

  // The form shows every saved post, so what comes back is the full new set. Insert it first
  // and only then remove the old rows: if anything fails, nothing the user pasted is lost.
  const existing = await supabase.from("source_posts").select("id").eq("user_id", user.id);
  if (existing.error) return { error: SAVE_FAILED };

  const rows = parsed.data.posts.map((content) => ({
    user_id: user.id,
    network: parsed.data.network,
    content,
  }));
  const inserted = await supabase.from("source_posts").insert(rows).select("id");
  if (inserted.error) return { error: SAVE_FAILED };

  const oldIds = existing.data.map((row) => row.id);
  if (oldIds.length > 0) {
    const removed = await supabase.from("source_posts").delete().eq("user_id", user.id).in("id", oldIds);
    if (removed.error) {
      // Take the new copies back out, so a retry doesn't leave the user with two sets.
      const newIds = inserted.data.map((row) => row.id);
      await supabase.from("source_posts").delete().eq("user_id", user.id).in("id", newIds);
      return { error: SAVE_FAILED };
    }
  }

  await markStarted(supabase, user.id);
  redirect("/onboarding/voice");
}
