"use client";

import "./globals.css";

// Replaces the root layout when it fails, so it brings its own <html> and styles.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" className="dark h-full">
      <body className="flex min-h-full flex-col items-center justify-center gap-4 bg-background p-6 text-center font-sans text-foreground">
        <title>Something went wrong</title>
        <h1 className="text-[28px] font-semibold">Something went wrong</h1>
        <p className="max-w-sm text-[17px] leading-[1.45] text-app-muted">Your data is safe. Try again in a moment.</p>
        <button type="button" onClick={() => retry()} className="rounded-full bg-white px-6 py-3 text-[17px] font-semibold text-black">
          Try again
        </button>
      </body>
    </html>
  );
}
