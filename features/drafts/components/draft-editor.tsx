"use client";

import { ChevronDown } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { FormError } from "@/features/onboarding/components/form-error";
import { saveDraftEdit, type DraftEditState } from "../actions";
import { lengthProblem, type Network } from "../rules";
import { PostPreview } from "./post-preview";

type DraftEditorProps = { draftId: string; network: Network; content: string; locked: boolean };

// Edit the post by hand, with a live preview. Saving adds a version by you.
export function DraftEditor({ draftId, network, content, locked }: DraftEditorProps) {
  const [state, formAction, pending] = useActionState<DraftEditState, FormData>(saveDraftEdit, {});
  const [text, setText] = useState(content);
  const changed = text.trim() !== content.trim();
  const problem = text.trim() ? lengthProblem(network, text.trim()) : null;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="draftId" value={draftId} />
      <PostPreview network={network} content={text} />

      {locked ? null : (
        // Folded away until wanted, so the post isn't shown twice. The preview above
        // follows the text as you type.
        <details className="group rounded-3xl border border-app-line open:border-transparent">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 text-[17px] font-semibold group-open:px-0 [&::-webkit-details-marker]:hidden">
            Edit it yourself
            <ChevronDown aria-hidden size={20} className="text-app-muted transition-transform group-open:rotate-180" />
          </summary>
          <div className="flex flex-col gap-4 pt-2">
            <label htmlFor="content" className="sr-only">
              Post text
            </label>
            <textarea
              id="content"
              name="content"
              value={text}
              onChange={(event) => setText(event.target.value)}
              className="field-sizing-content min-h-40 resize-y rounded-3xl bg-app-raised px-[18px] py-4 text-base leading-[1.45] text-white outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            />
            {problem ? <FormError message={problem} /> : <FormError message={state.error} />}
            {state.savedVersion && !changed ? (
              <p role="status" className="text-[15px] text-app-muted">
                Saved as version {state.savedVersion}.
              </p>
            ) : null}
            <Button type="submit" disabled={pending || !changed || problem !== null} className="self-start">
              {pending ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </details>
      )}
    </form>
  );
}
