import type { Metadata } from "next";
import Link from "next/link";
import { signUp } from "@/features/auth/actions";
import { AuthForm } from "@/features/auth/components/auth-form";
import { AuthPage } from "@/features/auth/components/auth-page";
import { GuestButton } from "@/features/auth/components/guest-button";
import { GUEST_SIGN_IN_ENABLED } from "@/lib/constants";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <AuthPage
      title="Create an account"
      description="We'll email you a link to confirm your address. Then we'll get to know you."
      switchPrompt="Already have an account?"
      switchLabel="Sign in"
      switchHref="/sign-in"
    >
      <AuthForm action={signUp} submitLabel="Create account" passwordAutoComplete="new-password" />
      {GUEST_SIGN_IN_ENABLED ? <GuestButton /> : null}
      <p className="text-sm leading-[1.4] text-app-muted">
        By creating an account you agree to the{" "}
        <Link href="/terms" className="text-white underline">
          terms
        </Link>{" "}
        and the{" "}
        <Link href="/privacy" className="text-white underline">
          privacy page
        </Link>
        .
      </p>
    </AuthPage>
  );
}
