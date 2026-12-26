import Link from "next/link";
import { ChevronLeftIcon } from "@/components/brand/icons";
import { Mascot } from "@/components/brand/mascot";
import { Screen } from "@/components/brand/screen";

// Sign-in and sign-up share the dark app look: back button, both heads, then the form.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <Screen>
      <header className="flex min-h-11 items-center justify-between">
        <Link
          href="/hello"
          aria-label="Back"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-app-raised hover:opacity-85"
        >
          <ChevronLeftIcon size={20} />
        </Link>
        <span aria-hidden className="flex">
          <Mascot head="content" size={52} />
          <Mascot head="growth" size={52} />
        </span>
        <span className="w-11" />
      </header>
      {children}
    </Screen>
  );
}
