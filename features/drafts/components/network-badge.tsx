import { cn } from "@/lib/utils";
import type { Network } from "../rules";

// A plain square badge for each network: its initial on its own colour, not its logo.
const BADGES: Record<Network, { mark: string; className: string }> = {
  linkedin: { mark: "in", className: "bg-[#0A66C2] text-white" },
  x: { mark: "X", className: "bg-white text-ink" },
};

const SIZES = {
  sm: "size-8 rounded-[10px] text-[13px]",
  lg: "size-14 rounded-2xl text-[22px]",
} as const;

export function NetworkBadge({ network, size = "sm" }: { network: Network; size?: keyof typeof SIZES }) {
  const badge = BADGES[network];
  return (
    <span aria-hidden className={cn("grid shrink-0 place-items-center font-bold", SIZES[size], badge.className)}>
      {badge.mark}
    </span>
  );
}
