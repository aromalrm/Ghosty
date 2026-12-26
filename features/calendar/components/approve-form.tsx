"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/features/onboarding/components/form-error";
import { approveDraft, type ApproveState } from "../actions";

type ApproveFormProps = {
  draftId: string;
  networkLabel: string;
  defaultTime: string;
  minTime: string;
  timezone: string;
  // X charges more for a post with a link (PROJECT.md section 3).
  xLinkCost: boolean;
  blockedReason: string | null;
};

// The one place a post gets approved. It approves exactly the version on screen.
export function ApproveForm({ draftId, networkLabel, defaultTime, minTime, timezone, xLinkCost, blockedReason }: ApproveFormProps) {
  const [state, formAction, pending] = useActionState<ApproveState, FormData>(approveDraft, {});
  const [time, setTime] = useState(defaultTime);
  const [linkOk, setLinkOk] = useState(false);

  return (
    <form action={formAction} className="flex flex-col gap-3 rounded-3xl bg-app-card p-5">
      <input type="hidden" name="draftId" value={draftId} />
      <h2 className="text-[19px] font-semibold">Approve and schedule</h2>
      <p className="text-[15px] leading-[1.4] text-app-muted">
        I&apos;ll post this exact version to {networkLabel}. If it changes before then, the schedule is cancelled and you approve again.
      </p>
      <label htmlFor="runAt" className="text-[15px] font-medium">
        When <span className="font-normal text-app-muted">({timezone})</span>
      </label>
      <input
        id="runAt"
        name="runAt"
        type="datetime-local"
        required
        min={minTime}
        value={time}
        onChange={(event) => setTime(event.target.value)}
        className="h-12 rounded-2xl bg-app-raised px-4 text-base text-white [color-scheme:dark] outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      />
      {xLinkCost ? (
        <label className="flex items-start gap-3 rounded-2xl bg-app-raised p-4 text-[15px] leading-[1.4]">
          <input
            type="checkbox"
            name="linkCostOk"
            checked={linkOk}
            onChange={(event) => setLinkOk(event.target.checked)}
            className="mt-1 size-4 accent-[var(--color-content)]"
          />
          <span>I understand this X post has a link, so it costs $0.20 to publish instead of $0.015.</span>
        </label>
      ) : null}
      {blockedReason ? <FormError message={blockedReason} /> : <FormError message={state.error} />}
      {state.scheduledFor ? (
        <p role="status" className="text-[15px] text-app-muted">
          Scheduled.
        </p>
      ) : null}
      <Button type="submit" disabled={pending || Boolean(blockedReason) || (xLinkCost && !linkOk)} className="self-start">
        {pending ? "Approving…" : "Approve and schedule"}
      </Button>
    </form>
  );
}
