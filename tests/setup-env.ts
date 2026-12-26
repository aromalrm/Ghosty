import { config } from "dotenv";

// Load .env.local so integration tests can reach Supabase. Values are never committed.
config({ path: ".env.local", quiet: true });
