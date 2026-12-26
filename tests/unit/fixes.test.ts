import { describe, expect, it } from "vitest";
import { lengthProblem, postLength } from "@/features/drafts/rules";
import { findPostForRow, readMetricsCsv, type CsvMetricsRow } from "@/features/results/csv";
import { latestNumbers } from "@/features/results/data";
import { runPublishJob, type ClaimedPost, type PostUpdate, type PublishJobDeps } from "@/lib/jobs/publish";
import { createMockPublisher } from "@/lib/social/mock";

describe("X weighted length", () => {
  it("counts Latin text as 1 per character", () => {
    expect(postLength("x", "Hello, world")).toBe(12);
  });

  it("counts Japanese and emoji as 2 each", () => {
    expect(postLength("x", "こんにちは")).toBe(10);
    expect(postLength("x", "Ship it 🚀")).toBe(10);
    expect(postLength("x", "👍🏽")).toBe(2);
  });

  it("counts every link as 23", () => {
    expect(postLength("x", `Read https://example.com/${"a".repeat(80)}`)).toBe(5 + 23);
  });

  it("rejects a 200-character Japanese post for X but not for LinkedIn", () => {
    const text = "あ".repeat(200);
    expect(lengthProblem("x", text)).toContain("400");
    expect(lengthProblem("linkedin", text)).toBeNull();
  });
});

describe("partial readings", () => {
  it("takes each number from the newest reading that has it", () => {
    const numbers = latestNumbers([
      { impressions: null, likes: 40, comments: null, shares: null, captured_at: "2026-12-25T10:00:00Z", source: "manual" },
      { impressions: 5000, likes: 30, comments: 2, shares: null, captured_at: "2026-12-24T10:00:00Z", source: "manual" },
    ]);
    expect(numbers).toEqual({
      impressions: 5000,
      likes: 40,
      comments: 2,
      shares: null,
      measuredAt: "2026-12-25T10:00:00Z",
      source: "manual",
    });
  });
});

describe("LinkedIn CSV matching by date", () => {
  const posts = [
    { id: "a", externalPostId: "urn:li:share:7299999999999999999", externalUrl: null, dateKey: "2026-12-24" },
    { id: "b", externalPostId: "urn:li:share:7288888888888888888", externalUrl: null, dateKey: "2026-12-23" },
    { id: "c", externalPostId: "urn:li:share:7277777777777777777", externalUrl: null, dateKey: "2026-12-23" },
  ];
  const activityLink = "https://www.linkedin.com/feed/update/urn:li:activity:7300000000000000001";

  function rows(csv: string): CsvMetricsRow[] {
    const read = readMetricsCsv(csv);
    if ("error" in read) throw new Error(read.error);
    return read.rows;
  }

  it("reads LinkedIn's month-first dates", () => {
    expect(rows(`Post URL,Post publish date,Impressions\n${activityLink},12/24/2026,900`)[0]?.date).toBe("2026-12-24");
  });

  it("refuses a date it can't read", () => {
    expect(readMetricsCsv(`post link,date,impressions\n${activityLink},24.12.2026,900`)).toEqual({
      error: "Row 2 has a date we can't read. Use 2026-12-24 or 12/24/2026.",
    });
  });

  it("matches an activity link to the one Ghosty post that day", () => {
    const read = rows(`post link,date,impressions\n${activityLink},2026-12-24,900`);
    expect(findPostForRow(read[0]!, read, posts)?.id).toBe("a");
  });

  it("doesn't guess when Ghosty posted twice that day", () => {
    const read = rows(`post link,date,impressions\n${activityLink},2026-12-23,900`);
    expect(findPostForRow(read[0]!, read, posts)).toBeNull();
  });

  it("doesn't guess when the file has two posts that day", () => {
    const read = rows(`post link,date,impressions\n${activityLink},2026-12-24,900\nhttps://www.linkedin.com/feed/update/urn:li:activity:2,2026-12-24,50`);
    expect(findPostForRow(read[0]!, read, posts)).toBeNull();
  });
});

describe("publish time budget", () => {
  it("hands unstarted posts back to the queue once the time is up", async () => {
    let clock = new Date("2026-12-26T10:00:00Z").getTime();
    const claimed: ClaimedPost[] = [1, 2, 3].map((index) => ({
      id: `post-${index}`,
      userId: "user-1",
      draftId: `draft-${index}`,
      draftVersionId: `version-${index}`,
      network: "x",
      socialAccountId: null,
      runAt: new Date("2026-12-26T09:55:00Z"),
      attempts: 1,
      idempotencyKey: `key-${index}`,
    }));
    const finished: { id: string; update: PostUpdate }[] = [];
    const mock = createMockPublisher("x");
    const deps: PublishJobDeps = {
      now: () => new Date(clock),
      liveMode: false,
      claim: async () => claimed,
      loadContent: async () => "A short post.",
      loadCredentials: async () => null,
      refreshTokens: async () => {
        throw new Error("no refresh");
      },
      saveTokens: async () => {},
      markAccountExpired: async () => {},
      // Each publish takes 100 seconds.
      publisher: () => ({
        network: "x",
        async publish(input) {
          clock += 100_000;
          return mock.publish(input);
        },
      }),
      finish: async (post, update) => {
        finished.push({ id: post.id, update });
      },
      recordPostCost: async () => {},
    };

    const summary = await runPublishJob(deps, 20, 150_000);
    expect(summary.published).toBe(2);
    expect(summary.deferred).toBe(1);
    expect(finished[2]).toEqual({ id: "post-3", update: { status: "scheduled", error: "Waiting for the next run." } });
  });
});
