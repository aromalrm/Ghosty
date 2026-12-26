import type { SupabaseClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/db/database.types";
import { runPublishJob } from "@/lib/jobs/publish";
import { supabasePublishDeps } from "@/lib/jobs/publish-deps";
import { createSignedInUser, createAdminClient, deleteUsers, hasSupabase, type TestUser } from "./supabase-test-users";

// Two-user RLS test for social accounts, tokens and scheduled posts, plus the M3 exit test
// against the real database: 20 posts, overlapping job runs, no duplicates or losses.
// Publishing uses the mock publisher (PUBLISH_MODE is not "live" in tests).

async function makeDraft(user: TestUser, content = "A post") {
  const draft = await user.client.from("drafts").insert({ user_id: user.id, network: "x" }).select("id").single();
  if (draft.error) throw draft.error;
  const version = await user.client
    .from("draft_versions")
    .insert({ user_id: user.id, draft_id: draft.data.id, version: 1, content, author: "user" })
    .select("id")
    .single();
  if (version.error) throw version.error;
  const pointed = await user.client.from("drafts").update({ current_version_id: version.data.id }).eq("id", draft.data.id);
  if (pointed.error) throw pointed.error;
  return { draftId: draft.data.id, versionId: version.data.id };
}

const inAnHour = () => new Date(Date.now() + 3_600_000).toISOString();

describe.skipIf(!hasSupabase)("publishing RLS", () => {
  let admin: SupabaseClient<Database>;
  let userA: TestUser;
  let userB: TestUser;

  beforeAll(async () => {
    process.env.TOKEN_ENCRYPTION_KEY ??= randomBytes(32).toString("base64");
    admin = createAdminClient();
    userA = await createSignedInUser(admin);
    userB = await createSignedInUser(admin);
  });

  afterAll(async () => {
    await deleteUsers(admin, [userA, userB]);
  });

  it("never lets a user read tokens, even their own", async () => {
    const saved = await userA.client.rpc("save_social_account", {
      p_network: "x",
      p_external_id: "123",
      p_display_name: "@a",
      p_scopes: "tweet.write",
      p_expires_at: null,
      p_access_token_encrypted: "v1.sealed",
      p_refresh_token_encrypted: null,
    });
    expect(saved.error).toBeNull();
    const tokens = await userA.client.from("social_account_tokens").select("*");
    expect(tokens.data ?? []).toEqual([]);
    const account = await userA.client.from("social_accounts").select("network, display_name");
    expect(account.data).toEqual([{ network: "x", display_name: "@a" }]);
    expect((await userB.client.from("social_accounts").select("id")).data).toEqual([]);
  });

  it("blocks writing accounts directly or changing their status", async () => {
    const insert = await userB.client.from("social_accounts").insert({ user_id: userB.id, network: "linkedin", external_id: "x" });
    expect(insert.error).not.toBeNull();
    const update = await userA.client.from("social_accounts").update({ status: "active" }).eq("user_id", userA.id).select("id");
    expect(update.error ?? update.data?.length === 0).toBeTruthy();
  });

  it("approves only the current version of your own draft", async () => {
    const mine = await makeDraft(userA);
    const theirs = await makeDraft(userB);

    const other = await userA.client
      .from("scheduled_posts")
      .insert({ user_id: userA.id, draft_id: theirs.draftId, draft_version_id: theirs.versionId, network: "x", run_at: inAnHour() });
    expect(other.error).not.toBeNull();

    const v2 = await userA.client
      .from("draft_versions")
      .insert({ user_id: userA.id, draft_id: mine.draftId, version: 2, content: "Edited", author: "user" })
      .select("id")
      .single();
    await userA.client.from("drafts").update({ current_version_id: v2.data?.id ?? null }).eq("id", mine.draftId);
    const stale = await userA.client
      .from("scheduled_posts")
      .insert({ user_id: userA.id, draft_id: mine.draftId, draft_version_id: mine.versionId, network: "x", run_at: inAnHour() });
    expect(stale.error).not.toBeNull();

    const past = await userA.client
      .from("scheduled_posts")
      .insert({ user_id: userA.id, draft_id: mine.draftId, draft_version_id: v2.data?.id ?? "", network: "x", run_at: "2020-01-01T00:00:00Z" });
    expect(past.error).not.toBeNull();

    const ok = await userA.client
      .from("scheduled_posts")
      .insert({ user_id: userA.id, draft_id: mine.draftId, draft_version_id: v2.data?.id ?? "", network: "x", run_at: inAnHour() })
      .select("id, status")
      .single();
    expect(ok.data?.status).toBe("scheduled");

    // Users can cancel, but can't mark a post published or touch another user's post.
    const forged = await userA.client.from("scheduled_posts").update({ status: "published" }).eq("id", ok.data?.id ?? "").select("id");
    expect(forged.error ?? forged.data?.length === 0).toBeTruthy();
    const hijack = await userB.client.from("scheduled_posts").update({ status: "cancelled" }).eq("id", ok.data?.id ?? "").select("id");
    expect(hijack.data ?? []).toEqual([]);
    const cancelled = await userA.client.from("scheduled_posts").update({ status: "cancelled" }).eq("id", ok.data?.id ?? "").select("status");
    expect(cancelled.data).toEqual([{ status: "cancelled" }]);
  });

  it("locks a draft in the database once it may be live", async () => {
    const { draftId } = await makeDraft(userA);
    // Users can't mark their own draft as live.
    const promoted = await userA.client.from("drafts").update({ status: "published" }).eq("id", draftId);
    expect(promoted.error).not.toBeNull();

    // The job (service role) claims it; after that the user can't unlock, delete or edit it.
    expect((await admin.from("drafts").update({ status: "publishing" }).eq("id", draftId).eq("user_id", userA.id)).error).toBeNull();
    const unlocked = await userA.client.from("drafts").update({ status: "draft" }).eq("id", draftId).select("id");
    expect(unlocked.data ?? []).toEqual([]);
    const deleted = await userA.client.from("drafts").delete().eq("id", draftId).select("id");
    expect(deleted.data ?? []).toEqual([]);
    const version = await userA.client
      .from("draft_versions")
      .insert({ user_id: userA.id, draft_id: draftId, version: 2, content: "Changed", author: "user" });
    expect(version.error?.code).toBe("42501");
    const still = await admin.from("drafts").select("status").eq("id", draftId).single();
    expect(still.data?.status).toBe("publishing");
  });

  it("keeps the claim function for the publish job only", async () => {
    const claim = await userA.client.rpc("claim_due_posts", { p_limit: 5 });
    expect(claim.error).not.toBeNull();
  });

  it("publishes 20 posts once each across overlapping job runs", async () => {
    const ids: string[] = [];
    for (let index = 0; index < 20; index++) {
      const draft = await makeDraft(userB, `Exit test post ${index}`);
      // Inserted with the service role so the time can already be due.
      const row = await admin
        .from("scheduled_posts")
        .insert({
          user_id: userB.id,
          draft_id: draft.draftId,
          draft_version_id: draft.versionId,
          network: "x",
          run_at: new Date(Date.now() - 60_000).toISOString(),
        })
        .select("id")
        .single();
      if (row.error) throw row.error;
      ids.push(row.data.id);
    }

    const runs = await Promise.all([1, 2, 3].map(() => runPublishJob(supabasePublishDeps(), 8)));
    const extra = await runPublishJob(supabasePublishDeps(), 20);
    const total = runs.reduce((sum, run) => sum + run.published, 0) + extra.published;

    const rows = await admin.from("scheduled_posts").select("id, status, external_post_id, attempts").in("id", ids);
    expect(total).toBe(20);
    expect(rows.data?.every((row) => row.status === "published" && row.attempts === 1)).toBe(true);
    expect(new Set(rows.data?.map((row) => row.external_post_id)).size).toBe(20);
  }, 60_000);
});
