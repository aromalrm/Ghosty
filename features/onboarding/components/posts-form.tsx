"use client";

import { useActionState, useState } from "react";
import { CloseIcon, PlusIcon } from "@/components/brand/icons";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_POST_LENGTH, MAX_POSTS, MIN_POSTS_FOR_VOICE, type StepFormState } from "../schemas";
import { FormError } from "./form-error";
import { NetworkPicker, type Network } from "./network-picker";

type PostsFormProps = {
  action: (previous: StepFormState, formData: FormData) => Promise<StepFormState>;
  defaultNetwork: Network;
  defaultPosts: string[];
};

// Each box gets a stable id, so React keeps the right text in the right box when one is removed.
type PostBox = { id: number; text: string };

function startingBoxes(posts: string[]): PostBox[] {
  const texts = [...posts];
  while (texts.length < MIN_POSTS_FOR_VOICE) texts.push("");
  return texts.map((text, index) => ({ id: index, text }));
}

export function PostsForm({ action, defaultNetwork, defaultPosts }: PostsFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const [network, setNetwork] = useState<Network>(defaultNetwork);
  const [boxes, setBoxes] = useState(() => startingBoxes(defaultPosts));
  const [nextId, setNextId] = useState(boxes.length);

  const filledCount = boxes.filter((box) => box.text.trim().length > 0).length;

  function updateBox(id: number, text: string) {
    setBoxes(boxes.map((box) => (box.id === id ? { ...box, text } : box)));
  }

  function addBox() {
    setBoxes([...boxes, { id: nextId, text: "" }]);
    setNextId(nextId + 1);
  }

  function removeBox(id: number) {
    setBoxes(boxes.filter((box) => box.id !== id));
  }

  return (
    <form action={formAction} className="flex flex-1 flex-col gap-[18px]">
      <NetworkPicker legend="Where did these go out?" value={network} onChange={setNetwork} />

      <ol className="flex flex-col gap-3">
        {boxes.map((box, index) => (
          <li key={box.id} className="flex flex-col gap-2">
            <div className="flex min-h-8 items-center justify-between">
              <Label htmlFor={`post-${box.id}`}>Post {index + 1}</Label>
              {boxes.length > 1 ? (
                <button
                  type="button"
                  onClick={() => removeBox(box.id)}
                  aria-label={`Remove post ${index + 1}`}
                  className="grid size-8 place-items-center rounded-full text-app-muted hover:bg-app-raised hover:text-white"
                >
                  <CloseIcon size={16} />
                </button>
              ) : null}
            </div>
            <Textarea
              id={`post-${box.id}`}
              name="post"
              value={box.text}
              maxLength={MAX_POST_LENGTH}
              placeholder={index === 0 ? "Paste a post you were proud of" : undefined}
              onChange={(event) => updateBox(box.id, event.target.value)}
            />
          </li>
        ))}
      </ol>

      {boxes.length < MAX_POSTS ? (
        <Button type="button" variant="quiet" size="md" onClick={addBox} className="self-start">
          <PlusIcon size={18} />
          Add another post
        </Button>
      ) : null}

      <p role="status" className="text-[15px] text-app-muted">
        {filledCount >= MIN_POSTS_FOR_VOICE
          ? `${filledCount} posts ready. That's enough for me to learn your voice.`
          : `${filledCount} of ${MIN_POSTS_FOR_VOICE} posts so far. I learn your voice from ${MIN_POSTS_FOR_VOICE} or more.`}
      </p>

      <FormError message={state.error} />

      <Button type="submit" disabled={pending} className="mt-auto w-full">
        {pending ? "Saving…" : "Save my posts"}
      </Button>
    </form>
  );
}
