import type { InferUITools, UIMessage } from "ai";
import type { ChatTools } from "@/lib/ai/tools/chat-tools";

// A chat message as the browser and the database see it: the AI SDK's UI message format,
// typed with our tools so tool results render with the right shape.
export type ChatUIMessage = UIMessage<never, never, InferUITools<ChatTools>>;

// The most text one message may carry. Long pastes (a post, an email) fit comfortably.
export const MAX_MESSAGE_LENGTH = 20_000;
