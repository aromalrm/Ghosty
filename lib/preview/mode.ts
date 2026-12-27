// Design preview: UI_PREVIEW=1 cuts the app off from Supabase so every screen can be
// checked with sample data. Sign-in is skipped, reads come from an in-memory copy of the
// tables (lib/preview/store.ts), and writes change only that copy, which resets when the
// server restarts. Nothing reaches the real database or a social network.
//
// Turn it off by removing UI_PREVIEW from the environment.

export function isUiPreview() {
  return process.env.UI_PREVIEW === "1";
}

// The one signed-in user in preview. Its id is fixed so sample rows can point at it.
export const PREVIEW_USER = {
  id: "00000000-0000-4000-8000-0000000000e1",
  email: "preview@ghosty.example",
} as const;
