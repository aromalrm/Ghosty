import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { ChevronLeftIcon } from "@/components/brand/icons";
import { Button, buttonVariants } from "@/components/ui/button";
import { deleteDraft } from "@/features/drafts/actions";
import { DraftEditor } from "@/features/drafts/components/draft-editor";
import { STATUS_LABELS } from "@/features/drafts/components/status-label";
import { VersionHistory } from "@/features/drafts/components/version-history";
import { getMyDraft } from "@/features/drafts/queries";
import { NETWORK_LABELS, containsUrl, isLocked, lengthProblem, type Network } from "@/features/drafts/rules";
import { ApproveForm } from "@/features/calendar/components/approve-form";
import { ScheduleStatus } from "@/features/calendar/components/schedule-status";
import { getDraftSchedule, getMyTimezone, listMyAccounts } from "@/features/calendar/queries";
import { isLiveMode } from "@/lib/social";
import { approvalTimes } from "@/lib/time";

export const metadata: Metadata = { title: "Draft" };

// Ask-for-changes chips, after the "4 Draft" artboard. They open the draft's chat with the
// request typed in, so the user can add to it before sending.
const REVISIONS = [
  { key: "shorter", label: "Shorter" },
  { key: "bolder", label: "Bolder" },
  { key: "plainer", label: "Plainer" },
] as const;

export default function DraftPage({ params }: PageProps<"/drafts/[id]">) {
  return (
    <AppPage>
      <Suspense fallback={<SectionSkeleton rows={4} />}>
        <DraftLoader params={params} />
      </Suspense>
    </AppPage>
  );
}

async function DraftLoader({ params }: { params: PageProps<"/drafts/[id]">["params"] }) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const draft = await getMyDraft(id);
  if (!draft || !draft.current) notFound();

  // Posts that are going out or have gone out can't change.
  const locked = isLocked(draft.status);

  return (
    <>
      <div className="flex items-center gap-3">
        <Link href="/drafts" aria-label="Back to drafts" className="grid size-11 shrink-0 place-items-center rounded-full bg-app-raised">
          <ChevronLeftIcon size={20} />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col">
          <h1 className="truncate text-[19px] font-semibold">{draft.title}</h1>
          <p className="text-sm text-app-muted">
            {NETWORK_LABELS[draft.network]} · {STATUS_LABELS[draft.status] ?? draft.status} · version {draft.current.version}
          </p>
        </div>
      </div>

      {/* Keyed by version, so the editor resets when a new version arrives. */}
      <DraftEditor key={draft.current.id} draftId={draft.id} network={draft.network} content={draft.current.content} locked={locked} />

      <Suspense fallback={<SectionSkeleton rows={2} />}>
        <ScheduleSection draftId={draft.id} network={draft.network} content={draft.current.content} locked={locked} />
      </Suspense>

      {draft.conversation_id && !locked ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-[17px] font-semibold">Ask for changes</h2>
          <div className="flex flex-wrap gap-2">
            {REVISIONS.map((revision) => (
              <Link
                key={revision.key}
                href={`/chat/${draft.conversation_id}?revise=${revision.key}&draft=${draft.id}`}
                className={buttonVariants({ variant: "quiet", size: "sm" })}
              >
                {revision.label}
              </Link>
            ))}
            <Link href={`/chat/${draft.conversation_id}`} className={buttonVariants({ variant: "quiet", size: "sm" })}>
              Something else
            </Link>
          </div>
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <h2 className="text-[17px] font-semibold">Versions</h2>
        <VersionHistory draftId={draft.id} versions={draft.versions} currentId={draft.current.id} locked={locked} />
      </section>

      {locked ? null : (
        <form action={deleteDraft} className="border-t border-app-line pt-6">
          <input type="hidden" name="draftId" value={draft.id} />
          <Button type="submit" variant="ghost" size="sm" className="text-destructive">
            Delete this draft
          </Button>
        </form>
      )}
    </>
  );
}

const ACTIVE = ["scheduled", "publishing", "needs_check", "published"];

async function ScheduleSection({ draftId, network, content, locked }: { draftId: string; network: Network; content: string; locked: boolean }) {
  const [schedule, timezone, accounts] = await Promise.all([getDraftSchedule(draftId), getMyTimezone(), listMyAccounts()]);
  const status = schedule ? <ScheduleStatus schedule={schedule} draftId={draftId} timezone={timezone} /> : null;
  if ((schedule && ACTIVE.includes(schedule.status)) || locked) return status;

  const account = accounts.find((item) => item.network === network);
  const blockedReason =
    lengthProblem(network, content) ??
    (isLiveMode() && account?.status !== "active" ? `Connect your ${NETWORK_LABELS[network]} account on the Calendar page first.` : null);
  const times = approvalTimes(timezone);
  return (
    <>
      {status}
      <ApproveForm
        draftId={draftId}
        networkLabel={NETWORK_LABELS[network]}
        defaultTime={times.defaultTime}
        minTime={times.minTime}
        timezone={timezone}
        xLinkCost={network === "x" && containsUrl(content)}
        blockedReason={blockedReason}
      />
    </>
  );
}
