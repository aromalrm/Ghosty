import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { ActionIcon } from "@/components/brand/action-icon";
import { HeadBubble } from "@/components/brand/chat-bubble";
import { PencilIcon } from "@/components/brand/icons";
import { ListRow } from "@/components/brand/list-row";
import { NewChatForm } from "@/features/chat/components/new-chat-form";
import { listMyConversations } from "@/features/chat/queries";
import { UpNext } from "@/features/drafts/components/up-next";

export const metadata: Metadata = { title: "Today" };

// The chat-first home screen, after the "2 Today" artboard. Writing here starts a chat.
export default function TodayPage() {
  return (
    <div className="flex flex-1">
      <AppPage title="Today">
        <HeadBubble>
          Tell me what happened this week. I&apos;ll ask one good question, then draft a post in your voice.
        </HeadBubble>
        <NewChatForm />
        <h2 className="mt-2 text-[17px] font-semibold">Recent chats</h2>
        <Suspense fallback={<SectionSkeleton rows={2} />}>
          <RecentChats />
        </Suspense>
      </AppPage>
      <aside aria-label="Up next" className="hidden w-80 shrink-0 flex-col gap-3 border-l border-app-line p-5 lg:flex">
        <h2 className="text-[17px] font-semibold">Up next</h2>
        <Suspense fallback={<SectionSkeleton rows={2} />}>
          <UpNext />
        </Suspense>
      </aside>
    </div>
  );
}

async function RecentChats() {
  const conversations = await listMyConversations(10);
  if (conversations.length === 0) {
    return <p className="text-[15px] text-app-muted">No chats yet. Your first one starts above.</p>;
  }
  return (
    <div className="flex flex-col gap-3">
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
