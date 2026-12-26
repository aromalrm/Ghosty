import { Suspense } from "react";
import { redirect } from "next/navigation";
import { countMySourcePosts, getMyProfile } from "@/features/onboarding/queries";
import { firstUnfinishedStep } from "@/features/onboarding/steps";
import OnboardingLoading from "./loading";

// /onboarding picks up where the user left off.
export default function OnboardingPage() {
  return (
    <Suspense fallback={<OnboardingLoading />}>
      <ResumeOnboarding />
    </Suspense>
  );
}

// redirect() never returns; the return type keeps TypeScript happy that this is a component.
async function ResumeOnboarding(): Promise<null> {
  const [profile, postCount] = await Promise.all([getMyProfile(), countMySourcePosts()]);
  redirect(firstUnfinishedStep({ ...profile, postCount }));
}
