import Image from "next/image";
import { cn } from "@/lib/utils";

type MascotProps = {
  size: number;
  className?: string;
  // The mascot usually sits next to its name, so it is decorative by default.
  decorative?: boolean;
};

// The Head of Content mascot. public/mascots/content.svg is the canvas original, unchanged.
// `unoptimized` serves the SVG as is, since there is nothing to resize.
export function Mascot({ size, className, decorative = true }: MascotProps) {
  return (
    <Image
      src="/mascots/content.svg"
      alt={decorative ? "" : "Head of Content"}
      width={size}
      height={size}
      unoptimized
      className={cn("shrink-0", className)}
    />
  );
}
