import Link from "next/link";
import { Mascot } from "@/components/brand/mascot";
import { Screen } from "@/components/brand/screen";

// Shown for any address that doesn't exist, and when a page calls notFound() (for
// example a draft that was deleted or belongs to someone else).
export default function NotFound() {
  return (
    <Screen className="items-center justify-center gap-4 text-center">
      <Mascot size={72} />
      <h1 className="text-[28px] font-semibold">Nothing here</h1>
      <p className="max-w-sm text-[17px] leading-[1.45] text-app-muted">
        This page doesn&apos;t exist, or it was deleted. Your drafts and chats are where you left them.
      </p>
      <Link href="/chat" className="rounded-full bg-white px-6 py-3 text-[17px] font-semibold text-ink">
        Go to chat
      </Link>
    </Screen>
  );
}
