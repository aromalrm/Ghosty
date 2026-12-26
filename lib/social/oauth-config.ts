import "server-only";
import type { Network } from "@/features/drafts/rules";

// OAuth app credentials per network. Missing values mean that network can't be connected
// yet, which the UI explains instead of failing.
export function oauthClient(network: Network): { clientId: string; clientSecret: string } | null {
  const clientId = network === "linkedin" ? process.env.LINKEDIN_CLIENT_ID : process.env.X_CLIENT_ID;
  const clientSecret = network === "linkedin" ? process.env.LINKEDIN_CLIENT_SECRET : process.env.X_CLIENT_SECRET;
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}
