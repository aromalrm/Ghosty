"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/features/onboarding/components/form-error";
import { writeWeeklyReview, type FormState } from "../actions";

export function WriteReviewForm({ week, again }: { week: string; again: boolean }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(writeWeeklyReview, {});
  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="week" value={week} />
      <FormError message={state.error} />
      <Button type="submit" variant={again ? "quiet" : "primary"} size="sm" disabled={pending} className="self-start">
        {pending ? "Reading your results…" : again ? "Write it again" : "Write this week's review"}
      </Button>
    </form>
  );
}
