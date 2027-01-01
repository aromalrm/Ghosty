"use client";

import { useActionState, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowRight, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { StepFormState } from "../schemas";
import { FormError } from "./form-error";
import { NetworkPicker, type Network } from "./network-picker";

type StartFormProps = {
  action: (previous: StepFormState, formData: FormData) => Promise<StepFormState>;
  defaultRole: string;
};

// Tapping one starts the sentence; the user finishes it with who they do it for.
const ROLE_STARTS = [
  { label: "Founder", text: "I'm a founder building " },
  { label: "Consultant", text: "I'm a consultant helping " },
  { label: "Agency", text: "I run an agency for " },
  { label: "Freelancer", text: "I'm a freelance " },
  { label: "Creator", text: "I make content about " },
] as const;

// The one onboarding screen's form. The text box is controlled (its text lives in React
// state), so an error from the server doesn't wipe what the user typed.
export function StartForm({ action, defaultRole }: StartFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [role, setRole] = useState(defaultRole);
  const [network, setNetwork] = useState<Network>("linkedin");
  // A ref points at the real text box, so a chip can put the cursor at the end of its text.
  const roleBox = useRef<HTMLTextAreaElement>(null);

  function startWith(text: string) {
    // flushSync puts the new text in the box right away instead of on the next render, so
    // the box can be focused with the cursor at the end while the tap is still happening.
    // Phones only open the keyboard for focus that happens inside a tap.
    flushSync(() => setRole(text));
    const box = roleBox.current;
    if (!box) return;
    box.focus();
    box.setSelectionRange(text.length, text.length);
  }

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-[26px]">
      <div className="flex flex-col gap-2.5 motion-safe:animate-rise motion-safe:[animation-delay:120ms]">
        <Label htmlFor="role">What do you do, and who for?</Label>
        <Textarea
          ref={roleBox}
          id="role"
          name="role"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          onKeyDown={(event) => {
            // It's a one-line answer, so Enter sends the form like a normal text box. While an
            // input method is composing (Japanese, Chinese…), Enter only confirms the word.
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="I run a design studio for early-stage founders"
          autoComplete="off"
          required
          maxLength={300}
          rows={2}
          className="min-h-0 resize-none"
        />
        <div className="flex flex-wrap gap-2" aria-label="Start with">
          {ROLE_STARTS.map((start) => (
            <button
              key={start.label}
              type="button"
              onClick={() => startWith(start.text)}
              className={cn(
                "min-h-9 rounded-full px-3.5 text-[14px] font-medium transition-colors active:scale-[0.97]",
                role.startsWith(start.text) ? "bg-white text-ink" : "bg-app-card text-app-muted hover:bg-app-raised hover:text-white",
              )}
            >
              {start.label}
            </button>
          ))}
        </div>
      </div>

      <div className="motion-safe:animate-rise motion-safe:[animation-delay:200ms]">
        <NetworkPicker legend="Where do you post?" value={network} onChange={setNetwork} />
      </div>

      <FormError message={state.error} />

      <div className="mt-auto flex flex-col gap-3 motion-safe:animate-rise motion-safe:[animation-delay:280ms]">
        <Button type="submit" disabled={pending} className="w-full active:scale-[0.98]">
          {pending ? (
            <>
              <LoaderCircle aria-hidden className="size-5 animate-spin" />
              Setting things up…
            </>
          ) : (
            <>
              Start my first post
              <ArrowRight aria-hidden className="size-5" />
            </>
          )}
        </Button>
        <p className="text-center text-sm leading-[1.4] text-app-muted">
          Goals, voice and past posts can wait. Add them any time in Brain.
        </p>
      </div>
    </form>
  );
}
