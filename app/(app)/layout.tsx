import { Suspense } from "react";
import Link from "next/link";
import { AppNav } from "@/components/app-shell/app-nav";
import { UserMenu, UserMenuSkeleton } from "@/components/app-shell/user-menu";
import { GhostLogo } from "@/components/brand/ghost-logo";
import { OnboardingGate } from "@/features/onboarding/components/onboarding-gate";
import { APP_NAME } from "@/lib/constants";

// The signed-in shell, in the dark app look. The sidebar is static, so it shows instantly;
// only the user menu waits for the session. proxy.ts already redirects signed-out visitors,
// and OnboardingGate sends anyone who hasn't finished onboarding back to it.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="dark flex min-h-dvh flex-col bg-background text-foreground md:flex-row">
      <Suspense fallback={null}>
        <OnboardingGate />
      </Suspense>
      <aside className="flex flex-col gap-4 border-b border-app-line p-3 md:sticky md:top-0 md:h-dvh md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0 md:p-4">
        <Link
          href="/chat"
          className="flex items-center gap-[9px] px-3 pt-1 font-display text-[19px] font-semibold tracking-[-0.03em]"
        >
          <GhostLogo />
          {APP_NAME}
        </Link>
        <AppNav />
        <div className="md:mt-auto md:border-t md:border-app-line md:pt-3">
          <Suspense fallback={<UserMenuSkeleton />}>
            <UserMenu />
          </Suspense>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
