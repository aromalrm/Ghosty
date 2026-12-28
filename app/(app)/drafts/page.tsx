import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { PlusIcon } from "@/components/brand/icons";
import { NetworkBadge } from "@/features/drafts/components/network-badge";
import { STATUS_LABELS } from "@/features/drafts/components/status-label";
import { listMyDrafts } from "@/features/drafts/queries";
import { NETWORK_LABELS } from "@/features/drafts/rules";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Drafts" };

// The tabs above the list. Each groups the draft statuses a person thinks of together.
const FILTERS = [
  { id: "all", label: "All", statuses: null },
  { id: "review", label: "To review", statuses: ["draft", "cancelled"] },
  { id: "scheduled", label: "Scheduled", statuses: ["approved", "scheduled", "publishing"] },
  { id: "posted", label: "Posted", statuses: ["published"] },
  { id: "attention", label: "Needs a look", statuses: ["failed", "needs_check"] },
] as const;

type FilterId = (typeof FILTERS)[number]["id"];

// The colour of each status pill: waiting, on its way, done or a problem.
const STATUS_TONES: Record<string, string> = {
  draft: "bg-app-raised text-white",
  cancelled: "bg-app-raised text-app-muted",
  approved: "bg-content/20 text-[#8FB0FF]",
  scheduled: "bg-content/20 text-[#8FB0FF]",
  publishing: "bg-content/20 text-[#8FB0FF]",
  published: "bg-[#2CC295]/15 text-[#2CC295]",
  failed: "bg-destructive/15 text-destructive",
  needs_check: "bg-[#FFCB52]/15 text-[#FFCB52]",
};

function chosenFilter(value: string | string[] | undefined): FilterId {
  return FILTERS.find((filter) => filter.id === value)?.id ?? "all";
}

const NEW_DRAFT = (
  <Link
    href="/chat"
    className="flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-ink hover:opacity-90"
  >
    <PlusIcon size={18} />
    New draft
  </Link>
);

export default function DraftsPage({ searchParams }: PageProps<"/drafts">) {
  return (
    <AppPage title="Drafts" description="Everything I've written for you. Nothing posts until you approve it." actions={NEW_DRAFT} width="wide">
      <Suspense fallback={<SectionSkeleton />}>
        <DraftList searchParams={searchParams} />
      </Suspense>
    </AppPage>
  );
}

async function DraftList({ searchParams }: { searchParams: PageProps<"/drafts">["searchParams"] }) {
  const [params, drafts] = await Promise.all([searchParams, listMyDrafts()]);
  const current = chosenFilter(params.show);

  if (drafts.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-3xl bg-app-card p-6">
        <p className="text-[17px] font-semibold">No drafts yet.</p>
        <p className="text-[15px] leading-[1.4] text-app-muted">Tell me what happened this week and I&apos;ll write the first one.</p>
        <Link href="/chat" className="text-[15px] text-content underline">
          Start a chat
        </Link>
      </div>
    );
  }

  const counts = Object.fromEntries(
    FILTERS.map((filter) => [
      filter.id,
      filter.statuses ? drafts.filter((draft) => (filter.statuses as readonly string[]).includes(draft.status)).length : drafts.length,
    ]),
  );
  const filter = FILTERS.find((item) => item.id === current) ?? FILTERS[0];
  const shown = filter.statuses
    ? drafts.filter((draft) => (filter.statuses as readonly string[]).includes(draft.status))
    : drafts;

  return (
    <div className="flex flex-col gap-5">
      <nav aria-label="Filter drafts" className="-mx-5 flex gap-1.5 overflow-x-auto px-5 md:mx-0 md:px-0">
        {FILTERS.map((item) => (
          <Link
            key={item.id}
            href={item.id === "all" ? "/drafts" : `/drafts?show=${item.id}`}
            aria-current={current === item.id ? "page" : undefined}
            className={cn(
              "flex min-h-10 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-medium whitespace-nowrap",
              current === item.id ? "bg-white text-ink" : "border border-app-line text-app-muted hover:text-white",
            )}
          >
            {item.label}
            <span className={cn("text-[13px]", current === item.id ? "text-ink/60" : "text-app-muted")}>{counts[item.id]}</span>
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className="text-[15px] text-app-muted">Nothing here right now.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((draft) => (
            <li key={draft.id}>
              <Link
                href={`/drafts/${draft.id}`}
                className="flex h-full flex-col gap-3 rounded-3xl bg-app-card p-5 transition-colors hover:bg-app-raised"
              >
                <div className="flex items-center gap-2.5">
                  <NetworkBadge network={draft.network} />
                  <span className="text-[15px] text-app-muted">{NETWORK_LABELS[draft.network]}</span>
                  <span
                    className={cn(
                      "ml-auto rounded-full px-2.5 py-1 text-[13px] font-semibold",
                      STATUS_TONES[draft.status] ?? "bg-app-raised text-white",
                    )}
                  >
                    {STATUS_LABELS[draft.status] ?? draft.status}
                  </span>
                </div>
                <h2 className="line-clamp-2 text-[17px] leading-[1.3] font-semibold">{draft.title}</h2>
                {draft.preview ? (
                  <p className="line-clamp-3 text-[15px] leading-[1.45] whitespace-pre-line text-app-muted">{draft.preview}</p>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
