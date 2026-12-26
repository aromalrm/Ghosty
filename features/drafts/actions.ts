"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { addDraftVersion } from "./mutations";
import { isLocked } from "./rules";

export type DraftEditState = { error?: string; savedVersion?: number };

const editSchema = z.object({
  draftId: z.uuid(),
  content: z.string({ error: "Write the post first." }).trim().min(1, "Write the post first.").max(10_000),
});

// Saves a hand edit as a new version by the user. If the post was approved, saving
// clears the approval, because approval belongs to one exact version.
export async function saveDraftEdit(_previous: DraftEditState, formData: FormData): Promise<DraftEditState> {
  const parsed = editSchema.safeParse({ draftId: formData.get("draftId"), content: formData.get("content") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the post." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const result = await addDraftVersion(supabase, user.id, {
    draftId: parsed.data.draftId,
    content: parsed.data.content,
    author: "user",
  });
  if (!result.ok) return { error: result.error };

  revalidatePath(`/drafts/${parsed.data.draftId}`);
  return { savedVersion: result.draft.version };
}

// Copies an older version to the top as a new version, so history is never rewritten.
export async function restoreDraftVersion(formData: FormData) {
  const parsed = z.object({ draftId: z.uuid(), versionId: z.uuid() }).safeParse({
    draftId: formData.get("draftId"),
    versionId: formData.get("versionId"),
  });
  if (!parsed.success) return;

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const old = await supabase
    .from("draft_versions")
    .select("content")
    .eq("id", parsed.data.versionId)
    .eq("draft_id", parsed.data.draftId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (old.error || !old.data) return;

  await addDraftVersion(supabase, user.id, { draftId: parsed.data.draftId, content: old.data.content, author: "user" });
  revalidatePath(`/drafts/${parsed.data.draftId}`);
}

export async function deleteDraft(formData: FormData) {
  const id = z.uuid().safeParse(formData.get("draftId"));
  if (!id.success) return;
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const draft = await supabase.from("drafts").select("status").eq("id", id.data).eq("user_id", user.id).maybeSingle();
  // A post that is going out or has gone out stays, so its results can be kept.
  if (draft.data && isLocked(draft.data.status)) return;
  await supabase.from("drafts").delete().eq("id", id.data).eq("user_id", user.id);
  revalidatePath("/drafts");
  redirect("/drafts");
}
