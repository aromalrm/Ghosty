import Link from "next/link";
import { HeroMascotPair, HeroSceneLeft, HeroSceneRight } from "./hero-scenes";

export function Hero() {
  return (
    <section className="relative mx-auto flex min-h-[600px] max-w-[1440px] items-center justify-center px-6 pt-6 pb-[72px]">
      {/* The two ghost scenes need room either side; below 1180px a smaller pair sits above the headline instead. */}
      <div aria-hidden className="absolute top-0 left-0 h-[580px] w-[430px] max-[1180px]:hidden">
        <HeroSceneLeft />
      </div>

      <div className="relative flex max-w-[600px] flex-col items-center gap-[26px] text-center">
        <div aria-hidden className="hidden gap-1 max-[1180px]:flex">
          <HeroMascotPair />
        </div>
        <h1 className="font-display text-[clamp(46px,6vw,78px)] leading-[1.02] font-medium tracking-[-0.05em] text-balance">
          Two heads are better than one.
        </h1>
        <p className="max-w-[440px] text-lg leading-normal text-pretty text-[#555555]">
          An AI head of growth and an AI head of content. One finds your next move. The other writes
          it in your voice.
        </p>
        <div className="flex flex-wrap justify-center gap-3.5">
          <Link
            href="/hello"
            className="flex min-h-[50px] items-center rounded-full bg-app-card px-[26px] text-[17px] font-medium text-white"
          >
            Meet your team
          </Link>
          <Link
            href="/chat"
            className="flex min-h-[50px] items-center gap-2.5 rounded-full bg-warm px-6 text-[17px] font-medium hover:text-content-ink"
          >
            <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden>
              <path
                d="M2 1.500 L13 8 L2 14.500Z"
                fill="#1B1B1B"
                stroke="#1B1B1B"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            Try the app
          </Link>
        </div>
      </div>

      <div aria-hidden className="absolute top-0 right-0 h-[580px] w-[430px] max-[1180px]:hidden">
        <HeroSceneRight />
      </div>
    </section>
  );
}
