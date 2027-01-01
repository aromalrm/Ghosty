import type { Metadata } from "next";
import { signIn } from "@/features/auth/actions";
import { AuthForm } from "@/features/auth/components/auth-form";
import { AuthPage } from "@/features/auth/components/auth-page";
import { GuestButton } from "@/features/auth/components/guest-button";
import { GUEST_SIGN_IN_ENABLED } from "@/lib/constants";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthPage
      title="Sign in"
      description="Welcome back. Your drafts are where you left them."
      switchPrompt="No account yet?"
      switchLabel="Create one"
      switchHref="/sign-up"
    >
      <AuthForm action={signIn} submitLabel="Sign in" pendingLabel="Signing in…" passwordAutoComplete="current-password" />
      {GUEST_SIGN_IN_ENABLED ? <GuestButton /> : null}
    </AuthPage>
  );
}
