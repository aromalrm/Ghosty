import Link from "next/link";
import { GhostGroup } from "@/components/brand/ghost-group";
import { Mascot } from "@/components/brand/mascot";
import { APP_NAME } from "@/lib/constants";

const NOTES = [
  {
    title: "Rough notes in, posts out",
    text: "Type a messy thought in a minute. Content asks for the story behind it and leaves out the rambling.",
  },
  {
    title: "Honest, not flattering",
    text: "When an idea is weak, Content says so and offers a sharper angle.",
  },
  {
    title: "Nothing made up",
    text: "No invented clients, numbers or quotes. If a post needs one, it leaves a gap and asks you.",
  },
  {
    title: "A memory you can edit",
    text: "See everything Content knows about you. Correct a line once and it stays corrected.",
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
          <Mascot size={48} />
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
    question: "Which networks does it post to?",
    answer: "LinkedIn and X to start. You approve every post before it goes out.",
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
          Your next post starts here.
        </h2>
        <Link
          href="/hello"
          className="flex min-h-[50px] items-center rounded-full bg-white px-7 text-[17px] font-semibold text-ink"
        >
          Say hello
        </Link>
        <GhostGroup className="mt-3 block w-full max-w-[560px]" />
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto flex w-full max-w-[1024px] flex-wrap justify-between gap-5 px-6 pb-14 text-[15px] text-[#666666]">
      <span>{APP_NAME}</span>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Link href="/#how" className="text-ink hover:text-content-ink">
          How it works
        </Link>
        <Link href="/#faq" className="text-ink hover:text-content-ink">
          FAQ
        </Link>
        <Link href="/privacy" className="text-ink hover:text-content-ink">
          Privacy
        </Link>
        <Link href="/terms" className="text-ink hover:text-content-ink">
          Terms
        </Link>
      </div>
    </footer>
  );
}
