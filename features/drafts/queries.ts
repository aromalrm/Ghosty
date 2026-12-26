import "server-only";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { NETWORKS, type Network } from "./rules";

// Reads for the drafts screens. They use the user-scoped client and filter by the
// signed-in user. They read cookies: call them inside <Suspense>.

function toNetwork(value: string): Network {
  return NETWORKS.find((network) => network === value) ?? "linkedin";
}

export async function listMyDrafts(limit = 50) {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("drafts")
    .select("id, title, network, status, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("We couldn't load your drafts.");
  return data.map((draft) => ({ ...draft, network: toNetwork(draft.network) }));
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
