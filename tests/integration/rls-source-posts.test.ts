import type { SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/db/database.types";
import {
  createAdminClient,
  createAnonClient,
  createSignedInUser,
  deleteUsers,
  hasSupabase,
  type TestUser,
} from "./supabase-test-users";

// Two-user RLS test for pasted posts: user A must not read, change or delete user B's posts.

describe.skipIf(!hasSupabase)("source_posts RLS", () => {
  let admin: SupabaseClient<Database>;
  let userA: TestUser;
  let userB: TestUser;
  let postOfB: string;

  beforeAll(async () => {
    admin = createAdminClient();
    userA = await createSignedInUser(admin);
    userB = await createSignedInUser(admin);

    const { data, error } = await userB.client
      .from("source_posts")
      .insert({ user_id: userB.id, content: "A post that belongs to user B." })
      .select("id")
      .single();
    if (error) throw error;
    postOfB = data.id;
  });

  afterAll(async () => {
    await deleteUsers(admin, [userA, userB]);
  });

  it("lets a user add and read their own posts", async () => {
    const insert = await userA.client
      .from("source_posts")
      .insert({ user_id: userA.id, content: "A post that belongs to user A." });
    expect(insert.error).toBeNull();

    const { data } = await userA.client.from("source_posts").select("user_id");
    expect(data).toEqual([{ user_id: userA.id }]);
  });

  it("hides another user's posts", async () => {
    const { data } = await userA.client.from("source_posts").select("id").eq("id", postOfB);
    expect(data).toEqual([]);
  });

  it("blocks adding a post for another user", async () => {
    const { error } = await userA.client
      .from("source_posts")
      .insert({ user_id: userB.id, content: "Pretending to be user B." });
    expect(error).not.toBeNull();
  });

  it("blocks changing or deleting another user's post", async () => {
    const update = await userA.client
      .from("source_posts")
      .update({ content: "hijacked" })
      .eq("id", postOfB)
      .select("id");
    expect(update.data).toEqual([]);

    const remove = await userA.client.from("source_posts").delete().eq("id", postOfB).select("id");
    expect(remove.data).toEqual([]);

    const check = await admin.from("source_posts").select("content").eq("id", postOfB).single();
    expect(check.data?.content).toBe("A post that belongs to user B.");
  });

  it("gives signed-out visitors no access", async () => {
    const { data } = await createAnonClient().from("source_posts").select("id");
    expect(data ?? []).toEqual([]);
  });
});
