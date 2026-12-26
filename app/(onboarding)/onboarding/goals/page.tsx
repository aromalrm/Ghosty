import type { Metadata } from "next";
import { Suspense } from "react";
import { saveGoals } from "@/features/onboarding/actions";
import { StepHeader } from "@/features/onboarding/components/step-header";
import { TextStepForm } from "@/features/onboarding/components/text-step-form";
import { getMyProfile } from "@/features/onboarding/queries";
import OnboardingLoading from "../loading";

export const metadata: Metadata = { title: "Your goals" };

export default function GoalsStepPage() {
  return (
    <>
      <StepHeader step="/onboarding/goals" backHref="/onboarding/about" title="What should your posts do?">
        And anything I should stay away from. I&apos;ll never write about those.
      </StepHeader>
      <Suspense fallback={<OnboardingLoading />}>
        <GoalsForm />
      </Suspense>
    </>
  );
}

async function GoalsForm() {
  const profile = await getMyProfile();
  return (
    <TextStepForm
      action={saveGoals}
      submitLabel="Next"
      fields={[
        {
          name: "goals",
          label: "Your goals",
          placeholder: "Win two new clients a month and be known for honest pricing",
          defaultValue: profile.goals ?? "",
          multiline: true,
          required: true,
          maxLength: 500,
        },
        {
          name: "off_limits_topics",
          label: "Off-limits topics",
          hint: "Clients by name, politics, anything personal.",
          defaultValue: profile.off_limits_topics,
          multiline: true,
          maxLength: 500,
        },
      ]}
    />
  );
}
