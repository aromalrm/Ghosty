import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// The dark app look from the phone artboards. On phones it fills the screen and the main
// button sits at the bottom. On wider screens the same column keeps its designed width and
// is centred on the page, with the button right under the content instead of far below.
export function Screen({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="dark flex min-h-dvh flex-1 flex-col bg-background text-foreground">
      <div
        className={cn(
          "relative mx-auto flex w-full max-w-[430px] flex-1 flex-col gap-[22px] px-5 pt-10 pb-7 md:my-auto md:flex-none md:py-14",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

// Screen titles are Onest at 32 to 34px.
export function ScreenTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h1
      className={cn(
        "font-display text-[32px] leading-[1.1] font-medium tracking-[-0.04em] text-balance",
        className,
      )}
    >
      {children}
    </h1>
  );
}
