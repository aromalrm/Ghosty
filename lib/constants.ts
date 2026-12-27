// The product name is still undecided (see PROJECT.md section 10).
// Renaming the app is a one-line change here.
export const APP_NAME = "Ghosty";

export const APP_TAGLINE = "Your AI head of content.";

// Where people write about privacy, data deletion and the terms. Set it before launch;
// it must be set before anyone outside the founders signs up, so people can ask for
// their data or for their account to be deleted.
export const CONTACT_EMAIL: string | null = null;

// A "Try Ghosty" button on the sign-in and sign-up pages that signs in as a guest, with no
// email or password, for testing before real sign-in is set up. It needs "Allow anonymous
// sign-ins" turned on in Supabase. Turn this off (and that setting) before launch.
export const GUEST_SIGN_IN_ENABLED = true;
