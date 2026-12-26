"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/features/onboarding/components/form-error";
import type { VoiceFormState } from "../voice-schemas";

type WriteVoiceButtonProps = {
  action: (previous: VoiceFormState, formData: FormData) => Promise<VoiceFormState>;
  label: string;
  variant?: "primary" | "quiet";
};

// Starts the voice profile call. It can take a minute, so the button says what's happening.
export function WriteVoiceButton({ action, label, variant = "primary" }: WriteVoiceButtonProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-2.5">
      <Button type="submit" variant={variant} disabled={pending} className="w-full">
        {pending ? "Reading your posts…" : label}
      </Button>
      {pending ? (
        <p role="status" className="text-center text-[15px] text-app-muted">
          This takes about a minute. Keep this page open.
        </p>
      ) : null}
      <FormError message={state.error} />
    </form>
  );
}
