import { Suspense } from "react";
import Link from "next/link";
import { AppNav } from "@/components/app-shell/app-nav";
import { UserMenu, UserMenuSkeleton } from "@/components/app-shell/user-menu";
import { APP_NAME } from "@/lib/constants";

// The signed-in shell. The sidebar is static, so it shows instantly; only the user menu
// waits for the session. proxy.ts already redirects signed-out visitors to /sign-in.
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="flex flex-col gap-4 border-b p-3 md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <Link href="/chat" className="px-3 pt-1 text-lg font-semibold tracking-tight">
          {APP_NAME}
        </Link>
        <AppNav activeHref="/chat" />
        <div className="hidden md:mt-auto md:block">
          <Suspense fallback={<UserMenuSkeleton />}>
            <UserMenu />
          </Suspense>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
