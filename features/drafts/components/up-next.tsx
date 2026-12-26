import { ListRow } from "@/components/brand/list-row";
import { ActionIcon } from "@/components/brand/action-icon";
import { PencilIcon } from "@/components/brand/icons";
import { listMyDrafts } from "../queries";
import { NETWORK_LABELS } from "../rules";
import { STATUS_LABELS } from "./status-label";

// The side panel on Today: the newest drafts. Reads the session: render inside <Suspense>.
export async function UpNext() {
  const drafts = await listMyDrafts(4);
  if (drafts.length === 0) {
    return (
      <div className="rounded-3xl bg-app-card px-[18px] py-4 text-[15px] leading-[1.4] text-app-muted">
        No drafts yet. Drafts I write in chat show up here.
      </div>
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
