import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { CHAT_PROMPT_VERSION } from "@/lib/ai/prompts/chat";
import type { Database } from "@/lib/db/database.types";
import { loadBrain } from "@/features/brain/load-brain";
import { addDraftVersion, createDraft } from "@/features/drafts/mutations";
import { loadResults } from "@/features/results/data";
import type { ChatToolDeps } from "./chat-tools";

// Real tool dependencies for one signed-in user. `userId` comes from the session in the
// chat route, so a tool can only ever read or write that user's rows.
export function supabaseToolDeps(
  supabase: SupabaseClient<Database>,
  userId: string,
  conversationId: string,
): ChatToolDeps {
  return {
    getBrain: () => loadBrain(supabase, userId),

    searchPosts: async (query) => {
      const { data, error } = await supabase
        .from("source_posts")
        .select("content, network")
        .eq("user_id", userId)
        .textSearch("search", query, { type: "websearch", config: "english" })
        .limit(5);
      if (error) throw new Error("Search failed.");
      return data;
    },

    saveDraft: async ({ draftId, network, title, content }) =>
      draftId
        ? addDraftVersion(supabase, userId, { draftId, content, author: "agent", promptVersion: CHAT_PROMPT_VERSION })
        : createDraft(supabase, userId, {
            network,
            title,
            content,
            author: "agent",
            promptVersion: CHAT_PROMPT_VERSION,
            conversationId,
          }),

    getResults: async (days) => {
      const rows = await loadResults(supabase, userId, { since: new Date(Date.now() - days * 24 * 60 * 60 * 1000), limit: 20 });
      return rows.map((row) => ({
        title: row.title,
        network: row.network,
        publishedAt: row.publishedAt,
        impressions: row.impressions,
        likes: row.likes,
        comments: row.comments,
        shares: row.shares,
      }));
    },

    ownsDraft: async (draftId) => {
      const { data, error } = await supabase
        .from("drafts")
        .select("id")
        .eq("id", draftId)
        .eq("user_id", userId)
        .maybeSingle();
      return !error && data !== null;
    },
  };
}
