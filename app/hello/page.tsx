import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/brand/mascot";
import { Screen } from "@/components/brand/screen";

export const metadata: Metadata = { title: "Say hello" };

// The "1 Hello" artboard (docs/design/canvas/Onboarding.dc.html). Public: the landing
// page's "Say hello" buttons lead here, and it hands off to sign-up or sign-in.
export default function HelloPage() {
  return (
    <Screen className="overflow-hidden">
      <div aria-hidden className="relative -mx-5 -mt-10 h-[296px] overflow-hidden rounded-b-[44px] bg-app-card md:mx-0 md:mt-0 md:rounded-[44px]">
        <svg width="390" height="296" viewBox="0 0 390 296" className="absolute inset-0 mx-auto">
          <circle cx="40" cy="80" r="14" fill="#2CC295" />
          <circle cx="352" cy="64" r="20" fill="#FF8DB4" />
          <rect x="188" y="44" width="22" height="22" rx="7" fill="#FFCB52" transform="rotate(20 199 55)" />
          <path d="M84 52 q12 -26 26 0 t26 0" fill="none" stroke="#FF8DB4" strokeWidth="8" strokeLinecap="round" />
          <path
            d="M270 46 l16 -16 l12 10 l20 -20"
            fill="none"
            stroke="#2CC295"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="relative mx-auto h-full max-w-[390px]">
          <Mascot size={186} className="absolute top-24 left-1/2 -translate-x-1/2 motion-safe:animate-rise" />
        </div>
      </div>

      <div className="flex flex-col gap-2.5 px-3 pt-1.5 text-center motion-safe:animate-rise motion-safe:[animation-delay:90ms]">
        <h1 className="font-display text-[34px] leading-[1.1] font-medium tracking-[-0.04em] text-balance">
          Hello, I&apos;m your head of content.
        </h1>
        <p className="text-[17px] leading-[1.45] text-app-muted">
          You do the work worth talking about. I&apos;ll handle the talking.
        </p>
      </div>

      <div className="flex items-center gap-3.5 rounded-3xl bg-app-card px-[18px] py-4 motion-safe:animate-rise motion-safe:[animation-delay:180ms]">
        <Mascot size={52} />
        <div className="flex flex-col gap-[3px]">
          <strong className="text-[17px] font-semibold">Head of Content</strong>
          <span className="text-[15px] leading-[1.35] text-app-muted">Writes posts that sound like you.</span>
        </div>
      </div>

      <div className="mt-auto flex flex-col gap-1.5 motion-safe:animate-rise motion-safe:[animation-delay:270ms]">
        <Link
          href="/sign-up"
          className="flex min-h-[54px] items-center justify-center rounded-full bg-white text-lg font-semibold text-ink transition-transform hover:opacity-90 active:scale-[0.98]"
        >
          Say hello
        </Link>
        <Link
          href="/sign-in"
          className="flex min-h-11 items-center justify-center text-base font-medium text-app-muted hover:opacity-85"
        >
          I already have an account
        </Link>
      </div>
    </Screen>
  );
}
