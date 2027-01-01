import type { ReactNode } from "react";
import Link from "next/link";
import { FlowProgress } from "@/components/brand/flow-progress";
import { ChevronLeftIcon } from "@/components/brand/icons";
import { Mascot } from "@/components/brand/mascot";
import { ScreenTitle } from "@/components/brand/screen";

type AuthPageProps = {
  title: string;
  description: string;
  children: ReactNode;
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
  // Sign-up is step 1 of getting started, so it shows the step bar instead of the mascot.
  step?: { current: number; total: number };
};

export function AuthPage({ title, description, children, switchPrompt, switchLabel, switchHref, step }: AuthPageProps) {
  return (
    <>
      {step ? (
        <FlowProgress step={step.current} total={step.total} backHref="/hello" />
      ) : (
        <header className="flex min-h-11 items-center justify-between">
          <Link
            href="/hello"
            aria-label="Back"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-app-raised hover:opacity-85"
          >
            <ChevronLeftIcon size={20} />
          </Link>
          <Mascot size={52} />
          <span className="w-11" />
        </header>
      )}
      <div className="flex flex-col gap-2.5 motion-safe:animate-rise">
        <ScreenTitle>{title}</ScreenTitle>
        <p className="text-[17px] leading-[1.45] text-app-muted">{description}</p>
      </div>
      <div className="flex flex-col gap-[22px] motion-safe:animate-rise motion-safe:[animation-delay:90ms]">
        {children}
      </div>
      <p className="mt-auto text-center text-base text-app-muted motion-safe:animate-rise motion-safe:[animation-delay:180ms]">
        {switchPrompt}{" "}
        <Link href={switchHref} className="font-semibold text-white underline-offset-4 hover:underline">
          {switchLabel}
        </Link>
      </p>
    </>
  );
}
