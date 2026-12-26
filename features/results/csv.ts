// Reads a CSV of post numbers, for LinkedIn until analytics access is approved
// (PROJECT.md section 3). No library: the format is small and fixed.
//
// Expected columns (header names are matched loosely, in any order):
//   post link, impressions, likes (or reactions), comments, shares (or reposts),
//   and optionally the post's date.
// LinkedIn's own export names a post by its activity id, which is a different number from
// the share id its API gives us when we publish. So when a link doesn't match, a row can
// still match by date: the one LinkedIn post Ghosty published that day.

// Splits CSV text into rows of cells. Handles quoted cells with commas, quotes ("") and
// line breaks inside them.
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const input = text.replace(/^\uFEFF/, "");

  for (let index = 0; index < input.length; index++) {
    const char = input[index];
    if (quoted) {
      if (char === '"' && input[index + 1] === '"') {
        cell += '"';
        index++;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[index + 1] === "\n") index++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += char;
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((value) => value.trim() !== ""));
}

export type CsvMetricsRow = {
  link: string;
  // The post's date as YYYY-MM-DD, or null when the file has no date.
  date: string | null;
  impressions: number | null; likes: number | null; comments: number | null; shares: number | null };

const COLUMNS = {
  link: ["post link", "post url", "url", "link"],
  date: ["date", "post date", "post publish date", "published", "publish date", "created date"],
  impressions: ["impressions", "views"],
  likes: ["likes", "reactions"],
  comments: ["comments"],
  shares: ["shares", "reposts"],
} as const;

type Column = keyof typeof COLUMNS;

// Reads 2026-12-24 or LinkedIn's 12/24/2026 (month first). Returns null when blank and
// "invalid" when it can't be read.
function readDate(value: string | undefined): string | null | "invalid" {
  const text = (value ?? "").trim();
  if (text === "") return null;
  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  const us = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  const parts = iso ? [iso[1], iso[2], iso[3]] : us ? [us[3], us[1], us[2]] : null;
  if (!parts) return "invalid";
  const [year, month, day] = parts.map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return "invalid";
  return date.toISOString().slice(0, 10);
}

function count(value: string | undefined) {
  const cleaned = (value ?? "").replace(/[,\s]/g, "");
  if (cleaned === "") return null;
  return /^\d{1,10}$/.test(cleaned) ? Number(cleaned) : Number.NaN;
}

export function readMetricsCsv(text: string): { rows: CsvMetricsRow[] } | { error: string } {
  const [header, ...body] = parseCsv(text);
  if (!header) return { error: "That file is empty." };

  const names = header.map((name) => name.trim().toLowerCase());
  const position = {} as Record<Column, number>;
  for (const column of Object.keys(COLUMNS) as Column[]) {
    const options: readonly string[] = COLUMNS[column];
    position[column] = names.findIndex((name) => options.includes(name));
  }
  if (position.link < 0) return { error: "Add a column called “post link” with each post's LinkedIn link." };
  if (position.impressions < 0 && position.likes < 0 && position.comments < 0 && position.shares < 0) {
    return { error: "Add at least one of these columns: impressions, likes, comments, shares." };
  }
  if (body.length > 500) return { error: "Import up to 500 rows at a time." };

  const rows: CsvMetricsRow[] = [];
  for (const [index, cells] of body.entries()) {
    const pick = (column: Exclude<Column, "link" | "date">) => (position[column] < 0 ? null : count(cells[position[column]]));
    const date = position.date < 0 ? null : readDate(cells[position.date]);
    if (date === "invalid") return { error: `Row ${index + 2} has a date we can't read. Use 2026-12-24 or 12/24/2026.` };
    const row = {
      link: (cells[position.link] ?? "").trim(),
      date,
      impressions: pick("impressions"),
      likes: pick("likes"),
      comments: pick("comments"),
      shares: pick("shares"),
    };
    const values = [row.impressions, row.likes, row.comments, row.shares];
    if (values.some((value) => Number.isNaN(value))) return { error: `Row ${index + 2} has a number we can't read.` };
    if (row.link && values.some((value) => value !== null)) rows.push(row);
  }
  return { rows };
}

// True when a link from the CSV points at this post: the same address, or a link that
// contains the post's id.
export function linkMatchesPost(link: string, post: { externalPostId: string | null; externalUrl: string | null }) {
  const target = link.trim().toLowerCase();
  if (!target) return false;
  if (post.externalUrl && target.replace(/\/+$/, "") === post.externalUrl.toLowerCase().replace(/\/+$/, "")) return true;
  if (!post.externalPostId) return false;
  // Decode %3A and friends so "urn%3Ali%3Ashare%3A1" reads as "urn:li:share:1".
  let decoded = target;
  try {
    decoded = decodeURIComponent(target);
  } catch {
    // Not valid percent-encoding: compare the text as it is.
  }
  // The post's number must stand on its own, so 71234567890 doesn't match 7123456789.
  const digits = post.externalPostId.match(/(\d{6,})$/)?.[1];
  return Boolean(digits && new RegExp(`(^|\\D)${digits}(\\D|$)`).test(decoded));
}

// Finds the post a CSV row is about: by link first, then by date. A date match needs
// exactly one row in the file and exactly one Ghosty post on that day, so a post the
// user wrote themselves on the same day can't be taken for Ghosty's. Dates are in the
// user's time zone.
export function findPostForRow<T extends { externalPostId: string | null; externalUrl: string | null; dateKey: string }>(
  row: CsvMetricsRow,
  rows: CsvMetricsRow[],
  posts: T[],
): T | null {
  const byLink = posts.find((post) => linkMatchesPost(row.link, post));
  if (byLink) return byLink;
  if (!row.date) return null;
  if (rows.filter((other) => other.date === row.date).length !== 1) return null;
  const sameDay = posts.filter((post) => post.dateKey === row.date);
  return sameDay.length === 1 ? sameDay[0] : null;
}
