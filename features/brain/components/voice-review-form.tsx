"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/features/onboarding/components/form-error";
import type { VoiceFormState, VoiceRule } from "../voice-schemas";
import { EditableList } from "./editable-list";

type VoiceReviewFormProps = {
  action: (previous: VoiceFormState, formData: FormData) => Promise<VoiceFormState>;
  summary: string;
  rules: VoiceRule[];
  doExamples: string[];
  dontExamples: string[];
  submitLabel?: string;
};

// The voice profile as an editable form. In onboarding, saving it finishes onboarding;
// on the Brain page it saves a new version.
export function VoiceReviewForm({
  action,
  summary,
  rules,
  doExamples,
  dontExamples,
  submitLabel = "This sounds like me",
}: VoiceReviewFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [summaryText, setSummaryText] = useState(summary);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Label htmlFor="summary">Your voice in brief</Label>
        <Textarea
          id="summary"
          name="summary"
          value={summaryText}
          maxLength={2000}
          onChange={(event) => setSummaryText(event.target.value)}
          className="min-h-28 field-sizing-content"
        />
      </div>

      <EditableList
        name="rule"
        noteName="rule_evidence"
        label="Rules I'll follow"
        itemLabel="Rule"
        addLabel="Add a rule"
        max={15}
        items={rules.map((rule) => ({ text: rule.text, note: rule.evidence }))}
      />
      <EditableList
        name="do_example"
        label="Sounds like you"
        itemLabel="Example"
        addLabel="Add an example"
        max={10}
        items={doExamples.map((text) => ({ text }))}
      />
      <EditableList
        name="dont_example"
        label="Doesn't sound like you"
        itemLabel="Counter-example"
        addLabel="Add a counter-example"
        max={10}
        items={dontExamples.map((text) => ({ text }))}
      />

      <FormError message={state.error} />
      {state.saved && !pending ? (
        <p role="status" className="text-[15px] text-app-muted">
          Saved. I&apos;ll write with this from now on.
        </p>
      ) : null}

      <Button type="submit" variant="approve" disabled={pending} className="w-full">
        {pending ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}
