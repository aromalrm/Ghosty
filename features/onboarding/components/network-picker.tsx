"use client";

import { Check } from "lucide-react";
import { NetworkBadge } from "@/features/drafts/components/network-badge";
import { cn } from "@/lib/utils";
import { NETWORKS } from "../schemas";

export type Network = (typeof NETWORKS)[number]["value"];

type NetworkPickerProps = {
  legend: string;
  value: Network;
  onChange: (network: Network) => void;
};

// LinkedIn, X or both, as three big tiles with each network's badge. They are radio inputs
// underneath, so the choice is sent with the form as `network` and works with the keyboard.
export function NetworkPicker({ legend, value, onChange }: NetworkPickerProps) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-[15px] font-semibold">{legend}</legend>
      <div className="grid grid-cols-3 gap-2.5">
        {NETWORKS.map((option) => {
          const selected = value === option.value;
          return (
            <label
              key={option.value}
              className={cn(
                "relative flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-2.5 rounded-3xl bg-app-card px-2 pt-6 pb-3 text-center text-[15px] font-semibold ring-2 transition-[box-shadow,background-color,transform] duration-200 active:scale-[0.97] has-focus-visible:ring-ring/60",
                selected ? "bg-app-raised ring-white" : "text-app-muted ring-transparent hover:bg-app-raised hover:text-white",
              )}
            >
              <input
                type="radio"
                name="network"
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-white text-ink transition-[opacity,scale] duration-200",
                  selected ? "scale-100 opacity-100" : "scale-50 opacity-0",
                )}
              >
                <Check className="size-3" strokeWidth={3.5} />
              </span>
              {option.value === "other" ? (
                <span className="flex -space-x-2.5">
                  <NetworkBadge network="linkedin" />
                  <NetworkBadge network="x" />
                </span>
              ) : (
                <NetworkBadge network={option.value} />
              )}
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
