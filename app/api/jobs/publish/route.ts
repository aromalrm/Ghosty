import { runPublishJob } from "@/lib/jobs/publish";
import { supabasePublishDeps } from "@/lib/jobs/publish-deps";

// Run by the Vercel Schedule in vercel.json every 15 minutes. The route is public, so it
// checks CRON_SECRET, which Vercel sends as a Bearer token. Returns counts only: no post
// text or tokens (AGENTS.md rule 5).
export const maxDuration = 300;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    const summary = await runPublishJob(supabasePublishDeps());
    return Response.json(summary);
  } catch (error) {
    console.error("publish job failed", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "publish job failed" }, { status: 500 });
  }
}
