"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { aboutSchema, goalsSchema, type StepFormState } from "@/features/onboarding/schemas";

// Edits from the Brain page. Each one checks its input with Zod, writes with the
// user-scoped client and filters by the signed-in user's id.

const SAVE_FAILED = "We couldn't save that. Try again in a minute.";

const backgroundSchema = aboutSchema.extend(goalsSchema.shape);

export async function updateBackground(_previous: StepFormState, formData: FormData): Promise<StepFormState> {
  const parsed = backgroundSchema.safeParse({
    role: formData.get("role"),
    audience: formData.get("audience"),
    goals: formData.get("goals"),
    off_limits_topics: formData.get("off_limits_topics"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your answers." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("profiles").update(parsed.data).eq("user_id", user.id);
  if (error) return { error: SAVE_FAILED };
  revalidatePath("/brain");
  return { saved: true };
}

export type MemoryFormState = { error?: string; addedAt?: number };

const memorySchema = z
  .string({ error: "Write the memory first." })
  .trim()
  .min(1, "Write the memory first.")
  .max(1000, "Keep a memory under 1,000 characters.");

export async function addMemory(_previous: MemoryFormState, formData: FormData): Promise<MemoryFormState> {
  const parsed = memorySchema.safeParse(formData.get("content"));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the memory." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("memories").insert({ user_id: user.id, content: parsed.data, source: "user" });
  if (error) return { error: SAVE_FAILED };
  revalidatePath("/brain");
  // A fresh value each time, so the form knows to clear its box.
  return { addedAt: Date.now() };
}

export async function deleteMemory(formData: FormData) {
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  await supabase.from("memories").delete().eq("id", id.data).eq("user_id", user.id);
  revalidatePath("/brain");
}

export async function deleteSourcePost(formData: FormData) {
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  await supabase.from("source_posts").delete().eq("id", id.data).eq("user_id", user.id);
  revalidatePath("/brain");
}
