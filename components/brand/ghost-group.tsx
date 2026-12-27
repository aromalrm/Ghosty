// A little crowd of Ghosty ghosts in the logo's shape (public/brand/ghost-icon.svg), each
// in a brand colour, standing in a row. Each one bobs gently (the .bob classes in
// globals.css), unless the visitor asks for less motion.

import { COLORS, GHOST_PATH, type GhostColor as Color } from "./ghost-shape";

type GhostSpec = {
  color: Color;
  // Where the middle of the ghost sits, how big it is, and how far it leans.
  x: number;
  scale: number;
  tilt: number;
  // Which way the eyes look: -1 left, 0 ahead, 1 right.
  look: -1 | 0 | 1;
  wink?: boolean;
  bob: "bob" | "bob2";
  delay: string;
};

// Every ghost stands on the same line, so its top is GROUND minus its height.
const GROUND = 200;
const GHOST_HEIGHT = 658;

const GHOSTS: GhostSpec[] = [
  { color: "butter", x: 78, scale: 0.13, tilt: -12, look: 1, bob: "bob2", delay: "-1s", wink: true },
  { color: "blue", x: 182, scale: 0.2, tilt: -7, look: 1, bob: "bob", delay: "-3s" },
  { color: "logo", x: 320, scale: 0.29, tilt: 0, look: 0, bob: "bob2", delay: "0s" },
  { color: "pink", x: 462, scale: 0.21, tilt: 6, look: -1, bob: "bob", delay: "-1.5s" },
  { color: "mint", x: 566, scale: 0.12, tilt: 11, look: -1, bob: "bob2", delay: "-4s" },
];

function Eye({ cx, look, color, wink }: { cx: number; look: number; color: string; wink?: boolean }) {
  const x = cx + look * 22;
  if (wink) {
    return <path d={`M${x - 44} 478 Q${x} 432 ${x + 44} 478`} fill="none" stroke={color} strokeWidth="26" strokeLinecap="round" />;
  }
  return (
    <>
      <ellipse cx={x} cy={468} rx={50} ry={86} fill={color} />
      {color === "#111111" ? <ellipse cx={x + 14} cy={432} rx={15} ry={20} fill="#fff" /> : null}
    </>
  );
}

function Ghost({ spec }: { spec: GhostSpec }) {
  const colors = COLORS[spec.color];
  const top = GROUND - GHOST_HEIGHT * spec.scale;
  const placement = `translate(${spec.x} ${top}) scale(${spec.scale}) translate(-512 -190) rotate(${spec.tilt} 512 520)`;
  return (
    <>
      {/* The shadow stays on the ground while the ghost bobs. */}
      <ellipse cx={spec.x} cy={GROUND + 6} rx={260 * spec.scale} ry={42 * spec.scale} fill="#000" opacity=".08" />
      <g className={spec.bob} style={{ animationDelay: spec.delay }}>
        <g transform={placement}>
          <path d={GHOST_PATH} fill={`url(#ghost-group-${spec.color})`} />
          <g clipPath="url(#ghost-group-clip)">
            <path d={GHOST_PATH} fill="none" stroke={colors.edge} strokeWidth="56" opacity=".5" filter="url(#ghost-group-blur)" />
          </g>
          <Eye cx={456} look={spec.look} color={colors.eyes} wink={spec.wink} />
          <Eye cx={612} look={spec.look} color={colors.eyes} />
          {spec.color === "logo" ? null : (
            <>
              <ellipse cx={392} cy={590} rx={42} ry={24} fill="#ff5f8f" opacity=".45" />
              <ellipse cx={676} cy={590} rx={42} ry={24} fill="#ff5f8f" opacity=".45" />
            </>
          )}
        </g>
      </g>
    </>
  );
}

export function GhostGroup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 222" className={className} aria-hidden>
      <defs>
        {Object.entries(COLORS).map(([name, colors]) => (
          <radialGradient key={name} id={`ghost-group-${name}`} gradientUnits="userSpaceOnUse" cx="500" cy="350" r="520">
            <stop offset="0" stopColor={colors.light} />
            <stop offset=".4" stopColor={colors.mid} />
            <stop offset="1" stopColor={colors.dark} />
          </radialGradient>
        ))}
        <filter id="ghost-group-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <clipPath id="ghost-group-clip">
          <path d={GHOST_PATH} />
        </clipPath>
      </defs>
      {GHOSTS.map((spec) => (
        <Ghost key={spec.color} spec={spec} />
      ))}
    </svg>
  );
}
