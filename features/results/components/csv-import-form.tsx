"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/features/onboarding/components/form-error";
import { importMetricsCsv, type FormState } from "../actions";

export function CsvImportForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(importMetricsCsv, {});
  return (
    <form action={formAction} className="flex flex-col gap-3 rounded-3xl bg-app-card p-5">
      <h2 className="text-[19px] font-semibold">Import LinkedIn numbers</h2>
      <p className="text-[15px] leading-[1.4] text-app-muted">
        Upload a CSV with a <strong className="font-semibold text-white">post link</strong> column and any of: impressions, likes,
        comments, shares. Add a <strong className="font-semibold text-white">date</strong> column too: LinkedIn&apos;s export
        links don&apos;t always match, and the date finds the post instead when you posted once that day.
      </p>
      <label className="flex flex-col gap-1 text-sm text-app-muted">
        CSV file
        <input name="file" type="file" accept=".csv,text/csv" required className="text-[15px] text-white file:mr-3 file:rounded-full file:border-0 file:bg-app-raised file:px-4 file:py-2 file:text-white" />
      </label>
      <FormError message={state.error} />
      {state.message ? (
        <p role="status" className="text-[15px]">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" variant="quiet" size="sm" disabled={pending} className="self-start">
        {pending ? "Importing…" : "Import"}
      </Button>
    </form>
  );
}
