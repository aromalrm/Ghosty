import { createClient } from "@supabase/supabase-js";
import { beforeEach, describe, expect, it } from "vitest";
import type { Database } from "@/lib/db/database.types";
import { previewFetch } from "@/lib/preview/fake-postgrest";
import { PREVIEW_USER } from "@/lib/preview/mode";
import { resetPreviewStore } from "@/lib/preview/store";

// The design preview answers Supabase queries from sample data. These check that the
// query shapes the app uses come back the way real Supabase returns them.
const db = createClient<Database>("https://preview.invalid", "preview-key", {
  global: { fetch: previewFetch },
  auth: { persistSession: false },
});

describe("design preview database", () => {
  beforeEach(() => resetPreviewStore());

  it("starts a new user at onboarding", async () => {
    const { data, error } = await db.from("profiles").select("onboarding_status").eq("user_id", PREVIEW_USER.id).maybeSingle();
    expect(error).toBeNull();
    expect(data?.onboarding_status).toBe("not_started");
  });

  it("filters, orders and embeds like PostgREST", async () => {
    const { data, error } = await db
      .from("scheduled_posts")
      .select("id, status, drafts(title)")
      .in("status", ["published"])
      .order("run_at", { ascending: true });
    expect(error).toBeNull();
    expect(data?.map((row) => row.drafts?.title)).toEqual(["We don't have a free plan", "Late invoices are a follow-up problem"]);
  });

  it("inserts and returns one row, and counts", async () => {
    const created = await db.from("conversations").insert({ user_id: PREVIEW_USER.id, title: "Test" }).select("id").single();
    expect(created.error).toBeNull();
    const found = await db.from("conversations").select("title").eq("id", created.data?.id ?? "").single();
    expect(found.data?.title).toBe("Test");
    const count = await db.from("conversations").select("id", { count: "exact", head: true });
    expect(count.count).toBe(2);
  });

  it("refuses duplicates with the Postgres error code", async () => {
    const { error } = await db.from("profiles").insert({ user_id: PREVIEW_USER.id });
    expect(error?.code).toBe("23505");
  });

  it("updates and deletes with their children", async () => {
    const drafts = await db.from("drafts").select("id").eq("status", "draft");
    const id = drafts.data?.[0]?.id ?? "";
    const updated = await db.from("drafts").update({ title: "Renamed" }).eq("id", id).select("id");
    expect(updated.data).toHaveLength(1);
    await db.from("drafts").delete().eq("id", id);
    const versions = await db.from("draft_versions").select("id").eq("draft_id", id);
    expect(versions.data).toEqual([]);
  });
});
