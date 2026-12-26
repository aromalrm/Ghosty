import Link from "next/link";
import { Mascot } from "@/components/brand/mascot";
import { APP_NAME } from "@/lib/constants";

const NOTES = [
  {
    title: "Voice notes in, posts out",
    text: "Talk for a minute on your walk home. Content finds the story and leaves out the rambling.",
  },
  {
    title: "Bets, not busywork",
    text: "Growth suggests one small test at a time, tells you why, and says when to stop.",
  },
  {
    title: "They talk to each other",
    text: "When Growth sees a topic landing, Content already has the follow-up drafted for you.",
  },
  {
    title: "A memory you can edit",
    text: "See everything both heads know about you. Correct a line once and it stays corrected.",
  },
];

export function NotesSection() {
  return (
    <section className="bg-paper">
      <div className="mx-auto grid max-w-[1024px] grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] gap-x-20 gap-y-16 px-6 py-24">
        {NOTES.map((note) => (
          <div key={note.title} className="flex flex-col gap-2.5">
            <h3 className="text-base font-semibold text-content-ink">{note.title}</h3>
            <p className="text-lg leading-normal text-[#4A4A4A]">{note.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Bullets({ items }: { items: { label: string; colour: string }[] }) {
  return (
    <ul className="flex flex-col gap-3.5 text-[17px] font-medium">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-3">
          <span aria-hidden className={`size-3 rounded-[4px] ${item.colour}`} />
          {item.label}
        </li>
      ))}
    </ul>
  );
}

const headingClasses =
  "font-display text-[clamp(34px,4vw,46px)] leading-[1.08] font-medium tracking-[-0.045em]";
const sectionClasses =
  "mx-auto grid max-w-[1024px] grid-cols-[repeat(auto-fit,minmax(min(400px,100%),1fr))] items-center gap-16 px-6 py-28";

export function ContentSection() {
  return (
    <section id="content" className={sectionClasses}>
      <div className="flex flex-col items-start gap-[26px]">
        <p className="text-base font-semibold text-content-ink">Head of Content</p>
        <h2 className={headingClasses}>You have the stories. Content has the pencil.</h2>
        <p className="text-lg leading-normal text-[#555555]">
          It asks one good question, then writes the draft. Reply the way you&apos;d brief a writer and it
          tries again.
        </p>
        <Bullets
          items={[
            { label: "Drafts in your own phrasing", colour: "bg-content" },
            { label: "One calendar for every channel", colour: "bg-butter" },
            { label: "Good posts turned into new ones", colour: "bg-pink" },
          ]}
        />
        <Link href="/hello" className="flex items-center gap-3.5 rounded-[18px] bg-warm py-3 pr-[22px] pl-3 hover:text-content-ink">
          <Mascot head="content" size={48} />
          <span className="flex flex-col gap-0.5">
            <strong className="text-base font-semibold">Write a post</strong>
            <span className="text-[15px] text-[#666666]">Open the screen</span>
          </span>
        </Link>
      </div>
      <div className="flex flex-col gap-4 rounded-[28px] bg-content-soft px-8 py-11">
        <div className="max-w-[290px] self-end rounded-[24px_24px_6px_24px] bg-content px-5 py-4 text-base leading-[1.45] text-white">
          Make the opening less polite.
        </div>
        <div className="flex flex-col gap-3.5 rounded-3xl bg-white p-[26px] text-[17px] leading-normal">
          <span>
            <s className="text-[#6E6E6E]">I&apos;ve been thinking a lot about pricing lately.</s>{" "}
            <span className="rounded-md bg-[#FFE9B0] px-[5px] py-px">Your pricing page is lying to you.</span>
          </span>
          <span>Ours did for a year. We tested the button colour. We never asked anyone why they left.</span>
        </div>
        <div className="flex flex-wrap gap-2.5 text-[15px] font-medium">
          <span className="rounded-full bg-white px-[18px] py-[11px]">Keep it</span>
          <span className="rounded-full bg-white px-[18px] py-[11px]">Try another</span>
        </div>
      </div>
    </section>
  );
}

export function GrowthSection() {
  return (
    <section id="growth" className={sectionClasses}>
      <div className="flex flex-col items-start gap-[26px]">
        <p className="text-base font-semibold text-growth-ink">Head of Growth</p>
        <h2 className={headingClasses}>Always looking up. Never hand-waving.</h2>
        <p className="text-lg leading-normal text-[#555555]">
          It watches what your audience does and brings you the next thing to try, with the reason in
          one sentence.
        </p>
        <Bullets
          items={[
            { label: "One clear bet each week", colour: "bg-growth" },
            { label: "Results in plain English", colour: "bg-yes" },
            { label: "Alerts when your niche moves", colour: "bg-butter" },
          ]}
        />
        <Link href="/hello" className="flex items-center gap-3.5 rounded-[18px] bg-warm py-3 pr-[22px] pl-3 hover:text-content-ink">
          <Mascot head="growth" size={48} />
          <span className="flex flex-col gap-0.5">
            <strong className="text-base font-semibold">See this week&apos;s bets</strong>
            <span className="text-[15px] text-[#666666]">Open the screen</span>
          </span>
        </Link>
      </div>
      <div className="flex flex-col gap-3.5 rounded-[28px] bg-growth-soft px-8 py-11">
        <div className="flex flex-col gap-[18px] rounded-3xl bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <strong className="text-lg font-semibold">Question vs. statement</strong>
            <span className="rounded-full bg-[#D8F5EA] px-3 py-1.5 text-sm font-semibold text-[#0B5B42]">Running</span>
          </div>
          <div className="flex flex-col gap-3 text-[15px] font-medium">
            <div className="flex flex-col gap-[7px]">
              <span>Opens with a question</span>
              <span className="block h-4 rounded-lg bg-warm">
                <span className="block h-4 w-[78%] rounded-lg bg-growth" />
              </span>
            </div>
            <div className="flex flex-col gap-[7px]">
              <span>Opens with a statement</span>
              <span className="block h-4 rounded-lg bg-warm">
                <span className="block h-4 w-[46%] rounded-lg bg-butter" />
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-end gap-3">
          <Mascot head="growth" size={52} />
          <div className="rounded-[24px_24px_24px_6px] bg-white px-5 py-4 text-base leading-[1.45]">
            Questions are ahead. Two more posts and I&apos;ll be sure enough to call it.
          </div>
        </div>
      </div>
    </section>
  );
}

export function Divider() {
  return <div className="mx-auto h-px max-w-[976px] bg-line" />;
}

const FAQS = [
  {
    question: "Will it post without asking me?",
    answer: "No. A post waits in your queue until you approve it and pick a time.",
  },
  {
    question: "How does it learn my voice?",
    answer: "Paste in a few posts you're proud of. It learns from those, and from every edit you make.",
  },
  {
    question: "Do I need both heads?",
    answer: "You can start with one and bring the other in when you're ready.",
  },
];

export function Faq() {
  return (
    <section
      id="faq"
      className="mx-auto grid max-w-[1024px] grid-cols-[repeat(auto-fit,minmax(min(380px,100%),1fr))] gap-x-16 gap-y-10 px-6 py-[104px]"
    >
      <h2 className={headingClasses}>Fair questions.</h2>
      <div className="flex flex-col">
        {FAQS.map((faq, index) => (
          <details
            key={faq.question}
            open
            className={
              index === 0
                ? "border-b border-line pb-[22px]"
                : index === FAQS.length - 1
                  ? "py-[22px]"
                  : "border-b border-line py-[22px]"
            }
          >
            <summary className="min-h-11 cursor-pointer text-lg font-semibold">{faq.question}</summary>
            <p className="mt-1.5 text-[17px] leading-normal text-[#555555]">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function ClosingCta() {
  return (
    <section className="mx-auto max-w-[1024px] px-6 pb-[88px]">
      <div className="flex flex-col items-center gap-7 overflow-hidden rounded-[36px] bg-black px-8 pt-[72px] text-center text-white">
        <h2 className="font-display text-[clamp(38px,5vw,60px)] leading-[1.04] font-medium tracking-[-0.05em]">
          Put your heads together.
        </h2>
        <Link
          href="/hello"
          className="flex min-h-[50px] items-center rounded-full bg-white px-7 text-[17px] font-semibold text-ink"
        >
          Meet your team
        </Link>
        <div aria-hidden className="mt-3 flex h-[170px] gap-2.5">
          <Mascot head="content" size={220} />
          <Mascot head="growth" size={220} />
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-[1024px] flex-wrap justify-between gap-5 px-6 pb-14 text-[15px] text-[#666666]">
      <span>{APP_NAME}</span>
      <div className="flex gap-6">
        <a href="#how" className="text-ink hover:text-content-ink">
          How it works
        </a>
        <a href="#faq" className="text-ink hover:text-content-ink">
          FAQ
        </a>
        <a href="#top" className="text-ink hover:text-content-ink">
          Back to top
        </a>
      </div>
    </footer>
  );
}
