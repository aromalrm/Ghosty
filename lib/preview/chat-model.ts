import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";

// The chat's model in the design preview: it streams the same short reply every time, so
// the chat screen can be checked without the AI key or any cost.
const REPLY =
  "This is the design preview, so I'm not connected to the AI yet. Once the key is in, I'll ask about your idea, push back if it's weak, and write a draft in your voice for you to approve.";

export function previewChatModel() {
  const words = REPLY.split(/(?<= )/);
  return new MockLanguageModelV4({
    doStream: async () => ({
      stream: simulateReadableStream({
        initialDelayInMs: 300,
        chunkDelayInMs: 40,
        chunks: [
          { type: "text-start", id: "preview" },
          ...words.map((delta) => ({ type: "text-delta" as const, id: "preview", delta })),
          { type: "text-end", id: "preview" },
          {
            type: "finish",
            finishReason: { unified: "stop", raw: undefined },
            usage: {
              inputTokens: { total: 0, noCache: 0, cacheRead: undefined, cacheWrite: undefined },
              outputTokens: { total: 0, text: 0, reasoning: undefined },
            },
          },
        ],
      }),
    }),
  });
}
