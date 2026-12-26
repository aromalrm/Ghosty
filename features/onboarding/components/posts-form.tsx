"use client";

import { useActionState, useState } from "react";
import { CloseIcon, PlusIcon } from "@/components/brand/icons";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  MAX_POST_LENGTH,
  MAX_POSTS,
  MIN_POSTS,
  NETWORKS,
  type StepFormState,
} from "../schemas";
import { FormError } from "./form-error";

type Network = (typeof NETWORKS)[number]["value"];

type PostsFormProps = {
  action: (previous: StepFormState, formData: FormData) => Promise<StepFormState>;
  defaultNetwork: Network;
  defaultPosts: string[];
};

// Each box gets a stable id, so React keeps the right text in the right box when one is removed.
type PostBox = { id: number; text: string };

function startingBoxes(posts: string[]): PostBox[] {
  const texts = [...posts];
  while (texts.length < MIN_POSTS) texts.push("");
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
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[15px] font-semibold">Where did these go out?</legend>
        <div className="grid grid-cols-3 gap-1 rounded-full bg-app-card p-1">
          {NETWORKS.map((option) => (
            <label
              key={option.value}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center rounded-full px-2 text-center text-[15px] font-semibold transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-ring/60",
                network === option.value ? "bg-white text-ink" : "text-app-muted hover:text-white",
              )}
            >
              <input
                type="radio"
                name="network"
                value={option.value}
                checked={network === option.value}
                onChange={() => setNetwork(option.value)}
                className="sr-only"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>

      <ol className="flex flex-col gap-3">
        {boxes.map((box, index) => (
          <li key={box.id} className="flex flex-col gap-2">
            <div className="flex min-h-8 items-center justify-between">
              <Label htmlFor={`post-${box.id}`}>Post {index + 1}</Label>
              {boxes.length > MIN_POSTS ? (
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
        {filledCount >= MIN_POSTS
          ? `${filledCount} posts ready.`
          : `${filledCount} of ${MIN_POSTS} posts so far.`}
      </p>

      <FormError message={state.error} />

      <Button type="submit" disabled={pending} className="mt-auto w-full">
        {pending ? "Saving…" : "Save my posts"}
      </Button>
    </form>
  );
}
