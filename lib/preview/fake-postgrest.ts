import { io } from "next/cache";
import { z } from "zod";
import { PREVIEW_USER } from "./mode";
import { previewTables, type Row } from "./store";

// A small stand-in for Supabase's REST API (PostgREST), used only in the design preview.
// The real supabase-js client is created with this as its `fetch`, so app code runs
// unchanged: queries are answered from the in-memory tables in lib/preview/store.ts.
//
// It covers what this app uses: select with simple embeds, eq/neq/gt/gte/lt/lte/is/in/not
// filters, text search, order, limit, single rows, counts, insert, upsert, update, delete,
// and the resolve_needs_check function. Row-level security isn't needed: every row belongs
// to the one preview user.

type Predicate = (value: unknown) => boolean;

const bodySchema = z.union([z.array(z.record(z.string(), z.unknown())), z.record(z.string(), z.unknown())]);
const argsSchema = z.record(z.string(), z.unknown());

// Unique keys, so the app sees the same "already exists" errors (23505) as with Postgres.
const UNIQUE_KEYS: Record<string, string[][]> = {
  draft_versions: [["draft_id", "version"]],
  messages: [["conversation_id", "ui_message_id"]],
  weekly_reviews: [["user_id", "week_start"]],
  voice_profiles: [["user_id"]],
  profiles: [["user_id"]],
  social_accounts: [["user_id", "network"]],
};

// Column defaults from the migrations, for the columns inserts leave out.
function defaultsFor(table: string): Row {
  const now = new Date().toISOString();
  switch (table) {
    case "drafts":
      return { status: "draft", title: "Untitled draft", current_version_id: null, conversation_id: null };
    case "scheduled_posts":
      return {
        status: "scheduled",
        approved_at: now,
        idempotency_key: crypto.randomUUID(),
        attempts: 0,
        claimed_at: null,
        published_at: null,
        external_post_id: null,
        external_url: null,
        error: null,
        social_account_id: null,
      };
    case "conversations":
      return { title: "New chat" };
    case "memories":
      return { source: "user", archived_at: null, search: null };
    case "messages":
      return { token_usage: null };
    case "source_posts":
      return { network: "linkedin", metrics: {}, posted_at: null, search: null };
    case "draft_versions":
      return { prompt_version: null };
    case "post_metrics":
      return { captured_at: now, impressions: null, likes: null, comments: null, shares: null };
    case "usage_events":
      return { input_tokens: 0, output_tokens: 0, cost_usd: 0 };
    case "voice_profiles":
      return { do_examples: [], dont_examples: [], rules: [] };
    default:
      return {};
  }
}

// How an embedded relation in a select joins to its parent table.
type Relation = { kind: "one"; localKey: string } | { kind: "many"; foreignKey: string };

function relationFor(parent: string, child: string): Relation {
  if (parent === "scheduled_posts" && child === "drafts") return { kind: "one", localKey: "draft_id" };
  if (parent === "drafts" && child === "draft_versions") return { kind: "many", foreignKey: "draft_id" };
  // Default: the child points at the parent with <parent without "s">_id.
  return { kind: "many", foreignKey: `${parent.replace(/s$/, "")}_id` };
}

// Tables whose rows go with a parent row when it's deleted (ON DELETE CASCADE).
const CASCADES: Record<string, { table: string; foreignKey: string }[]> = {
  drafts: [
    { table: "draft_versions", foreignKey: "draft_id" },
    { table: "scheduled_posts", foreignKey: "draft_id" },
  ],
  scheduled_posts: [{ table: "post_metrics", foreignKey: "scheduled_post_id" }],
  conversations: [{ table: "messages", foreignKey: "conversation_id" }],
  social_accounts: [{ table: "social_account_tokens", foreignKey: "social_account_id" }],
};

// --- Parsing ---------------------------------------------------------------------------

// Splits on commas that aren't inside brackets or quotes.
function splitTopLevel(text: string) {
  const parts: string[] = [];
  let depth = 0;
  let quoted = false;
  let current = "";
  for (const char of text) {
    if (char === '"') quoted = !quoted;
    if (!quoted && char === "(") depth++;
    if (!quoted && char === ")") depth--;
    if (!quoted && depth === 0 && char === ",") {
      parts.push(current.trim());
      current = "";
    } else current += char;
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

type Embed = { name: string; table: string; inner: boolean; select: Selection };
type Selection = { all: boolean; columns: string[]; embeds: Embed[] };

function parseSelect(text: string | null): Selection {
  const selection: Selection = { all: false, columns: [], embeds: [] };
  if (!text) return { ...selection, all: true };
  for (const item of splitTopLevel(text)) {
    const embed = item.match(/^(?:(\w+):)?(\w+)(?:!(\w+))?\(([\s\S]*)\)$/);
    if (embed) {
      const [, alias, table, modifier, inner] = embed;
      selection.embeds.push({ name: alias ?? table, table, inner: modifier === "inner", select: parseSelect(inner ?? "") });
    } else if (item === "*") selection.all = true;
    else selection.columns.push(item.split(":").pop() ?? item);
  }
  if (selection.columns.length === 0 && selection.embeds.length === 0) selection.all = true;
  return selection;
}

function unquote(value: string) {
  return value.startsWith('"') && value.endsWith('"') ? value.slice(1, -1).replace(/\\"/g, '"') : value;
}

function asDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}/.test(value) ? Date.parse(value) : Number.NaN;
}

function compare(value: unknown, target: string) {
  if (typeof value === "number") return value - Number(target);
  const text = String(value);
  const left = asDate(text);
  const right = asDate(target);
  if (!Number.isNaN(left) && !Number.isNaN(right)) return left - right;
  return text.localeCompare(target);
}

function isNullish(value: unknown) {
  return value === null || value === undefined;
}

function parsePredicate(raw: string): Predicate {
  if (raw.startsWith("not.")) {
    const inner = parsePredicate(raw.slice(4));
    return (value) => !inner(value);
  }
  const dot = raw.indexOf(".");
  const op = raw.slice(0, dot);
  const target = raw.slice(dot + 1);

  if (/^(p|ph|pl|w)?fts/.test(op)) {
    const words = target
      .toLowerCase()
      .replace(/["()]/g, " ")
      .split(/\s+/)
      .filter((word) => word && word !== "or" && word !== "and" && !word.startsWith("-"));
    return (value) => typeof value === "string" && words.every((word) => value.toLowerCase().includes(word));
  }

  switch (op) {
    case "eq":
      return (value) => !isNullish(value) && String(value) === target;
    case "neq":
      return (value) => !isNullish(value) && String(value) !== target;
    case "gt":
      return (value) => !isNullish(value) && compare(value, target) > 0;
    case "gte":
      return (value) => !isNullish(value) && compare(value, target) >= 0;
    case "lt":
      return (value) => !isNullish(value) && compare(value, target) < 0;
    case "lte":
      return (value) => !isNullish(value) && compare(value, target) <= 0;
    case "is":
      if (target === "null") return isNullish;
      return (value) => String(value) === target;
    case "in": {
      const list = splitTopLevel(target.replace(/^\(/, "").replace(/\)$/, "")).map(unquote);
      return (value) => !isNullish(value) && list.includes(String(value));
    }
    case "like":
    case "ilike": {
      const pattern = new RegExp(`^${target.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*")}$`, op === "ilike" ? "i" : "");
      return (value) => typeof value === "string" && pattern.test(value);
    }
    default:
      throw new Error(`The preview doesn't support the "${op}" filter.`);
  }
}

const RESERVED = new Set(["select", "order", "limit", "offset", "on_conflict", "columns"]);

type Query = {
  selection: Selection;
  filters: { column: string; test: Predicate }[];
  embedFilters: Map<string, { column: string; test: Predicate }[]>;
  order: string | null;
  limit: number | null;
  offset: number;
  embedOrder: Map<string, string>;
  embedLimit: Map<string, number>;
};

function parseQuery(params: URLSearchParams): Query {
  const query: Query = {
    selection: parseSelect(params.get("select")),
    filters: [],
    embedFilters: new Map(),
    order: params.get("order"),
    limit: params.has("limit") ? Number(params.get("limit")) : null,
    offset: Number(params.get("offset") ?? 0),
    embedOrder: new Map(),
    embedLimit: new Map(),
  };
  for (const [key, value] of params) {
    if (RESERVED.has(key)) continue;
    const [first, second] = key.split(".");
    if (second === "order") query.embedOrder.set(first, value);
    else if (second === "limit") query.embedLimit.set(first, Number(value));
    else if (second) {
      const list = query.embedFilters.get(first) ?? [];
      list.push({ column: second, test: parsePredicate(value) });
      query.embedFilters.set(first, list);
    } else query.filters.push({ column: key, test: parsePredicate(value) });
  }
  return query;
}

// --- Reading -----------------------------------------------------------------------------

function sortRows(rows: Row[], order: string | null) {
  if (!order) return rows;
  const keys = order.split(",").map((part) => {
    const [column, direction, nulls] = part.split(".");
    return { column, descending: direction === "desc", nullsFirst: nulls ? nulls === "nullsfirst" : direction === "desc" };
  });
  return [...rows].sort((a, b) => {
    for (const key of keys) {
      const left = a[key.column];
      const right = b[key.column];
      if (isNullish(left) && isNullish(right)) continue;
      if (isNullish(left)) return key.nullsFirst ? -1 : 1;
      if (isNullish(right)) return key.nullsFirst ? 1 : -1;
      const difference = compare(left, String(right));
      if (difference !== 0) return key.descending ? -difference : difference;
    }
    return 0;
  });
}

function embedFor(parentTable: string, parent: Row, embed: Embed, query: Query): Row | Row[] | null {
  const tables = previewTables();
  const children = tables[embed.table] ?? [];
  const relation = relationFor(parentTable, embed.table);
  const filters = query.embedFilters.get(embed.name) ?? [];
  const passes = (row: Row) => filters.every((filter) => filter.test(row[filter.column]));

  if (relation.kind === "one") {
    const match = children.find((row) => row.id === parent[relation.localKey] && passes(row));
    return match ? project(embed.table, match, embed.select, query) : null;
  }
  let rows = sortRows(
    children.filter((row) => row[relation.foreignKey] === parent.id && passes(row)),
    query.embedOrder.get(embed.name) ?? null,
  );
  const limit = query.embedLimit.get(embed.name);
  if (limit !== undefined) rows = rows.slice(0, limit);
  return rows.map((row) => project(embed.table, row, embed.select, query));
}

function project(table: string, row: Row, selection: Selection, query: Query): Row {
  const result: Row = {};
  if (selection.all) Object.assign(result, row);
  for (const column of selection.columns) result[column] = row[column] ?? null;
  for (const embed of selection.embeds) result[embed.name] = embedFor(table, row, embed, query);
  return result;
}

function matching(table: string, query: Query) {
  return (previewTables()[table] ?? []).filter((row) => query.filters.every((filter) => {
    // A filter on an embed's name (like post_metrics=is.null) tests the embedded rows.
    const embed = query.selection.embeds.find((item) => item.name === filter.column);
    if (embed) {
      const value = embedFor(table, row, embed, query);
      return filter.test(Array.isArray(value) && value.length === 0 ? null : value);
    }
    return filter.test(row[filter.column]);
  }));
}

function selectRows(table: string, query: Query) {
  let rows = matching(table, query);
  // An !inner embed drops parent rows with nothing to embed.
  for (const embed of query.selection.embeds.filter((item) => item.inner)) {
    rows = rows.filter((row) => {
      const value = embedFor(table, row, embed, query);
      return Array.isArray(value) ? value.length > 0 : value !== null;
    });
  }
  const total = rows.length;
  rows = sortRows(rows, query.order).slice(query.offset, query.limit === null ? undefined : query.offset + query.limit);
  return { rows: rows.map((row) => project(table, row, query.selection, query)), total };
}

// --- Writing -----------------------------------------------------------------------------

function duplicateOf(table: string, candidate: Row, ignore?: Row) {
  const rows = previewTables()[table] ?? [];
  if (table === "scheduled_posts" && ["scheduled", "publishing", "needs_check"].includes(String(candidate.status))) {
    const active = rows.find(
      (row) => row !== ignore && row.draft_id === candidate.draft_id && ["scheduled", "publishing", "needs_check"].includes(String(row.status)),
    );
    if (active) return active;
  }
  for (const key of UNIQUE_KEYS[table] ?? []) {
    const found = rows.find((row) => row !== ignore && key.every((column) => row[column] === candidate[column]));
    if (found) return found;
  }
  return null;
}

function newRow(table: string, values: Row): Row {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    user_id: PREVIEW_USER.id,
    created_at: now,
    updated_at: now,
    ...defaultsFor(table),
    ...values,
  };
}

function removeRows(table: string, doomed: Row[]) {
  const tables = previewTables();
  tables[table] = (tables[table] ?? []).filter((row) => !doomed.includes(row));
  for (const cascade of CASCADES[table] ?? []) {
    const ids = new Set(doomed.map((row) => row.id));
    removeRows(cascade.table, (tables[cascade.table] ?? []).filter((row) => ids.has(row[cascade.foreignKey])));
  }
  if (table === "social_accounts") {
    const ids = new Set(doomed.map((row) => row.id));
    for (const post of tables.scheduled_posts ?? []) if (ids.has(post.social_account_id)) post.social_account_id = null;
  }
}

function resolveNeedsCheck(args: Record<string, unknown>) {
  const tables = previewTables();
  const post = (tables.scheduled_posts ?? []).find((row) => row.id === args.p_scheduled_post_id && row.status === "needs_check");
  if (!post) return error(400, "P0002", "nothing to resolve");
  const wentOut = args.p_went_out === true;
  post.status = wentOut ? "published" : "failed";
  post.published_at = wentOut ? (post.published_at ?? new Date().toISOString()) : post.published_at;
  post.error = wentOut ? null : "You checked: it did not post.";
  const draft = (tables.drafts ?? []).find((row) => row.id === post.draft_id);
  if (draft) draft.status = wentOut ? "published" : "draft";
  return new Response(null, { status: 204 });
}

// --- The fetch handler ---------------------------------------------------------------------

function error(status: number, code: string, message: string) {
  return Response.json({ code, message, details: null, hint: null }, { status });
}

function wantsRepresentation(headers: Headers) {
  return (headers.get("Prefer") ?? "").includes("return=representation");
}

function respond(rows: Row[], headers: Headers, total: number, status = 200) {
  const responseHeaders = new Headers({ "content-range": `0-${Math.max(rows.length - 1, 0)}/${total}` });
  const accept = headers.get("Accept") ?? "";
  if (accept.includes("application/vnd.pgrst.object+json")) {
    if (rows.length !== 1) return error(406, "PGRST116", "JSON object requested, multiple (or no) rows returned");
    return Response.json(rows[0], { status, headers: responseHeaders });
  }
  return Response.json(rows, { status, headers: responseHeaders });
}

async function readBody(request: Request) {
  const text = await request.text();
  if (!text) return [];
  const parsed = bodySchema.safeParse(JSON.parse(text));
  if (!parsed.success) throw new Error("The preview couldn't read that request.");
  return Array.isArray(parsed.data) ? parsed.data : [parsed.data];
}

async function handle(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const match = url.pathname.match(/\/rest\/v1\/(.+)$/);
  if (!match) return error(404, "PREVIEW", "Only the database is available in the preview.");
  const path = match[1];

  if (path.startsWith("rpc/")) {
    const args = argsSchema.safeParse(JSON.parse((await request.text()) || "{}"));
    const name = path.slice(4);
    if (name === "resolve_needs_check" && args.success) return resolveNeedsCheck(args.data);
    if (name === "claim_due_posts") return Response.json([]);
    return error(400, "PREVIEW", `The function ${name} isn't available in the preview.`);
  }

  const table = path;
  const tables = previewTables();
  tables[table] ??= [];
  const query = parseQuery(url.searchParams);
  const prefer = request.headers.get("Prefer") ?? "";

  switch (request.method) {
    case "GET":
    case "HEAD": {
      const { rows, total } = selectRows(table, query);
      if (request.method === "HEAD") {
        return new Response(null, { status: 200, headers: { "content-range": `*/${total}` } });
      }
      return respond(rows, request.headers, total);
    }

    case "POST": {
      const values = await readBody(request);
      const upsert = prefer.includes("resolution=merge-duplicates");
      const conflictColumns = url.searchParams.get("on_conflict")?.split(",");
      const written: Row[] = [];
      for (const value of values) {
        if (upsert) {
          const existing = conflictColumns
            ? tables[table].find((row) => conflictColumns.every((column) => row[column] === (value[column] ?? (column === "user_id" ? PREVIEW_USER.id : undefined))))
            : duplicateOf(table, newRow(table, value));
          if (existing) {
            Object.assign(existing, value, { updated_at: new Date().toISOString() });
            written.push(existing);
            continue;
          }
        }
        const row = newRow(table, value);
        if (duplicateOf(table, row)) return error(409, "23505", "duplicate key value violates unique constraint");
        tables[table].push(row);
        written.push(row);
      }
      if (!wantsRepresentation(request.headers)) return new Response(null, { status: 201 });
      return respond(
        written.map((row) => project(table, row, query.selection, query)),
        request.headers,
        written.length,
        201,
      );
    }

    case "PATCH": {
      const [changes = {}] = await readBody(request);
      const rows = matching(table, query);
      for (const row of rows) {
        const next = { ...row, ...changes };
        if (duplicateOf(table, next, row)) return error(409, "23505", "duplicate key value violates unique constraint");
      }
      for (const row of rows) Object.assign(row, changes, { updated_at: new Date().toISOString() });
      if (!wantsRepresentation(request.headers)) return new Response(null, { status: 204 });
      return respond(rows.map((row) => project(table, row, query.selection, query)), request.headers, rows.length);
    }

    case "DELETE": {
      const rows = matching(table, query);
      const projected = rows.map((row) => project(table, row, query.selection, query));
      removeRows(table, rows);
      if (!wantsRepresentation(request.headers)) return new Response(null, { status: 204 });
      return respond(projected, request.headers, projected.length);
    }

    default:
      return error(405, "PREVIEW", "That request isn't supported in the preview.");
  }
}

// The `fetch` given to supabase-js in preview mode.
export async function previewFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  // The sample tables answer without real I/O. io() tells Next.js this is a request-time
  // read, as a real database call would be, so pages that use it aren't prerendered.
  await io();
  try {
    return await handle(new Request(input, init));
  } catch (cause) {
    return error(400, "PREVIEW", cause instanceof Error ? cause.message : "The preview couldn't answer that request.");
  }
}
