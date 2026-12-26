import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Link expired" };

export default function AuthErrorPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-2xl font-semibold">That link didn&apos;t work</h1>
      <p className="max-w-sm text-muted-foreground">
        It may have expired or already been used. Sign in, or create your account again to get a new link.
      </p>
      <Link href="/sign-in" className={buttonVariants()}>
        Go to sign in
      </Link>
    </main>
  );
}
