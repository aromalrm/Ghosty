import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/brand/icons";
import { Accounts } from "@/features/calendar/components/accounts";
import { getMyTimezone, listMyAccounts, listMyCalendar } from "@/features/calendar/queries";
import { STATUS_LABELS } from "@/features/drafts/components/status-label";
import { NETWORK_LABELS, NETWORKS } from "@/features/drafts/rules";
import { isLiveMode } from "@/lib/social";
import { addDays, formatDateKey, formatInZone, isDateKey, weekStart, zonedDateKey, zonedTimeToUtc } from "@/lib/time";

export const metadata: Metadata = { title: "Calendar" };

const CONNECT_ERRORS: Record<string, string> = {
  not_configured: "Connecting this network isn't switched on yet.",
  preview: "This is the design preview, so accounts can't be connected.",
  denied: "You didn't allow access, so nothing was connected.",
  expired: "That sign-in took too long or came from another browser. Try again.",
  failed: "We couldn't connect the account. Try again in a minute.",
  unknown: "That network isn't supported.",
};

export default function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  return (
    <AppPage title="Calendar">
      <Suspense fallback={<SectionSkeleton rows={4} />}>
        <Week searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<SectionSkeleton rows={2} />}>
        <AccountsSection />
      </Suspense>
    </AppPage>
  );
}

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

async function Week({ searchParams }: { searchParams: PageProps<"/calendar">["searchParams"] }) {
  const params = await searchParams;
  const timezone = await getMyTimezone();
  const today = zonedDateKey(new Date(), timezone);
  const requested = one(params.week);
  const monday = weekStart(requested && isDateKey(requested) ? requested : today);
  const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  const from = zonedTimeToUtc(`${monday}T00:00`, timezone) ?? new Date();
  const to = zonedTimeToUtc(`${addDays(monday, 7)}T00:00`, timezone) ?? new Date();
  const items = await listMyCalendar(from, to);

  const connected = one(params.connected);
  const connectError = one(params.connect_error);
  const network = NETWORKS.find((item) => item === (connected ?? one(params.network)));

  return (
    <section className="flex flex-col gap-4">
      {connected && network ? (
        <p role="status" className="rounded-2xl bg-app-card px-4 py-3 text-[15px]">
          {NETWORK_LABELS[network]} is connected.
        </p>
      ) : null}
      {connectError ? (
        <p role="alert" className="rounded-2xl bg-app-card px-4 py-3 text-[15px] text-destructive">
          {CONNECT_ERRORS[connectError] ?? CONNECT_ERRORS.failed}
        </p>
      ) : null}

      <div className="flex items-center gap-2">
        <Link href={`/calendar?week=${addDays(monday, -7)}`} aria-label="Previous week" className="grid size-11 place-items-center rounded-full bg-app-raised">
          <ChevronLeftIcon size={20} />
        </Link>
        <h2 className="flex-1 text-center text-[17px] font-semibold">
          {formatDateKey(monday, { month: "short", day: "numeric" })} – {formatDateKey(addDays(monday, 6), { month: "short", day: "numeric" })}
        </h2>
        <Link href={`/calendar?week=${addDays(monday, 7)}`} aria-label="Next week" className="grid size-11 place-items-center rounded-full bg-app-raised">
          <ChevronRightIcon size={20} />
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="text-[15px] text-app-muted">
          Nothing scheduled this week. Approve a draft and it shows up here.{" "}
          <Link href="/drafts" className="text-content underline">
            See drafts
          </Link>
        </p>
      ) : null}

      <ol className="grid gap-2 md:grid-cols-7">
        {days.map((day) => {
          const dayItems = items.filter((item) => zonedDateKey(new Date(item.at), timezone) === day);
          return (
            <li
              key={day}
              className={`flex min-h-20 flex-col gap-2 rounded-2xl p-3 ${day === today ? "bg-app-raised" : "bg-app-card"} ${dayItems.length === 0 ? "max-md:hidden" : ""}`}
            >
              <span className="text-sm text-app-muted">{formatDateKey(day, { weekday: "short", day: "numeric" })}</span>
              {dayItems.map((item) => (
                <Link key={item.id} href={`/drafts/${item.draftId}`} className="flex flex-col rounded-xl bg-background/40 p-2 hover:bg-background/70">
                  <span className="text-xs text-app-muted">
                    {formatInZone(new Date(item.at), timezone, { hour: "numeric", minute: "2-digit" })} · {NETWORK_LABELS[item.network]}
                  </span>
                  <span className="line-clamp-2 text-[15px] leading-[1.3]">{item.title}</span>
                  <span className="text-xs text-app-muted">{STATUS_LABELS[item.status] ?? item.status}</span>
                </Link>
              ))}
            </li>
          );
        })}
      </ol>
      <p className="text-sm text-app-muted">Times are in {timezone}.</p>
    </section>
  );
}

async function AccountsSection() {
  const accounts = await listMyAccounts();
  return <Accounts accounts={accounts} liveMode={isLiveMode()} />;
}
