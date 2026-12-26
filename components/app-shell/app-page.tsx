import type { ReactNode } from "react";
import { ScreenTitle } from "@/components/brand/screen";
import { cn } from "@/lib/utils";

// The main column of an app screen: the designed phone width, centred on wider screens.
export function AppPage({ title, children, className }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-[22px] px-5 pt-8 pb-7", className)}>
      {title ? <ScreenTitle>{title}</ScreenTitle> : null}
      {children}
    </section>
  );
}

// A placeholder while a section loads.
export function SectionSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="h-[74px] animate-pulse rounded-3xl bg-app-card" />
      ))}
    </div>
  );
}
