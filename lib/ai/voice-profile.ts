import "server-only";
import { anthropic, type AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import { generateText, NoObjectGeneratedError, Output, type LanguageModel } from "ai";
import { z } from "zod";
import { MODELS } from "./models";
import {
  buildVoiceProfilePrompt,
  VOICE_PROFILE_PROMPT_VERSION,
  VOICE_PROFILE_SYSTEM,
  type VoiceProfileInput,
} from "./prompts/voice-profile";
import type { TokenUsage } from "./usage";

// What the model is asked to return. Array lengths are checked after the call, because
// structured outputs don't enforce them.
const modelOutputSchema = z.object({
  summary: z.string(),
  rules: z.array(z.object({ text: z.string(), evidence: z.string() })),
  do_examples: z.array(z.string()),
  dont_examples: z.array(z.string()),
});

export type GeneratedVoiceProfile = {
  summary: string;
  rules: { text: string; evidence: string | null }[];
  doExamples: string[];
  dontExamples: string[];
  promptVersion: string;
};

export type VoiceProfileResult =
  | { status: "ok"; profile: GeneratedVoiceProfile; usage: TokenUsage[] }
  | { status: "refused" | "failed"; usage: TokenUsage[] };

function cleanList(items: string[], max: number, maxLength: number) {
  return items
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, max)
    .map((item) => item.slice(0, maxLength));
}

// Trim what the model wrote and keep it inside the limits the database and UI expect.
export function normaliseVoiceProfile(output: z.infer<typeof modelOutputSchema>): GeneratedVoiceProfile | null {
  const rules = output.rules
    .map((rule) => ({ text: rule.text.trim().slice(0, 300), evidence: rule.evidence.trim().slice(0, 300) || null }))
    .filter((rule) => rule.text.length > 0)
    .slice(0, 10);
  const summary = output.summary.trim().slice(0, 2000);
  if (!summary || rules.length === 0) return null;

  return {
    summary,
    rules,
    doExamples: cleanList(output.do_examples, 5, 300),
    dontExamples: cleanList(output.dont_examples, 5, 300),
    promptVersion: VOICE_PROFILE_PROMPT_VERSION,
  };
}

function tokenUsage(usage: { inputTokens?: number; outputTokens?: number } | undefined): TokenUsage {
  return { inputTokens: usage?.inputTokens ?? 0, outputTokens: usage?.outputTokens ?? 0 };
}

// One structured-output call. A response that fails the schema is retried once, as the
// API recommends; a safety refusal is not. Only error names are logged, never post text.
export async function generateVoiceProfile(
  input: VoiceProfileInput,
  model: LanguageModel = anthropic(MODELS.voice),
): Promise<VoiceProfileResult> {
  const usage: TokenUsage[] = [];

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const result = await generateText({
        model,
        system: VOICE_PROFILE_SYSTEM,
        prompt: buildVoiceProfilePrompt(input),
        output: Output.object({ schema: modelOutputSchema }),
        maxOutputTokens: 16_000,
        providerOptions: {
          anthropic: {
            // Start at medium (the default on Opus 5.6) and tune with evals.
            effort: "medium",
            // If a safety check declines, the API retries on a recommended fallback model.
            fallbacks: "default",
          } satisfies AnthropicLanguageModelOptions,
        },
      });
      usage.push(tokenUsage(result.usage));

      if (result.finishReason === "content-filter") return { status: "refused", usage };
      if (result.finishReason !== "stop") continue;

      const profile = normaliseVoiceProfile(result.output);
      if (profile) return { status: "ok", profile, usage };
    } catch (error) {
      if (NoObjectGeneratedError.isInstance(error)) {
        usage.push(tokenUsage(error.usage));
        continue;
      }
      console.error("Voice profile call failed:", error instanceof Error ? error.name : "unknown error");
      return { status: "failed", usage };
    }
  }

  return { status: "failed", usage };
}
