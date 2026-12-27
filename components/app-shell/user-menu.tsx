import { SignOutIcon } from "@/components/brand/icons";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { getCurrentUser } from "@/lib/auth/current-user";

// Reads the session, so it must be rendered inside <Suspense>.
export async function UserMenu() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center gap-2">
      <span className="min-w-0 flex-1 truncate px-1 text-[15px] text-app-muted" title={user.email || "Guest"}>
        {user.email || "Guest"}
      </span>
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="icon" aria-label="Sign out">
          <SignOutIcon size={20} />
        </Button>
      </form>
    </div>
  );
}

export function UserMenuSkeleton() {
  return <div className="h-11 animate-pulse rounded-full bg-app-card" aria-hidden />;
}
