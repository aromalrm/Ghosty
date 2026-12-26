import { runMetricsJob } from "@/lib/jobs/metrics";
import { supabaseMetricsDeps } from "@/lib/jobs/metrics-deps";
import { isScheduledCall } from "@/lib/jobs/schedule-auth";

// Run once a day by the Vercel Schedule in vercel.json. Returns counts only.
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!isScheduledCall(request)) return new Response("Unauthorized", { status: 401 });
  try {
    return Response.json(await runMetricsJob(supabaseMetricsDeps()));
  } catch (error) {
    console.error("metrics job failed", error instanceof Error ? error.name : "unknown");
    return Response.json({ error: "metrics job failed" }, { status: 500 });
  }
}
