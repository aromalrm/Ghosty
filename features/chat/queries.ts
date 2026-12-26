import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getCurrentUser } from "@/lib/auth/current-user";
import type { Database } from "@/lib/db/database.types";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import type { ChatUIMessage } from "./types";
import { parseChatMessages } from "./validate";

// Reads for chat. Pages call these inside <Suspense>; the API route uses loadMessages.

export async function listMyConversations(limit = 20) {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("id, title, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error("We couldn't load your chats.");
  return data;
}

export async function getMyConversation(id: string) {
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("conversations")
    .select("id, title")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error("We couldn't load this chat.");
  if (!data) return null;
  return { ...data, messages: await loadMessages(supabase, user.id, id) };
}

// Stored messages in order, each checked against the message format and tool schemas.
export async function loadMessages(
  supabase: SupabaseClient<Database>,
  userId: string,
  conversationId: string,
): Promise<ChatUIMessage[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("ui_message_id, role, parts")
    .eq("conversation_id", conversationId)
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw new Error("We couldn't load this chat.");

  return parseChatMessages(data.map((row) => ({ id: row.ui_message_id, role: row.role, parts: row.parts })));
}
