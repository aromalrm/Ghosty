import Image from "next/image";
import { cn } from "@/lib/utils";

export type Head = "content" | "growth";

const HEADS: Record<Head, { src: string; name: string }> = {
  content: { src: "/mascots/content.svg", name: "Head of Content" },
  growth: { src: "/mascots/growth.svg", name: "Head of Growth" },
};

type MascotProps = {
  head: Head;
  size: number;
  className?: string;
  // Most mascots sit next to their name, so they are decorative by default.
  decorative?: boolean;
};

// The two heads. The files in public/mascots are the canvas originals, unchanged.
// `unoptimized` serves the SVG as is, since there is nothing to resize.
export function Mascot({ head, size, className, decorative = true }: MascotProps) {
  const { src, name } = HEADS[head];
  return (
    <Image
      src={src}
      alt={decorative ? "" : name}
      width={size}
      height={size}
      unoptimized
      className={cn("shrink-0", className)}
    />
  );
}
