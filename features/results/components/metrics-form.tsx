"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/features/onboarding/components/form-error";
import { addMetrics, type FormState } from "../actions";

const FIELDS = [
  { name: "impressions", label: "Impressions" },
  { name: "likes", label: "Likes" },
  { name: "comments", label: "Comments" },
  { name: "shares", label: "Reposts" },
] as const;

// Type in a post's numbers from LinkedIn (or X in test mode). Empty boxes mean "not known".
export function MetricsForm({ scheduledPostId }: { scheduledPostId: string }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(addMetrics, {});
  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="scheduledPostId" value={scheduledPostId} />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {FIELDS.map((field) => (
          <label key={field.name} className="flex flex-col gap-1 text-sm text-app-muted">
            {field.label}
            <input
              name={field.name}
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9, ]*"
              className="min-h-11 rounded-xl bg-app-raised px-3 text-base text-white outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
          </label>
        ))}
      </div>
      <FormError message={state.error} />
      {state.message ? (
        <p role="status" className="text-sm text-app-muted">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" variant="quiet" size="sm" disabled={pending} className="self-start">
        {pending ? "Saving…" : "Save numbers"}
      </Button>
    </form>
  );
}
