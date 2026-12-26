import { randomUUID } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/db/database.types";

// Shared by the two-user RLS tests. They run against the Supabase project in .env.local and
// create throwaway users. Without those values they are skipped, so RLS is NOT verified.

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
const secretKey = process.env.SUPABASE_SECRET_KEY ?? "";

export const hasSupabase = Boolean(url && publishableKey && secretKey);

export type TestUser = { id: string; client: SupabaseClient<Database> };

const noSession = { auth: { persistSession: false, autoRefreshToken: false } };

export function createAdminClient() {
  return createClient<Database>(url, secretKey, noSession);
}

export function createAnonClient() {
  return createClient<Database>(url, publishableKey, noSession);
}

export async function createSignedInUser(admin: SupabaseClient<Database>): Promise<TestUser> {
  const email = `rls-test-${randomUUID()}@example.com`;
  const password = `pw-${randomUUID()}`;
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw error ?? new Error("createUser returned no user");

  const client = createAnonClient();
  const signIn = await client.auth.signInWithPassword({ email, password });
  if (signIn.error) throw signIn.error;
  return { id: data.user.id, client };
}

export async function deleteUsers(admin: SupabaseClient<Database>, users: (TestUser | undefined)[]) {
  for (const user of users) {
    if (user) await admin.auth.admin.deleteUser(user.id);
  }
}
