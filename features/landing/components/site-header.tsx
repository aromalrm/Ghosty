import Link from "next/link";
import { GhostLogo } from "@/components/brand/ghost-logo";
import { APP_NAME } from "@/lib/constants";

const SECTIONS = [
  { href: "#how", label: "How it works" },
  { href: "#content", label: "Content" },
  { href: "#growth", label: "Growth" },
  { href: "#faq", label: "FAQ" },
];

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-[1024px] items-center justify-between gap-6 px-6 py-7">
      <div className="flex items-center gap-11">
        <Link
          href="#top"
          className="flex items-center gap-[9px] font-display text-[19px] font-semibold tracking-[-0.03em] hover:text-content-ink"
        >
          <GhostLogo />
          {APP_NAME}
        </Link>
        <nav aria-label="Sections" className="flex gap-7 text-[15px] font-medium max-[760px]:hidden">
          {SECTIONS.map((section) => (
            <a key={section.href} href={section.href} className="hover:text-content-ink">
              {section.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="flex gap-3">
        <Link
          href="/sign-in"
          className="flex min-h-11 items-center rounded-full bg-warm px-[18px] text-[15px] font-medium whitespace-nowrap hover:text-content-ink"
        >
          Log in
        </Link>
        <Link
          href="/hello"
          className="flex min-h-11 items-center rounded-full bg-app-card px-[18px] text-[15px] font-medium whitespace-nowrap text-white"
        >
          Get started
        </Link>
      </div>
    </header>
  );
}
