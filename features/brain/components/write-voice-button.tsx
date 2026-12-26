"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/features/onboarding/components/form-error";
import type { VoiceFormState } from "../voice-schemas";

type WriteVoiceButtonProps = {
  action: (previous: VoiceFormState, formData: FormData) => Promise<VoiceFormState>;
  label: string;
  variant?: "primary" | "quiet";
  // When set, the first tap asks before going ahead, with this warning.
  confirmText?: string;
};

// Starts the voice profile call. It can take a minute, so the button says what's happening.
export function WriteVoiceButton({ action, label, variant = "primary", confirmText }: WriteVoiceButtonProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [confirming, setConfirming] = useState(false);

  if (confirmText && !confirming && !pending) {
    return (
      <div className="flex flex-col gap-2.5">
        <Button type="button" variant={variant} className="w-full" onClick={() => setConfirming(true)}>
          {label}
        </Button>
        <FormError message={state.error} />
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-2.5">
      {confirmText && !pending ? (
        <p role="alert" className="text-center text-[15px] text-app-muted">
          {confirmText}
        </p>
      ) : null}
      <Button type="submit" variant={variant} disabled={pending} className="w-full">
        {pending ? "Reading your posts…" : confirmText ? "Replace it" : label}
      </Button>
      {confirmText && !pending ? (
        <Button type="button" variant="quiet" className="w-full" onClick={() => setConfirming(false)}>
          Keep my profile
        </Button>
      ) : null}
      {pending ? (
        <p role="status" className="text-center text-[15px] text-app-muted">
          This takes about a minute. Keep this page open.
        </p>
      ) : null}
      <FormError message={state.error} />
    </form>
  );
}
