import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUp } from "lucide-react";
import { UserMenu, UserMenuSkeleton } from "@/components/app-shell/user-menu";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Chat" };

// Chat-first home screen. M0 shows the layout and empty states; streaming chat arrives in M2.
export default function ChatPage() {
  return (
    <div className="flex flex-1">
      <section className="flex flex-1 flex-col">
        {/* On phones the sidebar is a top bar, so the account menu lives here instead. */}
        <div className="border-b p-3 md:hidden">
          <Suspense fallback={<UserMenuSkeleton />}>
            <UserMenu />
          </Suspense>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">What&apos;s on your mind?</h1>
          <p className="max-w-md text-muted-foreground">
            Tell me what happened this week. I&apos;ll ask a couple of questions, then draft a post in your voice.
          </p>
        </div>

        <form className="mx-auto w-full max-w-2xl p-4" aria-label="Message">
          <div className="flex items-end gap-2 rounded-xl border bg-card p-2 shadow-sm">
            <label htmlFor="message" className="sr-only">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={2}
              disabled
              placeholder="Chat is coming in milestone M2."
              className="min-h-10 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
            />
            <Button type="submit" size="icon" disabled aria-label="Send">
              <ArrowUp />
            </Button>
          </div>
        </form>
      </section>

      {/* Side panel: drafts, calendar and results will open here next to the chat. */}
      <aside aria-label="Side panel" className="hidden w-80 shrink-0 flex-col gap-3 border-l p-4 lg:flex">
        <h2 className="text-sm font-medium">Up next</h2>
        <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
          No drafts yet. Drafts you approve will show here with their scheduled time.
        </div>
      </aside>
    </div>
  );
}
