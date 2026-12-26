import { z } from "zod";

// Onboarding asks four things (PROJECT.md, M1): who you are, who you write for, your goals
// and off-limits topics, then 5 or more past posts. These schemas check each step's form.

export const MIN_POSTS = 5;
export const MAX_POSTS = 20;
export const MIN_POST_LENGTH = 20;
export const MAX_POST_LENGTH = 10000;

// Zod's own message for a missing field is "Invalid input", so each field names what's missing.
function answer(missing: string, max: number) {
  return z
    .string({ error: missing })
    .trim()
    .min(2, missing)
    .max(max, `Keep it under ${max} characters.`);
}

export const aboutSchema = z.object({
  role: answer("Tell me what you do.", 300),
  audience: answer("Tell me who you write for.", 300),
});

export const goalsSchema = z.object({
  goals: answer("Tell me what your posts should do for you.", 500),
  off_limits_topics: z
    .string({ error: "Leave it blank if nothing is off limits." })
    .trim()
    .max(500, "Keep it under 500 characters."),
});

export const NETWORKS = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X" },
  { value: "other", label: "Both or other" },
] as const;

export const networkSchema = z.enum(["linkedin", "x", "other"], {
  error: "Choose where these posts went out.",
});

export const postsSchema = z.object({
  network: networkSchema,
  posts: z
    .array(z.string({ error: "Paste each post as text." }))
    // Empty boxes are skipped, so leftover blank fields don't count against you.
    .transform((posts) => posts.map((post) => post.trim()).filter((post) => post.length > 0))
    .pipe(
      z
        .array(
          z
            .string()
            .min(MIN_POST_LENGTH, `Each post needs at least ${MIN_POST_LENGTH} characters.`)
            .max(MAX_POST_LENGTH, `Each post must be under ${MAX_POST_LENGTH} characters.`),
        )
        .min(MIN_POSTS, `Paste at least ${MIN_POSTS} posts.`)
        .max(MAX_POSTS, `Paste up to ${MAX_POSTS} posts.`),
    ),
});

export const onboardingStatusSchema = z.enum(["not_started", "in_progress", "completed"]);
export type OnboardingStatus = z.infer<typeof onboardingStatusSchema>;

// What a step's server action returns to its form.
// `saved` is set by forms that stay on the page after saving, such as the Brain page.
export type StepFormState = { error?: string; saved?: boolean };
