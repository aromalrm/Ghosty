// Hero illustrations, copied shape for shape from the design canvas
// (docs/design/canvas/Main.dc.html). They are decorative, so they are hidden from screen
// readers. The "bob" and "bob2" classes float the ghosts; see app/globals.css.

export function HeroSceneLeft() {
  return (
    <svg width="430" height="580" viewBox="0 0 430 580" className="absolute inset-0" aria-hidden>
      <g transform="translate(180 60) scale(1.1)" fill="#F5F4F0">
        <circle cx="40" cy="46" r="34" />
        <circle cx="88" cy="34" r="34" />
        <circle cx="130" cy="50" r="28" />
        <rect x="8" y="44" width="150" height="36" rx="18" />
      </g>
      <g transform="translate(-50 400) scale(1.2)" fill="#F5F4F0">
        <circle cx="40" cy="46" r="34" />
        <circle cx="88" cy="34" r="34" />
        <circle cx="130" cy="50" r="28" />
        <rect x="8" y="44" width="150" height="36" rx="18" />
      </g>
      <g transform="translate(68 172) rotate(-5) scale(2.1)">
        <g className="bob">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#2F6BFF" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#2F6BFF" transform="rotate(28 91 78)" />
          <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#2F6BFF" />
          <circle cx="36" cy="51" r="11" fill="#fff" stroke="#1B1B1B" strokeWidth="3.500" />
          <circle cx="64" cy="51" r="11" fill="#fff" stroke="#1B1B1B" strokeWidth="3.500" />
          <path d="M47 50 q3 -2.500 6 0" fill="none" stroke="#1B1B1B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="38" cy="52" r="4.700" fill="#1B1B1B" />
          <circle cx="66" cy="52" r="4.700" fill="#1B1B1B" />
          <path d="M43 67 q7 7 14 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#7FA4FF" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#7FA4FF" />
          <g transform="rotate(26 96 66)">
            <path d="M90 40 L96 27 L102 40Z" fill="#F3E4CF" />
            <path d="M94 31.300 L96 27 L98 31.300Z" fill="#1B1B1B" />
            <rect x="90" y="40" width="12" height="44" rx="1.500" fill="#FFCB52" />
            <rect x="94" y="40" width="4" height="44" fill="#FFE09A" />
          </g>
          <ellipse cx="92" cy="79" rx="9" ry="7" fill="#2F6BFF" />
        </g>
      </g>
      <g transform="translate(22 34) rotate(-14) scale(0.95)">
        <g className="bob2">
          <path d="M84 14 h9 l-9 10 h9 M100 -2 h7 l-7 8 h7" fill="none" stroke="#1B1B1B" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#FF8DB4" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#FF8DB4" transform="rotate(28 91 78)" />
          <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#FF8DB4" />
          <path d="M31 51 q6 7 12 0 M57 51 q6 7 12 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="65" r="3" fill="#1B1B1B" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#FFC0D5" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#FFC0D5" />
        </g>
      </g>
      <g transform="translate(268 46) rotate(10) scale(0.98)">
        <g className="bob">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#2CC295" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#2CC295" transform="rotate(28 91 78)" />
          <path d="M12 52 A38 38 0 0 1 88 52 C89 84 82 112 50 122 C36 126 18 124 12 114 C24 115 29 108 24 98 C16 84 12 70 12 52 Z" fill="#2CC295" />
          <path d="M31 54 q6 -8 12 0 M57 54 q6 -8 12 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M43 67 q7 7 14 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#8BE3C8" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#8BE3C8" />
          <g transform="rotate(12 94 72)">
            <rect x="83" y="54" width="22" height="36" rx="5" fill="#1B1B1B" />
            <rect x="86.500" y="59" width="15" height="24" rx="2" fill="#fff" />
            <path d="M89 78 v-6 M94 78 v-11 M99 78 v-15" stroke="#2F6BFF" strokeWidth="3" strokeLinecap="round" />
          </g>
        </g>
      </g>
      <g transform="translate(306 296) rotate(12) scale(0.86)">
        <g className="bob2">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#FFCB52" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#FFCB52" transform="rotate(28 91 78)" />
          <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#FFCB52" />
          <ellipse cx="38" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <ellipse cx="62" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <circle cx="39.500" cy="49" r="1.800" fill="#fff" />
          <circle cx="63.500" cy="49" r="1.800" fill="#fff" />
          <ellipse cx="50" cy="68" rx="5" ry="6.500" fill="#1B1B1B" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#FFA64D" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#FFA64D" />
        </g>
      </g>
      <g transform="translate(28 452) rotate(10) scale(0.82)">
        <g className="bob">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#F1E4D2" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#F1E4D2" transform="rotate(28 91 78)" />
          <path d="M12 52 A38 38 0 0 1 88 52 C89 84 82 112 50 122 C36 126 18 124 12 114 C24 115 29 108 24 98 C16 84 12 70 12 52 Z" fill="#F1E4D2" />
          <path d="M31 54 q6 -8 12 0 M57 54 q6 -8 12 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M43 67 q7 7 14 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#F5B9A4" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#F5B9A4" />
        </g>
      </g>
      <g transform="translate(232 462) rotate(-10) scale(0.62)">
        <g className="bob">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#A9C3FF" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#A9C3FF" transform="rotate(28 91 78)" />
          <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#A9C3FF" />
          <ellipse cx="38" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <ellipse cx="62" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <circle cx="39.500" cy="49" r="1.800" fill="#fff" />
          <circle cx="63.500" cy="49" r="1.800" fill="#fff" />
          <ellipse cx="50" cy="68" rx="5" ry="6.500" fill="#1B1B1B" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#7FA4FF" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#7FA4FF" />
        </g>
      </g>
      <path d="M170 57 Q173.6 66.4 183 70 Q173.6 73.6 170 83 Q166.4 73.6 157 70 Q166.4 66.4 170 57Z" fill="#FFCB52" />
      <path d="M396 224 Q399.4 232.6 408 236 Q399.4 239.4 396 248 Q392.6 239.4 384 236 Q392.6 232.6 396 224Z" fill="#FF6A3D" />
      <path d="M36 245 Q39.1 252.9 47 256 Q39.1 259.1 36 267 Q32.9 259.1 25 256 Q32.9 252.9 36 245Z" fill="#2CC295" />
      <path d="M180 490 Q182.8 497.2 190 500 Q182.8 502.8 180 510 Q177.2 502.8 170 500 Q177.2 497.2 180 490Z" fill="#FF8DB4" />
      <path d="M372 443 Q374.5 449.5 381 452 Q374.5 454.5 372 461 Q369.5 454.5 363 452 Q369.5 449.5 372 443Z" fill="#2F6BFF" />
    </svg>
  );
}

export function HeroSceneRight() {
  return (
    <svg width="430" height="580" viewBox="0 0 430 580" className="absolute inset-0" aria-hidden>
      <g transform="translate(40 70) scale(1.1)" fill="#F5F4F0">
        <circle cx="40" cy="46" r="34" />
        <circle cx="88" cy="34" r="34" />
        <circle cx="130" cy="50" r="28" />
        <rect x="8" y="44" width="150" height="36" rx="18" />
      </g>
      <g transform="translate(270 400) scale(1.2)" fill="#F5F4F0">
        <circle cx="40" cy="46" r="34" />
        <circle cx="88" cy="34" r="34" />
        <circle cx="130" cy="50" r="28" />
        <rect x="8" y="44" width="150" height="36" rx="18" />
      </g>
      <g transform="translate(158 196) rotate(5) scale(2.0)">
        <g className="bob2">
          <rect x="25" y="-2" width="12" height="40" rx="4.500" fill="#FFCB52" />
          <rect x="44" y="-14" width="12" height="40" rx="4.500" fill="#FFCB52" />
          <rect x="63" y="-26" width="12" height="60" rx="4.500" fill="#FFCB52" />
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#FF6A3D" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#FF6A3D" transform="rotate(28 91 78)" />
          <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#FF6A3D" />
          <circle cx="37" cy="50" r="10" fill="#fff" />
          <circle cx="63" cy="50" r="10" fill="#fff" />
          <circle cx="40" cy="46.500" r="5.200" fill="#1B1B1B" />
          <circle cx="66" cy="46.500" r="5.200" fill="#1B1B1B" />
          <path d="M43 67 q7 7 14 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#FF9A7A" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#FF9A7A" />
        </g>
      </g>
      <g transform="translate(56 44) rotate(-10) scale(0.98)">
        <g className="bob">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#2F6BFF" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#2F6BFF" transform="rotate(28 91 78)" />
          <path d="M12 52 A38 38 0 0 1 88 52 C89 84 82 112 50 122 C36 126 18 124 12 114 C24 115 29 108 24 98 C16 84 12 70 12 52 Z" fill="#2F6BFF" />
          <ellipse cx="38" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <ellipse cx="62" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <circle cx="39.500" cy="49" r="1.800" fill="#fff" />
          <circle cx="63.500" cy="49" r="1.800" fill="#fff" />
          <ellipse cx="50" cy="68" rx="5" ry="6.500" fill="#1B1B1B" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#7FA4FF" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#7FA4FF" />
          <circle cx="98" cy="62" r="13" fill="#fff" stroke="#1B1B1B" strokeWidth="5" />
          <path d="M92 74 L87 84" fill="none" stroke="#1B1B1B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <g transform="translate(300 26) rotate(12) scale(0.86)">
        <g className="bob2">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#F1E4D2" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#F1E4D2" transform="rotate(28 91 78)" />
          <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#F1E4D2" />
          <path d="M31 54 q6 -8 12 0 M57 54 q6 -8 12 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M43 67 q7 7 14 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#F5B9A4" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#F5B9A4" />
          <g transform="rotate(-10 6 78)">
            <rect x="-13" y="66" width="36" height="25" rx="5" fill="#fff" stroke="#1B1B1B" strokeWidth="3" />
            <path d="M-10 70 L5 81 L20 70" fill="none" stroke="#1B1B1B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </g>
      <g transform="translate(44 290) rotate(-10) scale(0.88)">
        <g className="bob">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#2CC295" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#2CC295" transform="rotate(28 91 78)" />
          <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#2CC295" />
          <path d="M31 54 q6 -8 12 0 M57 54 q6 -8 12 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M43 67 q7 7 14 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#8BE3C8" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#8BE3C8" />
        </g>
      </g>
      <g transform="translate(150 458) rotate(8) scale(0.72)">
        <g className="bob2">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#FF8DB4" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#FF8DB4" transform="rotate(28 91 78)" />
          <path d="M12 52 A38 38 0 0 1 88 52 C89 84 82 112 50 122 C36 126 18 124 12 114 C24 115 29 108 24 98 C16 84 12 70 12 52 Z" fill="#FF8DB4" />
          <ellipse cx="38" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <ellipse cx="62" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <circle cx="39.500" cy="49" r="1.800" fill="#fff" />
          <circle cx="63.500" cy="49" r="1.800" fill="#fff" />
          <ellipse cx="50" cy="68" rx="5" ry="6.500" fill="#1B1B1B" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#FFC0D5" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#FFC0D5" />
        </g>
      </g>
      <g transform="translate(276 446) rotate(-8) scale(0.92)">
        <g className="bob">
          <ellipse cx="9" cy="78" rx="10" ry="7" fill="#FFCB52" transform="rotate(-28 9 78)" />
          <ellipse cx="91" cy="78" rx="10" ry="7" fill="#FFCB52" transform="rotate(28 91 78)" />
          <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#FFCB52" />
          <ellipse cx="38" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <ellipse cx="62" cy="52" rx="5" ry="7.500" fill="#1B1B1B" />
          <circle cx="39.500" cy="49" r="1.800" fill="#fff" />
          <circle cx="63.500" cy="49" r="1.800" fill="#fff" />
          <ellipse cx="50" cy="68" rx="5" ry="6.500" fill="#1B1B1B" />
          <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#FFA64D" />
          <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#FFA64D" />
          <path d="M86 76 L112 60 V96 L86 84Z" fill="#1B1B1B" stroke="#1B1B1B" strokeWidth="4" strokeLinejoin="round" />
          <path d="M119 70 q6 8 0 16" fill="none" stroke="#1B1B1B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <path d="M214 46 Q217.4 54.6 226 58 Q217.4 61.4 214 70 Q210.6 61.4 202 58 Q210.6 54.6 214 46Z" fill="#FF6A3D" />
      <path d="M30 210 Q33.4 218.6 42 222 Q33.4 225.4 30 234 Q26.6 225.4 18 222 Q26.6 218.6 30 210Z" fill="#FFCB52" />
      <path d="M396 184 Q399.4 192.6 408 196 Q399.4 199.4 396 208 Q392.6 199.4 384 196 Q392.6 192.6 396 184Z" fill="#2CC295" />
      <path d="M110 449 Q112.5 455.5 119 458 Q112.5 460.5 110 467 Q107.5 460.5 101 458 Q107.5 455.5 110 449Z" fill="#2F6BFF" />
    </svg>
  );
}

// Shown instead of the two scenes on screens narrower than 1180px.
export function HeroMascotPair() {
  return (
    <>
      <svg width="130" height="150" viewBox="-12 -30 130 150" aria-hidden>
        <g transform="translate(0 0) rotate(0) scale(1)">
          <g>
            <ellipse cx="9" cy="78" rx="10" ry="7" fill="#2F6BFF" transform="rotate(-28 9 78)" />
            <ellipse cx="91" cy="78" rx="10" ry="7" fill="#2F6BFF" transform="rotate(28 91 78)" />
            <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#2F6BFF" />
            <circle cx="36" cy="51" r="11" fill="#fff" stroke="#1B1B1B" strokeWidth="3.500" />
            <circle cx="64" cy="51" r="11" fill="#fff" stroke="#1B1B1B" strokeWidth="3.500" />
            <path d="M47 50 q3 -2.500 6 0" fill="none" stroke="#1B1B1B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="38" cy="52" r="4.700" fill="#1B1B1B" />
            <circle cx="66" cy="52" r="4.700" fill="#1B1B1B" />
            <path d="M43 67 q7 7 14 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#7FA4FF" />
            <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#7FA4FF" />
            <g transform="rotate(26 96 66)">
              <path d="M90 40 L96 27 L102 40Z" fill="#F3E4CF" />
              <path d="M94 31.300 L96 27 L98 31.300Z" fill="#1B1B1B" />
              <rect x="90" y="40" width="12" height="44" rx="1.500" fill="#FFCB52" />
              <rect x="94" y="40" width="4" height="44" fill="#FFE09A" />
            </g>
            <ellipse cx="92" cy="79" rx="9" ry="7" fill="#2F6BFF" />
          </g>
        </g>
      </svg>
      <svg width="130" height="150" viewBox="-12 -30 130 150" aria-hidden>
        <g transform="translate(0 0) rotate(0) scale(1)">
          <g>
            <rect x="25" y="-2" width="12" height="40" rx="4.500" fill="#FFCB52" />
            <rect x="44" y="-14" width="12" height="40" rx="4.500" fill="#FFCB52" />
            <rect x="63" y="-26" width="12" height="60" rx="4.500" fill="#FFCB52" />
            <ellipse cx="9" cy="78" rx="10" ry="7" fill="#FF6A3D" transform="rotate(-28 9 78)" />
            <ellipse cx="91" cy="78" rx="10" ry="7" fill="#FF6A3D" transform="rotate(28 91 78)" />
            <path d="M10 54 A40 40 0 0 1 90 54 V108 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 a5 5 0 0 0 -10 0 a10 10 0 0 1 -20 0 Z" fill="#FF6A3D" />
            <circle cx="37" cy="50" r="10" fill="#fff" />
            <circle cx="63" cy="50" r="10" fill="#fff" />
            <circle cx="40" cy="46.500" r="5.200" fill="#1B1B1B" />
            <circle cx="66" cy="46.500" r="5.200" fill="#1B1B1B" />
            <path d="M43 67 q7 7 14 0" fill="none" stroke="#1B1B1B" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx="23" cy="65" rx="5" ry="3.500" fill="#FF9A7A" />
            <ellipse cx="77" cy="65" rx="5" ry="3.500" fill="#FF9A7A" />
          </g>
        </g>
      </svg>
    </>
  );
}
