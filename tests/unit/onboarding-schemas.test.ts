import { describe, expect, it } from "vitest";
import { postsSchema, profileSchema, startSchema } from "@/features/onboarding/schemas";

const post = (n: number) => `This is past post number ${n}, long enough to count.`;

describe("the onboarding screen", () => {
  it("trims what you do and needs a network", () => {
    expect(startSchema.parse({ role: "  I run a design studio ", network: "x" })).toEqual({
      role: "I run a design studio",
      network: "x",
    });
    const noNetwork = startSchema.safeParse({ role: "Founder", network: null });
    expect(noNetwork.error?.issues[0]?.message).toBe("Choose where you post.");
  });

  it("asks for what you do with a clear message", () => {
    const missing = startSchema.safeParse({ role: " ", network: "linkedin" });
    expect(missing.error?.issues[0]?.message).toBe("Tell me what you do, in a few words.");
  });
});

describe("the Brain page's About you form", () => {
  it("lets every answer be blank, and saves blanks as not given", () => {
    expect(profileSchema.parse({ role: "", audience: "  ", goals: "", off_limits_topics: "" })).toEqual({
      role: null,
      audience: null,
      goals: null,
      off_limits_topics: "",
    });
  });

  it("keeps answers that are given", () => {
    const parsed = profileSchema.parse({ role: "Founder", audience: "Designers", goals: " More clients ", off_limits_topics: "Politics" });
    expect(parsed.goals).toBe("More clients");
  });
});

describe("pasted posts", () => {
  it("skips empty boxes and needs at least one post", () => {
    const none = postsSchema.safeParse({ network: "linkedin", posts: ["", "  "] });
    expect(none.error?.issues[0]?.message).toBe("Paste at least one post.");

    const two = postsSchema.parse({ network: "x", posts: [post(1), "", post(2)] });
    expect(two.posts).toHaveLength(2);
  });

  it("rejects a post that is too short and an unknown network", () => {
    const short = postsSchema.safeParse({ network: "linkedin", posts: ["hi", post(2)] });
    expect(short.success).toBe(false);
    const network = postsSchema.safeParse({ network: "instagram", posts: [1, 2, 3].map(post) });
    expect(network.success).toBe(false);
  });
});
