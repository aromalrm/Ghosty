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
import { previewChatModel } from "@/lib/preview/chat-model";
import { isUiPreview, PREVIEW_USER } from "@/lib/preview/mode";

// Streams one reply from the head of content. The browser sends only its newest message;
// the history comes from the database, so a client can't rewrite what was said before.

// A reply with several tool steps can take a while.
export const maxDuration = 300;

// Users send text only: no files or other part types the model would read.
const bodySchema = z.object({
  id: z.uuid(),
  message: z.object({
    id: z.string().min(1).max(128),
    role: z.literal("user"),
    parts: z.array(z.object({ type: z.literal("text"), text: z.string().min(1) })).min(1).max(20),
  }),
});

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

function textLength(message: ChatUIMessage) {
  return message.parts.reduce((total, part) => total + (part.type === "text" ? part.text.length : 0), 0);
}

// A reply that was stopped mid tool call leaves tool parts with no result. Saving those
// would break every later request in the chat, so only finished tool parts are kept.
function finishedParts(message: ChatUIMessage) {
  return message.parts.filter(
    (part) =>
      !part.type.startsWith("tool-") ||
      !("state" in part) ||
      part.state === "output-available" ||
      part.state === "output-error",
  );
}

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const preview = isUiPreview();
  const signedInId = preview ? PREVIEW_USER.id : (await supabase.auth.getClaims()).data?.claims.sub;
  if (!signedInId) return jsonError(401, "Sign in to chat.");
  const userId: string = signedInId;

  if (!preview && !process.env.ANTHROPIC_API_KEY) {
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
  // In the design preview a chat can be missing from this server's copy of the sample data;
  // reply anyway rather than show an error.
  if (!conversation.data && !preview) return jsonError(404, "That chat doesn't exist.");

  if (!(await hasUsageLeft(supabase, userId, "chat"))) {
    return jsonError(429, "You've reached today's chat limit. It resets within 24 hours.");
  }

  // The first message of a chat is already saved by startConversation; the client then
  // resends it to ask for the reply, so it isn't added twice. Any other reused id is
  // refused, so a request can't overwrite earlier messages.
  const stored = await loadMessages(supabase, userId, conversationId);
  const reusedIndex = stored.findIndex((message) => message.id === incoming.id);
  if (reusedIndex !== -1 && (reusedIndex !== stored.length - 1 || stored[reusedIndex]?.role !== "user")) {
    return jsonError(409, "That message was already sent. Reload the chat and try again.");
  }
  const previous = reusedIndex === -1 ? stored : stored.slice(0, -1);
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
  const settings = chatAgentSettings({
    brain,
    deps: supabaseToolDeps(supabase, userId, conversationId),
    ...(preview ? { model: previewChatModel() } : {}),
  });

  // Every reply counts toward the daily limit and is costed, including ones that were
  // stopped or failed part way: the tokens used so far are still billed.
  let usage = { inputTokens: 0, outputTokens: 0 };
  let usageRecorded = false;
  async function recordOnce(next: { inputTokens: number; outputTokens: number }) {
    if (usageRecorded) return;
    usageRecorded = true;
    usage = next;
    await recordUsage(supabase, userId, { kind: "chat", model: CHAT_MODEL, ...next });
  }

  const result = streamText({
    ...settings,
    messages: await convertToModelMessages(messages, { ignoreIncompleteToolCalls: true }),
    abortSignal: request.signal,
    onEnd: (event) =>
      recordOnce({ inputTokens: event.usage.inputTokens ?? 0, outputTokens: event.usage.outputTokens ?? 0 }),
    onAbort: ({ steps }) =>
      recordOnce({
        inputTokens: steps.reduce((total, step) => total + (step.usage.inputTokens ?? 0), 0),
        outputTokens: steps.reduce((total, step) => total + (step.usage.outputTokens ?? 0), 0),
      }),
    // Log only the error's name: never message text or drafts (AGENTS.md rule 5).
    onError: async ({ error }) => {
      console.error("chat stream failed", error instanceof Error ? error.name : "unknown");
      await recordOnce({ inputTokens: 0, outputTokens: 0 });
    },
  });

  const knownIds = new Set(messages.map((message) => message.id));

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: messages,
      generateMessageId: createIdGenerator({ prefix: "msg", size: 16 }),
      onError: () => "Something went wrong while I was writing. Try again in a minute.",
      onEnd: async ({ messages: finished }) => {
        const rows = finished
          .filter((message) => message.role === "assistant" && !knownIds.has(message.id))
          .map((message) => ({ id: message.id, parts: finishedParts(message) }))
          .filter((message) => message.parts.length > 0)
          .map((message) => ({
            user_id: userId,
            conversation_id: conversationId,
            ui_message_id: message.id,
            role: "assistant",
            parts: toJson(message.parts),
            token_usage: usage,
          }));
        if (rows.length === 0) return;
        const saved = await supabase.from("messages").upsert(rows, { onConflict: "conversation_id,ui_message_id" });
        if (saved.error) console.error("chat reply not saved", saved.error.code);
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
