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

// Two-user RLS test for voice_profiles and usage_events.

describe.skipIf(!hasSupabase)("voice_profiles and usage_events RLS", () => {
  let admin: SupabaseClient<Database>;
  let userA: TestUser;
  let userB: TestUser;

  beforeAll(async () => {
    admin = createAdminClient();
    userA = await createSignedInUser(admin);
    userB = await createSignedInUser(admin);

    const voice = await userB.client
      .from("voice_profiles")
      .insert({ user_id: userB.id, summary: "B's voice", prompt_version: "test" });
    if (voice.error) throw voice.error;
    const usage = await userB.client
      .from("usage_events")
      .insert({ user_id: userB.id, kind: "voice_profile", model: "test", input_tokens: 10 });
    if (usage.error) throw usage.error;
  });

  afterAll(async () => {
    await deleteUsers(admin, [userA, userB]);
  });

  it("hides another user's voice profile and blocks changing it", async () => {
    const read = await userA.client.from("voice_profiles").select("id").eq("user_id", userB.id);
    expect(read.data).toEqual([]);

    const update = await userA.client
      .from("voice_profiles")
      .update({ summary: "hijacked" })
      .eq("user_id", userB.id)
      .select("id");
    expect(update.data).toEqual([]);

    const insert = await userA.client
      .from("voice_profiles")
      .insert({ user_id: userB.id, summary: "fake", prompt_version: "test" });
    expect(insert.error).not.toBeNull();

    const check = await admin.from("voice_profiles").select("summary").eq("user_id", userB.id).single();
    expect(check.data?.summary).toBe("B's voice");
  });

  it("lets a user create and read only their own voice profile", async () => {
    const insert = await userA.client
      .from("voice_profiles")
      .insert({ user_id: userA.id, summary: "A's voice", prompt_version: "test" });
    expect(insert.error).toBeNull();

    const { data } = await userA.client.from("voice_profiles").select("user_id");
    expect(data).toEqual([{ user_id: userA.id }]);
  });

  it("hides another user's usage and blocks recording usage for them", async () => {
    const read = await userA.client.from("usage_events").select("id").eq("user_id", userB.id);
    expect(read.data).toEqual([]);

    const insert = await userA.client
      .from("usage_events")
      .insert({ user_id: userB.id, kind: "voice_profile", model: "test" });
    expect(insert.error).not.toBeNull();
  });

  it("never lets usage be changed, deleted or made negative", async () => {
    const own = await userA.client
      .from("usage_events")
      .insert({ user_id: userA.id, kind: "voice_profile", model: "test", input_tokens: 5 })
      .select("id")
      .single();
    expect(own.error).toBeNull();
    const id = own.data?.id ?? "";

    const update = await userA.client.from("usage_events").update({ input_tokens: 0 }).eq("id", id).select("id");
    expect(update.data).toEqual([]);
    const remove = await userA.client.from("usage_events").delete().eq("id", id).select("id");
    expect(remove.data).toEqual([]);

    const negative = await userA.client
      .from("usage_events")
      .insert({ user_id: userA.id, kind: "voice_profile", model: "test", cost_usd: -1 });
    expect(negative.error).not.toBeNull();
  });

  it("gives signed-out visitors no access", async () => {
    const anon = createAnonClient();
    expect((await anon.from("voice_profiles").select("id")).data ?? []).toEqual([]);
    expect((await anon.from("usage_events").select("id")).data ?? []).toEqual([]);
  });
});
