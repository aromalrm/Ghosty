import { cn } from "@/lib/utils";
import { COLORS, GHOST_PATH, type GhostColor } from "./ghost-shape";

type MascotProps = {
  size: number;
  className?: string;
  // The Head of Content is blue; other colours match the ghost group.
  color?: GhostColor;
  // The mascot usually sits next to its name, so it is decorative by default.
  decorative?: boolean;
};

// The Head of Content mascot: one ghost in the logo's shape. It uses flat colours with no
// gradients, so it needs no SVG ids and many can sit on one page.
export function Mascot({ size, className, color = "blue", decorative = true }: MascotProps) {
  const colors = COLORS[color];
  const sparkle = colors.eyes === "#111111";
  return (
    <svg
      viewBox="160 170 704 704"
      width={size}
      height={size}
      className={cn("shrink-0", className)}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": "Head of Content" })}
    >
      <path d={GHOST_PATH} fill={colors.mid} />
      {/* A soft highlight on the head, like light from the top left. */}
      <ellipse cx={440} cy={320} rx={150} ry={92} fill={colors.light} opacity=".45" transform="rotate(-18 440 320)" />
      <ellipse cx={456} cy={478} rx={50} ry={86} fill={colors.eyes} />
      <ellipse cx={612} cy={478} rx={50} ry={86} fill={colors.eyes} />
      {sparkle ? (
        <>
          <ellipse cx={470} cy={442} rx={15} ry={20} fill="#fff" />
          <ellipse cx={626} cy={442} rx={15} ry={20} fill="#fff" />
          <ellipse cx={392} cy={600} rx={42} ry={24} fill="#ff5f8f" opacity=".45" />
          <ellipse cx={676} cy={600} rx={42} ry={24} fill="#ff5f8f" opacity=".45" />
        </>
      ) : null}
    </svg>
  );
}
