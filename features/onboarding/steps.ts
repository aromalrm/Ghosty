// The onboarding steps in order. The voice step is last: it shows what was saved and,
// once voice profiles are built, the profile to review.
export const STEPS = [
  { href: "/onboarding/about", label: "Who you are" },
  { href: "/onboarding/goals", label: "Your goals" },
  { href: "/onboarding/posts", label: "Your posts" },
  { href: "/onboarding/voice", label: "Your voice" },
] as const;

export type StepHref = (typeof STEPS)[number]["href"];

export type OnboardingProgress = {
  role: string | null;
  audience: string | null;
  goals: string | null;
  postCount: number;
};

function filled(value: string | null) {
  return Boolean(value && value.trim().length > 0);
}

// Where to send someone who opens /onboarding: the first step they haven't finished.
export function firstUnfinishedStep(progress: OnboardingProgress): StepHref {
  if (!filled(progress.role) || !filled(progress.audience)) return "/onboarding/about";
  if (!filled(progress.goals)) return "/onboarding/goals";
  if (progress.postCount === 0) return "/onboarding/posts";
  return "/onboarding/voice";
}
