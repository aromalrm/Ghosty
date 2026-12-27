import Image from "next/image";
import { cn } from "@/lib/utils";

// The Ghosty app icon (public/brand/ghost-icon.svg), shown next to the name in the
// sidebar and the site header. The same file is the browser tab icon (app/icon.svg).
// It's decorative here: the name beside it is the link text.
export function GhostLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/brand/ghost-icon.svg"
      alt=""
      width={28}
      height={28}
      // An SVG is already sharp at every size, so it skips image optimisation.
      unoptimized
      loading="eager"
      className={cn("size-7 shrink-0", className)}
    />
  );
}
