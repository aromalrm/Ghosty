import { Hero } from "@/features/landing/components/hero";
import { HowItWorks } from "@/features/landing/components/how-it-works";
import {
  ClosingCta,
  ContentSection,
  Divider,
  Faq,
  NotesSection,
  SiteFooter,
} from "@/features/landing/components/more-sections";
import { SiteHeader } from "@/features/landing/components/site-header";
import { ThreadSection } from "@/features/landing/components/thread-section";

// The marketing site, built from the Website artboard in docs/design/canvas/Main.dc.html.
// The Growth parts of the artboard are left out: Ghosty has one head, Head of Content.
export default function HomePage() {
  return (
    <div className="overflow-hidden bg-white text-ink">
      <SiteHeader />
      <main id="top">
        <Hero />
        <HowItWorks />
        <ThreadSection />
        <NotesSection />
        <ContentSection />
        <Divider />
        <Faq />
        <ClosingCta />
      </main>
      <SiteFooter />
    </div>
  );
}
