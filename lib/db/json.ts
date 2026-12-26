import type { Json } from "./database.types";

// Turns a value into JSON the database accepts, checking it rather than casting.
// A JSON round trip drops `undefined` fields and functions first, as Postgres would.
export function toJson(value: unknown): NonNullable<Json> {
  const plain: unknown = JSON.parse(JSON.stringify(value ?? null));
  if (!isJson(plain) || plain === null) throw new Error("Value can't be stored as JSON.");
  return plain;
}

function isJson(value: unknown): value is Json {
  if (value === null || typeof value === "string" || typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(isJson);
  if (typeof value === "object") return Object.values(value).every(isJson);
  return false;
}
