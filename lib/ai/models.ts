// The only place model IDs live (AGENTS.md).
export const MODELS = {
  // Drafting and chat (M2).
  writer: "claude-sonnet-5-6",
  // Weekly review and harder reasoning (M4).
  strategist: "claude-opus-5-6",
  // Reads past posts and writes the voice profile (M1).
  voice: "claude-opus-5-6",
  // Cheap classification and extraction.
  fast: "claude-haiku-5-5",
} as const;

export type ModelRole = keyof typeof MODELS;
export type ModelId = (typeof MODELS)[ModelRole];

// US dollars per million tokens, from Anthropic's price list (checked 26 December 2026).
// Hidden thinking is billed as output tokens.
export const PRICES_PER_MILLION_TOKENS: Record<ModelId, { input: number; output: number }> = {
  "claude-opus-5-6": { input: 4, output: 20 },
  "claude-sonnet-5-6": { input: 2, output: 10 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5 },
};
