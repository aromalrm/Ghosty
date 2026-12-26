"use client";

import { useState } from "react";
import { CloseIcon, PlusIcon } from "@/components/brand/icons";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export type ListItem = { text: string; note?: string | null };

type EditableListProps = {
  name: string;
  // When set, each item's note is sent back in a hidden field with this name, in the same order.
  noteName?: string;
  label: string;
  itemLabel: string;
  addLabel: string;
  items: ListItem[];
  max: number;
};

// Each row keeps a stable id, so React keeps the right text in the right box after a removal.
type Row = ListItem & { id: number };

// A list of short lines the user can edit, remove and add to.
export function EditableList({ name, noteName, label, itemLabel, addLabel, items, max }: EditableListProps) {
  const [rows, setRows] = useState<Row[]>(() => items.map((item, index) => ({ ...item, id: index })));
  const [nextId, setNextId] = useState(items.length);

  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2 text-[15px] font-semibold">{label}</legend>
      <ol className="flex flex-col gap-2">
        {rows.map((row, index) => (
          <li key={row.id} className="flex flex-col gap-1.5 rounded-3xl bg-app-card p-2">
            <div className="flex items-start gap-1">
              <Textarea
                name={name}
                aria-label={`${itemLabel} ${index + 1}`}
                value={row.text}
                maxLength={300}
                onChange={(event) =>
                  setRows(rows.map((item) => (item.id === row.id ? { ...item, text: event.target.value } : item)))
                }
                className="min-h-0 resize-none border-0 bg-transparent px-3 py-2 field-sizing-content focus-visible:ring-0"
              />
              <button
                type="button"
                onClick={() => setRows(rows.filter((item) => item.id !== row.id))}
                aria-label={`Remove ${itemLabel.toLowerCase()} ${index + 1}`}
                className="mt-1 grid size-8 shrink-0 place-items-center rounded-full text-app-muted hover:bg-app-raised hover:text-white"
              >
                <CloseIcon size={16} />
              </button>
            </div>
            {noteName ? <input type="hidden" name={noteName} value={row.note ?? ""} /> : null}
            {row.note ? (
              <p className="px-3 pb-1.5 text-[14px] leading-[1.4] text-app-muted">From your posts: &ldquo;{row.note}&rdquo;</p>
            ) : null}
          </li>
        ))}
      </ol>
      {rows.length < max ? (
        <Button
          type="button"
          variant="quiet"
          size="sm"
          className="self-start"
          onClick={() => {
            setRows([...rows, { id: nextId, text: "", note: null }]);
            setNextId(nextId + 1);
          }}
        >
          <PlusIcon size={16} />
          {addLabel}
        </Button>
      ) : null}
    </fieldset>
  );
}
