import { safeValidateUIMessages } from "ai";
import { CHAT_TOOL_SCHEMAS } from "@/lib/ai/tools/chat-tools";
import type { ChatUIMessage } from "./types";

// Checks messages against the AI SDK's message format and our tool schemas. Each message
// is checked on its own, and any that fail are dropped, so one bad row can't break a chat.
export async function parseChatMessages(raw: unknown[]): Promise<ChatUIMessage[]> {
  const checked = await Promise.all(
    raw.map((message) => safeValidateUIMessages<ChatUIMessage>({ messages: [message], tools: CHAT_TOOL_SCHEMAS })),
  );
  return checked.flatMap((result) => (result.success ? result.data : []));
}
