import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db/database.types";
import { isLocked, lengthProblem, titleFrom, type Network } from "./rules";

// Writes for drafts, used by the agent's saveDraft tool and by the draft page. They take
// the caller's user-scoped client and the user id from the session.

type Client = SupabaseClient<Database>;

export type SavedDraft = { draftId: string; versionId: string; version: number; network: Network; title: string };
export type DraftWriteResult = { ok: true; draft: SavedDraft } | { ok: false; error: string };

const SAVE_FAILED = "The draft couldn't be saved. Try again in a minute.";

// Statuses where a post has been approved for one exact version. Changing the text clears
// that approval (AGENTS.md: approval is tied to one version).
const APPROVED_STATUSES = ["approved", "scheduled"];

// Adds a version to a draft the user owns and makes it the current one.
export async function addDraftVersion(
  supabase: Client,
  userId: string,
  input: { draftId: string; content: string; author: "user" | "agent"; promptVersion?: string; retry?: boolean },
): Promise<DraftWriteResult> {
  const draft = await supabase
    .from("drafts")
    .select("id, network, title, status")
    .eq("id", input.draftId)
    .eq("user_id", userId)
    .maybeSingle();
  if (draft.error) return { ok: false, error: SAVE_FAILED };
  if (!draft.data) return { ok: false, error: "That draft doesn't exist." };

  const network = draft.data.network === "x" ? "x" : "linkedin";
  const content = input.content.trim();
  const problem = lengthProblem(network, content);
  if (problem) return { ok: false, error: problem };

  if (isLocked(draft.data.status)) {
    return { ok: false, error: "This post may already be live, so it can't be changed. Start a new draft instead." };
  }

  const latest = await supabase
    .from("draft_versions")
    .select("version")
    .eq("draft_id", draft.data.id)
    .eq("user_id", userId)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (latest.error) return { ok: false, error: SAVE_FAILED };
  const version = (latest.data?.version ?? 0) + 1;
  const inserted = await supabase
    .from("draft_versions")
    .insert({
      user_id: userId,
      draft_id: draft.data.id,
      version,
      content,
      author: input.author,
      prompt_version: input.promptVersion ?? null,
    })
    .select("id")
    .single();
  if (inserted.error) {
    // Two saves at once picked the same number: try once more with the next one.
    if (inserted.error.code === "23505" && input.retry !== false) {
      return addDraftVersion(supabase, userId, { ...input, retry: false });
    }
    return { ok: false, error: SAVE_FAILED };
  }

  const resetApproval = APPROVED_STATUSES.includes(draft.data.status);
  const updated = await supabase
    .from("drafts")
    .update({ current_version_id: inserted.data.id, ...(resetApproval ? { status: "draft" } : {}) })
    .eq("id", draft.data.id)
    .eq("user_id", userId);
  if (updated.error) return { ok: false, error: SAVE_FAILED };

  // Approval is tied to one version (AGENTS.md rule 2): a new version cancels any schedule
  // that hasn't started. The publish job also refuses versions that are no longer current.
  if (resetApproval) {
    await supabase
      .from("scheduled_posts")
      .update({ status: "cancelled" })
      .eq("draft_id", draft.data.id)
      .eq("user_id", userId)
      .eq("status", "scheduled");
  }

  return {
    ok: true,
    draft: { draftId: draft.data.id, versionId: inserted.data.id, version, network, title: draft.data.title },
  };
}

// Creates a draft with its first version.
export async function createDraft(
  supabase: Client,
  userId: string,
  input: {
    network: Network;
    content: string;
    title?: string;
    author: "user" | "agent";
    promptVersion?: string;
    conversationId?: string;
  },
): Promise<DraftWriteResult> {
  const content = input.content.trim();
  const problem = lengthProblem(input.network, content);
  if (problem) return { ok: false, error: problem };

  const title = (input.title?.trim() || titleFrom(content)).slice(0, 120);
  const created = await supabase
    .from("drafts")
    .insert({ user_id: userId, network: input.network, title, conversation_id: input.conversationId ?? null })
    .select("id")
    .single();
  if (created.error) return { ok: false, error: SAVE_FAILED };

  const result = await addDraftVersion(supabase, userId, {
    draftId: created.data.id,
    content,
    author: input.author,
    promptVersion: input.promptVersion,
  });
  if (!result.ok) {
    // Don't leave an empty draft behind.
    await supabase.from("drafts").delete().eq("id", created.data.id).eq("user_id", userId);
  }
  return result;
}
