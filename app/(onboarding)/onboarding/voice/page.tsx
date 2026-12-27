import type { Metadata } from "next";
import { Suspense } from "react";
import { ActionIcon } from "@/components/brand/action-icon";
import { HeadBubble } from "@/components/brand/chat-bubble";
import { PencilIcon, SearchIcon, TrendIcon } from "@/components/brand/icons";
import { ListRow } from "@/components/brand/list-row";
import { saveMyVoiceProfile, writeMyVoiceProfile } from "@/features/brain/voice-actions";
import { VoiceReviewForm } from "@/features/brain/components/voice-review-form";
import { WriteVoiceButton } from "@/features/brain/components/write-voice-button";
import { getMyVoiceProfile } from "@/features/brain/voice-queries";
import { StepHeader } from "@/features/onboarding/components/step-header";
import { countMySourcePosts, getMyProfile } from "@/features/onboarding/queries";
import { firstUnfinishedStep } from "@/features/onboarding/steps";
import OnboardingLoading from "../loading";

export const metadata: Metadata = { title: "Your voice" };

// The last step: write the voice profile from the user's answers and posts, then let them
// correct it. Saving it finishes onboarding.
export default function VoiceStepPage() {
  return (
    <Suspense fallback={<OnboardingLoading />}>
      <VoiceStep />
    </Suspense>
  );
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

async function VoiceStep() {
  const [profile, postCount, voice] = await Promise.all([getMyProfile(), countMySourcePosts(), getMyVoiceProfile()]);
  const ready = firstUnfinishedStep({ ...profile, postCount }) === "/onboarding/voice";

  const answers = (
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
  );

  // Until the AI key is set, the voice can't be learned from posts, so the user writes a
  // short profile by hand and can still finish onboarding.
  if (!voice && ready && !process.env.ANTHROPIC_API_KEY) {
    return (
      <>
        <StepHeader step="/onboarding/voice" backHref="/onboarding/posts" title="Describe how you write.">
          Learning your voice from your posts isn&apos;t switched on yet. Write a few lines yourself; you can have me rewrite them
          from your posts later, on the Brain page.
        </StepHeader>
        <VoiceReviewForm
          action={saveMyVoiceProfile}
          summary=""
          rules={[{ text: "", evidence: null }]}
          doExamples={[]}
          dontExamples={[]}
        />
        <div className="flex flex-col gap-3 border-t border-app-line pt-6">
          <p className="text-[15px] font-semibold">Your answers</p>
          {answers}
        </div>
      </>
    );
  }

  if (!voice) {
    return (
      <>
        <StepHeader step="/onboarding/voice" backHref="/onboarding/posts" title="Here's what I know.">
          Tap anything to change it.
        </StepHeader>
        {answers}
        <HeadBubble>
          {ready
            ? "Next I'll read your posts and write down how you sound. You can correct anything I get wrong."
            : "A few answers are missing. Fill them in and I'll be ready to learn your voice."}
        </HeadBubble>
        {ready ? (
          <div className="mt-auto">
            <WriteVoiceButton action={writeMyVoiceProfile} label="Learn my voice" />
          </div>
        ) : null}
      </>
    );
  }

  return (
    <>
      <StepHeader step="/onboarding/voice" backHref="/onboarding/posts" title="Here's how you write.">
        Change anything that doesn&apos;t sound like you. I&apos;ll follow this every time I write.
      </StepHeader>
      <VoiceReviewForm
        action={saveMyVoiceProfile}
        summary={voice.summary}
        rules={voice.rules}
        doExamples={voice.do_examples}
        dontExamples={voice.dont_examples}
      />
      <div className="flex flex-col gap-3 border-t border-app-line pt-6">
        <p className="text-[15px] font-semibold">Your answers</p>
        {answers}
        {ready ? <WriteVoiceButton action={writeMyVoiceProfile} label="Write it again from my posts" variant="quiet" confirmText="This replaces your profile, including any changes you made by hand." /> : null}
      </div>
    </>
  );
}
