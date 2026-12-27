// The Ghosty ghost, shared by the mascot and the ghost group.

// The logo's ghost outline (public/brand/ghost-icon.svg), in its own 1024-wide space.
// Its top is at y=190 and its bottom at about y=848; the arms reach x=178 and x=846.
export const GHOST_PATH =
  "M512 190 C660 190 758 300 762 448 C764 486 772 506 800 516 C838 530 846 578 808 594 C792 601 776 602 764 599 " +
  "C766 660 772 716 786 768 C798 814 752 842 714 814 C690 796 668 796 646 816 C612 848 574 848 544 818 C524 798 500 798 480 818 " +
  "C450 848 412 848 378 816 C356 796 334 796 310 814 C272 842 226 814 238 768 C252 716 258 660 260 599 " +
  "C248 602 232 601 216 594 C178 578 186 530 224 516 C252 506 260 486 262 448 C266 300 364 190 512 190Z";

// Each ghost's colours: a light middle, its colour, and a darker shade for the edges.
// "logo" is the dark ghost from the app icon, with white eyes.
export const COLORS = {
  logo: { light: "#666666", mid: "#2a2a2a", dark: "#080808", edge: "#050505", eyes: "#f7f7f7" },
  blue: { light: "#9db9ff", mid: "#2f6bff", dark: "#1f4fd1", edge: "#163a9e", eyes: "#111111" },
  pink: { light: "#ffd0e0", mid: "#ff8db4", dark: "#e8558a", edge: "#b83a68", eyes: "#111111" },
  butter: { light: "#fff0c2", mid: "#ffcb52", dark: "#e9a91f", edge: "#b98210", eyes: "#111111" },
  mint: { light: "#c4f2e3", mid: "#2cc295", dark: "#1fa97f", edge: "#127a5a", eyes: "#111111" },
} as const;

export type GhostColor = keyof typeof COLORS;
