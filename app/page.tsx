import { Hero } from "@/features/landing/components/hero";
import { HowItWorks } from "@/features/landing/components/how-it-works";
import {
  ClosingCta,
  ContentSection,
  Divider,
  Faq,
  GrowthSection,
  NotesSection,
  SiteFooter,
} from "@/features/landing/components/more-sections";
import { SiteHeader } from "@/features/landing/components/site-header";
import { ThreadSection } from "@/features/landing/components/thread-section";

// The marketing site, built from the Website artboard in docs/design/canvas/Main.dc.html.
// The Growth sections describe a planned head (see PROJECT.md); only Content is in v1.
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
        <GrowthSection />
        <Divider />
        <Faq />
        <ClosingCta />
      </main>
      <SiteFooter />
    </div>
  );
}
