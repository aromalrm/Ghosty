import type { Metadata } from "next";
import Link from "next/link";
import { Mascot } from "@/components/brand/mascot";
import { Screen } from "@/components/brand/screen";

export const metadata: Metadata = { title: "Meet your team" };

const HEADS = [
  { head: "content", name: "Head of Content", line: "Writes posts that sound like you." },
  { head: "growth", name: "Head of Growth", line: "Finds the next thing worth trying." },
] as const;

// The "1 Hello" artboard (docs/design/canvas/Onboarding.dc.html). Public: the landing
// page's "Meet your team" buttons lead here, and it hands off to sign-up or sign-in.
export default function HelloPage() {
  return (
    <Screen className="overflow-hidden">
      <div aria-hidden className="relative -mx-5 -mt-10 h-[296px] overflow-hidden rounded-b-[44px] bg-app-card">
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
        {/* The two mascots overlap a little, as in the design. */}
        <div className="relative mx-auto h-full max-w-[390px]">
          <Mascot head="content" size={186} className="absolute top-24 left-6" />
          <Mascot head="growth" size={186} className="absolute top-24 right-[18px]" />
        </div>
      </div>

      <div className="flex flex-col gap-2.5 px-3 pt-1.5 text-center">
        <h1 className="font-display text-[34px] leading-[1.1] font-medium tracking-[-0.04em] text-balance">
          Hello from both of us.
        </h1>
        <p className="text-[17px] leading-[1.45] text-app-muted">
          You do the work worth talking about. We&apos;ll handle the talking.
        </p>
      </div>

      <ul className="flex flex-col gap-2">
        {HEADS.map((item) => (
          <li key={item.head} className="flex items-center gap-3.5 rounded-3xl bg-app-card px-[18px] py-4">
            <Mascot head={item.head} size={52} />
            <div className="flex flex-col gap-[3px]">
              <strong className="text-[17px] font-semibold">{item.name}</strong>
              <span className="text-[15px] leading-[1.35] text-app-muted">{item.line}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-1.5">
        <Link
          href="/sign-up"
          className="flex min-h-[54px] items-center justify-center rounded-full bg-white text-lg font-semibold text-ink hover:opacity-90"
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
