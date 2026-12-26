"use client";

import { Button } from "@/components/ui/button";

// Error boundaries must be Client Components. `reset` re-renders the segment to try again.
export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center" role="alert">
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        This page failed to load. Your data is safe. Try again, and if it keeps happening, sign out and back in.
      </p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
