import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NETWORK_LABELS, NETWORKS, type Network } from "@/features/drafts/rules";
import { cn } from "@/lib/utils";
import { disconnectAccount } from "../actions";
import type { MyAccount } from "../queries";

// A plain square badge for each network: its initial on its own colour, not its logo.
const BADGES: Record<Network, { mark: string; className: string }> = {
  linkedin: { mark: "in", className: "bg-[#0A66C2] text-white" },
  x: { mark: "X", className: "bg-white text-ink" },
};

const ABOUT: Record<Network, string> = {
  linkedin: "Posts to your personal profile.",
  x: "Posts to your account.",
};

// Connected accounts, as one card per network. Connecting goes to the network's own sign-in page.
export function Accounts({ accounts, liveMode }: { accounts: MyAccount[]; liveMode: boolean }) {
  return (
    <section className="flex flex-col gap-4">
      {liveMode ? null : (
        <p className="rounded-2xl border border-app-line px-4 py-3 text-[15px] leading-[1.4] text-app-muted">
          Test mode: approved posts are marked as posted without reaching LinkedIn or X.
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {NETWORKS.map((network) => {
          const account = accounts.find((item) => item.network === network);
          const active = account?.status === "active";
          const badge = BADGES[network];
          return (
            <li key={network} className="flex flex-col gap-4 rounded-3xl bg-app-card p-5">
              <div className="flex items-start justify-between gap-3">
                <span
                  aria-hidden
                  className={cn("grid size-14 place-items-center rounded-2xl text-[22px] font-bold", badge.className)}
                >
                  {badge.mark}
                </span>
                {active ? (
                  <span className="flex items-center gap-1 rounded-full bg-[#2CC295]/15 px-2.5 py-1 text-[13px] font-semibold text-[#2CC295]">
                    <Check aria-hidden className="size-3.5" />
                    Connected
                  </span>
                ) : null}
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="text-[19px] font-semibold">{NETWORK_LABELS[network]}</h2>
                <p className="text-[15px] leading-[1.4] text-app-muted">
                  {!account ? ABOUT[network] : active ? account.displayName : "Sign-in expired. Reconnect to keep posting."}
                </p>
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-2">
                {!active ? (
                  // A plain link, not <Link>: this route redirects to the network.
                  <a
                    href={`/api/connect/${network}`}
                    className="rounded-full bg-white px-5 py-2.5 text-[15px] font-semibold text-ink hover:opacity-90"
                  >
                    {account ? "Reconnect" : "Connect"}
                  </a>
                ) : null}
                {account ? (
                  <form action={disconnectAccount}>
                    <input type="hidden" name="accountId" value={account.id} />
                    <Button type="submit" variant="ghost" size="sm">
                      Disconnect
                    </Button>
                  </form>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
