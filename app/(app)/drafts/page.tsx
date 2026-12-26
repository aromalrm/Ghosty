import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { ActionIcon } from "@/components/brand/action-icon";
import { PencilIcon } from "@/components/brand/icons";
import { ListRow } from "@/components/brand/list-row";
import { STATUS_LABELS } from "@/features/drafts/components/status-label";
import { listMyDrafts } from "@/features/drafts/queries";
import { NETWORK_LABELS } from "@/features/drafts/rules";

export const metadata: Metadata = { title: "Drafts" };

export default function DraftsPage() {
  return (
    <AppPage title="Drafts">
      <Suspense fallback={<SectionSkeleton />}>
        <DraftList />
      </Suspense>
    </AppPage>
  );
}

async function DraftList() {
  const drafts = await listMyDrafts();
  if (drafts.length === 0) {
    return (
      <p className="rounded-3xl bg-app-card px-[18px] py-4 text-[15px] leading-[1.4] text-app-muted">
        No drafts yet. Tell me what happened on Today and I&apos;ll write the first one.
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-3">
      {drafts.map((draft) => (
        <ListRow
          key={draft.id}
          href={`/drafts/${draft.id}`}
          title={draft.title}
          description={`${NETWORK_LABELS[draft.network]} · ${STATUS_LABELS[draft.status] ?? draft.status}`}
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
