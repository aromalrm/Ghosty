import type { Metadata } from "next";
import { Suspense } from "react";
import { SectionSkeleton } from "@/components/app-shell/app-page";
import { ActionIcon } from "@/components/brand/action-icon";
import { PencilIcon } from "@/components/brand/icons";
import { ListRow } from "@/components/brand/list-row";
import { Mascot } from "@/components/brand/mascot";
import { NewChatForm } from "@/features/chat/components/new-chat-form";
import { listMyConversations } from "@/features/chat/queries";
import { UpNext } from "@/features/drafts/components/up-next";

export const metadata: Metadata = { title: "Today" };

// The chat-first home screen. Writing here starts a chat; recent chats sit underneath and
// what's coming up sits on the right on wide screens.
export default function TodayPage() {
  return (
    <div className="flex flex-1">
      <section className="stagger mx-auto flex w-full max-w-[720px] flex-1 flex-col gap-8 px-5 pt-10 pb-7 md:px-10 md:pt-[12vh]">
        <div className="flex flex-col items-center gap-4 text-center">
          <Mascot size={84} className="bob" />
          <h1 className="font-display text-[32px] leading-[1.1] font-medium tracking-[-0.04em] text-balance md:text-[38px]">
            What should we write today?
          </h1>
          <p className="max-w-[460px] text-[17px] leading-[1.45] text-app-muted">
            Tell me what happened this week. I&apos;ll ask one good question, then draft a post in your voice.
          </p>
        </div>
        <NewChatForm />
        <div className="flex flex-col gap-3 pt-2">
          <h2 className="text-[17px] font-semibold">Recent chats</h2>
          <Suspense fallback={<SectionSkeleton rows={2} />}>
            <RecentChats />
          </Suspense>
        </div>
      </section>
      <aside aria-label="Up next" className="hidden w-80 shrink-0 flex-col gap-3 border-l border-app-line p-5 xl:flex">
        <h2 className="text-[17px] font-semibold">Up next</h2>
        <Suspense fallback={<SectionSkeleton rows={2} />}>
          <UpNext />
        </Suspense>
      </aside>
    </div>
  );
}

async function RecentChats() {
  const conversations = await listMyConversations(6);
  if (conversations.length === 0) {
    return <p className="text-[15px] text-app-muted">No chats yet. Your first one starts above.</p>;
  }
  return (
    <div className="stagger grid gap-3 sm:grid-cols-2">
      {conversations.map((conversation) => (
        <ListRow
          key={conversation.id}
          href={`/chat/${conversation.id}`}
          title={conversation.title}
          icon={
            <ActionIcon colour="write" size={38}>
              <PencilIcon size={18} />
            </ActionIcon>
          }
        />
      ))}
    </div>
  );
}
