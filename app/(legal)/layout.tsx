import Link from "next/link";
import { SiteFooter } from "@/features/landing/components/more-sections";
import { APP_NAME } from "@/lib/constants";

// Privacy and terms: plain reading pages in the light marketing look.
export default function LegalLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-col bg-white text-ink">
      <header className="mx-auto flex w-full max-w-[720px] items-center px-6 py-6">
        <Link href="/" className="text-lg font-semibold">
          {APP_NAME}
        </Link>
      </header>
      <main className="mx-auto w-full max-w-[720px] flex-1 px-6 pb-20">{children}</main>
      <SiteFooter />
    </div>
  );
}
