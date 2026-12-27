import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/lib/db/database.types";
import { getPublicEnv } from "@/lib/env";
import { previewFetch } from "@/lib/preview/fake-postgrest";
import { isUiPreview } from "@/lib/preview/mode";

// User-scoped client: every query runs as the signed-in user, so RLS applies.
// Use this by default (AGENTS.md). The service-role client is for jobs only.
export async function createSupabaseServerClient() {
  const cookieStore = await cookies();
  const env = getPublicEnv();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      // In the design preview, queries are answered from sample data, never Supabase.
      ...(isUiPreview() ? { global: { fetch: previewFetch } } : {}),
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components can't set cookies. That's fine: proxy.ts refreshes the session.
          }
        },
      },
    },
  );
}
