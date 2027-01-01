import type { ReactNode } from "react";
import { ScreenTitle } from "@/components/brand/screen";
import { cn } from "@/lib/utils";

type AppPageProps = {
  title?: ReactNode;
  // A line under the title saying what the page is for.
  description?: ReactNode;
  // Buttons or controls shown to the right of the title on wide screens.
  actions?: ReactNode;
  // "reading" keeps a comfortable text width; "wide" uses the desktop width (calendars, grids).
  width?: "reading" | "wide";
  children: ReactNode;
  className?: string;
};

// The main column of an app screen. On phones it is full width; on desktop it is either a
// reading width or the full width, with the title row on top.
export function AppPage({ title, description, actions, width = "reading", children, className }: AppPageProps) {
  return (
    <section
      className={cn(
        "stagger mx-auto flex w-full flex-1 flex-col gap-[22px] px-5 pt-8 pb-7 md:px-10 md:pt-10",
        width === "wide" ? "max-w-[1180px]" : "max-w-[760px]",
        className,
      )}
    >
      {title || actions ? (
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-1.5">
            {title ? <ScreenTitle>{title}</ScreenTitle> : null}
            {description ? <p className="text-[17px] leading-[1.4] text-app-muted">{description}</p> : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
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
