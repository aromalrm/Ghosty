import type { Metadata } from "next";
import { Suspense } from "react";
import { UserMenu, UserMenuSkeleton } from "@/components/app-shell/user-menu";
import { HeadBubble } from "@/components/brand/chat-bubble";
import { PlusIcon } from "@/components/brand/icons";
import { ScreenTitle } from "@/components/brand/screen";

export const metadata: Metadata = { title: "Chat" };

// Chat-first home screen, styled after the "2 Today" artboard. Streaming chat arrives in M2,
// so the composer is shown but switched off.
export default function ChatPage() {
  return (
    <div className="flex flex-1">
      <section className="mx-auto flex w-full max-w-[640px] flex-1 flex-col gap-[22px] px-5 pt-8 pb-7">
        {/* On phones the sidebar is a top bar, so the account menu lives here instead. */}
        <div className="md:hidden">
          <Suspense fallback={<UserMenuSkeleton />}>
            <UserMenu />
          </Suspense>
        </div>

        <ScreenTitle>Today</ScreenTitle>
        <HeadBubble head="content">
          Tell me what happened this week. I&apos;ll ask one good question, then draft a post in your
          voice.
        </HeadBubble>

        <form className="mt-auto flex flex-col gap-2" aria-label="Message">
          <div className="flex min-h-[62px] items-center gap-2 rounded-full bg-app-raised py-[9px] pr-[9px] pl-6">
            <label htmlFor="message" className="sr-only">
              Message
            </label>
            <input
              id="message"
              name="message"
              disabled
              placeholder="What happened today?"
              className="min-w-0 flex-1 bg-transparent text-[17px] text-white outline-none placeholder:text-[#C4C4C4] disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled
              aria-label="Send"
              className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink disabled:cursor-not-allowed disabled:opacity-60"
            >
              <PlusIcon />
            </button>
          </div>
          <p className="text-center text-sm text-app-muted">Chat is coming in milestone M2.</p>
        </form>
      </section>

      {/* Side panel: drafts, calendar and results will open here next to the chat. */}
      <aside aria-label="Side panel" className="hidden w-80 shrink-0 flex-col gap-3 border-l border-app-line p-5 lg:flex">
        <h2 className="text-[17px] font-semibold">Up next</h2>
        <div className="rounded-3xl bg-app-card px-[18px] py-4 text-[15px] leading-[1.4] text-app-muted">
          No drafts yet. Drafts you approve will show here with their scheduled time.
        </div>
      </aside>
    </div>
  );
}
