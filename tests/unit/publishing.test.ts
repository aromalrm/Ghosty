import { randomBytes } from "node:crypto";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { decryptToken, encryptToken, tokenOwner } from "@/lib/crypto/tokens";
import { runPublishJob, type AccountCredentials, type ClaimedPost, type PostUpdate, type PublishJobDeps } from "@/lib/jobs/publish";
import { createMockPublisher, resetMockPublisher } from "@/lib/social/mock";
import { resultForStatus, type PublishResult, type SocialPublisher } from "@/lib/social/types";
import { addDays, approvalTimes, isDateKey, utcToZonedInput, weekStart, zonedTimeToUtc } from "@/lib/time";

describe("token encryption", () => {
  beforeAll(() => {
    process.env.TOKEN_ENCRYPTION_KEY = randomBytes(32).toString("base64");
  });

  it("round-trips and never stores the plain token", () => {
    const owner = tokenOwner("user-1", "x");
    const sealed = encryptToken("secret-token", owner);
    expect(sealed).not.toContain("secret-token");
    expect(decryptToken(sealed, owner)).toBe("secret-token");
    expect(encryptToken("secret-token", owner)).not.toBe(sealed);
  });

  it("refuses a token copied to another account or tampered with", () => {
    const sealed = encryptToken("secret-token", tokenOwner("user-1", "x"));
    expect(() => decryptToken(sealed, tokenOwner("user-2", "x"))).toThrow();
    const parts = sealed.split(".");
    parts[3] = Buffer.from("other").toString("base64url");
    expect(() => decryptToken(parts.join("."), tokenOwner("user-1", "x"))).toThrow();
  });
});

describe("time zones", () => {
  it("turns a local time into UTC", () => {
    expect(zonedTimeToUtc("2026-12-29T09:30", "Asia/Kolkata")?.toISOString()).toBe("2026-12-29T04:00:00.000Z");
    expect(zonedTimeToUtc("2026-07-01T09:00", "America/New_York")?.toISOString()).toBe("2026-07-01T13:00:00.000Z");
    expect(zonedTimeToUtc("2026-12-01T09:00", "America/New_York")?.toISOString()).toBe("2026-12-01T14:00:00.000Z");
    expect(zonedTimeToUtc("not a time", "UTC")).toBeNull();
  });

  it("goes back the other way and does week maths", () => {
    expect(utcToZonedInput(new Date("2026-12-29T04:00:00Z"), "Asia/Kolkata")).toBe("2026-12-29T09:30");
    expect(weekStart("2026-12-27")).toBe("2026-12-21"); // Sunday -> Monday before
    expect(weekStart("2026-12-21")).toBe("2026-12-21");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(isDateKey("2026-02-30")).toBe(false);
    expect(approvalTimes("UTC", new Date("2026-12-26T10:00:00Z"))).toEqual({ defaultTime: "2026-12-27T09:00", minTime: "2026-12-26T10:05" });
  });
});

describe("network status codes", () => {
  it("retries only what proves nothing was posted", () => {
    expect(resultForStatus(429, "60")).toMatchObject({ kind: "retry", retryAfterSeconds: 60 });
    expect(resultForStatus(503, null)).toMatchObject({ kind: "unknown" });
    expect(resultForStatus(401, null)).toMatchObject({ kind: "failed", reconnect: true });
    expect(resultForStatus(400, null)).toMatchObject({ kind: "failed", reconnect: false });
    expect(resultForStatus(201, null)).toBeNull();
  });
});

// An in-memory stand-in for the database, with the same claim rule: a post is handed out
// once, and only while it is scheduled and due.
type MemoryOptions = Partial<Omit<PublishJobDeps, "publisher">> & { publisher?: SocialPublisher };

function memoryDeps(posts: (ClaimedPost & { status: string })[], { publisher, ...options }: MemoryOptions = {}) {
  const finished: { id: string; update: PostUpdate }[] = [];
  const now = new Date("2026-12-26T10:00:00Z");
  const deps: PublishJobDeps = {
    now: () => now,
    liveMode: false,
    async claim(limit) {
      const due = posts.filter((post) => post.status === "scheduled" && post.runAt <= now).slice(0, limit);
      for (const post of due) {
        post.status = "publishing";
        post.attempts += 1;
      }
      return due.map((post) => ({ ...post }));
    },
    loadContent: async () => "Late invoices are a follow-up problem.",
    loadCredentials: async () => null,
    refreshTokens: async () => {
      throw new Error("no refresh");
    },
    saveTokens: async () => {},
    markAccountExpired: async () => {},
    publisher: () => publisher ?? createMockPublisher("x"),
    async finish(post, update) {
      finished.push({ id: post.id, update });
      const row = posts.find((item) => item.id === post.id);
      if (row) {
        row.status = update.status;
        if (update.status === "scheduled" && update.runAt) row.runAt = update.runAt;
      }
    },
    recordPostCost: async () => {},
    ...options,
  };
  return { deps, finished };
}

function post(index: number, overrides: Partial<ClaimedPost> = {}): ClaimedPost & { status: string } {
  return {
    id: `post-${index}`,
    userId: "user-1",
    draftId: `draft-${index}`,
    draftVersionId: `version-${index}`,
    network: "x",
    socialAccountId: null,
    runAt: new Date("2026-12-26T09:50:00Z"),
    attempts: 0,
    idempotencyKey: `key-${index}`,
    status: "scheduled",
    ...overrides,
  };
}

function fixed(result: PublishResult): SocialPublisher & { calls: number } {
  const publisher = {
    network: "x" as const,
    calls: 0,
    async publish() {
      publisher.calls++;
      return result;
    },
  };
  return publisher;
}

describe("publish job", () => {
  beforeEach(() => resetMockPublisher());

  it("publishes 20 scheduled posts once each, even with overlapping runs", async () => {
    const posts = Array.from({ length: 20 }, (_, index) => post(index));
    const { deps, finished } = memoryDeps(posts);
    const runs = await Promise.all([runPublishJob(deps, 7), runPublishJob(deps, 7), runPublishJob(deps, 7), runPublishJob(deps, 7)]);
    expect(runs.reduce((total, run) => total + run.published, 0)).toBe(20);
    expect(new Set(finished.map((item) => item.id)).size).toBe(20);
    expect(posts.every((item) => item.status === "published")).toBe(true);
    expect(createMockPublisher("x").count()).toBe(20);
  });

  it("returns the first post when the same approval is sent twice", async () => {
    const mock = createMockPublisher("x");
    const input = { accessToken: "t", externalId: "e", text: "hi", idempotencyKey: "same" };
    const first = await mock.publish(input);
    const second = await mock.publish(input);
    expect(second).toEqual(first);
    expect(mock.count()).toBe(1);
  });

  it("marks an unclear result needs_check and never retries it", async () => {
    const publisher = fixed({ kind: "unknown", reason: "Timed out." });
    const posts = [post(1)];
    const { deps } = memoryDeps(posts, { publisher });
    await runPublishJob(deps);
    await runPublishJob(deps);
    expect(posts[0]?.status).toBe("needs_check");
    expect(publisher.calls).toBe(1);
  });

  it("reschedules a rate limit for later", async () => {
    const posts = [post(1)];
    const { deps, finished } = memoryDeps(posts, { publisher: fixed({ kind: "retry", retryAfterSeconds: 900, reason: "Rate limited." }) });
    await runPublishJob(deps);
    expect(finished[0]?.update).toMatchObject({ status: "scheduled", runAt: new Date("2026-12-26T10:15:00Z") });
  });

  it("gives up on rate limits after five attempts", async () => {
    const posts = [post(1, { attempts: 4 })];
    const { deps } = memoryDeps(posts, { publisher: fixed({ kind: "retry", retryAfterSeconds: 60, reason: "Rate limited." }) });
    await runPublishJob(deps);
    expect(posts[0]?.status).toBe("failed");
  });

  it("doesn't send a post that missed its time by more than a day", async () => {
    const publisher = fixed({ kind: "published", externalId: "1", url: null });
    const posts = [post(1, { runAt: new Date("2026-12-24T09:00:00Z") })];
    const { deps } = memoryDeps(posts, { publisher });
    await runPublishJob(deps);
    expect(posts[0]?.status).toBe("failed");
    expect(publisher.calls).toBe(0);
  });

  it("pauses the account and keeps the post when the token can't be refreshed", async () => {
    let expired = false;
    const credentials: AccountCredentials = {
      accountId: "acc",
      externalId: "ext",
      accessToken: "old",
      refreshToken: "refresh",
      expiresAt: new Date("2026-12-26T10:01:00Z"),
    };
    const publisher = fixed({ kind: "published", externalId: "1", url: null });
    const posts = [post(1, { socialAccountId: "acc" })];
    const { deps } = memoryDeps(posts, {
      liveMode: true,
      publisher,
      loadCredentials: async () => credentials,
      markAccountExpired: async () => {
        expired = true;
      },
    });
    await runPublishJob(deps);
    expect(expired).toBe(true);
    expect(posts[0]?.status).toBe("scheduled");
    expect(publisher.calls).toBe(0);
  });

  it("refreshes an expiring token, saves the new one, then posts with it", async () => {
    const saved: string[] = [];
    let usedToken = "";
    const publisher: SocialPublisher = {
      network: "x",
      async publish({ accessToken }) {
        usedToken = accessToken;
        return { kind: "published", externalId: "1", url: null };
      },
    };
    const posts = [post(1, { socialAccountId: "acc" })];
    const { deps } = memoryDeps(posts, {
      liveMode: true,
      publisher,
      loadCredentials: async () => ({ accountId: "acc", externalId: "e", accessToken: "old", refreshToken: "r1", expiresAt: new Date("2026-12-26T10:02:00Z") }),
      refreshTokens: async () => ({ accessToken: "new", refreshToken: "r2", expiresAt: new Date("2026-12-26T12:00:00Z"), scopes: "" }),
      saveTokens: async (_post, _credentials, tokens) => {
        saved.push(tokens.refreshToken ?? "");
      },
    });
    await runPublishJob(deps);
    expect(saved).toEqual(["r2"]);
    expect(usedToken).toBe("new");
    expect(posts[0]?.status).toBe("published");
  });

  it("uses a token another run just refreshed instead of pausing the account", async () => {
    let expired = false;
    let usedToken = "";
    let loads = 0;
    const publisher: SocialPublisher = {
      network: "x",
      async publish({ accessToken }) {
        usedToken = accessToken;
        return { kind: "published", externalId: "1", url: null };
      },
    };
    const posts = [post(1, { socialAccountId: "acc" })];
    const { deps } = memoryDeps(posts, {
      liveMode: true,
      publisher,
      // First load: about to expire. After our refresh is refused, the other run's new token is stored.
      loadCredentials: async () =>
        ++loads === 1
          ? { accountId: "acc", externalId: "e", accessToken: "old", refreshToken: "r1", expiresAt: new Date("2026-12-26T10:01:00Z") }
          : { accountId: "acc", externalId: "e", accessToken: "theirs", refreshToken: "r2", expiresAt: new Date("2026-12-26T12:00:00Z") },
      refreshTokens: async () => {
        throw new Error("invalid_grant");
      },
      markAccountExpired: async () => {
        expired = true;
      },
    });
    await runPublishJob(deps);
    expect(expired).toBe(false);
    expect(usedToken).toBe("theirs");
    expect(posts[0]?.status).toBe("published");
  });

  it("records X's higher price for a post with a link", async () => {
    const costs: number[] = [];
    const posts = [post(1, { socialAccountId: "acc" })];
    const { deps } = memoryDeps(posts, {
      liveMode: true,
      publisher: fixed({ kind: "published", externalId: "1", url: null }),
      loadContent: async () => "Read it at tally.app",
      loadCredentials: async () => ({ accountId: "acc", externalId: "e", accessToken: "t", refreshToken: null, expiresAt: null }),
      recordPostCost: async (_post, cost) => {
        costs.push(cost);
      },
    });
    await runPublishJob(deps);
    expect(costs).toEqual([0.2]);
  });

  it("treats an error in our own code after the claim as needs_check", async () => {
    const posts = [post(1)];
    const { deps } = memoryDeps(posts, {
      loadContent: async () => {
        throw new Error("db down");
      },
    });
    await runPublishJob(deps);
    expect(posts[0]?.status).toBe("needs_check");
  });
});
