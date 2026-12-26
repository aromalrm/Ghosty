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

// How each network counts a post's length. LinkedIn counts characters. X counts a
// "weighted" length, following its twitter-text rules: Latin and most punctuation count
// as 1, other scripts (such as Chinese, Japanese and Hindi) as 2, every emoji as 2, and
// every link as 23 whatever its real length.
const X_LINK_LENGTH = 23;
const X_LINK_PATTERN = new RegExp(URL_PATTERN.source, "gi");
const X_LIGHT_RANGES: [number, number][] = [
  [0x0000, 0x10ff],
  [0x2000, 0x200d],
  [0x2010, 0x201f],
  [0x2032, 0x2037],
];
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;

function xCharWeight(codePoint: number) {
  return X_LIGHT_RANGES.some(([start, end]) => codePoint >= start && codePoint <= end) ? 1 : 2;
}

function xLength(content: string) {
  const text = content.normalize("NFC");
  let length = 0;
  const withoutLinks = text.replace(X_LINK_PATTERN, () => {
    length += X_LINK_LENGTH;
    return "";
  });
  const graphemes = new Intl.Segmenter("en", { granularity: "grapheme" }).segment(withoutLinks);
  for (const { segment } of graphemes) {
    // A pictograph counts as an emoji only in its emoji form: © alone is plain text.
    const emojiForm = segment.includes("\uFE0F") || [...segment].some((char) => (char.codePointAt(0) ?? 0) > 0x10ff);
    if (EMOJI.test(segment) && emojiForm) {
      length += 2;
      continue;
    }
    for (const char of segment) length += xCharWeight(char.codePointAt(0) ?? 0);
  }
  return length;
}

export function postLength(network: Network, content: string) {
  return network === "x" ? xLength(content) : [...content].length;
}

export function lengthProblem(network: Network, content: string): string | null {
  const length = postLength(network, content);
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
