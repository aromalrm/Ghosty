import { cn } from "@/lib/utils";
import { NetworkBadge } from "./network-badge";
import { containsUrl, MAX_LENGTH, NETWORK_LABELS, postLength, type Network } from "../rules";

// How the post will look, after the "4 Draft" artboard: a card with the author row and
// the text. The author's real name and photo come from the connected account in M3.
export function PostPreview({ network, content, className }: { network: Network; content: string; className?: string }) {
  const length = postLength(network, content);
  const tooLong = length > MAX_LENGTH[network];

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <article aria-label={`${NETWORK_LABELS[network]} preview`} className="rounded-3xl bg-app-card p-5 md:p-6">
        <header className="mb-3 flex items-center gap-3">
          <span aria-hidden className="grid size-10 place-items-center rounded-full bg-content text-[15px] font-semibold text-white">
            You
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <strong className="text-[15px] font-semibold">Your name</strong>
            <span className="text-sm text-app-muted">Draft for {NETWORK_LABELS[network]}</span>
          </span>
          <NetworkBadge network={network} />
        </header>
        <p className={cn("text-[17px] leading-[1.5] break-words whitespace-pre-wrap", !content && "text-app-muted")}>
          {content || "Nothing written yet."}
        </p>
      </article>
      <p className={cn("text-sm", tooLong ? "text-destructive" : "text-app-muted")}>
        {length} of {MAX_LENGTH[network]} characters
      </p>
      {network === "x" && containsUrl(content) ? (
        <p role="note" className="rounded-2xl bg-app-raised px-4 py-3 text-[15px] leading-[1.4]">
          This post has a link. X charges much more to publish a post with a link ($0.20 instead of $0.015). Leave
          the link out, or put it in a reply.
        </p>
      ) : null}
    </div>
  );
}
