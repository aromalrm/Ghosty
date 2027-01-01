"use client";

import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthFormState } from "../schemas";
import { PasswordField } from "./password-field";

type AuthFormProps = {
  action: (previous: AuthFormState, formData: FormData) => Promise<AuthFormState>;
  submitLabel: string;
  pendingLabel: string;
  passwordAutoComplete: "current-password" | "new-password";
  passwordHint?: string;
};

// useActionState runs the server action and gives back its result (error or message)
// plus `pending`, which is true while the request is in flight.
export function AuthForm({ action, submitLabel, pendingLabel, passwordAutoComplete, passwordHint }: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="flex flex-col gap-[18px]" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="you@example.com"
          required
        />
      </div>
      <PasswordField autoComplete={passwordAutoComplete} hint={passwordHint} />

      {state.error ? (
        <p role="alert" className="text-[15px] text-destructive">
          {state.error}
        </p>
      ) : null}
      {state.message ? (
        <p role="status" className="rounded-2xl bg-app-card px-[18px] py-4 text-[15px] leading-[1.4] text-white">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="mt-1 w-full active:scale-[0.98]">
        {pending ? (
          <>
            <LoaderCircle aria-hidden className="size-5 animate-spin" />
            {pendingLabel}
          </>
        ) : (
          submitLabel
        )}
      </Button>
    </form>
  );
}
