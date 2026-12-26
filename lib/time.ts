// Time-zone helpers built on Intl, so no date library is needed.
// Times are stored in UTC and shown in the user's own time zone (AGENTS.md).

type Parts = { year: number; month: number; day: number; hour: number; minute: number; second: number };

function partsIn(date: Date, timeZone: string): Parts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const values: Record<string, number> = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== "literal") values[part.type] = Number(part.value);
  }
  return {
    year: values.year ?? 0,
    month: values.month ?? 1,
    day: values.day ?? 1,
    hour: values.hour ?? 0,
    minute: values.minute ?? 0,
    second: values.second ?? 0,
  };
}

// How far the zone is ahead of UTC at this instant, in milliseconds.
function offsetAt(date: Date, timeZone: string) {
  const p = partsIn(date, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

export function isValidTimeZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone });
    return true;
  } catch {
    return false;
  }
}

const LOCAL = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

// Turns a wall-clock time like "2026-12-29T09:30" in `timeZone` into a UTC Date.
// Returns null for malformed input. A time skipped by a DST change moves forward.
export function zonedTimeToUtc(local: string, timeZone: string): Date | null {
  const match = LOCAL.exec(local);
  if (!match) return null;
  const [, y, mo, d, h, mi] = match.map(Number);
  if (y === undefined || mo === undefined || d === undefined || h === undefined || mi === undefined) return null;
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const first = guess - offsetAt(new Date(guess), timeZone);
  const second = guess - offsetAt(new Date(first), timeZone);
  return new Date(second);
}

// The wall-clock "YYYY-MM-DDTHH:mm" of a UTC instant in `timeZone`: the value a
// datetime-local input expects.
export function utcToZonedInput(date: Date, timeZone: string) {
  const p = partsIn(date, timeZone);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

// "YYYY-MM-DD" of the instant in `timeZone`.
export function zonedDateKey(date: Date, timeZone: string) {
  return utcToZonedInput(date, timeZone).slice(0, 10);
}

export function formatInZone(date: Date, timeZone: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", { timeZone, ...options }).format(date);
}

// Day arithmetic on "YYYY-MM-DD" keys (calendar days, no time zone involved).
function keyToUtc(key: string) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
}

export function addDays(key: string, days: number) {
  const date = keyToUtc(key);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// The Monday on or before this day.
export function weekStart(key: string) {
  const weekday = keyToUtc(key).getUTCDay(); // 0 is Sunday
  return addDays(key, weekday === 0 ? -6 : 1 - weekday);
}

export function isDateKey(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(keyToUtc(value).getTime()) && keyToUtc(value).toISOString().startsWith(value);
}

export function formatDateKey(key: string, options: Intl.DateTimeFormatOptions) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(keyToUtc(key));
}

// Defaults for the approve form: tomorrow at 09:00, and no earlier than 5 minutes from now.
export function approvalTimes(timeZone: string, now: Date = new Date()) {
  return {
    defaultTime: `${zonedDateKey(new Date(now.getTime() + 86_400_000), timeZone)}T09:00`,
    minTime: utcToZonedInput(new Date(now.getTime() + 5 * 60_000), timeZone),
  };
}
