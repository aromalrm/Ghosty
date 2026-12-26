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
            <Icon aria-hidden className="size-4 shrink-0" />
            <span>{item.label}</span>
            {item.milestone ? (
              <span className="ml-auto rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                Soon
              </span>
            ) : null}
          </>
        );
        const classes = "flex items-center gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap";

        if (!item.href) {
          return (
            <span key={item.label} aria-disabled className={cn(classes, "cursor-not-allowed text-muted-foreground")}>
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
            className={cn(classes, isActive ? "bg-accent font-medium" : "hover:bg-accent/60")}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
