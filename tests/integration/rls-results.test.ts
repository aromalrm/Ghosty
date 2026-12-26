import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/db/database.types";
import { createAdminClient, createSignedInUser, deleteUsers, hasSupabase, type TestUser } from "./supabase-test-users";

// Two-user RLS test for post_metrics and weekly_reviews.

async function postFor(admin: SupabaseClient<Database>, user: TestUser, status: "published" | "scheduled") {
  const draft = await user.client.from("drafts").insert({ user_id: user.id, network: "linkedin" }).select("id").single();
  if (draft.error) throw draft.error;
  const version = await user.client
    .from("draft_versions")
    .insert({ user_id: user.id, draft_id: draft.data.id, version: 1, content: "A post", author: "user" })
    .select("id")
    .single();
  if (version.error) throw version.error;
  // Written with the service role, as the publish job would.
  const post = await admin
    .from("scheduled_posts")
    .insert({
      user_id: user.id,
      draft_id: draft.data.id,
      draft_version_id: version.data.id,
      network: "linkedin",
      run_at: new Date(Date.now() + 3_600_000).toISOString(),
      status,
    })
    .select("id")
    .single();
  if (post.error) throw post.error;
  return post.data.id;
}

describe.skipIf(!hasSupabase)("results RLS", () => {
  let admin: SupabaseClient<Database>;
  let userA: TestUser;
  let userB: TestUser;
  let published: string;
  let waiting: string;

  beforeAll(async () => {
    admin = createAdminClient();
    userA = await createSignedInUser(admin);
    userB = await createSignedInUser(admin);
    published = await postFor(admin, userA, "published");
    waiting = await postFor(admin, userA, "scheduled");
  });

  afterAll(async () => {
    await deleteUsers(admin, [userA, userB]);
  });

  it("lets users add numbers only to their own published posts, never as API readings", async () => {
    const ok = await userA.client.from("post_metrics").insert({ user_id: userA.id, scheduled_post_id: published, source: "manual", impressions: 100 });
    expect(ok.error).toBeNull();

    const forged = await userA.client.from("post_metrics").insert({ user_id: userA.id, scheduled_post_id: published, source: "x_api", impressions: 9 });
    expect(forged.error).not.toBeNull();
    const early = await userA.client.from("post_metrics").insert({ user_id: userA.id, scheduled_post_id: waiting, source: "manual", impressions: 9 });
    expect(early.error).not.toBeNull();
    const theirs = await userB.client.from("post_metrics").insert({ user_id: userB.id, scheduled_post_id: published, source: "manual", impressions: 9 });
    expect(theirs.error).not.toBeNull();
  });

  it("keeps numbers and reviews private", async () => {
    expect((await userB.client.from("post_metrics").select("id")).data).toEqual([]);
    const changed = await userB.client.from("post_metrics").delete().eq("scheduled_post_id", published).select("id");
    expect(changed.data ?? []).toEqual([]);

    const review = await userA.client
      .from("weekly_reviews")
      .insert({ user_id: userA.id, week_start: "2026-12-14", content: { summary: "x" }, facts: { posts: [] }, prompt_version: "v", model: "m" });
    expect(review.error).toBeNull();
    expect((await userB.client.from("weekly_reviews").select("id")).data).toEqual([]);
    const spoofed = await userB.client
      .from("weekly_reviews")
      .insert({ user_id: userA.id, week_start: "2026-12-21", content: {}, facts: {}, prompt_version: "v", model: "m" });
    expect(spoofed.error).not.toBeNull();
  });
});
