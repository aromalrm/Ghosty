import type { ReactNode } from "react";
import { Mascot } from "@/components/brand/mascot";
import { cn } from "@/lib/utils";

// A small phone drawn in CSS, cropped by its grey frame.
function Phone({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex h-[440px] w-[228px] shrink-0 flex-col gap-3.5 rounded-[40px] border-6 border-app-line bg-black text-white",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Step({
  frameClassName,
  phone,
  caption,
}: {
  frameClassName: string;
  phone: ReactNode;
  caption: ReactNode;
}) {
  return (
    <figure className="flex flex-col items-center gap-5">
      <div className={cn("flex h-[340px] w-full justify-center overflow-hidden rounded-2xl bg-paper", frameClassName)}>
        {phone}
      </div>
      <figcaption className="flex items-center gap-2 text-base font-medium">{caption}</figcaption>
    </figure>
  );
}

export function ThreadSection() {
  return (
    <section className="mx-auto flex max-w-[1024px] flex-col gap-12 px-6 py-[88px]">
      <h2 className="font-display text-[clamp(34px,4vw,46px)] leading-[1.08] font-medium tracking-[-0.045em]">
        Say it, shape it, ship it.
        <br />
        All in one thread.
      </h2>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-7">
        <Step
          frameClassName="pt-7"
          phone={
            <Phone className="px-4 py-[34px]">
              <strong className="text-base font-semibold">What happened today?</strong>
              <div className="max-w-[164px] self-end rounded-[18px_18px_5px_18px] bg-content px-[13px] py-[11px] text-[13px] leading-[1.4]">
                A customer asked why we have no free plan. I told her the truth.
              </div>
              <div className="flex items-end gap-2">
                <Mascot head="content" size={32} />
                <div className="rounded-[18px_18px_18px_5px] bg-[#222222] px-[13px] py-[11px] text-[13px] leading-[1.4]">
                  That&apos;s a post. What did you say to her?
                </div>
              </div>
            </Phone>
          }
          caption={
            <span className="flex items-center gap-2 text-content-ink">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                <circle cx="9" cy="9" r="9" fill="#2F6BFF" />
                <rect x="7" y="3.500" width="4" height="7" rx="2" fill="#fff" />
                <path d="M5 9 a4 4 0 0 0 8 0 M9 13v1.500" fill="none" stroke="#fff" strokeWidth="1.400" strokeLinecap="round" />
              </svg>
              Say it
            </span>
          }
        />

        <Step
          frameClassName="items-end pb-7"
          phone={
            <Phone className="justify-end p-4">
              <div className="flex flex-col gap-2 rounded-[20px] bg-white p-4 text-[13px] leading-normal text-ink">
                <span>We don&apos;t have a free plan.</span>
                <span>A customer asked me why today. So I told her: free users would get our worst support.</span>
                <span>She paid that afternoon.</span>
              </div>
              <div className="flex gap-2 text-[13px] font-medium">
                <span className="flex-1 rounded-full bg-app-line py-2.5 text-center">Shorter</span>
                <span className="flex-1 rounded-full bg-app-line py-2.5 text-center">Bolder</span>
              </div>
              <span className="mb-2 rounded-full bg-white py-3 text-center text-sm font-semibold text-ink">Looks good</span>
            </Phone>
          }
          caption={
            <span className="flex items-center gap-2 text-growth-ink">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                <circle cx="9" cy="9" r="9" fill="#FF6A3D" />
                <path d="M5 13 l.700 -2.600 L10.800 5.300 l1.900 1.900 L7.600 12.300z" fill="#fff" />
              </svg>
              Shape it
            </span>
          }
        />

        <Step
          frameClassName="pt-7"
          phone={
            <Phone className="px-[18px] py-[38px]">
              <Mascot head="content" size={52} />
              <strong className="text-lg leading-[1.2] font-semibold">Post this on Tuesday morning?</strong>
              <div className="flex flex-col gap-3.5 pt-1.5 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-[#9A9A9A]">Where</span>
                  <span>LinkedIn, X</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9A9A9A]">When</span>
                  <span>Tue, 9:30</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#9A9A9A]">Written by</span>
                  <span>You + Content</span>
                </div>
              </div>
              <span className="mt-1 rounded-full bg-yes py-3 text-center text-sm font-semibold text-yes-ink">Schedule</span>
            </Phone>
          }
          caption={
            <span className="flex items-center gap-2 text-yes-text">
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
                <circle cx="9" cy="9" r="9" fill="#1FA97F" />
                <path
                  d="M9 13 V5.500 M5.800 8.500 L9 5.200 l3.200 3.300"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="1.900"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Ship it
            </span>
          }
        />
      </div>
    </section>
  );
}
