import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionIcon } from "@/components/brand/action-icon";
import { HeadBubble } from "@/components/brand/chat-bubble";
import { ListRow } from "@/components/brand/list-row";
import { PencilIcon, SearchIcon, TrendIcon } from "@/components/brand/icons";
import { StepHeader } from "@/features/onboarding/components/step-header";
import { countMySourcePosts, getMyProfile } from "@/features/onboarding/queries";
import { firstUnfinishedStep } from "@/features/onboarding/steps";
import OnboardingLoading from "../loading";

export const metadata: Metadata = { title: "Your voice" };

// The last step. For now it shows what was saved, with links to change it. Writing and
// reviewing the voice profile is the next part of M1 (it needs the AI model).
export default function VoiceStepPage() {
  return (
    <>
      <StepHeader step="/onboarding/voice" backHref="/onboarding/posts" title="Here's what I know.">
        Tap anything to change it.
      </StepHeader>
      <Suspense fallback={<OnboardingLoading />}>
        <Summary />
      </Suspense>
    </>
  );
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

async function Summary() {
  const [profile, postCount] = await Promise.all([getMyProfile(), countMySourcePosts()]);
  const unfinished = firstUnfinishedStep({ ...profile, postCount });

  return (
    <>
      <div className="flex flex-col gap-2">
        <ListRow
          href="/onboarding/about"
          icon={
            <ActionIcon colour="write">
              <PencilIcon size={20} />
            </ActionIcon>
          }
          title="Who you are"
          description={profile.role ?? "Not answered yet"}
        />
        <ListRow
          href="/onboarding/goals"
          icon={
            <ActionIcon colour="find">
              <SearchIcon size={20} />
            </ActionIcon>
          }
          title="Your goals"
          description={profile.goals ?? "Not answered yet"}
        />
        <ListRow
          href="/onboarding/posts"
          icon={
            <ActionIcon colour="review">
              <TrendIcon size={20} />
            </ActionIcon>
          }
          title="Your posts"
          description={postCount > 0 ? `${plural(postCount, "post")} saved` : "None yet"}
        />
      </div>
      <HeadBubble>
        {unfinished === "/onboarding/voice"
          ? "Thanks. Next I'll read your posts and write down how you sound, so you can correct me. That part is still being built."
          : "A few answers are missing. Fill them in and I'll be ready to learn your voice."}
      </HeadBubble>
    </>
  );
}
