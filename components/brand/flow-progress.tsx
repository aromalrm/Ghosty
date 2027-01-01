import type { CSSProperties } from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "@/components/brand/icons";

type FlowProgressProps = {
  step: number;
  total: number;
  backHref?: string;
};

// The top of each sign-up step: a back button when there is somewhere to go back to,
// "Step 1 of 2", and a thin bar that fills from the last step's width to this one's.
export function FlowProgress({ step, total, backHref }: FlowProgressProps) {
  const to = `${(step / total) * 100}%`;
  const from = `${((step - 1) / total) * 100}%`;
  // Custom properties let the CSS animation start at the previous step's width.
  const barStyle = { width: to, "--fill-from": from } as CSSProperties;

  return (
    <header className="flex flex-col gap-3">
      <div className="flex min-h-11 items-center justify-between">
        {backHref ? (
          <Link
            href={backHref}
            aria-label="Back"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-app-raised hover:opacity-85"
          >
            <ChevronLeftIcon size={20} />
          </Link>
        ) : (
          <span className="size-11" />
        )}
        <p className="text-[13px] font-semibold tracking-[0.08em] text-app-muted uppercase">
          Step {step} of {total}
        </p>
        <span className="size-11" />
      </div>
      <div
        role="progressbar"
        aria-label="Sign-up progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={step}
        className="h-1 overflow-hidden rounded-full bg-app-raised"
      >
        <div className="h-full rounded-full bg-white motion-safe:animate-fill" style={barStyle} />
      </div>
    </header>
  );
}
