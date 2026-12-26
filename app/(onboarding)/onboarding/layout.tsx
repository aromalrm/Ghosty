import { Screen } from "@/components/brand/screen";

// Onboarding is full screen, in the dark Hello look, without the app's sidebar.
// proxy.ts sends signed-out visitors to sign-in; each page also checks the session.
export default function OnboardingLayout({ children }: LayoutProps<"/onboarding">) {
  return <Screen>{children}</Screen>;
}
