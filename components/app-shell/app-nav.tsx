import Link from "next/link";
import { BarChart3, Brain, CalendarDays, FileText, MessageSquare, type LucideIcon } from "lucide-react";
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
  { label: "Drafts", icon: FileText, milestone: "M2" },
  { label: "Calendar", icon: CalendarDays, milestone: "M3" },
  { label: "Brain", icon: Brain, milestone: "M1" },
  { label: "Results", icon: BarChart3, milestone: "M4" },
];

export function AppNav({ activeHref }: { activeHref: string }) {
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

        const isActive = item.href === activeHref;
        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(classes, isActive ? "bg-app-raised text-white" : "hover:bg-app-card")}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
