"use client";

import { HeadBubble } from "@/components/brand/chat-bubble";
import { ScreenTitle } from "@/components/brand/screen";
import { Button } from "@/components/ui/button";

// Error boundaries must be Client Components. `retry` loads the step again.
export default function OnboardingError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="flex flex-1 flex-col gap-[22px]">
      <ScreenTitle>Something went wrong.</ScreenTitle>
      <HeadBubble>I couldn&apos;t load this step. Your earlier answers are saved.</HeadBubble>
      <Button onClick={() => retry()} className="mt-auto w-full">
        Try again
      </Button>
    </div>
  );
}
