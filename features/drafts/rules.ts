// Rules about post text that both the server and the browser use.

export const NETWORKS = ["linkedin", "x"] as const;
export type Network = (typeof NETWORKS)[number];

export const NETWORK_LABELS: Record<Network, string> = { linkedin: "LinkedIn", x: "X" };

// Character limits for a text post on each network (checked 26 December 2026).
export const MAX_LENGTH: Record<Network, number> = { linkedin: 3000, x: 280 };

// X charges far more for a post that contains a link (PROJECT.md section 3), so drafts
// for X warn before approval. This catches full URLs and bare domains like "example.com".
const URL_PATTERN = /\bhttps?:\/\/\S+|\b(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|io|ai|co|org|net|dev|app|me|so|xyz|in)\b/i;

export function containsUrl(text: string) {
  return URL_PATTERN.test(text);
}

// X counts every link as 23 characters, whatever its length; this simple count is close
// enough to warn the user before they approve.
export function lengthProblem(network: Network, content: string): string | null {
  const length = [...content].length;
  if (length === 0) return "The post is empty.";
  if (length > MAX_LENGTH[network]) {
    return `${NETWORK_LABELS[network]} posts can be up to ${MAX_LENGTH[network]} characters. This one has ${length}.`;
  }
  return null;
}

// A short title from the first line of a post, for lists.
export function titleFrom(content: string) {
  const firstLine = content.trim().split("\n")[0]?.trim() ?? "";
  const clean = firstLine.replace(/\s+/g, " ");
  if (!clean) return "Untitled draft";
  return clean.length > 60 ? `${clean.slice(0, 57).trimEnd()}…` : clean;
}

// Statuses where the post may already be live, so its text must not change.
// needs_check means a publish timed out and we don't know yet whether it went out.
export const LOCKED_STATUSES = ["publishing", "published", "needs_check"];

export function isLocked(status: string) {
  return LOCKED_STATUSES.includes(status);
}
