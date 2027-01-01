import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/brand/icons";
import { getMyTimezone } from "@/features/calendar/queries";
import { CsvImportForm } from "@/features/results/components/csv-import-form";
import { NetworkSummary } from "@/features/results/components/network-summary";
import { ResultList } from "@/features/results/components/result-list";
import { ReviewView } from "@/features/results/components/review-view";
import { WriteReviewForm } from "@/features/results/components/write-review-form";
import { getMyWeeklyReview, listMyResults } from "@/features/results/queries";
import { isLiveMode } from "@/lib/social";
import { addDays, formatDateKey, isDateKey, weekStart, zonedDateKey } from "@/lib/time";

export const metadata: Metadata = { title: "Results" };

export default function ResultsPage({ searchParams }: PageProps<"/results">) {
  return (
    <AppPage title="Results" description="How your posts did, and what to write next." width="wide">
      <Suspense fallback={<SectionSkeleton rows={1} />}>
        <Summary />
      </Suspense>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Suspense fallback={<SectionSkeleton rows={3} />}>
          <Review searchParams={searchParams} />
        </Suspense>
        <div className="flex flex-col gap-6">
          <Suspense fallback={<SectionSkeleton rows={4} />}>
            <Posts />
          </Suspense>
          <CsvImportForm />
        </div>
      </div>
    </AppPage>
  );
}

async function Summary() {
  const rows = await listMyResults(30);
  return <NetworkSummary rows={rows} />;
}

async function Review({ searchParams }: { searchParams: PageProps<"/results">["searchParams"] }) {
  const params = await searchParams;
  const timezone = await getMyTimezone();
  const thisWeek = weekStart(zonedDateKey(new Date(), timezone));
  const requested = typeof params.week === "string" && isDateKey(params.week) ? weekStart(params.week) : null;
  // By default, review the last full week.
  const monday = requested ?? addDays(thisWeek, -7);
  const saved = await getMyWeeklyReview(monday);

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-app-card p-5">
      <div className="flex items-center gap-2">
        <Link href={`/results?week=${addDays(monday, -7)}`} aria-label="Previous week" className="press grid size-11 place-items-center rounded-full bg-app-raised">
          <ChevronLeftIcon size={20} />
        </Link>
        <h2 className="flex-1 text-center text-[17px] font-semibold">
          Week of {formatDateKey(monday, { month: "short", day: "numeric" })}
        </h2>
        {monday < thisWeek ? (
          <Link href={`/results?week=${addDays(monday, 7)}`} aria-label="Next week" className="press grid size-11 place-items-center rounded-full bg-app-raised">
            <ChevronRightIcon size={20} />
          </Link>
        ) : (
          <span className="size-11" />
        )}
      </div>
      {saved ? (
        <ReviewView review={saved.review} facts={saved.facts} />
      ) : (
        <p className="text-[15px] leading-[1.4] text-app-muted">
          No review for this week yet. I&apos;ll read the week&apos;s numbers and tell you what worked, why, and 3 ideas for next week.
        </p>
      )}
      <WriteReviewForm week={monday} again={Boolean(saved)} />
    </section>
  );
}

async function Posts() {
  const [rows, timezone] = await Promise.all([listMyResults(30), getMyTimezone()]);
  const live = isLiveMode();

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[19px] font-semibold">Last 30 days</h2>
      {rows.length === 0 ? (
        <p className="text-[15px] text-app-muted">
          Nothing has gone out yet. Approve a draft and its numbers show up here.{" "}
          <Link href="/drafts" className="text-content underline">
            See drafts
          </Link>
        </p>
      ) : (
        <ResultList rows={rows} timezone={timezone} live={live} />
      )}
      {!live ? <p className="text-sm text-app-muted">Test mode: posts didn&apos;t really go out, so X numbers aren&apos;t synced.</p> : null}
    </section>
  );
}
