import type { Metadata } from "next";
import { Suspense } from "react";
import { FlowProgress } from "@/components/brand/flow-progress";
import { Mascot } from "@/components/brand/mascot";
import { ScreenTitle } from "@/components/brand/screen";
import { startGhosty } from "@/features/onboarding/actions";
import { StartForm } from "@/features/onboarding/components/start-form";
import { getMyProfile } from "@/features/onboarding/queries";
import OnboardingLoading from "./loading";

export const metadata: Metadata = { title: "Get started" };

// Onboarding is this one screen: what you do and where you post. Goals, voice and past posts
// are optional and live on the Brain page (PROJECT.md, feature 1).
export default function OnboardingPage() {
  return (
    <>
      <FlowProgress step={2} total={2} />
      <div className="flex flex-col items-center gap-3 text-center motion-safe:animate-rise">
        <Mascot size={80} />
        <ScreenTitle>Hi, I&apos;m your head of content.</ScreenTitle>
        <p className="text-[17px] leading-[1.45] text-app-muted">Two quick answers and we&apos;ll start on your first post.</p>
      </div>
      <Suspense fallback={<OnboardingLoading />}>
        <SavedStartForm />
      </Suspense>
    </>
  );
}

async function SavedStartForm() {
  const profile = await getMyProfile();
  return <StartForm action={startGhosty} defaultRole={profile.role ?? ""} />;
}
