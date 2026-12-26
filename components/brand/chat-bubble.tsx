import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Mascot, type Head } from "./mascot";

// Chat bubbles from the Components artboard. Your messages are blue on the right; a
// head's replies sit on the left next to its mascot.
export function UserBubble({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "max-w-[85%] self-end rounded-[22px_22px_6px_22px] bg-content px-[18px] py-3.5 text-base leading-[1.4] text-white",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function HeadBubble({
  head,
  children,
  className,
}: {
  head: Head;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-end gap-2.5", className)}>
      <Mascot head={head} size={44} />
      <div className="rounded-[22px_22px_22px_6px] bg-white px-[18px] py-3.5 text-base leading-[1.4] text-ink dark:bg-app-raised dark:text-white">
        {children}
      </div>
    </div>
  );
}
