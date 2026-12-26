import "server-only";
import { anthropic, type AnthropicLanguageModelOptions } from "@ai-sdk/anthropic";
import { generateText, NoObjectGeneratedError, Output, type LanguageModel } from "ai";
import { z } from "zod";
import { numbersNotInFacts, type ReviewFacts } from "@/features/results/facts";
import { MODELS } from "./models";
import type { Brain } from "./prompts/chat";
import { buildWeeklyReviewPrompt, WEEKLY_REVIEW_PROMPT_VERSION, WEEKLY_REVIEW_SYSTEM } from "./prompts/weekly-review";
import type { TokenUsage } from "./usage";

export const WEEKLY_REVIEW_MODEL = MODELS.strategist;

const point = z.object({ post: z.string(), why: z.string() });
const modelOutputSchema = z.object({
  summary: z.string(),
  worked: z.array(point),
  didnt_work: z.array(point),
  ideas: z.array(z.object({ idea: z.string(), why: z.string() })),
});

export const weeklyReviewSchema = z.object({
  summary: z.string().min(1).max(1200),
  worked: z.array(z.object({ post: z.string(), why: z.string().min(1).max(500) })).max(3),
  didntWork: z.array(z.object({ post: z.string(), why: z.string().min(1).max(500) })).max(3),
  ideas: z.array(z.object({ idea: z.string().min(1).max(300), why: z.string().min(1).max(500) })).length(3),
});
export type WeeklyReview = z.infer<typeof weeklyReviewSchema>;

export type WeeklyReviewResult =
  | { status: "ok"; review: WeeklyReview; promptVersion: string; usage: TokenUsage[] }
  | { status: "refused" | "failed"; usage: TokenUsage[] };

// Checks a model answer against the facts. Returns the cleaned review, or what was wrong.
export function checkReview(output: z.infer<typeof modelOutputSchema>, facts: ReviewFacts): { review: WeeklyReview } | { problem: string } {
  const refs = new Set(facts.posts.map((post) => post.ref));
  const clean = (text: string, max: number) => text.trim().slice(0, max);
  const points = (items: { post: string; why: string }[]) =>
    items.slice(0, 3).map((item) => ({ post: item.post.trim().toUpperCase(), why: clean(item.why, 500) }));
  const parsed = weeklyReviewSchema.safeParse({
    summary: clean(output.summary, 1200),
    worked: points(output.worked),
    didntWork: points(output.didnt_work),
    ideas: output.ideas.slice(0, 3).map((idea) => ({ idea: clean(idea.idea, 300), why: clean(idea.why, 500) })),
  });
  if (!parsed.success) return { problem: "It must have a summary and exactly 3 ideas." };
  const review = parsed.data;

  const unknownRef = [...review.worked, ...review.didntWork].find((item) => !refs.has(item.post));
  if (unknownRef) return { problem: `${unknownRef.post} is not one of the posts. Use only the refs given.` };

  const results = [review.summary, ...review.worked.map((item) => item.why), ...review.didntWork.map((item) => item.why)].join("\n");
  const ideas = review.ideas.map((idea) => `${idea.idea}\n${idea.why}`).join("\n");
  const invented = [...numbersNotInFacts(results, facts), ...numbersNotInFacts(ideas, facts, true)];
  if (invented.length > 0) return { problem: `It used numbers that aren't in the results (${invented.slice(0, 5).join(", ")}).` };
  return { review };
}

function tokenUsage(usage: { inputTokens?: number; outputTokens?: number } | undefined): TokenUsage {
  return { inputTokens: usage?.inputTokens ?? 0, outputTokens: usage?.outputTokens ?? 0 };
}

// Up to two attempts: a review that breaks a rule is rewritten once with the reason.
export async function generateWeeklyReview(
  facts: ReviewFacts,
  brain: Pick<Brain, "role" | "audience" | "goals">,
  model: LanguageModel = anthropic(WEEKLY_REVIEW_MODEL),
): Promise<WeeklyReviewResult> {
  const usage: TokenUsage[] = [];
  let feedback: string | undefined;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const result = await generateText({
        model,
        system: WEEKLY_REVIEW_SYSTEM,
        prompt: buildWeeklyReviewPrompt(facts, brain, feedback),
        output: Output.object({ schema: modelOutputSchema }),
        maxOutputTokens: 8000,
        providerOptions: {
          anthropic: {
            effort: "medium",
            fallbacks: "default",
          } satisfies AnthropicLanguageModelOptions,
        },
      });
      usage.push(tokenUsage(result.usage));
      if (result.finishReason === "content-filter") return { status: "refused", usage };
      if (result.finishReason !== "stop") continue;

      const checked = checkReview(result.output, facts);
      if ("review" in checked) return { status: "ok", review: checked.review, promptVersion: WEEKLY_REVIEW_PROMPT_VERSION, usage };
      feedback = checked.problem;
    } catch (error) {
      if (NoObjectGeneratedError.isInstance(error)) {
        usage.push(tokenUsage(error.usage));
        continue;
      }
      console.error("Weekly review call failed:", error instanceof Error ? error.name : "unknown error");
      return { status: "failed", usage };
    }
  }
  return { status: "failed", usage };
}
