import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "@/components/brand/icons";
import { ScreenTitle } from "@/components/brand/screen";
import { cn } from "@/lib/utils";
import { STEPS, type StepHref } from "../steps";

type StepHeaderProps = {
  step: StepHref;
  backHref: string;
  title: string;
  children: ReactNode;
};

// Top of every onboarding screen: a back button, one bar per step, then the question.
export function StepHeader({ step, backHref, title, children }: StepHeaderProps) {
  const current = STEPS.findIndex((item) => item.href === step);

  return (
    <>
      <header className="flex min-h-11 items-center gap-4">
        <Link
          href={backHref}
          aria-label="Back"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-app-raised hover:opacity-85"
        >
          <ChevronLeftIcon size={20} />
        </Link>
        <ol className="flex flex-1 gap-1.5" aria-label={`Step ${current + 1} of ${STEPS.length}`}>
          {STEPS.map((item, index) => (
            <li
              key={item.href}
              aria-current={index === current ? "step" : undefined}
              className={cn("h-1.5 flex-1 rounded-full", index <= current ? "bg-white" : "bg-app-raised")}
            >
              <span className="sr-only">{item.label}</span>
            </li>
          ))}
        </ol>
        <span className="w-11 shrink-0" />
      </header>
      <div className="flex flex-col gap-2.5">
        <ScreenTitle>{title}</ScreenTitle>
        <p className="text-[17px] leading-[1.45] text-app-muted">{children}</p>
      </div>
    </>
  );
}
