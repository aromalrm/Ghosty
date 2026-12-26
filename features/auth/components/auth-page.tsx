import type { ReactNode } from "react";
import Link from "next/link";
import { ScreenTitle } from "@/components/brand/screen";

type AuthPageProps = {
  title: string;
  description: string;
  children: ReactNode;
  switchPrompt: string;
  switchLabel: string;
  switchHref: string;
};

export function AuthPage({ title, description, children, switchPrompt, switchLabel, switchHref }: AuthPageProps) {
  return (
    <>
      <div className="flex flex-col gap-2.5">
        <ScreenTitle>{title}</ScreenTitle>
        <p className="text-[17px] leading-[1.45] text-app-muted">{description}</p>
      </div>
      {children}
      <p className="mt-auto text-center text-base text-app-muted">
        {switchPrompt}{" "}
        <Link href={switchHref} className="font-semibold text-white underline-offset-4 hover:underline">
          {switchLabel}
        </Link>
      </p>
    </>
  );
}
