"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { HeadBubble, UserBubble } from "@/components/brand/chat-bubble";
import { PlusIcon } from "@/components/brand/icons";
import type { ChatUIMessage } from "../types";
import { MessageParts } from "./message-parts";

type ChatProps = { id: string; initialMessages: ChatUIMessage[]; initialInput?: string };

// Pulls the server's { error } text out of a failed request, if there is one.
function errorText(error: Error) {
  try {
    const parsed: unknown = JSON.parse(error.message);
    if (parsed && typeof parsed === "object" && "error" in parsed && typeof parsed.error === "string") {
      return parsed.error;
    }
  } catch {
    // Not JSON: fall through to the general message.
  }
  return "Something went wrong. Try again in a minute.";
}

// The streaming chat. `useChat` keeps the messages and streams replies from /api/chat;
// it sends only the newest message, and the server loads the rest from the database.
export function Chat({ id, initialMessages, initialInput = "" }: ChatProps) {
  const [input, setInput] = useState(initialInput);
  const { messages, sendMessage, status, error, stop, clearError } = useChat<ChatUIMessage>({
    id,
    messages: initialMessages,
    transport: new DefaultChatTransport({
      api: "/api/chat",
      prepareSendMessagesRequest: ({ messages: all, id: chatId }) => ({
        body: { id: chatId, message: all[all.length - 1] },
      }),
    }),
  });

  // A chat started from Today opens with the first message saved but no reply yet.
  // Ask for the reply once (the ref stops React's development double-run sending twice).
  const askedForReply = useRef(false);
  useEffect(() => {
    const last = initialMessages[initialMessages.length - 1];
    if (!askedForReply.current && last?.role === "user") {
      askedForReply.current = true;
      void sendMessage();
    }
  }, [initialMessages, sendMessage]);

  // Keep the newest message in view.
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, status]);

  const busy = status === "submitted" || status === "streaming";

  function send(event?: FormEvent) {
    event?.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    clearError();
    void sendMessage({ text });
    setInput("");
  }

  // Enter sends; Shift+Enter adds a new line.
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) send(event);
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <div role="log" aria-live="polite" aria-label="Chat" className="flex flex-col gap-4">
        {messages.map((message) =>
          message.role === "user" ? (
            <UserBubble key={message.id} className="whitespace-pre-wrap">
              {message.parts.map((part, index) => (part.type === "text" ? <span key={index}>{part.text}</span> : null))}
            </UserBubble>
          ) : (
            <MessageParts key={message.id} message={message} />
          ),
        )}
        {/* Shows within a second of sending, before the first words arrive. */}
        {status === "submitted" ? (
          <HeadBubble>
            <span className="text-app-muted">Thinking…</span>
          </HeadBubble>
        ) : null}
        {error ? (
          <p role="alert" className="rounded-2xl bg-app-card px-4 py-3 text-[15px] text-destructive">
            {errorText(error)}
          </p>
        ) : null}
        <div ref={endRef} />
      </div>

      <form onSubmit={send} className="sticky bottom-0 mt-auto flex flex-col gap-2 bg-background pt-2 pb-1" aria-label="Message">
        <div className="flex items-end gap-2 rounded-[31px] bg-app-raised py-[9px] pr-[9px] pl-6">
          <label htmlFor="chat-input" className="sr-only">
            Message
          </label>
          <textarea
            id="chat-input"
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Reply, or tell me what happened"
            className="field-sizing-content max-h-48 min-h-11 min-w-0 flex-1 resize-none bg-transparent py-2.5 text-[17px] text-white outline-none placeholder:text-[#C4C4C4]"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => void stop()}
              className="press h-11 shrink-0 rounded-full bg-white px-4 text-[15px] font-semibold text-ink"
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              aria-label="Send"
              disabled={!input.trim()}
              className="press grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink disabled:opacity-60"
            >
              <PlusIcon />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
