"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { StepFormState } from "../schemas";
import { FormError } from "./form-error";

export type TextField = {
  name: string;
  label: string;
  hint?: string;
  placeholder?: string;
  defaultValue: string;
  multiline?: boolean;
  required?: boolean;
  maxLength: number;
};

type TextStepFormProps = {
  action: (previous: StepFormState, formData: FormData) => Promise<StepFormState>;
  fields: TextField[];
  submitLabel: string;
};

// A form of short text answers for one onboarding step.
// The fields are "controlled" (their text lives in React state), so an error from the
// server doesn't wipe what the user typed: React only resets uncontrolled fields.
export function TextStepForm({ action, fields, submitLabel }: TextStepFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((field) => [field.name, field.defaultValue])),
  );

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-[18px]">
      {fields.map((field) => {
        const hintId = field.hint ? `${field.name}-hint` : undefined;
        const shared = {
          id: field.name,
          name: field.name,
          value: values[field.name] ?? "",
          placeholder: field.placeholder,
          required: field.required,
          maxLength: field.maxLength,
          "aria-describedby": hintId,
        };
        return (
          <div key={field.name} className="flex flex-col gap-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required ? null : <span className="font-normal text-app-muted"> (optional)</span>}
            </Label>
            {field.hint ? (
              <p id={hintId} className="-mt-1 text-[15px] leading-[1.4] text-app-muted">
                {field.hint}
              </p>
            ) : null}
            {field.multiline ? (
              <Textarea
                {...shared}
                className="min-h-28"
                onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
              />
            ) : (
              <Input
                {...shared}
                onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
              />
            )}
          </div>
        );
      })}

      <FormError message={state.error} />
      {state.saved && !pending ? (
        <p role="status" className="text-[15px] text-app-muted">
          Saved.
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="mt-auto w-full">
        {pending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
