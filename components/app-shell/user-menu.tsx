import { SignOutIcon } from "@/components/brand/icons";
import { Button } from "@/components/ui/button";
import { signOut } from "@/features/auth/actions";
import { getCurrentUser } from "@/lib/auth/current-user";

// The name shown for an email address: the part before the @, or "Guest".
function displayName(email: string) {
  const name = email.split("@")[0]?.trim();
  return name ? name : "Guest";
}

// The signed-in person at the foot of the sidebar: a round initial, their name and email,
// and sign out. Reads the session, so it must be rendered inside <Suspense>.
export async function UserMenu() {
  const user = await getCurrentUser();
  const name = displayName(user.email);

  return (
    <div className="flex items-center gap-3 px-1 py-1">
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-full bg-content text-[17px] font-semibold text-white uppercase"
      >
        {name.charAt(0)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-semibold">{name}</span>
        {user.email ? (
          <span className="truncate text-[13px] text-app-muted max-md:hidden" title={user.email}>
            {user.email}
          </span>
        ) : null}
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
  return <div className="h-14 animate-pulse rounded-2xl bg-app-card" aria-hidden />;
}
