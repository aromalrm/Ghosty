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

// Two-user RLS test for conversations, messages, drafts, draft_versions and memories.

describe.skipIf(!hasSupabase)("chat, drafts and memories RLS", () => {
  let admin: SupabaseClient<Database>;
  let userA: TestUser;
  let userB: TestUser;
  let conversationB = "";
  let draftB = "";

  beforeAll(async () => {
    admin = createAdminClient();
    userA = await createSignedInUser(admin);
    userB = await createSignedInUser(admin);

    const conversation = await userB.client.from("conversations").insert({ user_id: userB.id }).select("id").single();
    if (conversation.error) throw conversation.error;
    conversationB = conversation.data.id;

    const message = await userB.client.from("messages").insert({
      user_id: userB.id,
      conversation_id: conversationB,
      ui_message_id: "m1",
      role: "user",
      parts: [{ type: "text", text: "B's secret" }],
    });
    if (message.error) throw message.error;

    const draft = await userB.client.from("drafts").insert({ user_id: userB.id, network: "x" }).select("id").single();
    if (draft.error) throw draft.error;
    draftB = draft.data.id;
    const version = await userB.client
      .from("draft_versions")
      .insert({ user_id: userB.id, draft_id: draftB, version: 1, content: "B's draft", author: "user" });
    if (version.error) throw version.error;

    const memory = await userB.client.from("memories").insert({ user_id: userB.id, content: "B's memory" });
    if (memory.error) throw memory.error;
  });

  afterAll(async () => {
    await deleteUsers(admin, [userA, userB]);
  });

  it("hides every row of another user", async () => {
    for (const table of ["conversations", "messages", "drafts", "draft_versions", "memories"] as const) {
      const { data } = await userA.client.from(table).select("id").eq("user_id", userB.id);
      expect(data, table).toEqual([]);
    }
  });

  it("blocks writing into another user's conversation or draft", async () => {
    const message = await userA.client.from("messages").insert({
      user_id: userA.id,
      conversation_id: conversationB,
      ui_message_id: "sneaky",
      role: "user",
      parts: [],
    });
    expect(message.error).not.toBeNull();

    const version = await userA.client
      .from("draft_versions")
      .insert({ user_id: userA.id, draft_id: draftB, version: 2, content: "hijacked", author: "user" });
    expect(version.error).not.toBeNull();

    const linked = await userA.client.from("drafts").insert({ user_id: userA.id, network: "x", conversation_id: conversationB });
    expect(linked.error).not.toBeNull();
  });

  it("blocks changing or deleting another user's rows", async () => {
    const renamed = await userA.client.from("drafts").update({ title: "hijacked" }).eq("id", draftB).select("id");
    expect(renamed.data).toEqual([]);
    const removed = await userA.client.from("conversations").delete().eq("id", conversationB).select("id");
    expect(removed.data).toEqual([]);
    const memories = await userA.client.from("memories").delete().eq("user_id", userB.id).select("id");
    expect(memories.data).toEqual([]);

    const check = await admin.from("drafts").select("title").eq("id", draftB).single();
    expect(check.data?.title).toBe("Untitled draft");
  });

  it("keeps draft versions as history: no edits, even by their owner", async () => {
    const edit = await userB.client.from("draft_versions").update({ content: "rewritten" }).eq("draft_id", draftB).select("id");
    expect(edit.data).toEqual([]);
  });

  it("lets a draft point only at its own versions", async () => {
    const mine = await userA.client.from("drafts").insert({ user_id: userA.id, network: "linkedin" }).select("id").single();
    const otherVersion = await admin.from("draft_versions").select("id").eq("draft_id", draftB).single();
    const pointed = await userA.client
      .from("drafts")
      .update({ current_version_id: otherVersion.data?.id ?? "" })
      .eq("id", mine.data?.id ?? "");
    expect(pointed.error).not.toBeNull();
  });

  it("gives signed-out visitors no access", async () => {
    const anon = createAnonClient();
    for (const table of ["conversations", "messages", "drafts", "draft_versions", "memories"] as const) {
      expect((await anon.from(table).select("id")).data ?? [], table).toEqual([]);
    }
  });
});
