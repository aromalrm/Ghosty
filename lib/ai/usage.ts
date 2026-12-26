import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db/database.types";
import { PRICES_PER_MILLION_TOKENS, type ModelId } from "./models";

// Every AI call is recorded in usage_events (AGENTS.md), and per-user limits are counted
// from those rows. These helpers take the caller's user-scoped client, so RLS applies.

export type UsageKind = "voice_profile" | "chat" | "weekly_review";

// How many calls of each kind one user may make in 24 hours.
export const DAILY_LIMITS: Record<UsageKind, number> = {
  voice_profile: 10,
  // One per chat reply, however many tool steps it takes.
  chat: 200,
  weekly_review: 10,
};

export type TokenUsage = { inputTokens: number; outputTokens: number };

export function costUsd(model: ModelId, usage: TokenUsage) {
  const price = PRICES_PER_MILLION_TOKENS[model];
  const cost = (usage.inputTokens * price.input + usage.outputTokens * price.output) / 1_000_000;
  // usage_events.cost_usd keeps six decimal places.
  return Math.round(cost * 1_000_000) / 1_000_000;
}

type Client = SupabaseClient<Database>;

export async function recordUsage(
  supabase: Client,
  userId: string,
  event: { kind: UsageKind; model: ModelId } & TokenUsage,
) {
  const { error } = await supabase.from("usage_events").insert({
    user_id: userId,
    kind: event.kind,
    model: event.model,
    input_tokens: event.inputTokens,
    output_tokens: event.outputTokens,
    cost_usd: costUsd(event.model, event),
  });
  // Never throw here: the call has already run, and its result matters more than the log line.
  if (error) console.error("recordUsage failed", error.code);
  return !error;
}

// True when the user still has calls of this kind left today.
export async function hasUsageLeft(supabase: Client, userId: string, kind: UsageKind) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count, error } = await supabase
    .from("usage_events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("kind", kind)
    .gte("created_at", since);
  if (error) throw new Error("Couldn't check AI usage.");
  return (count ?? 0) < DAILY_LIMITS[kind];
}

export const USAGE_LABELS: Record<UsageKind, string> = {
  chat: "Chat replies",
  voice_profile: "Voice profile rewrites",
  weekly_review: "Weekly reviews",
};

// How many calls of each kind the user made in the last 24 hours, for the limits panel.
export async function usageToday(supabase: Client, userId: string) {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const kinds = Object.keys(DAILY_LIMITS) as UsageKind[];
  const counts = await Promise.all(
    kinds.map(async (kind) => {
      const { count, error } = await supabase
        .from("usage_events")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("kind", kind)
        .gte("created_at", since);
      if (error) throw new Error("Couldn't check AI usage.");
      return { kind, label: USAGE_LABELS[kind], used: count ?? 0, limit: DAILY_LIMITS[kind] };
    }),
  );
  return counts;
}
