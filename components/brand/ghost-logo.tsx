import { cn } from "@/lib/utils";

// The ghost mark from the site header. It takes the text colour, so it works on light
// and dark backgrounds.
export function GhostLogo({ className }: { className?: string }) {
  return (
    <svg width="22" height="27" viewBox="8 12 84 108" aria-hidden className={cn("shrink-0", className)}>
      <path
        d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z"
        fill="currentColor"
      />
      <ellipse cx="38" cy="54" rx="7" ry="10" className="fill-background" />
      <ellipse cx="62" cy="54" rx="7" ry="10" className="fill-background" />
    </svg>
  );
}
