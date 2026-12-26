import Link from "next/link";
import type { ReactNode } from "react";
import { HeadBubble } from "@/components/brand/chat-bubble";
import { NETWORK_LABELS } from "@/features/drafts/rules";
import type { ChatUIMessage } from "../types";

// One reply from the head of content: its text, plus a small card for each tool it used.
// The full draft lives on the draft page, so the chat shows a link rather than the post.
export function MessageParts({ message }: { message: ChatUIMessage }) {
  return (
    <div className="flex flex-col gap-3">
      {message.parts.map((part, index) => {
        switch (part.type) {
          case "text":
            return part.text.trim() ? (
              <HeadBubble key={index}>
                <span className="whitespace-pre-wrap">{part.text}</span>
              </HeadBubble>
            ) : null;

          case "tool-saveDraft":
            if (part.state === "output-available") {
              if (!part.output.saved) return <ToolNote key={index}>I couldn&apos;t save that draft: {part.output.error}</ToolNote>;
              return (
                <Link
                  key={index}
                  href={`/drafts/${part.output.draftId}`}
                  className="ml-[54px] flex flex-col gap-1 rounded-3xl bg-app-card px-[18px] py-4 transition-opacity hover:opacity-90"
                >
                  <span className="text-sm font-semibold text-app-muted">
                    Draft for {NETWORK_LABELS[part.output.network]} · version {part.output.version}
                  </span>
                  <strong className="text-[17px] font-semibold">{part.output.title}</strong>
                  <span className="text-[15px] text-content">Open the draft</span>
                </Link>
              );
            }
            if (part.state === "output-error") return <ToolNote key={index}>I couldn&apos;t save that draft.</ToolNote>;
            return <ToolNote key={index}>Writing a draft…</ToolNote>;

          case "tool-searchPosts":
            return (
              <ToolNote key={index}>
                {part.state === "output-available" ? "Looked through your past posts." : "Looking through your past posts…"}
              </ToolNote>
            );

          case "tool-proposeSchedule":
            if (part.state !== "output-available") return null;
            if (!part.output.proposed) return null;
            return (
              <ToolNote key={index}>
                Suggested time: <LocalTime iso={part.output.suggestedTime} />. {part.output.reason} Nothing is
                scheduled until you approve it on the{" "}
                <Link href={`/drafts/${part.output.draftId}`} className="text-content underline">
                  draft
                </Link>
                .
              </ToolNote>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}

function ToolNote({ children }: { children: ReactNode }) {
  return <p className="ml-[54px] text-[15px] leading-[1.4] text-app-muted">{children}</p>;
}

// Times are stored in UTC and shown in the browser's own time zone.
function LocalTime({ iso }: { iso: string }) {
  const date = new Date(iso);
  return (
    // The server renders in UTC and the browser in local time, so the text can differ.
    <time dateTime={iso} suppressHydrationWarning>
      {date.toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
    </time>
  );
}
