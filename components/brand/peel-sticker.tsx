"use client";

import { useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

// A die-cut sticker you can play with. Point at an edge and that edge lifts, as if you were
// about to peel it. Press and drag with a mouse or pen to move it; let go and it sticks back down with a small
// slap. Pass the art as `children` inside a <StickerArt>, which adds the white cut edge.
//
// The stickers are decorative, so they are hidden from screen readers and need no keyboard
// control. For visitors who ask for less motion, the lift and the slap are left out.

type PeelStickerProps = {
  children: ReactNode;
  // Where the sticker sits inside its positioned parent, and its size and turn. Leave
  // `place` out to keep the sticker in the normal page flow.
  place?: { left: string; top: string; width: string };
  rotate?: number;
  className?: string;
};

type Tilt = { x: number; y: number; originX: number; originY: number; lift: number };

const FLAT: Tilt = { x: 0, y: 0, originX: 50, originY: 50, lift: 0 };
// How far an edge lifts, in degrees, when the pointer is right on it.
const MAX_LIFT = 22;
// The pointer has to be this close to the edge (0 is the middle, 1 the edge) to lift it.
const EDGE = 0.3;

// Each press brings that sticker to the front, above the ones moved before it.
let topLayer = 10;

function clamp(value: number, low: number, high: number) {
  return Math.min(high, Math.max(low, value));
}

function prefersLessMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function PeelSticker({ children, place, rotate = 0, className }: PeelStickerProps) {
  const element = useRef<HTMLDivElement>(null);
  const drag = useRef<{ pointerId: number; startX: number; startY: number; fromX: number; fromY: number } | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState<Tilt>(FLAT);
  const [held, setHeld] = useState(false);
  const [layer, setLayer] = useState<number | undefined>(undefined);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (active && active.pointerId === event.pointerId) {
      // Keep the sticker within a screen's reach of where it started.
      const limit = Math.max(window.innerWidth, window.innerHeight);
      setOffset({
        x: clamp(active.fromX + event.clientX - active.startX, -limit, limit),
        y: clamp(active.fromY + event.clientY - active.startY, -limit, limit),
      });
      return;
    }
    if (event.pointerType !== "mouse" || prefersLessMotion() || !element.current) return;

    // Where the pointer is, from -1 (left or top edge) through 0 (middle) to 1.
    const box = element.current.getBoundingClientRect();
    const nx = clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1, 1);
    const ny = clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1, 1);
    const nearness = Math.max(Math.abs(nx), Math.abs(ny));
    if (nearness < EDGE) {
      setTilt(FLAT);
      return;
    }
    const strength = (nearness - EDGE) / (1 - EDGE);
    // The far edge stays stuck down (it is the hinge) and the near edge comes up.
    setTilt({
      x: ny * MAX_LIFT * strength,
      y: -nx * MAX_LIFT * strength,
      originX: 50 - nx * 50,
      originY: 50 - ny * 50,
      lift: strength,
    });
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    // Only a mouse or pen picks a sticker up. A finger on a phone scrolls the page as usual.
    if (event.button !== 0 || event.pointerType === "touch") return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, fromX: offset.x, fromY: offset.y };
    topLayer += 1;
    setLayer(topLayer);
    setTilt(FLAT);
    setHeld(true);
  }

  function letGo(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setHeld(false);
  }

  // A sticker in the hand is bigger and casts a long, soft shadow; a lifted edge casts a
  // little more than one stuck flat.
  const shadow = held
    ? "drop-shadow(0 18px 22px rgb(0 0 0 / 0.22))"
    : `drop-shadow(${(-tilt.y / MAX_LIFT) * 6}px ${2 + (tilt.x / MAX_LIFT) * 6}px ${3 + tilt.lift * 8}px rgb(0 0 0 / ${0.16 + tilt.lift * 0.08}))`;

  const style: CSSProperties = {
    ...(place ? { position: "absolute", left: place.left, top: place.top, width: place.width } : {}),
    zIndex: layer,
    translate: `${offset.x}px ${offset.y}px`,
  };

  return (
    <div
      ref={element}
      aria-hidden
      style={style}
      className={cn("select-none", held ? "cursor-grabbing" : "cursor-grab", className)}
      // Keep the browser from dragging the SVG as an image while a pen moves the sticker.
      onDragStart={(event) => event.preventDefault()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={letGo}
      onPointerCancel={letGo}
      onPointerLeave={() => {
        if (!drag.current) setTilt(FLAT);
      }}
    >
      <div
        // For visitors who ask for less motion, the sticker moves without easing or a slap.
        className="motion-reduce:transition-none!"
        style={{
          transform: `perspective(700px) rotate(${rotate + (held ? -3 : 0)}deg) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${held ? 1.08 : 1})`,
          transformOrigin: `${tilt.originX}% ${tilt.originY}%`,
          filter: shadow,
          transition: held
              ? "transform 160ms ease-out, filter 160ms ease-out"
              : // Going back down overshoots a touch, like a sticker being pressed flat.
                "transform 340ms cubic-bezier(.3,1.7,.45,1), filter 260ms ease-out",
        }}
      >
        {children}
      </div>
    </div>
  );
}

type StickerArtProps = {
  // The art's own coordinate box: "minX minY width height".
  viewBox: string;
  // How thick the white cut edge is, in the art's units.
  edge: number;
  children: ReactNode;
  className?: string;
};

// The art itself, cut out with a white edge that follows its outline (an SVG filter grows
// the shape's silhouette and fills the growth white, then draws the art on top).
export function StickerArt({ viewBox, edge, children, className }: StickerArtProps) {
  // React's id for this sticker, made safe to use in url(#...).
  const id = `sticker-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [minX = 0, minY = 0, width = 100, height = 100] = viewBox.split(" ").map(Number);
  return (
    <svg viewBox={viewBox} className={cn("block h-auto w-full overflow-visible", className)}>
      <defs>
        <filter id={id} filterUnits="userSpaceOnUse" x={minX - edge * 2} y={minY - edge * 2} width={width + edge * 4} height={height + edge * 4}>
          <feMorphology in="SourceAlpha" operator="dilate" radius={edge} result="grown" />
          <feGaussianBlur in="grown" stdDeviation={edge * 0.12} result="soft" />
          <feComponentTransfer in="soft" result="edge">
            <feFuncA type="linear" slope="8" intercept="-1" />
          </feComponentTransfer>
          <feFlood floodColor="#fff" />
          <feComposite in2="edge" operator="in" result="paper" />
          <feMerge>
            <feMergeNode in="paper" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </svg>
  );
}
