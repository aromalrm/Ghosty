"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/db/supabase-server";
import { GUEST_SIGN_IN_ENABLED } from "@/lib/constants";
import { isUiPreview } from "@/lib/preview/mode";
import { resetPreviewStore } from "@/lib/preview/store";
import { signInSchema, signUpSchema, type AuthFormState } from "./schemas";

// Server Actions: these run on the server when a form is submitted, so passwords never
// touch client-side code beyond the form itself.

export async function signIn(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }

  // Design preview: any valid-looking email and password goes straight in.
  if (isUiPreview()) redirect("/chat");

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    // Same message for wrong email and wrong password, so accounts can't be probed.
    return { error: "That email and password don't match an account." };
  }

  redirect("/chat");
}

export async function signUp(_previous: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }

  // Design preview: a new account starts at onboarding.
  if (isUiPreview()) {
    resetPreviewStore();
    redirect("/onboarding");
  }

  const origin = (await headers()).get("origin");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    ...parsed.data,
    options: origin ? { emailRedirectTo: `${origin}/auth/callback` } : undefined,
  });
  if (error) {
    return { error: "We couldn't create your account. Try again in a minute." };
  }

  // With email confirmation on, there is no session until the link is clicked.
  if (!data.session) {
    return { message: "Check your email for a link to finish signing up." };
  }

  redirect("/chat");
}

// Signs in as a guest (a Supabase anonymous user) for testing. The guest gets a real user
// id, so RLS and usage limits work as for anyone else; signing out loses the account.
export async function signInAsGuest(): Promise<AuthFormState> {
  if (!GUEST_SIGN_IN_ENABLED) return { error: "Guest sign-in is switched off." };
  if (isUiPreview()) {
    resetPreviewStore();
    redirect("/onboarding");
  }
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInAnonymously();
  if (error) {
    return {
      error: "Guest sign-in isn't switched on yet. In Supabase, turn on Authentication → Sign In / Providers → Allow anonymous sign-ins.",
    };
  }
  redirect("/onboarding");
}

export async function signOut() {
  // Design preview: signing out puts the sample data back, so onboarding can be tried again.
  if (isUiPreview()) {
    resetPreviewStore();
    redirect("/sign-in");
  }
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/sign-in");
}
