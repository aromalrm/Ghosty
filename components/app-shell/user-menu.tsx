import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { getCurrentUser } from "@/lib/auth/current-user";

// Reads the session, so it must be rendered inside <Suspense>.
export async function UserMenu() {
  const user = await getCurrentUser();

  return (
    <div className="flex items-center gap-2">
      <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground" title={user.email}>
        {user.email}
      </span>
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="icon" aria-label="Sign out">
          <LogOut />
        </Button>
      </form>
    </div>
  );
}

export function UserMenuSkeleton() {
  return <div className="h-9 animate-pulse rounded-md bg-muted" aria-hidden />;
}
