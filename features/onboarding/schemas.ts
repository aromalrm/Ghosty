import { z } from "zod";

// Onboarding is one screen: one line about you and where you post. Everything else
// (who you write for, goals, off-limits topics, voice, past posts) is optional and lives on
// the Brain page. These schemas check those forms.

// Pasting posts is optional; a few are enough to learn a voice from.
export const MIN_POSTS = 1;
export const MIN_POSTS_FOR_VOICE = 3;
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

// An optional answer: blank is saved as null ("not given").
function optionalAnswer(max: number) {
  return z
    .string({ error: "Leave it blank if you'd rather not say." })
    .trim()
    .max(max, `Keep it under ${max} characters.`)
    .transform((value) => (value.length > 0 ? value : null));
}

export const NETWORKS = [
  { value: "linkedin", label: "LinkedIn" },
  { value: "x", label: "X" },
  { value: "other", label: "Both or other" },
] as const;

export const networkSchema = z.enum(["linkedin", "x", "other"], {
  error: "Choose where you post.",
});

// The one onboarding screen.
export const startSchema = z.object({
  role: answer("Tell me what you do, in a few words.", 300),
  network: networkSchema,
});

// The "About you" form on the Brain page. Every field is optional.
export const profileSchema = z.object({
  role: optionalAnswer(300),
  audience: optionalAnswer(300),
  goals: optionalAnswer(500),
  off_limits_topics: z
    .string({ error: "Leave it blank if nothing is off limits." })
    .trim()
    .max(500, "Keep it under 500 characters."),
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
        .min(MIN_POSTS, "Paste at least one post.")
        .max(MAX_POSTS, `Paste up to ${MAX_POSTS} posts.`),
    ),
});

export const onboardingStatusSchema = z.enum(["not_started", "in_progress", "completed"]);
export type OnboardingStatus = z.infer<typeof onboardingStatusSchema>;

// What a step's server action returns to its form.
// `saved` is set by forms that stay on the page after saving, such as the Brain page.
export type StepFormState = { error?: string; saved?: boolean };
