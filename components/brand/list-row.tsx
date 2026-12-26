import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ChevronRightIcon } from "./icons";

type ListRowProps = {
  icon: ReactNode;
  title: string;
  description?: string;
  href?: string;
  className?: string;
};

// The dark card row from the app screens: icon, title, one line of detail, chevron.
// With an href it is a link; without one it is plain content.
export function ListRow({ icon, title, description, href, className }: ListRowProps) {
  const body = (
    <>
      {icon}
      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <strong className="text-[17px] font-semibold">{title}</strong>
        {description ? <span className="line-clamp-2 text-[15px] text-app-muted">{description}</span> : null}
      </span>
      {href ? <ChevronRightIcon size={18} className="text-app-muted" /> : null}
    </>
  );
  const classes = cn(
    "flex items-center gap-3.5 rounded-3xl bg-app-card px-[18px] py-4 text-white",
    href && "transition-opacity hover:opacity-90",
    className,
  );

  return href ? (
    <Link href={href} className={classes}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}
