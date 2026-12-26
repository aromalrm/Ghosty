import { describe, expect, it } from "vitest";
import { aboutSchema, goalsSchema, MIN_POSTS, postsSchema } from "@/features/onboarding/schemas";
import { firstUnfinishedStep } from "@/features/onboarding/steps";

const post = (n: number) => `This is past post number ${n}, long enough to count.`;

describe("onboarding answers", () => {
  it("trims answers and rejects missing ones with a clear message", () => {
    expect(aboutSchema.parse({ role: "  Founder ", audience: "Designers" })).toEqual({
      role: "Founder",
      audience: "Designers",
    });
    const missing = aboutSchema.safeParse({ role: null, audience: "Designers" });
    expect(missing.error?.issues[0]?.message).toBe("Tell me what you do.");
  });

  it("lets off-limits topics be blank", () => {
    expect(goalsSchema.parse({ goals: "More clients", off_limits_topics: "" }).off_limits_topics).toBe("");
  });
});

describe("pasted posts", () => {
  it("skips empty boxes and needs at least five posts", () => {
    const four = postsSchema.safeParse({ network: "linkedin", posts: [post(1), post(2), "", post(3), post(4), "  "] });
    expect(four.error?.issues[0]?.message).toBe(`Paste at least ${MIN_POSTS} posts.`);

    const five = postsSchema.parse({ network: "x", posts: [post(1), "", post(2), post(3), post(4), post(5)] });
    expect(five.posts).toHaveLength(5);
  });

  it("rejects a post that is too short and an unknown network", () => {
    const short = postsSchema.safeParse({ network: "linkedin", posts: ["hi", post(2), post(3), post(4), post(5)] });
    expect(short.success).toBe(false);
    const network = postsSchema.safeParse({ network: "instagram", posts: [1, 2, 3, 4, 5].map(post) });
    expect(network.success).toBe(false);
  });
});

describe("resuming onboarding", () => {
  const blank = { role: null, audience: null, goals: null, postCount: 0 };

  it("goes to the first step that isn't finished", () => {
    expect(firstUnfinishedStep(blank)).toBe("/onboarding/about");
    expect(firstUnfinishedStep({ ...blank, role: "Founder", audience: "  " })).toBe("/onboarding/about");
    expect(firstUnfinishedStep({ ...blank, role: "Founder", audience: "Designers" })).toBe("/onboarding/goals");
    expect(
      firstUnfinishedStep({ role: "Founder", audience: "Designers", goals: "Clients", postCount: 0 }),
    ).toBe("/onboarding/posts");
    expect(
      firstUnfinishedStep({ role: "Founder", audience: "Designers", goals: "Clients", postCount: 5 }),
    ).toBe("/onboarding/voice");
  });
});
