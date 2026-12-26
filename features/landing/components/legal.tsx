import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/lib/constants";

export function LegalTitle({ title, updated }: { title: string; updated: string }) {
  return (
    <div className="flex flex-col gap-2 pb-6">
      <h1 className="font-display text-[40px] leading-tight font-semibold">{title}</h1>
      <p className="text-[15px] text-[#666666]">Last updated {updated}</p>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 py-4 text-[17px] leading-[1.55] text-[#333333]">
      <h2 className="text-[21px] font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function ContactLine() {
  return CONTACT_EMAIL ? (
    <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
      {CONTACT_EMAIL}
    </a>
  ) : (
    <>us at the support address shown in the app once it is set up</>
  );
}
