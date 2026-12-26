"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/features/onboarding/components/form-error";
import { addMemory, type MemoryFormState } from "../actions";

// Add one thing for the head of content to keep in mind.
export function MemoryForm() {
  const [state, formAction, pending] = useActionState<MemoryFormState, FormData>(addMemory, {});
  const [text, setText] = useState("");

  // Clear the box once a memory is saved; errors keep what was typed. This runs during
  // render ("adjusting state when a value changes"), which React prefers over an effect.
  const [seenAddedAt, setSeenAddedAt] = useState(state.addedAt);
  if (state.addedAt !== seenAddedAt) {
    setSeenAddedAt(state.addedAt);
    setText("");
  }

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <label htmlFor="memory" className="sr-only">
        New memory
      </label>
      <textarea
        id="memory"
        name="content"
        value={text}
        maxLength={1000}
        onChange={(event) => setText(event.target.value)}
        placeholder="For example: we just closed our seed round, but it isn't public until March."
        className="field-sizing-content min-h-20 resize-none rounded-3xl bg-app-raised px-[18px] py-4 text-base text-white outline-none placeholder:text-[#C4C4C4] focus-visible:ring-2 focus-visible:ring-ring/40"
      />
      <FormError message={state.error} />
      <Button type="submit" variant="quiet" size="sm" disabled={pending || !text.trim()} className="self-start">
        {pending ? "Saving…" : "Remember this"}
      </Button>
    </form>
  );
}
