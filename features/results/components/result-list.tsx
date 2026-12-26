import Link from "next/link";
import { NETWORK_LABELS } from "@/features/drafts/rules";
import { formatInZone } from "@/lib/time";
import type { ResultRow } from "../data";
import { MetricsForm } from "./metrics-form";
import { Numbers } from "./review-view";

// Published posts with their latest numbers. X numbers come from the daily sync in live
// mode; everything else can be typed in.
export function ResultList({ rows, timezone, live }: { rows: ResultRow[]; timezone: string; live: boolean }) {
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((row) => {
        const synced = row.network === "x" && live;
        return (
          <li key={row.scheduledPostId} className="flex flex-col gap-2 rounded-2xl bg-app-card p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <Link href={`/drafts/${row.draftId}`} className="text-[16px] font-medium hover:underline">
                {row.title}
              </Link>
              <span className="text-sm text-app-muted">
                {NETWORK_LABELS[row.network]} · {formatInZone(new Date(row.publishedAt), timezone, { month: "short", day: "numeric" })}
              </span>
            </div>
            <p className="text-[15px]">
              <Numbers post={row} />
            </p>
            {row.measuredAt ? (
              <p className="text-xs text-app-muted">
                {row.source === "x_api" ? "From X" : row.source === "csv" ? "Imported" : "Entered by you"},{" "}
                {formatInZone(new Date(row.measuredAt), timezone, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
              </p>
            ) : null}
            {synced ? (
              <p className="text-xs text-app-muted">Updated from X once a day.</p>
            ) : (
              <details className="group">
                <summary className="cursor-pointer text-sm text-content">{row.measuredAt ? "Update numbers" : "Add numbers"}</summary>
                <div className="pt-3">
                  <MetricsForm scheduledPostId={row.scheduledPostId} />
                </div>
              </details>
            )}
            {row.url ? (
              <a href={row.url} target="_blank" rel="noreferrer" className="text-sm text-app-muted underline">
                Open the post
              </a>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
