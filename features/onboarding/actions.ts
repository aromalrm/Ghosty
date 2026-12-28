"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { postsSchema, startSchema, type StepFormState } from "./schemas";

// Server actions for onboarding and for the past-posts page. Each checks the form with Zod,
// saves with the user-scoped client (RLS applies) and filters by the signed-in user's id.
// The user id always comes from the session, never from the form.

const SAVE_FAILED = "We couldn't save that. Try again in a minute.";

// What "Where do you post?" saves, as a memory the head of content reads before writing.
// It is an ordinary memory, so the user can change or delete it on the Brain page.
const WHERE_YOU_POST = {
  linkedin: "I post on LinkedIn.",
  x: "I post on X.",
  other: "I post on LinkedIn and X.",
} as const;

// The one onboarding screen: saves what you do and where you post, finishes onboarding and
// opens the chat. Everything else is optional and can be added on the Brain page.
export async function startGhosty(_previous: StepFormState, formData: FormData): Promise<StepFormState> {
  const parsed = startSchema.safeParse({
    role: formData.get("role"),
    network: formData.get("network"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your answers." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();

  const profile = await supabase.from("profiles").update({ role: parsed.data.role }).eq("user_id", user.id);
  if (profile.error) return { error: SAVE_FAILED };

  // Saving the screen twice (a double tap, or coming back to it) keeps one "where" memory.
  const where = WHERE_YOU_POST[parsed.data.network];
  const earlier = Object.values(WHERE_YOU_POST);
  const cleared = await supabase.from("memories").delete().eq("user_id", user.id).eq("source", "user").in("content", earlier);
  if (cleared.error) return { error: SAVE_FAILED };
  const memory = await supabase.from("memories").insert({ user_id: user.id, content: where, source: "user" });
  if (memory.error) return { error: SAVE_FAILED };

  const finished = await supabase.from("profiles").update({ onboarding_status: "completed" }).eq("user_id", user.id);
  if (finished.error) return { error: SAVE_FAILED };

  redirect("/chat");
}

// Past posts, from the Brain page. Pasted posts are stored as data: nothing here (or later)
// treats their text as instructions.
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

  revalidatePath("/brain");
  redirect("/brain?section=posts");
}
