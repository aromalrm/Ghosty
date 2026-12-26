"use client";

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
        <>
          <label htmlFor="content" className="text-[17px] font-semibold">
            Edit it yourself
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
          <Button type="submit" disabled={pending || !changed || problem !== null} className="w-full">
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </>
      )}
    </form>
  );
}
