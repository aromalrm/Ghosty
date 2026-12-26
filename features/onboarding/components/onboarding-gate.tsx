import { redirect } from "next/navigation";
import { getMyProfile } from "../queries";

// Sends signed-in users to onboarding until it's finished. It renders nothing.
// It reads the session, so place it inside <Suspense>.
export async function OnboardingGate() {
  const profile = await getMyProfile();
  if (profile.onboarding_status !== "completed") {
    redirect("/onboarding");
  }
  return null;
}
