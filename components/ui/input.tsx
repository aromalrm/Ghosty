import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// Tall rounded field, 17px text, so it is easy to tap and read on a phone.
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "flex min-h-[54px] w-full min-w-0 rounded-2xl border border-input bg-secondary px-4 text-[17px] text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className,
      )}
      {...props}
    />
  );
}
