// Reads a CSV of post numbers, for LinkedIn until analytics access is approved
// (PROJECT.md section 3). No library: the format is small and fixed.
//
// Expected columns (header names are matched loosely, in any order):
//   post link, impressions, likes (or reactions), comments, shares (or reposts)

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

export type CsvMetricsRow = { link: string; impressions: number | null; likes: number | null; comments: number | null; shares: number | null };

const COLUMNS = {
  link: ["post link", "post url", "url", "link"],
  impressions: ["impressions", "views"],
  likes: ["likes", "reactions"],
  comments: ["comments"],
  shares: ["shares", "reposts"],
} as const;

type Column = keyof typeof COLUMNS;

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
    const pick = (column: Column) => (position[column] < 0 ? null : count(cells[position[column]]));
    const row = {
      link: (cells[position.link] ?? "").trim(),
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

// True when a link from the CSV points at this post. LinkedIn links can name the post by
// its share id or its activity id, so both the full id and its digits are tried.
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
