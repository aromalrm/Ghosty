import { convertToModelMessages, createIdGenerator, createUIMessageStreamResponse, streamText, toUIMessageStream } from "ai";
import { z } from "zod";
import { CHAT_MODEL, chatAgentSettings } from "@/lib/ai/agent";
import { supabaseToolDeps } from "@/lib/ai/tools/supabase-deps";
import { hasUsageLeft, recordUsage } from "@/lib/ai/usage";
import { toJson } from "@/lib/db/json";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { loadBrain } from "@/features/brain/load-brain";
import { loadMessages } from "@/features/chat/queries";
import { MAX_MESSAGE_LENGTH, type ChatUIMessage } from "@/features/chat/types";
import { parseChatMessages } from "@/features/chat/validate";

// Streams one reply from the head of content. The browser sends only its newest message;
// the history comes from the database, so a client can't rewrite what was said before.

// A reply with several tool steps can take a while.
export const maxDuration = 300;

const bodySchema = z.object({
  id: z.uuid(),
  message: z.object({ id: z.string().min(1).max(128), role: z.literal("user"), parts: z.array(z.unknown()).min(1).max(20) }),
});

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

function textLength(message: ChatUIMessage) {
  return message.parts.reduce((total, part) => total + (part.type === "text" ? part.text.length : 0), 0);
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims.sub;
  if (!userId) return jsonError(401, "Sign in to chat.");

  if (!process.env.ANTHROPIC_API_KEY) {
    return jsonError(503, "Chat isn't switched on here yet. Your messages are saved.");
  }

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return jsonError(400, "That message couldn't be read.");
  const [incoming] = await parseChatMessages([body.data.message]);
  if (!incoming) return jsonError(400, "That message couldn't be read.");
  if (textLength(incoming) > MAX_MESSAGE_LENGTH) return jsonError(400, "That's too long for one message.");

  const conversationId = body.data.id;
  const conversation = await supabase
    .from("conversations")
    .select("id")
    .eq("id", conversationId)
    .eq("user_id", userId)
    .maybeSingle();
  if (conversation.error) return jsonError(500, "We couldn't load this chat.");
  if (!conversation.data) return jsonError(404, "That chat doesn't exist.");

  if (!(await hasUsageLeft(supabase, userId, "chat"))) {
    return jsonError(429, "You've reached today's chat limit. It resets within 24 hours.");
  }

  // The first message of a chat is already saved by startConversation; the client then
  // resends it to ask for the reply, so it isn't added twice.
  const previous = (await loadMessages(supabase, userId, conversationId)).filter((m) => m.id !== incoming.id);
  const messages = [...previous, incoming];

  const saved = await supabase.from("messages").upsert(
    {
      user_id: userId,
      conversation_id: conversationId,
      ui_message_id: incoming.id,
      role: "user",
      parts: toJson(incoming.parts),
    },
    { onConflict: "conversation_id,ui_message_id" },
  );
  if (saved.error) return jsonError(500, "We couldn't save your message.");

  const brain = await loadBrain(supabase, userId);
  const settings = chatAgentSettings({ brain, deps: supabaseToolDeps(supabase, userId, conversationId) });

  let usage = { inputTokens: 0, outputTokens: 0 };
  const result = streamText({
    ...settings,
    messages: await convertToModelMessages(messages),
    onEnd: async (event) => {
      usage = { inputTokens: event.usage.inputTokens ?? 0, outputTokens: event.usage.outputTokens ?? 0 };
      await recordUsage(supabase, userId, { kind: "chat", model: CHAT_MODEL, ...usage });
    },
    // Log only the error's name: never message text or drafts (AGENTS.md rule 5).
    onError: ({ error }) => console.error("chat stream failed", error instanceof Error ? error.name : "unknown"),
  });

  const knownIds = new Set(messages.map((message) => message.id));

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      generateMessageId: createIdGenerator({ prefix: "msg", size: 16 }),
      onError: () => "Something went wrong while I was writing. Try again in a minute.",
      onEnd: async ({ messages: finished }) => {
        const replies = finished.filter((message) => message.role === "assistant" && !knownIds.has(message.id));
        if (replies.length === 0) return;
        const rows = replies.map((message) => ({
          user_id: userId,
          conversation_id: conversationId,
          ui_message_id: message.id,
          role: "assistant",
          parts: toJson(message.parts),
          token_usage: usage,
        }));
        const stored = await supabase.from("messages").upsert(rows, { onConflict: "conversation_id,ui_message_id" });
        if (stored.error) console.error("chat reply not saved", stored.error.code);
        // Bump the chat to the top of the list.
        await supabase
          .from("conversations")
          .update({ updated_at: new Date().toISOString() })
          .eq("id", conversationId)
          .eq("user_id", userId);
      },
    }),
  });
}
