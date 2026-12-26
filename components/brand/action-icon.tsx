import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// A coloured circle holding an icon: blue for Write, orange for Schedule, green for Find,
// pink for Review, butter for mornings and violet for evenings.
export const ACTION_COLOURS = {
  write: "bg-content text-white",
  schedule: "bg-orange text-ink",
  find: "bg-yes-strong text-white",
  review: "bg-pink-strong text-white",
  morning: "bg-butter text-ink",
  evening: "bg-violet text-white",
} as const;

export type ActionColour = keyof typeof ACTION_COLOURS;

export function ActionIcon({
  colour,
  size = 44,
  children,
  className,
}: {
  colour: ActionColour;
  size?: 38 | 44 | 56;
  children: ReactNode;
  className?: string;
}) {
  const sizes = { 38: "size-[38px]", 44: "size-11", 56: "size-14" };
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-full", sizes[size], ACTION_COLOURS[colour], className)}
    >
      {children}
    </span>
  );
}
