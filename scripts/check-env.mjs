// Checks that the keys Ghosty needs are set and look right, without printing any value.
// Run it with `pnpm check:env` (reads .env.local if there is one).
//
// Each check says what's wrong in plain words. It only looks at the shape of a value
// (its prefix or length), so a key that has the right shape but was revoked still passes:
// the app tells you about that the first time it uses the key.

/** @typedef {{ name: string, needed: boolean, about: string, problem: (value: string) => string | null }} Check */

const isUrl = (value) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

/** @type {Check[]} */
export const CHECKS = [
  {
    name: "NEXT_PUBLIC_SUPABASE_URL",
    needed: true,
    about: "Supabase project URL",
    problem: (v) => (isUrl(v) && v.includes(".supabase.co") ? null : "should look like https://<project>.supabase.co"),
  },
  {
    name: "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    needed: true,
    about: "Supabase publishable key",
    problem: (v) => (v.startsWith("sb_publishable_") || v.startsWith("eyJ") ? null : "should start with sb_publishable_"),
  },
  {
    name: "SUPABASE_SECRET_KEY",
    needed: true,
    about: "Supabase secret key (server only)",
    problem: (v) =>
      v.startsWith("sb_publishable_")
        ? "this is the publishable key; use the secret one"
        : v.startsWith("sb_secret_") || v.startsWith("eyJ")
          ? null
          : "should start with sb_secret_",
  },
  {
    name: "ANTHROPIC_API_KEY",
    needed: true,
    about: "Claude API key",
    problem: (v) => (v.startsWith("sk-ant-") ? null : "should start with sk-ant-"),
  },
  {
    name: "TOKEN_ENCRYPTION_KEY",
    needed: true,
    about: "key that encrypts social tokens",
    problem: (v) => (Buffer.from(v, "base64").length === 32 ? null : "should be 32 random bytes, base64 encoded (see docs/setup-keys.md)"),
  },
  {
    name: "CRON_SECRET",
    needed: true,
    about: "secret the scheduled jobs check",
    problem: (v) => (v.length >= 16 ? null : "should be at least 16 characters"),
  },
  { name: "LINKEDIN_CLIENT_ID", needed: false, about: "LinkedIn app client ID", problem: () => null },
  { name: "LINKEDIN_CLIENT_SECRET", needed: false, about: "LinkedIn app client secret", problem: () => null },
  { name: "X_CLIENT_ID", needed: false, about: "X app client ID", problem: () => null },
  { name: "X_CLIENT_SECRET", needed: false, about: "X app client secret", problem: () => null },
];

// Pairs that only work together: an ID without its secret can't connect an account.
const PAIRS = [
  ["LINKEDIN_CLIENT_ID", "LINKEDIN_CLIENT_SECRET", "LinkedIn"],
  ["X_CLIENT_ID", "X_CLIENT_SECRET", "X"],
];

/**
 * @param {Record<string, string | undefined>} env
 * @returns {{ lines: string[], ok: boolean }}
 */
export function checkEnv(env) {
  const lines = [];
  let ok = true;
  const value = (name) => (env[name] ?? "").trim();

  for (const check of CHECKS) {
    const v = value(check.name);
    if (!v) {
      if (check.needed) ok = false;
      lines.push(`${check.needed ? "MISSING " : "not set "} ${check.name} (${check.about})`);
      continue;
    }
    const problem = check.problem(v);
    if (problem) {
      ok = false;
      lines.push(`WRONG    ${check.name}: ${problem}`);
    } else {
      lines.push(`ok       ${check.name}`);
    }
  }

  for (const [id, secret, label] of PAIRS) {
    if (Boolean(value(id)) !== Boolean(value(secret))) {
      ok = false;
      lines.push(`WRONG    ${label}: set both ${id} and ${secret}, or neither`);
    }
  }
  if (!value("LINKEDIN_CLIENT_ID") && !value("X_CLIENT_ID")) {
    lines.push("note     No LinkedIn or X app yet, so accounts can't be connected. Drafting still works.");
  }

  const mode = value("PUBLISH_MODE") || "mock";
  if (mode !== "mock" && mode !== "live") {
    ok = false;
    lines.push('WRONG    PUBLISH_MODE: should be "mock" or "live"');
  } else if (mode === "live") {
    lines.push("WARNING  PUBLISH_MODE is live: approved posts will go to real accounts.");
  } else {
    lines.push("ok       PUBLISH_MODE is mock (nothing is really posted)");
  }

  if (value("UI_PREVIEW")) {
    lines.push("WARNING  UI_PREVIEW is set: the app shows sample data and ignores the keys above. Remove it to use them.");
  }

  return { lines, ok };
}

// Run directly: print the report and exit 1 if a needed key is missing or wrong.
if (process.argv[1]?.endsWith("check-env.mjs")) {
  const { lines, ok } = checkEnv(process.env);
  console.log(lines.join("\n"));
  console.log(ok ? "\nAll needed keys look right." : "\nSome needed keys are missing or wrong. See docs/setup-keys.md.");
  process.exitCode = ok ? 0 : 1;
}
