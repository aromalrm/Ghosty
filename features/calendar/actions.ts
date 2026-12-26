"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { isLiveMode } from "@/lib/social";
import { isValidTimeZone, zonedTimeToUtc } from "@/lib/time";
import { containsUrl, isLocked, lengthProblem, NETWORKS } from "@/features/drafts/rules";

// Approval happens only here, from a signed-in user's click (AGENTS.md rule 1). The agent
// has no tool that reaches this code.

export type ApproveState = { error?: string; scheduledFor?: string };

const approveSchema = z.object({
  draftId: z.uuid(),
  runAt: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, "Pick a date and time."),
  linkCostOk: z.literal("on").optional(),
});

const MIN_LEAD_MS = 2 * 60 * 1000;
const MAX_LEAD_MS = 365 * 24 * 60 * 60 * 1000;

export async function approveDraft(_prev: ApproveState, formData: FormData): Promise<ApproveState> {
  const parsed = approveSchema.safeParse({
    draftId: formData.get("draftId"),
    runAt: formData.get("runAt"),
    linkCostOk: formData.get("linkCostOk") ?? undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Pick a date and time." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();

  const profile = await supabase.from("profiles").select("timezone").eq("user_id", user.id).maybeSingle();
  const zone = profile.data?.timezone && isValidTimeZone(profile.data.timezone) ? profile.data.timezone : "UTC";
  const runAt = zonedTimeToUtc(parsed.data.runAt, zone);
  if (!runAt) return { error: "Pick a date and time." };
  const lead = runAt.getTime() - Date.now();
  if (lead < MIN_LEAD_MS) return { error: "Pick a time at least a few minutes from now." };
  if (lead > MAX_LEAD_MS) return { error: "Pick a time within the next year." };

  const draft = await supabase
    .from("drafts")
    .select("id, network, status, current_version_id")
    .eq("id", parsed.data.draftId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (draft.error || !draft.data || !draft.data.current_version_id) return { error: "That draft doesn't exist." };
  if (isLocked(draft.data.status)) return { error: "This post may already be live, so it can't be scheduled again." };
  const network = NETWORKS.find((item) => item === draft.data?.network);
  if (!network) return { error: "That draft doesn't exist." };

  const version = await supabase
    .from("draft_versions")
    .select("content")
    .eq("id", draft.data.current_version_id)
    .eq("user_id", user.id)
    .single();
  if (version.error) return { error: "That draft doesn't exist." };
  const problem = lengthProblem(network, version.data.content);
  if (problem) return { error: problem };
  if (network === "x" && containsUrl(version.data.content) && !parsed.data.linkCostOk) {
    return { error: "Confirm the link cost first, or take the link out." };
  }

  const account = await supabase
    .from("social_accounts")
    .select("id, status")
    .eq("user_id", user.id)
    .eq("network", network)
    .maybeSingle();
  if (isLiveMode() && (!account.data || account.data.status !== "active")) {
    return { error: `Connect your ${network === "x" ? "X" : "LinkedIn"} account first, on the Calendar page.` };
  }

  // Re-approving replaces the waiting schedule.
  await supabase
    .from("scheduled_posts")
    .update({ status: "cancelled" })
    .eq("draft_id", draft.data.id)
    .eq("user_id", user.id)
    .eq("status", "scheduled");

  const inserted = await supabase.from("scheduled_posts").insert({
    user_id: user.id,
    draft_id: draft.data.id,
    draft_version_id: draft.data.current_version_id,
    network,
    social_account_id: account.data?.id ?? null,
    run_at: runAt.toISOString(),
  });
  if (inserted.error) {
    // Any schedule replaced above is gone, so the draft is back to a plain draft.
    await supabase.from("drafts").update({ status: "draft" }).eq("id", draft.data.id).eq("user_id", user.id).eq("status", "scheduled");
    if (inserted.error.code === "23505") return { error: "This post is already going out or waiting for you to check it." };
    // The insert policy refuses a version that is no longer current.
    return { error: "The draft changed while you were approving it. Look it over and approve again." };
  }

  await supabase.from("drafts").update({ status: "scheduled" }).eq("id", draft.data.id).eq("user_id", user.id);
  revalidatePath(`/drafts/${draft.data.id}`);
  revalidatePath("/calendar");
  return { scheduledFor: runAt.toISOString() };
}

const idSchema = z.uuid();

export async function cancelSchedule(formData: FormData) {
  const id = idSchema.safeParse(formData.get("scheduledPostId"));
  if (!id.success) return;
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const cancelled = await supabase
    .from("scheduled_posts")
    .update({ status: "cancelled" })
    .eq("id", id.data)
    .eq("user_id", user.id)
    .eq("status", "scheduled")
    .select("draft_id")
    .maybeSingle();
  if (cancelled.data) {
    await supabase.from("drafts").update({ status: "draft" }).eq("id", cancelled.data.draft_id).eq("user_id", user.id);
    revalidatePath(`/drafts/${cancelled.data.draft_id}`);
  }
  revalidatePath("/calendar");
}

export async function resolveNeedsCheck(formData: FormData) {
  const id = idSchema.safeParse(formData.get("scheduledPostId"));
  const wentOut = formData.get("wentOut");
  if (!id.success || (wentOut !== "yes" && wentOut !== "no")) return;
  await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  await supabase.rpc("resolve_needs_check", { p_scheduled_post_id: id.data, p_went_out: wentOut === "yes" });
  const draftId = z.uuid().safeParse(formData.get("draftId"));
  if (draftId.success) revalidatePath(`/drafts/${draftId.data}`);
  revalidatePath("/calendar");
}

export async function disconnectAccount(formData: FormData) {
  const id = idSchema.safeParse(formData.get("accountId"));
  if (!id.success) return;
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  // The tokens row goes with it (on delete cascade).
  await supabase.from("social_accounts").delete().eq("id", id.data).eq("user_id", user.id);
  revalidatePath("/calendar");
}
