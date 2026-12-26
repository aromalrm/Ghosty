import { z } from "zod";
import { NETWORKS } from "@/features/drafts/rules";
import type { ResultRow } from "./data";

// The numbers a weekly review is written from. They are worked out here, in code, so the
// model only explains them: it refers to posts by `ref` ("P1") and the page shows each cited
// post's real figures next to its words. numbersNotInFacts then rejects any review that
// writes a number we didn't give it (PROJECT.md: "Review cites real numbers only").

const count = z.number().int().nonnegative().nullable();
const totalsSchema = z.object({
  posts: z.number().int(),
  withNumbers: z.number().int(),
  impressions: z.number(),
  likes: z.number(),
  comments: z.number(),
  shares: z.number(),
});

// Also used to check facts read back from weekly_reviews.
export const reviewFactsSchema = z.object({
  weekStart: z.string(),
  posts: z.array(
    z.object({
      ref: z.string(),
      network: z.enum(NETWORKS),
      title: z.string(),
      publishedAt: z.string(),
      impressions: count,
      likes: count,
      comments: count,
      shares: count,
      // (likes + comments + shares) / impressions, as a percentage with one decimal.
      engagementRate: z.number().nullable(),
    }),
  ),
  totals: totalsSchema,
  previousWeek: totalsSchema,
});

export type ReviewFacts = z.infer<typeof reviewFactsSchema>;
export type ReviewPost = ReviewFacts["posts"][number];
export type Totals = z.infer<typeof totalsSchema>;

function engagementRate(row: ResultRow) {
  if (!row.impressions) return null;
  const engaged = (row.likes ?? 0) + (row.comments ?? 0) + (row.shares ?? 0);
  return Math.round((engaged / row.impressions) * 1000) / 10;
}

function totals(rows: ResultRow[]): Totals {
  const measured = rows.filter((row) => row.measuredAt !== null);
  const sum = (pick: (row: ResultRow) => number | null) => measured.reduce((total, row) => total + (pick(row) ?? 0), 0);
  return {
    posts: rows.length,
    withNumbers: measured.length,
    impressions: sum((row) => row.impressions),
    likes: sum((row) => row.likes),
    comments: sum((row) => row.comments),
    shares: sum((row) => row.shares),
  };
}

export function buildReviewFacts(week: ResultRow[], previousWeek: ResultRow[], weekStart: string): ReviewFacts {
  const ordered = [...week].sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  return {
    weekStart,
    posts: ordered.map((row, index) => ({
      ref: `P${index + 1}`,
      network: row.network,
      title: row.title,
      publishedAt: row.publishedAt,
      impressions: row.impressions,
      likes: row.likes,
      comments: row.comments,
      shares: row.shares,
      engagementRate: engagementRate(row),
    })),
    totals: totals(week),
    previousWeek: totals(previousWeek),
  };
}

// Every number a review may write: the figures above, in any common format.
function allowedNumbers(facts: ReviewFacts) {
  const values: number[] = [];
  for (const post of facts.posts) {
    values.push(Number(post.ref.slice(1)));
    for (const value of [post.impressions, post.likes, post.comments, post.shares, post.engagementRate]) {
      if (value !== null) values.push(value);
    }
  }
  for (const total of [facts.totals, facts.previousWeek]) values.push(...Object.values(total));
  // Dates are facts too: "the week of December 14" or "Dec 16, 2026" aren't results.
  for (const date of [facts.weekStart, ...facts.posts.map((post) => post.publishedAt)]) {
    const [year, month, day] = date.slice(0, 10).split("-").map(Number);
    for (const part of [year, month, day]) if (part !== undefined && Number.isFinite(part)) values.push(part);
  }
  // A post shown in another time zone can fall on the day before or after.
  for (const post of facts.posts) {
    const day = Number(post.publishedAt.slice(8, 10));
    if (Number.isFinite(day)) values.push(day - 1, day + 1);
  }
  return new Set(values.map((value) => String(value)));
}

// Digits with optional thousands separators and decimals, e.g. "1,240", "3.5", "12%".
const NUMBER = /\d[\d,]*(?:\.\d+)?/g;

// Numbers in `text` that aren't in the facts. `smallCountsAllowed` lets idea text say
// things like "3 mistakes" without them being taken as results.
export function numbersNotInFacts(text: string, facts: ReviewFacts, smallCountsAllowed = false) {
  const allowed = allowedNumbers(facts);
  const found = text.match(NUMBER) ?? [];
  return found.filter((raw) => {
    const value = String(Number(raw.replace(/,/g, "")));
    if (allowed.has(value)) return false;
    if (smallCountsAllowed && Number(value) <= 10 && Number.isInteger(Number(value))) return false;
    return true;
  });
}
