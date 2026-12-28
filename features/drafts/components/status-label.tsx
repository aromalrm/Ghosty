import { cn } from "@/lib/utils";

// Plain words for each draft status.
export const STATUS_LABELS: Record<string, string> = {
  draft: "Draft",
  approved: "Approved",
  scheduled: "Scheduled",
  publishing: "Posting now",
  published: "Posted",
  failed: "Didn't post",
  cancelled: "Cancelled",
  needs_check: "Check if it posted",
};

// The colour of each status pill: waiting, on its way, done or a problem.
const STATUS_TONES: Record<string, string> = {
  draft: "bg-app-raised text-white",
  cancelled: "bg-app-raised text-app-muted",
  approved: "bg-content/20 text-[#8FB0FF]",
  scheduled: "bg-content/20 text-[#8FB0FF]",
  publishing: "bg-content/20 text-[#8FB0FF]",
  published: "bg-[#2CC295]/15 text-[#2CC295]",
  failed: "bg-destructive/15 text-destructive",
  needs_check: "bg-[#FFCB52]/15 text-[#FFCB52]",
};

export function StatusPill({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "shrink-0 rounded-full px-2.5 py-1 text-[13px] font-semibold whitespace-nowrap",
        STATUS_TONES[status] ?? "bg-app-raised text-white",
        className,
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
