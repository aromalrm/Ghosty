import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/brand/icons";
import { getMyTimezone, listMyCalendar, type CalendarItem } from "@/features/calendar/queries";
import { STATUS_LABELS } from "@/features/drafts/components/status-label";
import { NETWORK_LABELS } from "@/features/drafts/rules";
import { addDays, formatDateKey, formatInZone, isDateKey, weekStart, zonedDateKey, zonedTimeToUtc } from "@/lib/time";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Calendar" };

type View = "3days" | "week";

const VIEWS: { value: View; label: string }[] = [
  { value: "3days", label: "3 days" },
  { value: "week", label: "Week" },
];

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function calendarHref(view: View, start: string) {
  return `/calendar?view=${view}&start=${start}`;
}

export default function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  return (
    <AppPage title="Calendar" width="wide">
      <Suspense fallback={<SectionSkeleton rows={4} />}>
        <Days searchParams={searchParams} />
      </Suspense>
    </AppPage>
  );
}

// "3 days" starts on the chosen day (today by default); "Week" starts on its Monday.
async function Days({ searchParams }: { searchParams: PageProps<"/calendar">["searchParams"] }) {
  const params = await searchParams;
  const timezone = await getMyTimezone();
  const today = zonedDateKey(new Date(), timezone);
  const view: View = one(params.view) === "week" ? "week" : "3days";
  const requested = one(params.start) ?? one(params.week);
  const chosen = requested && isDateKey(requested) ? requested : today;
  const start = view === "week" ? weekStart(chosen) : chosen;
  const length = view === "week" ? 7 : 3;
  const days = Array.from({ length }, (_, index) => addDays(start, index));

  const from = zonedTimeToUtc(`${start}T00:00`, timezone) ?? new Date();
  const to = zonedTimeToUtc(`${addDays(start, length)}T00:00`, timezone) ?? new Date();
  const items = await listMyCalendar(from, to);
  const range = `${formatDateKey(start, { month: "short", day: "numeric" })} – ${formatDateKey(addDays(start, length - 1), { month: "short", day: "numeric" })}`;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1.5">
          <Link
            href={calendarHref(view, addDays(start, -length))}
            aria-label={view === "week" ? "Previous week" : "Previous days"}
            className="press grid size-10 place-items-center rounded-full border border-app-line hover:bg-app-card"
          >
            <ChevronLeftIcon size={18} />
          </Link>
          <Link
            href={calendarHref(view, today)}
            className="press flex h-10 items-center rounded-full border border-app-line px-4 text-[15px] font-medium hover:bg-app-card"
          >
            Today
          </Link>
          <Link
            href={calendarHref(view, addDays(start, length))}
            aria-label={view === "week" ? "Next week" : "Next days"}
            className="press grid size-10 place-items-center rounded-full border border-app-line hover:bg-app-card"
          >
            <ChevronRightIcon size={18} />
          </Link>
        </div>
        <h2 className="text-[17px] font-semibold">{range}</h2>
        <span className="text-[15px] text-app-muted">{timezone}</span>
        <nav aria-label="Calendar view" className="ml-auto flex rounded-full bg-app-card p-1">
          {VIEWS.map((option) => (
            <Link
              key={option.value}
              href={calendarHref(option.value, chosen)}
              aria-current={view === option.value ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-1.5 text-[15px] font-medium",
                view === option.value ? "bg-white text-ink" : "text-app-muted hover:text-white",
              )}
            >
              {option.label}
            </Link>
          ))}
        </nav>
      </div>

      {items.length === 0 ? (
        <p className="text-[15px] text-app-muted">
          Nothing scheduled here yet. Approve a draft and it shows up on its day.{" "}
          <Link href="/drafts" className="text-content underline">
            See drafts
          </Link>
        </p>
      ) : null}

      <ol className={cn("grid gap-3", view === "week" ? "md:grid-cols-4 xl:grid-cols-7" : "md:grid-cols-3")}>
        {days.map((day) => {
          const dayItems = items.filter((item) => zonedDateKey(new Date(item.at), timezone) === day);
          const isToday = day === today;
          return (
            <li
              key={day}
              className={cn(
                "flex min-h-40 flex-col gap-3 rounded-3xl p-4",
                isToday ? "bg-app-raised" : "bg-app-card",
                // In the week view, phones skip empty days other than today.
                view === "week" && dayItems.length === 0 && !isToday ? "max-md:hidden" : "",
              )}
            >
              <div className="flex flex-col">
                <span className="text-[19px] font-semibold">
                  {isToday ? "Today" : formatDateKey(day, { weekday: "long" })}
                </span>
                <span className="text-sm text-app-muted">{formatDateKey(day, { month: "short", day: "numeric" })}</span>
              </div>
              {dayItems.map((item) => (
                <DayItem key={item.id} item={item} timezone={timezone} />
              ))}
              {dayItems.length === 0 ? (
                <Link
                  href="/chat"
                  className="press flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl border border-dashed border-app-line p-4 text-center text-[15px] text-app-muted hover:border-white/40 hover:text-white"
                >
                  <span>Open</span>
                  {view === "3days" ? <span className="text-sm">Write something for this day</span> : null}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function DayItem({ item, timezone }: { item: CalendarItem; timezone: string }) {
  return (
    <Link href={`/drafts/${item.draftId}`} className="press flex flex-col gap-1 rounded-2xl bg-background/50 p-3 hover:bg-background/80">
      <span className="text-[13px] text-app-muted">
        {formatInZone(new Date(item.at), timezone, { hour: "numeric", minute: "2-digit" })} · {NETWORK_LABELS[item.network]}
      </span>
      <span className="line-clamp-3 text-[15px] leading-[1.3] font-medium">{item.title}</span>
      <span className="text-[13px] text-app-muted">{STATUS_LABELS[item.status] ?? item.status}</span>
    </Link>
  );
}
