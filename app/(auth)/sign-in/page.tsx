import type { Metadata } from "next";
import { signIn } from "@/features/auth/actions";
import { AuthForm } from "@/features/auth/components/auth-form";
import { AuthPage } from "@/features/auth/components/auth-page";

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
      <AuthForm action={signIn} submitLabel="Sign in" passwordAutoComplete="current-password" />
    </AuthPage>
  );
}
