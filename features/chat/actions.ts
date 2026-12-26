"use server";

import { generateId } from "ai";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/current-user";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { MAX_MESSAGE_LENGTH } from "./types";

export type StartChatState = { error?: string };

const firstMessageSchema = z
  .string({ error: "Write something first." })
  .trim()
  .min(1, "Write something first.")
  .max(MAX_MESSAGE_LENGTH, "That's too long for one message. Split it in two.");

// A chat's title is the start of its first message.
function titleFrom(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length > 60 ? `${clean.slice(0, 57).trimEnd()}…` : clean;
}

// Starts a chat from the Today screen. The first message is saved here, and the chat page
// asks for the reply as soon as it opens, so the text never travels in a URL.
export async function startConversation(_previous: StartChatState, formData: FormData): Promise<StartChatState> {
  const parsed = firstMessageSchema.safeParse(formData.get("message"));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Write something first." };

  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  const conversation = await supabase
    .from("conversations")
    .insert({ user_id: user.id, title: titleFrom(parsed.data) })
    .select("id")
    .single();
  if (conversation.error) return { error: "We couldn't start a chat. Try again in a minute." };

  const message = await supabase.from("messages").insert({
    user_id: user.id,
    conversation_id: conversation.data.id,
    ui_message_id: generateId(),
    role: "user",
    parts: [{ type: "text", text: parsed.data }],
  });
  if (message.error) {
    await supabase.from("conversations").delete().eq("id", conversation.data.id).eq("user_id", user.id);
    return { error: "We couldn't start a chat. Try again in a minute." };
  }

  redirect(`/chat/${conversation.data.id}`);
}

export async function deleteConversation(formData: FormData) {
  const id = z.uuid().safeParse(formData.get("id"));
  if (!id.success) return;
  const user = await getCurrentUser();
  const supabase = await createSupabaseServerClient();
  await supabase.from("conversations").delete().eq("id", id.data).eq("user_id", user.id);
  revalidatePath("/chat");
  redirect("/chat");
}
