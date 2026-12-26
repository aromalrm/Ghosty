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

// Two-user RLS test (AGENTS.md): user A must not read or write user B's rows.

describe.skipIf(!hasSupabase)("profiles RLS", () => {
  // Created in beforeAll: describe bodies run even when the suite is skipped.
  let admin: SupabaseClient<Database>;
  let userA: TestUser;
  let userB: TestUser;

  beforeAll(async () => {
    admin = createAdminClient();
    userA = await createSignedInUser(admin);
    userB = await createSignedInUser(admin);
  });

  afterAll(async () => {
    await deleteUsers(admin, [userA, userB]);
  });

  it("creates a profile for each new user", async () => {
    const { data, error } = await admin.from("profiles").select("user_id").in("user_id", [userA.id, userB.id]);
    expect(error).toBeNull();
    expect(data).toHaveLength(2);
  });

  it("lets a user read only their own profile", async () => {
    const { data, error } = await userA.client.from("profiles").select("user_id");
    expect(error).toBeNull();
    expect(data).toEqual([{ user_id: userA.id }]);
  });

  it("hides another user's profile", async () => {
    const { data } = await userA.client.from("profiles").select("id").eq("user_id", userB.id);
    expect(data).toEqual([]);
  });

  it("blocks updating another user's profile", async () => {
    const { data } = await userA.client
      .from("profiles")
      .update({ goals: "hijacked" })
      .eq("user_id", userB.id)
      .select("id");
    expect(data).toEqual([]);

    const check = await admin.from("profiles").select("goals").eq("user_id", userB.id).single();
    expect(check.data?.goals).not.toBe("hijacked");
  });

  it("blocks creating a profile for another user", async () => {
    const { error } = await userA.client.from("profiles").insert({ user_id: userB.id });
    expect(error).not.toBeNull();
  });

  it("gives signed-out visitors no access", async () => {
    const anon = createAnonClient();
    const { data } = await anon.from("profiles").select("id");
    expect(data ?? []).toEqual([]);
  });
});
