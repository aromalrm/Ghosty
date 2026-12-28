import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronLeftIcon } from "@/components/brand/icons";
import { ScreenTitle } from "@/components/brand/screen";

type StepHeaderProps = {
  backHref: string;
  title: string;
  children: ReactNode;
};

// Top of a full-screen form, such as adding past posts: a back button, then the question.
export function StepHeader({ backHref, title, children }: StepHeaderProps) {
  return (
    <>
      <header className="flex min-h-11 items-center">
        <Link
          href={backHref}
          aria-label="Back"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-app-raised hover:opacity-85"
        >
          <ChevronLeftIcon size={20} />
        </Link>
      </header>
      <div className="flex flex-col gap-2.5">
        <ScreenTitle>{title}</ScreenTitle>
        <p className="text-[17px] leading-[1.45] text-app-muted">{children}</p>
      </div>
    </>
  );
}
