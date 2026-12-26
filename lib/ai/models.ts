// The only place model IDs live (AGENTS.md). Nothing calls a model yet; chat arrives in M2.
export const MODELS = {
  // Drafting and chat.
  writer: "claude-sonnet-5-6",
  // Weekly review and harder reasoning.
  strategist: "claude-opus-5-6",
  // Cheap classification and extraction.
  fast: "claude-haiku-5-5",
} as const;

export type ModelRole = keyof typeof MODELS;
