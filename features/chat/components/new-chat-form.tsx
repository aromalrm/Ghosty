"use client";

import { useActionState, useState } from "react";
import { PlusIcon } from "@/components/brand/icons";
import { startConversation, type StartChatState } from "../actions";

// The Today composer. Sending starts a new chat with this as its first message.
export function NewChatForm() {
  const [state, formAction, pending] = useActionState<StartChatState, FormData>(startConversation, {});
  const [text, setText] = useState("");

  return (
    <form action={formAction} className="flex flex-col gap-2" aria-label="Start a chat">
      <div className="flex items-end gap-2 rounded-[31px] bg-app-raised py-[9px] pr-[9px] pl-6">
        <label htmlFor="message" className="sr-only">
          What happened today?
        </label>
        <textarea
          id="message"
          name="message"
          rows={1}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          placeholder="What happened today?"
          className="field-sizing-content max-h-48 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-[17px] text-white outline-none placeholder:text-[#C4C4C4]"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={pending || !text.trim()}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink disabled:opacity-60"
        >
          <PlusIcon />
        </button>
      </div>
      {pending ? <p className="text-center text-sm text-app-muted">Starting a chat…</p> : null}
      {state.error ? (
        <p role="alert" className="text-center text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
