import type { ReactNode } from "react";
import { Mascot } from "@/components/brand/mascot";
import { cn } from "@/lib/utils";

// A rounded card with a picture on top and a short caption underneath.
function FeatureCard({
  title,
  text,
  children,
  className,
}: {
  title: string;
  text: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article className={cn("flex min-h-[270px] flex-col justify-between gap-5 rounded-2xl bg-paper", className)}>
      {children}
      <div className="flex flex-col gap-1.5 px-6 pb-6">
        <h3 className="text-[17px] font-semibold">{title}</h3>
        <p className="text-[15px] leading-normal text-[#666666]">{text}</p>
      </div>
    </article>
  );
}

const ASKS = [
  {
    title: "Write",
    text: "Turn a rough thought into a post that sounds like you.",
    colour: "bg-content",
    icon: <path d="M3 15 l1 -4 L12.500 2.500 l3 3 L7 14z" fill="#fff" />,
  },
  {
    title: "Find",
    text: "Spot topics worth writing about this week.",
    colour: "bg-yes-strong",
    icon: (
      <>
        <circle cx="7.500" cy="7.500" r="5" fill="none" stroke="#fff" strokeWidth="2.500" />
        <path d="M11.500 11.500 L16 16" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" />
      </>
    ),
  },
  {
    title: "Schedule",
    text: "Pick a time. Nothing goes out until you approve it.",
    colour: "bg-orange",
    icon: (
      <>
        <circle cx="9" cy="9" r="6.500" fill="none" stroke="#fff" strokeWidth="2.500" />
        <path d="M9 5.500 V9 l2.300 1.500" fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    title: "Review",
    text: "Read your numbers in plain words, not charts.",
    colour: "bg-pink-strong",
    icon: (
      <path
        d="M2 13 L7 8 L10 11 L16 4"
        fill="none"
        stroke="#fff"
        strokeWidth="2.500"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
];

// The first row is lighter and the list's outer corners are round, like a phone sheet.
const ROW_SHAPES = [
  "rounded-[25px_25px_8px_8px] bg-app-line",
  "rounded-lg bg-app-card",
  "rounded-lg bg-app-card",
  "rounded-[8px_8px_25px_25px] bg-app-card",
];

function CheckDot() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
      <circle cx="8" cy="8" r="8" fill="#2F6BFF" />
      <path d="M4.500 8.500 l2.300 2.300 l4.500 -5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto flex max-w-[1024px] flex-col gap-14 px-6 pt-[72px] pb-[88px]">
      <h2 className="text-center font-display text-[clamp(34px,4vw,46px)] leading-[1.1] font-medium tracking-[-0.045em] text-balance">
        A content team that fits in one chat.
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(290px,100%),1fr))] gap-7">
        <FeatureCard
          title="Simple"
          text="Four things you can ask for. Say it or type it, and Content picks it up."
          className="row-span-2 gap-7 overflow-hidden"
        >
          <div className="mt-[26px] mr-[-40px] ml-[26px] flex flex-col gap-[3px] rounded-[30px] bg-black p-1.5 shadow-[0_18px_40px_rgba(0,0,0,0.12)]">
            {ASKS.map((ask, index) => (
              <div key={ask.title} className={cn("flex gap-4 p-[18px]", ROW_SHAPES[index])}>
                <span className={cn("grid size-[38px] shrink-0 place-items-center rounded-full", ask.colour)}>
                  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                    {ask.icon}
                  </svg>
                </span>
                <div className="flex flex-col gap-1 pr-9">
                  <strong className="text-lg font-semibold text-white">{ask.title}</strong>
                  <span className="text-[15px] leading-[1.35] text-app-muted">{ask.text}</span>
                </div>
              </div>
            ))}
          </div>
        </FeatureCard>

        <FeatureCard title="In your hands" text="Nothing goes out until you say yes. Every post, every time." className="gap-0">
          <div className="grid flex-1 place-items-center">
            <span className="rounded-full border-2 border-yes-strong p-[5px]">
              <span className="flex items-center gap-[9px] rounded-full bg-yes py-[9px] pr-5 pl-3.5 text-[19px] font-semibold">
                <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden>
                  <circle cx="11" cy="11" r="11" fill="#1B1B1B" />
                  <path
                    d="M6.500 11.500 l3 3 l6 -7"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="2.400"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Approve post
              </span>
            </span>
          </div>
        </FeatureCard>

        <FeatureCard title="Clear" text="See where each post is, from first draft to live.">
          <div className="mx-6 mt-6 rounded-2xl border border-[#ECEAE4] bg-white px-4 py-1.5 text-sm font-medium">
            <div className="flex justify-between border-b border-[#F0EEE9] py-[11px]">
              <span className="flex items-center gap-2.5 text-content-ink">
                <CheckDot />
                Drafted
              </span>
              <span className="text-[#6E6E6E]">9:02</span>
            </div>
            <div className="flex justify-between border-b border-[#F0EEE9] py-[11px]">
              <span className="flex items-center gap-2.5 text-content-ink">
                <CheckDot />
                Approved
              </span>
              <span className="text-[#6E6E6E]">9:04</span>
            </div>
            <div className="flex justify-between py-[11px]">
              <span className="flex items-center gap-2.5 text-[#6E6E6E]">
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
                  <circle cx="8" cy="8" r="6.500" fill="none" stroke="#C9CDD3" strokeWidth="3" />
                </svg>
                Live
              </span>
              <span className="text-[#6E6E6E]">10:30</span>
            </div>
          </div>
        </FeatureCard>

        <FeatureCard title="Personal" text="Content studies how you write before it writes a word.">
          <div className="mx-6 mt-[34px] flex items-center justify-between rounded-[18px] border border-[#ECEAE4] bg-white p-[18px]">
            <div className="flex flex-col gap-[3px]">
              <strong className="text-xl font-semibold">Sounds like you</strong>
              <span className="text-[15px] text-[#6E6E6E]">Learned from your past posts</span>
            </div>
            <span aria-hidden className="flex items-center gap-1">
              <i className="h-3.5 w-[5px] rounded-[3px] bg-content" />
              <i className="h-[30px] w-[5px] rounded-[3px] bg-content" />
              <i className="h-[22px] w-[5px] rounded-[3px] bg-content" />
              <i className="h-9 w-[5px] rounded-[3px] bg-content" />
            </span>
          </div>
        </FeatureCard>

        <FeatureCard
          title="Always on"
          text="Morning ideas, evening recaps. Set a ritual once and it keeps going."
          className="overflow-hidden"
        >
          <div aria-hidden className="flex flex-1 items-center justify-center gap-3">
            <span className="grid size-[70px] shrink-0 place-items-center rounded-full bg-butter">
              <svg width="34" height="34" viewBox="0 0 34 34">
                <circle cx="17" cy="17" r="7" fill="#1B1B1B" />
                <path
                  d="M17 2v4M17 28v4M2 17h4M28 17h4M6.500 6.500l3 3M24.500 24.500l3 3M6.500 27.500l3 -3M24.500 9.500l3 -3"
                  stroke="#1B1B1B"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <Mascot size={96} />
            <span className="grid size-[70px] shrink-0 place-items-center rounded-full bg-content">
              <svg width="32" height="32" viewBox="0 0 32 32">
                <path d="M27 19 A12 12 0 1 1 14 5 A9.500 9.500 0 0 0 27 19Z" fill="#fff" />
              </svg>
            </span>
          </div>
        </FeatureCard>
      </div>
    </section>
  );
}
