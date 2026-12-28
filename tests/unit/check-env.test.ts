import { describe, expect, it } from "vitest";
import { checkEnv } from "../../scripts/check-env.mjs";

// A full set of made-up values in the right shapes. None of them is a real key.
const GOOD = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test",
  SUPABASE_SECRET_KEY: "sb_secret_test",
  ANTHROPIC_API_KEY: "sk-ant-test",
  TOKEN_ENCRYPTION_KEY: Buffer.alloc(32, 7).toString("base64"),
  CRON_SECRET: "a-long-enough-secret",
  PUBLISH_MODE: "mock",
};

describe("checkEnv", () => {
  it("passes a complete set and never prints a value", () => {
    const { ok, lines } = checkEnv(GOOD);
    expect(ok).toBe(true);
    const report = lines.join("\n");
    for (const value of Object.values(GOOD)) {
      if (value !== "mock") expect(report).not.toContain(value);
    }
  });

  it("fails when a needed key is missing", () => {
    const { ok, lines } = checkEnv({ ...GOOD, ANTHROPIC_API_KEY: "" });
    expect(ok).toBe(false);
    expect(lines.join("\n")).toContain("MISSING  ANTHROPIC_API_KEY");
  });

  it("catches the publishable key pasted as the secret key", () => {
    const { ok, lines } = checkEnv({ ...GOOD, SUPABASE_SECRET_KEY: "sb_publishable_test" });
    expect(ok).toBe(false);
    expect(lines.join("\n")).toContain("this is the publishable key");
  });

  it("rejects an encryption key that isn't 32 bytes", () => {
    expect(checkEnv({ ...GOOD, TOKEN_ENCRYPTION_KEY: "too-short" }).ok).toBe(false);
  });

  it("needs a network's ID and secret together", () => {
    expect(checkEnv({ ...GOOD, X_CLIENT_ID: "abc" }).ok).toBe(false);
    expect(checkEnv({ ...GOOD, X_CLIENT_ID: "abc", X_CLIENT_SECRET: "def" }).ok).toBe(true);
  });

  it("warns about live publishing and the design preview", () => {
    const report = checkEnv({ ...GOOD, PUBLISH_MODE: "live", UI_PREVIEW: "1" }).lines.join("\n");
    expect(report).toContain("PUBLISH_MODE is live");
    expect(report).toContain("UI_PREVIEW is set");
  });
});
