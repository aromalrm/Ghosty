"use client";

import { cn } from "@/lib/utils";
import { NETWORKS } from "../schemas";

export type Network = (typeof NETWORKS)[number]["value"];

type NetworkPickerProps = {
  legend: string;
  value: Network;
  onChange: (network: Network) => void;
};

// LinkedIn, X or both, as three pill buttons. They are radio inputs underneath, so the
// choice is sent with the form as `network` and works with the keyboard.
export function NetworkPicker({ legend, value, onChange }: NetworkPickerProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[15px] font-semibold">{legend}</legend>
      <div className="grid grid-cols-3 gap-1 rounded-full bg-app-card p-1">
        {NETWORKS.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-center rounded-full px-2 text-center text-[15px] font-semibold transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-ring/60",
              value === option.value ? "bg-white text-ink" : "text-app-muted hover:text-white",
            )}
          >
            <input
              type="radio"
              name="network"
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
