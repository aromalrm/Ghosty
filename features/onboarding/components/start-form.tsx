"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { StepFormState } from "../schemas";
import { FormError } from "./form-error";
import { NetworkPicker, type Network } from "./network-picker";

type StartFormProps = {
  action: (previous: StepFormState, formData: FormData) => Promise<StepFormState>;
  defaultRole: string;
};

// The one onboarding screen's form. The text box is controlled (its text lives in React
// state), so an error from the server doesn't wipe what the user typed.
export function StartForm({ action, defaultRole }: StartFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [role, setRole] = useState(defaultRole);
  const [network, setNetwork] = useState<Network>("linkedin");

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-[22px]">
      <div className="flex flex-col gap-2">
        <Label htmlFor="role">What do you do, and who for?</Label>
        <Input
          id="role"
          name="role"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          placeholder="I run a design studio for early-stage founders"
          autoComplete="off"
          required
          maxLength={300}
        />
      </div>

      <NetworkPicker legend="Where do you post?" value={network} onChange={setNetwork} />

      <FormError message={state.error} />

      <div className="mt-auto flex flex-col gap-3">
        <p className="text-center text-[15px] leading-[1.4] text-app-muted">
          That&apos;s all for now. Add your goals, voice and past posts any time on your Brain page.
        </p>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Starting…" : "Start"}
        </Button>
      </div>
    </form>
  );
}
