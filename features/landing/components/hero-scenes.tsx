import type { ReactNode } from "react";
import { GHOST_PATH } from "@/components/brand/ghost-shape";
import { PeelSticker, StickerArt } from "@/components/brand/peel-sticker";

// Hero illustrations from the design canvas (docs/design/canvas/Main.dc.html). The props,
// colours and places are the canvas's; the bodies and eyes are the logo's ghost. Each ghost
// is a die-cut sticker (components/brand/peel-sticker.tsx): point at an edge to lift it,
// or drag it somewhere else. The clouds and sparkles stay printed on the page behind them.

// One ghost in the canvas ghosts' 100-wide space: 80 wide (x 10 to 90), its head at
// y=14 and its wavy hem at about y=118, with arms reaching just past each side. It has the
// logo's tall oval eyes, turned a little toward the headline (`look`: -1 left, 1 right).
function GhostBody({ fill, look }: { fill: string; look: -1 | 0 | 1 }) {
  const shift = look * 3;
  return (
    <>
      <path d={GHOST_PATH} fill={fill} transform="translate(50 14) scale(0.1587) translate(-512 -190)" />
      {/* A soft shine on the head. */}
      <ellipse cx="36" cy="33" rx="20" ry="11" fill="#fff" opacity=".22" transform="rotate(-20 36 33)" />
      {[38, 62].map((x) => (
        <g key={x}>
          <ellipse cx={x + shift} cy="58" rx="8" ry="13.5" fill="#111" />
          <ellipse cx={x + shift + 2.4} cy="52.5" rx="2.4" ry="3.2" fill="#fff" />
        </g>
      ))}
    </>
  );
}

function Cheeks({ fill }: { fill: string }) {
  return (
    <>
      <ellipse cx="23" cy="65" rx="5" ry="3.500" fill={fill} />
      <ellipse cx="77" cy="65" rx="5" ry="3.500" fill={fill} />
    </>
  );
}

// The box each ghost sticker is drawn in: the ghost plus room for what it holds.
const ART_BOX = { x: -20, y: 4, width: 145, height: 126 };
// The white cut edge, in screen pixels, whatever the ghost's size.
const EDGE_PX = 6;

type GhostSticker = {
  // The canvas's placement: where the ghost's 100-wide space starts, its turn and size.
  x: number;
  y: number;
  rotate: number;
  scale: number;
  fill: string;
  cheeks: string;
  look: -1 | 0 | 1;
  prop?: ReactNode;
};

function Sticker({ ghost }: { ghost: GhostSticker }) {
  const box = `${ART_BOX.x} ${ART_BOX.y} ${ART_BOX.width} ${ART_BOX.height}`;
  return (
    <PeelSticker
      rotate={ghost.rotate}
      place={{
        left: `${ghost.x + ART_BOX.x * ghost.scale}px`,
        top: `${ghost.y + ART_BOX.y * ghost.scale}px`,
        width: `${ART_BOX.width * ghost.scale}px`,
      }}
    >
      <StickerArt viewBox={box} edge={EDGE_PX / ghost.scale}>
        <GhostBody look={ghost.look} fill={ghost.fill} />
        <Cheeks fill={ghost.cheeks} />
        {ghost.prop}
      </StickerArt>
    </PeelSticker>
  );
}

function Cloud({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="#F5F4F0">
      <circle cx="40" cy="46" r="34" />
      <circle cx="88" cy="34" r="34" />
      <circle cx="130" cy="50" r="28" />
      <rect x="8" y="44" width="150" height="36" rx="18" />
    </g>
  );
}

function Sparkle({ x, y, size, fill }: { x: number; y: number; size: number; fill: string }) {
  const h = size / 2;
  const k = size * 0.36;
  return (
    <path
      d={`M${x} ${y - h} Q${x + h - k} ${y - h + k} ${x + h} ${y} Q${x + h - k} ${y + h - k} ${x} ${y + h} Q${x - h + k} ${y + h - k} ${x - h} ${y} Q${x - h + k} ${y - h + k} ${x} ${y - h}Z`}
      fill={fill}
    />
  );
}

const PENCIL = (
  <>
    <g transform="rotate(26 96 66)">
      <path d="M90 40 L96 27 L102 40Z" fill="#F3E4CF" />
      <path d="M94 31.300 L96 27 L98 31.300Z" fill="#1B1B1B" />
      <rect x="90" y="40" width="12" height="44" rx="1.500" fill="#FFCB52" />
      <rect x="94" y="40" width="4" height="44" fill="#FFE09A" />
    </g>
    <ellipse cx="92" cy="79" rx="9" ry="7" fill="#2F6BFF" />
  </>
);

const LEFT: GhostSticker[] = [
  { x: 68, y: 172, rotate: -5, scale: 2.1, fill: "#2F6BFF", cheeks: "#7FA4FF", look: 1, prop: PENCIL },
  { x: 22, y: 34, rotate: -14, scale: 0.95, fill: "#FF8DB4", cheeks: "#FFC0D5", look: 1 },
  {
    x: 268,
    y: 46,
    rotate: 10,
    scale: 0.98,
    fill: "#2CC295",
    cheeks: "#8BE3C8",
    look: 1,
    prop: (
      <g transform="rotate(12 94 72)">
        <rect x="83" y="54" width="22" height="36" rx="5" fill="#1B1B1B" />
        <rect x="86.500" y="59" width="15" height="24" rx="2" fill="#fff" />
        <path d="M89 78 v-6 M94 78 v-11 M99 78 v-15" stroke="#2F6BFF" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
  },
  { x: 306, y: 296, rotate: 12, scale: 0.86, fill: "#FFCB52", cheeks: "#FFA64D", look: 1 },
  { x: 28, y: 452, rotate: 10, scale: 0.82, fill: "#F1E4D2", cheeks: "#F5B9A4", look: 1 },
  { x: 232, y: 462, rotate: -10, scale: 0.62, fill: "#A9C3FF", cheeks: "#7FA4FF", look: 1 },
];

const RIGHT: GhostSticker[] = [
  { x: 158, y: 196, rotate: 5, scale: 2.0, fill: "#2CC295", cheeks: "#8BE3C8", look: -1 },
  {
    x: 56,
    y: 44,
    rotate: -10,
    scale: 0.98,
    fill: "#2F6BFF",
    cheeks: "#7FA4FF",
    look: -1,
    prop: (
      <>
        <circle cx="98" cy="62" r="13" fill="#fff" stroke="#1B1B1B" strokeWidth="5" />
        <path d="M92 74 L87 84" fill="none" stroke="#1B1B1B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
  {
    x: 300,
    y: 26,
    rotate: 12,
    scale: 0.86,
    fill: "#F1E4D2",
    cheeks: "#F5B9A4",
    look: -1,
    prop: (
      <g transform="rotate(-10 6 78)">
        <rect x="-13" y="66" width="36" height="25" rx="5" fill="#fff" stroke="#1B1B1B" strokeWidth="3" />
        <path d="M-10 70 L5 81 L20 70" fill="none" stroke="#1B1B1B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    ),
  },
  { x: 44, y: 290, rotate: -10, scale: 0.88, fill: "#2CC295", cheeks: "#8BE3C8", look: -1 },
  { x: 150, y: 458, rotate: 8, scale: 0.72, fill: "#FF8DB4", cheeks: "#FFC0D5", look: -1 },
  {
    x: 276,
    y: 446,
    rotate: -8,
    scale: 0.92,
    fill: "#FFCB52",
    cheeks: "#FFA64D",
    look: -1,
    prop: (
      <>
        <path d="M86 76 L112 60 V96 L86 84Z" fill="#1B1B1B" stroke="#1B1B1B" strokeWidth="4" strokeLinejoin="round" />
        <path d="M119 70 q6 8 0 16" fill="none" stroke="#1B1B1B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
  },
];

function Scene({ clouds, sparkles, ghosts }: { clouds: [number, number, number][]; sparkles: [number, number, number, string][]; ghosts: GhostSticker[] }) {
  return (
    <div className="absolute inset-0">
      <svg width="430" height="580" viewBox="0 0 430 580" className="absolute inset-0" aria-hidden>
        {clouds.map(([x, y, scale]) => (
          <Cloud key={`${x}-${y}`} x={x} y={y} scale={scale} />
        ))}
        {sparkles.map(([x, y, size, fill]) => (
          <Sparkle key={`${x}-${y}`} x={x} y={y} size={size} fill={fill} />
        ))}
      </svg>
      {/* Later stickers sit on top, as in the canvas; the big ghost goes on first. */}
      {ghosts.map((ghost) => (
        <Sticker key={`${ghost.x}-${ghost.y}`} ghost={ghost} />
      ))}
    </div>
  );
}

export function HeroSceneLeft() {
  return (
    <Scene
      clouds={[
        [180, 60, 1.1],
        [-50, 400, 1.2],
      ]}
      sparkles={[
        [170, 70, 26, "#FFCB52"],
        [396, 236, 24, "#FF6A3D"],
        [36, 256, 22, "#2CC295"],
        [180, 500, 20, "#FF8DB4"],
        [372, 452, 18, "#2F6BFF"],
      ]}
      ghosts={LEFT}
    />
  );
}

export function HeroSceneRight() {
  return (
    <Scene
      clouds={[
        [40, 70, 1.1],
        [270, 400, 1.2],
      ]}
      sparkles={[
        [214, 58, 24, "#2CC295"],
        [30, 222, 24, "#FFCB52"],
        [396, 196, 24, "#2CC295"],
        [110, 458, 18, "#2F6BFF"],
      ]}
      ghosts={RIGHT}
    />
  );
}

// Shown above the headline instead of the two scenes on screens narrower than 1180px.
export function HeroMascot() {
  return (
    <PeelSticker rotate={-4} className="w-[150px]">
      <StickerArt viewBox={`${ART_BOX.x} ${ART_BOX.y} ${ART_BOX.width} ${ART_BOX.height}`} edge={6}>
        <GhostBody look={0} fill="#2F6BFF" />
        <Cheeks fill="#7FA4FF" />
        {PENCIL}
      </StickerArt>
    </PeelSticker>
  );
}
