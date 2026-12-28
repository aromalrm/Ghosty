import "server-only";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { NETWORKS, type Network } from "./rules";

// Reads for the drafts screens. They use the user-scoped client and filter by the
// signed-in user. They read cookies: call them inside <Suspense>.

function toNetwork(value: string): Network {
  return NETWORKS.find((network) => network === value) ?? "linkedin";
}

const PREVIEW_LENGTH = 220;

// The user's drafts, newest first, each with the start of its current version for the list.
// Pass `statuses` to get only drafts in those statuses (the filter runs in the database, so
// an old draft still shows up under its tab).
export async function listMyDrafts(limit = 50, statuses?: readonly string[]) {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("drafts")
    .select("id, title, network, status, updated_at, current_version_id")
    .eq("user_id", user.id);
  if (statuses) query = query.in("status", [...statuses]);
  const { data, error } = await query.order("updated_at", { ascending: false }).limit(limit);
  if (error) throw new Error("We couldn't load your drafts.");

  const versionIds = data.flatMap((draft) => (draft.current_version_id ? [draft.current_version_id] : []));
  const versions =
    versionIds.length > 0
      ? await supabase.from("draft_versions").select("id, content").eq("user_id", user.id).in("id", versionIds)
      : { data: [], error: null };
  if (versions.error) throw new Error("We couldn't load your drafts.");
  const previews = new Map((versions.data ?? []).map((version) => [version.id, version.content.slice(0, PREVIEW_LENGTH)]));

  return data.map((draft) => ({
    id: draft.id,
    title: draft.title,
    status: draft.status,
    updated_at: draft.updated_at,
    network: toNetwork(draft.network),
    preview: draft.current_version_id ? (previews.get(draft.current_version_id) ?? "") : "",
  }));
}

// How many drafts the user has in each status, across all of them, for the tab counts.
// Reads only the status column, so it stays small.
export async function countMyDraftsByStatus() {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("drafts").select("status").eq("user_id", user.id);
  if (error) throw new Error("We couldn't load your drafts.");
  const counts = new Map<string, number>();
  for (const row of data) counts.set(row.status, (counts.get(row.status) ?? 0) + 1);
  return counts;
}

export async function getMyDraft(id: string) {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const [draft, versions] = await Promise.all([
    supabase
      .from("drafts")
      .select("id, title, network, status, current_version_id, conversation_id, updated_at")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("draft_versions")
      .select("id, version, content, author, created_at")
      .eq("draft_id", id)
      .eq("user_id", user.id)
      .order("version", { ascending: false }),
  ]);
  if (draft.error || versions.error) throw new Error("We couldn't load this draft.");
  const row = draft.data;
  if (!row) return null;

  const current = versions.data.find((version) => version.id === row.current_version_id) ?? versions.data[0];
  return { ...row, network: toNetwork(row.network), current: current ?? null, versions: versions.data };
}
