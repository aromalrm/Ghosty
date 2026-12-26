import { z } from "zod";

// Public values are inlined into the browser bundle by Next.js, so each one must be
// read as `process.env.NEXT_PUBLIC_...` written out in full.
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

let cachedPublicEnv: PublicEnv | undefined;

// Validated lazily, so a missing value fails with a clear message when it is first needed.
export function getPublicEnv(): PublicEnv {
  if (!cachedPublicEnv) {
    const result = publicEnvSchema.safeParse({
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    });
    if (!result.success) {
      throw new Error(
        `Missing or invalid public environment variables. Copy .env.example to .env.local and fill them in.\n${z.prettifyError(result.error)}`,
      );
    }
    cachedPublicEnv = result.data;
  }
  return cachedPublicEnv;
}
