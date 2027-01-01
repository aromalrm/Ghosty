"use client";

import { useActionState, useRef, useState } from "react";
import { ArrowUp, BarChart3, CalendarDays, PenLine, type LucideIcon } from "lucide-react";
import { startConversation, type StartChatState } from "../actions";

// Quick starts under the box. Tapping one fills the box with a first line to finish or send.
const STARTERS: { label: string; text: string; icon: LucideIcon }[] = [
  { label: "Write a post", text: "Help me write a post about ", icon: PenLine },
  { label: "Plan my week", text: "Plan three posts for me this week.", icon: CalendarDays },
  { label: "Learn from last week", text: "What did my posts last week teach us?", icon: BarChart3 },
];

// The Today composer. Sending starts a new chat with this as its first message.
export function NewChatForm() {
  const [state, formAction, pending] = useActionState<StartChatState, FormData>(startConversation, {});
  const [text, setText] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);

  function applyStarter(starter: string) {
    setText(starter);
    // Put the cursor at the end, so the user can finish the sentence.
    requestAnimationFrame(() => {
      box.current?.focus();
      box.current?.setSelectionRange(starter.length, starter.length);
    });
  }

  return (
    <form action={formAction} className="flex flex-col gap-3" aria-label="Start a chat">
      <div className="flex items-end gap-2 rounded-[28px] border border-app-line bg-app-card py-[9px] pr-[9px] pl-6 focus-within:border-white/40">
        <label htmlFor="message" className="sr-only">
          What happened today?
        </label>
        <textarea
          ref={box}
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
          className="field-sizing-content max-h-48 min-h-[60px] min-w-0 flex-1 resize-none bg-transparent py-2.5 text-[17px] text-white outline-none placeholder:text-[#C4C4C4]"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={pending || !text.trim()}
          className="press grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink disabled:opacity-60"
        >
          <ArrowUp aria-hidden className="size-5" />
        </button>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {STARTERS.map((starter) => {
          const Icon = starter.icon;
          return (
            <button
              key={starter.label}
              type="button"
              onClick={() => applyStarter(starter.text)}
              className="press flex min-h-10 items-center gap-2 rounded-full border border-app-line px-4 text-[15px] text-app-muted hover:bg-app-card hover:text-white"
            >
              <Icon aria-hidden className="size-4" />
              {starter.label}
            </button>
          );
        })}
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
