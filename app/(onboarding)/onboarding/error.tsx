"use client";

import { HeadBubble } from "@/components/brand/chat-bubble";
import { ScreenTitle } from "@/components/brand/screen";
import { Button } from "@/components/ui/button";

// Error boundaries must be Client Components. `reset` tries the page again.
export default function OnboardingError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-1 flex-col gap-[22px]">
      <ScreenTitle>Something went wrong.</ScreenTitle>
      <HeadBubble>I couldn&apos;t load this step. Your earlier answers are saved.</HeadBubble>
      <Button onClick={reset} className="mt-auto w-full">
        Try again
      </Button>
    </div>
  );
}
