"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { signInAsGuest } from "../actions";

// One click to try the app as a guest, while real sign-in isn't set up yet.
export function GuestButton() {
  const [state, formAction, pending] = useActionState(signInAsGuest, {});

  return (
    <form action={formAction} className="flex flex-col gap-3 border-t border-app-line pt-[18px]">
      <Button type="submit" variant="quiet" disabled={pending} className="w-full">
        {pending ? "Opening…" : "Try Ghosty as a guest"}
      </Button>
      <p className="text-sm leading-[1.4] text-app-muted">No email or password. Your guest account goes away when you sign out.</p>
      {state.error ? (
        <p role="alert" className="text-[15px] text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
