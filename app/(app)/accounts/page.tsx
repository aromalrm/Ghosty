import type { Metadata } from "next";
import { Suspense } from "react";
import { AppPage, SectionSkeleton } from "@/components/app-shell/app-page";
import { Accounts } from "@/features/calendar/components/accounts";
import { listMyAccounts } from "@/features/calendar/queries";
import { NETWORK_LABELS, NETWORKS } from "@/features/drafts/rules";
import { isLiveMode } from "@/lib/social";

export const metadata: Metadata = { title: "Accounts" };

const CONNECT_ERRORS: Record<string, string> = {
  not_configured: "Connecting this network isn't switched on yet.",
  preview: "This is the design preview, so accounts can't be connected.",
  denied: "You didn't allow access, so nothing was connected.",
  expired: "That sign-in took too long or came from another browser. Try again.",
  failed: "We couldn't connect the account. Try again in a minute.",
  unknown: "That network isn't supported.",
};

function one(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

// The networks Ghosty posts to. Connecting uses each network's own sign-in (official OAuth),
// and the connect routes send the user back here with the outcome.
export default function AccountsPage({ searchParams }: PageProps<"/accounts">) {
  return (
    <AppPage title="Accounts" description="The places I post for you. I only post what you approve." width="wide">
      <Suspense fallback={<SectionSkeleton rows={2} />}>
        <AccountsSection searchParams={searchParams} />
      </Suspense>
    </AppPage>
  );
}

async function AccountsSection({ searchParams }: { searchParams: PageProps<"/accounts">["searchParams"] }) {
  const [params, accounts] = await Promise.all([searchParams, listMyAccounts()]);
  const connected = one(params.connected);
  const connectError = one(params.connect_error);
  const network = NETWORKS.find((item) => item === (connected ?? one(params.network)));

  return (
    <>
      {connected && network ? (
        <p role="status" className="rounded-2xl bg-app-card px-4 py-3 text-[15px]">
          {NETWORK_LABELS[network]} is connected.
        </p>
      ) : null}
      {connectError ? (
        <p role="alert" className="rounded-2xl bg-app-card px-4 py-3 text-[15px] text-destructive">
          {CONNECT_ERRORS[connectError] ?? CONNECT_ERRORS.failed}
        </p>
      ) : null}
      <Accounts accounts={accounts} liveMode={isLiveMode()} />
    </>
  );
}
