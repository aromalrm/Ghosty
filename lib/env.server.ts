import "server-only";
import { z } from "zod";

// Server-only values. Importing this file from a Client Component is a build error.
const serverEnvSchema = z.object({
  // Never post to real accounts unless this is explicitly "live" (AGENTS.md hard rule 3).
  PUBLISH_MODE: z.enum(["mock", "live"]).default("mock"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getServerEnv(): ServerEnv {
  return serverEnvSchema.parse({
    PUBLISH_MODE: process.env.PUBLISH_MODE,
  });
}
