import type { Metadata } from "next";
import { Suspense } from "react";
import { saveAbout } from "@/features/onboarding/actions";
import { StepHeader } from "@/features/onboarding/components/step-header";
import { TextStepForm } from "@/features/onboarding/components/text-step-form";
import { getMyProfile } from "@/features/onboarding/queries";
import OnboardingLoading from "../loading";

export const metadata: Metadata = { title: "Who you are" };

export default function AboutStepPage() {
  return (
    <>
      <StepHeader step="/onboarding/about" backHref="/hello" title="First, who are you?">
        Two lines is plenty. I&apos;ll use them every time I write for you.
      </StepHeader>
      <Suspense fallback={<OnboardingLoading />}>
        <AboutForm />
      </Suspense>
    </>
  );
}

async function AboutForm() {
  const profile = await getMyProfile();
  return (
    <TextStepForm
      action={saveAbout}
      submitLabel="Next"
      fields={[
        {
          name: "role",
          label: "What do you do?",
          placeholder: "I run a six-person design studio",
          defaultValue: profile.role ?? "",
          required: true,
          maxLength: 300,
        },
        {
          name: "audience",
          label: "Who do you write for?",
          placeholder: "Founders hiring their first designer",
          defaultValue: profile.audience ?? "",
          required: true,
          maxLength: 300,
        },
      ]}
    />
  );
}
