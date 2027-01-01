"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { BarChart3, Brain, CalendarDays, FileText, MessageSquare, Plug, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  icon: LucideIcon;
  // Items without an href are coming in a later milestone.
  href?: string;
  milestone?: string;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Chat", icon: MessageSquare, href: "/chat" },
  { label: "Drafts", icon: FileText, href: "/drafts" },
  { label: "Calendar", icon: CalendarDays, href: "/calendar" },
  { label: "Brain", icon: Brain, href: "/brain" },
  { label: "Results", icon: BarChart3, href: "/results" },
  { label: "Accounts", icon: Plug, href: "/accounts" },
];

// A client component only so it can read the current path and mark the active item.
// The current path is request data, so with Cache Components it must be read inside
// <Suspense>. The nav renders at once without a highlight, then marks the active item.
export function AppNav() {
  return (
    <Suspense fallback={<NavList pathname={null} />}>
      <ActiveNav />
    </Suspense>
  );
}

function ActiveNav() {
  return <NavList pathname={usePathname()} />;
}

function NavList({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Main" className="flex gap-1 overflow-x-auto md:flex-col">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const content = (
          <>
            <Icon aria-hidden className="size-[18px] shrink-0" />
            <span>{item.label}</span>
            {item.milestone ? (
              <span className="ml-auto rounded-full bg-app-raised px-2 py-0.5 text-xs font-semibold text-app-muted">
                Soon
              </span>
            ) : null}
          </>
        );
        const classes = "flex min-h-11 items-center gap-2.5 rounded-full px-4 text-[15px] font-medium whitespace-nowrap";

        if (!item.href) {
          return (
            <span key={item.label} aria-disabled className={cn(classes, "cursor-not-allowed text-app-muted")}>
              {content}
            </span>
          );
        }

        const isActive = pathname !== null && (pathname === item.href || pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(classes, "press", isActive ? "bg-app-raised text-white" : "hover:bg-app-card")}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
