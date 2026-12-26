import { Button } from "@/components/ui/button";
import { formatInZone } from "@/lib/time";
import { cancelSchedule, resolveNeedsCheck } from "../actions";

type Schedule = {
  id: string;
  status: string;
  run_at: string;
  error: string | null;
  external_url: string | null;
  published_at: string | null;
};

function when(iso: string, timezone: string) {
  return formatInZone(new Date(iso), timezone, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

// What's happening with the latest approval of a draft.
export function ScheduleStatus({ schedule, draftId, timezone }: { schedule: Schedule; draftId: string; timezone: string }) {
  if (schedule.status === "scheduled") {
    return (
      <section className="flex flex-col gap-3 rounded-3xl bg-app-card p-5">
        <h2 className="text-[19px] font-semibold">Scheduled for {when(schedule.run_at, timezone)}</h2>
        <p className="text-[15px] leading-[1.4] text-app-muted">
          Posts go out within about 30 minutes of this time.
          {schedule.error ? ` ${schedule.error}` : ""}
        </p>
        <form action={cancelSchedule}>
          <input type="hidden" name="scheduledPostId" value={schedule.id} />
          <Button type="submit" variant="quiet" size="sm">
            Cancel the schedule
          </Button>
        </form>
      </section>
    );
  }
  if (schedule.status === "publishing") {
    return (
      <section className="rounded-3xl bg-app-card p-5">
        <h2 className="text-[19px] font-semibold">Posting now</h2>
      </section>
    );
  }
  if (schedule.status === "needs_check") {
    return (
      <section className="flex flex-col gap-3 rounded-3xl bg-app-card p-5">
        <h2 className="text-[19px] font-semibold">Did this post go out?</h2>
        <p className="text-[15px] leading-[1.4] text-app-muted">
          {schedule.error ?? "The network didn't confirm."} I won&apos;t try again on my own, so it can&apos;t post twice.
        </p>
        <div className="flex flex-wrap gap-2">
          {(["yes", "no"] as const).map((answer) => (
            <form key={answer} action={resolveNeedsCheck}>
              <input type="hidden" name="scheduledPostId" value={schedule.id} />
              <input type="hidden" name="draftId" value={draftId} />
              <input type="hidden" name="wentOut" value={answer} />
              <Button type="submit" variant="quiet" size="sm">
                {answer === "yes" ? "Yes, it's live" : "No, it didn't post"}
              </Button>
            </form>
          ))}
        </div>
      </section>
    );
  }
  if (schedule.status === "published") {
    return (
      <section className="flex flex-col gap-2 rounded-3xl bg-app-card p-5">
        <h2 className="text-[19px] font-semibold">Posted {when(schedule.published_at ?? schedule.run_at, timezone)}</h2>
        {schedule.external_url ? (
          <a href={schedule.external_url} target="_blank" rel="noreferrer" className="text-[15px] text-content underline">
            See the post
          </a>
        ) : null}
      </section>
    );
  }
  return (
    <section className="flex flex-col gap-2 rounded-3xl bg-app-card p-5">
      <h2 className="text-[19px] font-semibold">This didn&apos;t post</h2>
      <p className="text-[15px] leading-[1.4] text-app-muted">{schedule.error ?? "Something went wrong."} You can approve it again below.</p>
    </section>
  );
}
