import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { ChevronLeftIcon } from "@/components/brand/icons";
import { Button } from "@/components/ui/button";
import { deleteConversation } from "@/features/chat/actions";
import { Chat } from "@/features/chat/components/chat";
import { getMyConversation } from "@/features/chat/queries";

export const metadata: Metadata = { title: "Chat" };

// What the draft page's chips ask for, typed into the box for the user to send.
const REVISION_TEXT: Record<string, string> = {
  shorter: "Make this draft shorter. Keep the part people would repeat.",
  bolder: "Make this draft bolder. Stronger opening, still true.",
  plainer: "Make this draft plainer. Simpler words, no flourishes.",
};

export default function ChatPage({ params, searchParams }: PageProps<"/chat/[id]">) {
  return (
    <AppPage>
      <Suspense fallback={<SectionSkeleton />}>
        <ChatLoader params={params} searchParams={searchParams} />
      </Suspense>
    </AppPage>
  );
}

async function ChatLoader({
  params,
  searchParams,
}: {
  params: PageProps<"/chat/[id]">["params"];
  searchParams: PageProps<"/chat/[id]">["searchParams"];
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const revise = typeof query.revise === "string" ? REVISION_TEXT[query.revise] : undefined;
  const draftId = typeof query.draft === "string" && z.uuid().safeParse(query.draft).success ? query.draft : null;
  const initialInput = revise && draftId ? `${revise} (draft ${draftId})` : "";
  if (!z.uuid().safeParse(id).success) notFound();
  const conversation = await getMyConversation(id);
  if (!conversation) notFound();

  return (
    <>
      <div className="flex items-center gap-3">
        <Link href="/chat" aria-label="Back to Today" className="press grid size-11 shrink-0 place-items-center rounded-full bg-app-raised">
          <ChevronLeftIcon size={20} />
        </Link>
        <h1 className="min-w-0 flex-1 truncate text-[19px] font-semibold">{conversation.title}</h1>
        <form action={deleteConversation}>
          <input type="hidden" name="id" value={conversation.id} />
          <Button type="submit" variant="ghost" size="sm">
            Delete chat
          </Button>
        </form>
      </div>
      <Chat id={conversation.id} initialMessages={conversation.messages} initialInput={initialInput} />
    </>
  );
}
