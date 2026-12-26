import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 py-24 text-center">
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">{APP_NAME}</h1>
        <p className="text-lg text-muted-foreground">{APP_TAGLINE}</p>
        <p className="mx-auto max-w-md text-muted-foreground">
          Tell it what happened this week. It interviews you, drafts a post in your voice, and
          schedules it once you approve.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/sign-up" className={buttonVariants({ size: "lg" })}>
          Create an account
        </Link>
        <Link href="/sign-in" className={buttonVariants({ size: "lg", variant: "outline" })}>
          Sign in
        </Link>
      </div>
    </main>
  );
}
