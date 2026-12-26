import type { Metadata } from "next";
import Link from "next/link";
import { HeadBubble } from "@/components/brand/chat-bubble";
import { Screen, ScreenTitle } from "@/components/brand/screen";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Link expired" };

export default function AuthErrorPage() {
  return (
    <Screen>
      <ScreenTitle>That link didn&apos;t work</ScreenTitle>
      <HeadBubble head="content">
        It may have expired or already been used. Sign in, or create your account again to get a new
        link.
      </HeadBubble>
      <Link href="/sign-in" className={buttonVariants({ className: "mt-auto w-full" })}>
        Go to sign in
      </Link>
    </Screen>
  );
}
