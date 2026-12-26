import "server-only";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { isValidTimeZone } from "@/lib/time";
import { NETWORKS, type Network } from "@/features/drafts/rules";

// Reads for scheduling and the calendar. Call inside <Suspense>.

export async function getMyTimezone() {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.from("profiles").select("timezone").eq("user_id", user.id).maybeSingle();
  const zone = data?.timezone ?? "UTC";
  return isValidTimeZone(zone) ? zone : "UTC";
}

export type MyAccount = { id: string; network: Network; displayName: string; status: string; expiresAt: string | null };

export async function listMyAccounts(): Promise<MyAccount[]> {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("social_accounts")
    .select("id, network, display_name, status, expires_at")
    .eq("user_id", user.id);
  if (error) throw new Error("We couldn't load your accounts.");
  return data.flatMap((row) => {
    const network = NETWORKS.find((item) => item === row.network);
    return network ? [{ id: row.id, network, displayName: row.display_name, status: row.status, expiresAt: row.expires_at }] : [];
  });
}

// The latest approval for a draft that still matters: waiting, posting, posted or unclear.
export async function getDraftSchedule(draftId: string) {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("scheduled_posts")
    .select("id, status, run_at, error, external_url, published_at, draft_version_id")
    .eq("user_id", user.id)
    .eq("draft_id", draftId)
    .in("status", ["scheduled", "publishing", "needs_check", "published", "failed"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("We couldn't load this post's schedule.");
  return data;
}

export type CalendarItem = {
  id: string;
  draftId: string;
  network: Network;
  status: string;
  at: string;
  title: string;
};

// Posts scheduled or published between two instants (UTC), oldest first.
export async function listMyCalendar(from: Date, to: Date): Promise<CalendarItem[]> {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("scheduled_posts")
    .select("id, draft_id, network, status, run_at, published_at, drafts(title)")
    .eq("user_id", user.id)
    .in("status", ["scheduled", "publishing", "needs_check", "published", "failed"])
    .gte("run_at", from.toISOString())
    .lt("run_at", to.toISOString())
    .order("run_at", { ascending: true });
  if (error) throw new Error("We couldn't load your calendar.");
  return data.flatMap((row) => {
    const network = NETWORKS.find((item) => item === row.network);
    if (!network) return [];
    return [
      {
        id: row.id,
        draftId: row.draft_id,
        network,
        status: row.status,
        at: row.published_at ?? row.run_at,
        title: row.drafts?.title ?? "Untitled draft",
      },
    ];
  });
}
