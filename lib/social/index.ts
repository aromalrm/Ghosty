import "server-only";
import type { Network } from "@/features/drafts/rules";
import { getServerEnv } from "@/lib/env.server";
import { linkedInPublisher } from "./linkedin";
import { createMockPublisher } from "./mock";
import type { SocialPublisher } from "./types";
import { xPublisher } from "./x";

// The only way the job gets a publisher. Real networks only when PUBLISH_MODE=live.
export function getPublisher(network: Network): SocialPublisher {
  if (getServerEnv().PUBLISH_MODE !== "live") return createMockPublisher(network);
  return network === "linkedin" ? linkedInPublisher : xPublisher;
}

export function isLiveMode() {
  return getServerEnv().PUBLISH_MODE === "live";
}
