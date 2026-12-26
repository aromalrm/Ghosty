import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/lib/db/database.types";

// Two-user RLS test (AGENTS.md): user A must not read or write user B's rows.
// It runs against the Supabase project in .env.local and creates two throwaway users.
// Without those values it is skipped, which means RLS is NOT verified.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;
const hasSupabase = Boolean(url && publishableKey && secretKey);

type TestUser = { id: string; client: SupabaseClient<Database> };

describe.skipIf(!hasSupabase)("profiles RLS", () => {
  // Created in beforeAll: describe bodies run even when the suite is skipped.
  let admin: SupabaseClient<Database>;
  let userA: TestUser;
  let userB: TestUser;

  async function createSignedInUser(): Promise<TestUser> {
    const email = `rls-test-${randomUUID()}@example.com`;
    const password = `pw-${randomUUID()}`;
    const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (error || !data.user) throw error ?? new Error("createUser returned no user");

    const client = createClient<Database>(url ?? "", publishableKey ?? "", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const signIn = await client.auth.signInWithPassword({ email, password });
    if (signIn.error) throw signIn.error;
    return { id: data.user.id, client };
  }

  beforeAll(async () => {
    admin = createClient<Database>(url ?? "", secretKey ?? "", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    userA = await createSignedInUser();
    userB = await createSignedInUser();
  });

  afterAll(async () => {
    for (const user of [userA, userB]) {
      if (user) await admin.auth.admin.deleteUser(user.id);
    }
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
    const anon = createClient<Database>(url ?? "", publishableKey ?? "", {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await anon.from("profiles").select("id");
    expect(data ?? []).toEqual([]);
  });
});
