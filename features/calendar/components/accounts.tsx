import { Button } from "@/components/ui/button";
import { NETWORK_LABELS, NETWORKS } from "@/features/drafts/rules";
import { disconnectAccount } from "../actions";
import type { MyAccount } from "../queries";

// Connected accounts. Connecting goes to the network's own sign-in page (official OAuth).
export function Accounts({ accounts, liveMode }: { accounts: MyAccount[]; liveMode: boolean }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-[21px] font-semibold">Accounts</h2>
      {liveMode ? null : (
        <p className="text-[15px] leading-[1.4] text-app-muted">
          Test mode: approved posts are marked as posted without reaching LinkedIn or X.
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {NETWORKS.map((network) => {
          const account = accounts.find((item) => item.network === network);
          return (
            <li key={network} className="flex flex-wrap items-center gap-3 rounded-2xl bg-app-card px-4 py-3">
              <div className="flex min-w-40 flex-1 flex-col">
                <span className="text-[17px] font-medium">{NETWORK_LABELS[network]}</span>
                <span className="text-sm text-app-muted">
                  {!account ? "Not connected" : account.status === "active" ? account.displayName : "Sign-in expired. Reconnect to keep posting."}
                </span>
              </div>
              {!account || account.status !== "active" ? (
                // A plain link, not <Link>: this route redirects to the network.
                <a href={`/api/connect/${network}`} className="rounded-full bg-content px-4 py-2 text-[15px] font-medium text-white">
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
            </li>
          );
        })}
      </ul>
    </section>
  );
}
