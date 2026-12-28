import { NETWORK_LABELS, NETWORKS } from "@/features/drafts/rules";
import { cn } from "@/lib/utils";
import type { ResultRow } from "../data";

const BAR_COLOURS = { linkedin: "bg-[#0A66C2]", x: "bg-white" } as const;

function sum(rows: ResultRow[], key: "impressions" | "likes" | "comments") {
  return rows.reduce((total, row) => total + (row[key] ?? 0), 0);
}

const number = new Intl.NumberFormat("en-US");

// The last 30 days at a glance, one row per network. Every figure comes from saved readings;
// a network with no readings says so instead of showing a made-up zero.
export function NetworkSummary({ rows }: { rows: ResultRow[] }) {
  const perNetwork = NETWORKS.map((network) => {
    const posts = rows.filter((row) => row.network === network);
    const measured = posts.some((row) => row.impressions !== null);
    return { network, posts: posts.length, measured, impressions: sum(posts, "impressions"), likes: sum(posts, "likes"), comments: sum(posts, "comments") };
  });
  const most = Math.max(1, ...perNetwork.map((item) => item.impressions));

  return (
    <section aria-label="Last 30 days by network" className="grid gap-3 sm:grid-cols-2">
      {perNetwork.map((item) => (
        <div key={item.network} className="flex flex-col gap-3 rounded-3xl bg-app-card p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[17px] font-semibold">{NETWORK_LABELS[item.network]}</h2>
            <span className="text-[15px] text-app-muted">
              {item.posts} {item.posts === 1 ? "post" : "posts"}
            </span>
          </div>
          {item.measured ? (
            <>
              <div className="flex items-end gap-2">
                <span className="font-display text-[34px] leading-none font-medium tracking-[-0.03em]">{number.format(item.impressions)}</span>
                <span className="pb-1 text-[15px] text-app-muted">impressions</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-app-raised" aria-hidden>
                <div
                  className={cn("h-full rounded-full", BAR_COLOURS[item.network])}
                  style={{ width: `${Math.max(4, Math.round((item.impressions / most) * 100))}%` }}
                />
              </div>
              <p className="text-[15px] text-app-muted">
                {number.format(item.likes)} likes · {number.format(item.comments)} comments
              </p>
            </>
          ) : (
            <p className="text-[15px] leading-[1.4] text-app-muted">
              {item.posts === 0 ? "Nothing posted here in the last 30 days." : "No numbers yet. Add them on each post below."}
            </p>
          )}
        </div>
      ))}
    </section>
  );
}
