import type { Metadata } from "next";
import { Inter, Onest } from "next/font/google";
import { PreviewBanner } from "@/components/preview-banner";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";
import "./globals.css";

// Inter for everything you read, Onest for headlines (see the Components artboard).
// next/font downloads them at build time and serves them from our own domain.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
  description: APP_TAGLINE,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${onest.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <PreviewBanner />
        {children}
      </body>
    </html>
  );
}
