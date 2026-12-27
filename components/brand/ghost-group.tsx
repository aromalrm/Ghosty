// A little crowd of Ghosty ghosts, drawn in the logo's shape (public/brand/ghost-icon.svg)
// but light, so they show up on black. They peek up from the bottom edge: anything below
// the picture is cut off. Each one bobs gently (the .bob classes in globals.css), unless
// the visitor asks for less motion.

// The logo's ghost outline, in its own 1024-wide space. Its top is at y=190.
const GHOST_PATH =
  "M512 190 C660 190 758 300 762 448 C764 486 772 506 800 516 C838 530 846 578 808 594 C792 601 776 602 764 599 " +
  "C766 660 772 716 786 768 C798 814 752 842 714 814 C690 796 668 796 646 816 C612 848 574 848 544 818 C524 798 500 798 480 818 " +
  "C450 848 412 848 378 816 C356 796 334 796 310 814 C272 842 226 814 238 768 C252 716 258 660 260 599 " +
  "C248 602 232 601 216 594 C178 578 186 530 224 516 C252 506 260 486 262 448 C266 300 364 190 512 190Z";

type GhostSpec = {
  // Where the top of the head sits in the picture, and how big the ghost is.
  x: number;
  top: number;
  scale: number;
  tilt: number;
  // Which way the eyes look: -1 left, 0 ahead, 1 right.
  look: -1 | 0 | 1;
  wink?: boolean;
  bob: "bob" | "bob2";
  delay: string;
};

const GHOSTS: GhostSpec[] = [
  { x: 78, top: 112, scale: 0.13, tilt: -12, look: 1, bob: "bob2", delay: "-1s", wink: true },
  { x: 182, top: 66, scale: 0.2, tilt: -7, look: 1, bob: "bob", delay: "-3s" },
  { x: 320, top: 18, scale: 0.29, tilt: 0, look: 0, bob: "bob2", delay: "0s" },
  { x: 462, top: 62, scale: 0.21, tilt: 6, look: -1, bob: "bob", delay: "-1.5s" },
  { x: 566, top: 116, scale: 0.12, tilt: 11, look: -1, bob: "bob2", delay: "-4s" },
];

function Eye({ cx, look, wink }: { cx: number; look: number; wink?: boolean }) {
  const x = cx + look * 22;
  if (wink) {
    return <path d={`M${x - 44} 478 Q${x} 432 ${x + 44} 478`} fill="none" stroke="#111" strokeWidth="26" strokeLinecap="round" />;
  }
  return (
    <>
      <ellipse cx={x} cy={468} rx={50} ry={86} fill="#111" />
      <ellipse cx={x + 14} cy={432} rx={15} ry={20} fill="#fff" />
    </>
  );
}

function Ghost({ spec }: { spec: GhostSpec }) {
  const placement = `translate(${spec.x} ${spec.top}) scale(${spec.scale}) translate(-512 -190) rotate(${spec.tilt} 512 520)`;
  return (
    <g className={spec.bob} style={{ animationDelay: spec.delay }}>
      <g transform={placement}>
        <path d={GHOST_PATH} fill="url(#ghost-group-body)" />
        <g clipPath="url(#ghost-group-clip)">
          <path d={GHOST_PATH} fill="none" stroke="#9a9a9a" strokeWidth="56" opacity=".55" filter="url(#ghost-group-blur)" />
        </g>
        <Eye cx={456} look={spec.look} wink={spec.wink} />
        <Eye cx={612} look={spec.look} />
        <ellipse cx={392} cy={590} rx={42} ry={24} fill="#ff9fb4" opacity=".55" />
        <ellipse cx={676} cy={590} rx={42} ry={24} fill="#ff9fb4" opacity=".55" />
      </g>
    </g>
  );
}

export function GhostGroup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 200" className={className} aria-hidden>
      <defs>
        <radialGradient id="ghost-group-body" gradientUnits="userSpaceOnUse" cx="500" cy="350" r="520">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".45" stopColor="#f4f4f4" />
          <stop offset="1" stopColor="#c9c9c9" />
        </radialGradient>
        <filter id="ghost-group-blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
        <clipPath id="ghost-group-clip">
          <path d={GHOST_PATH} />
        </clipPath>
      </defs>
      {GHOSTS.map((spec) => (
        <Ghost key={spec.x} spec={spec} />
      ))}
    </svg>
  );
}
