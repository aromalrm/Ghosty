import { anthropic, type AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import { isStepCount, type LanguageModel } from "ai";
import { buildChatInstructions, type Brain } from "./prompts/chat";
import { MODELS } from "./models";
import { createChatTools, type ChatToolDeps } from "./tools/chat-tools";

// The head of content's settings for one reply, shared by the chat route and the evals,
// so evals test exactly what users get.

export const CHAT_MODEL = MODELS.writer;

// At most this many model steps (tool calls plus the final answer) per reply.
const MAX_STEPS = 6;

export function chatAgentSettings(input: { brain: Brain; deps: ChatToolDeps; model?: LanguageModel; now?: Date }) {
  return {
    model: input.model ?? anthropic(CHAT_MODEL),
    instructions: buildChatInstructions(input.brain, input.now),
    tools: createChatTools(input.deps),
    stopWhen: isStepCount(MAX_STEPS),
    maxOutputTokens: 8000,
    providerOptions: {
      anthropic: {
        // Medium is this model's default; set it so a change is a decision, not a surprise.
        effort: "medium",
        // If a safety classifier declines a request, Anthropic retries it on another model.
        fallbacks: "default",
      } satisfies AnthropicLanguageModelOptions,
    },
  };
}
