// The job routes are public URLs, so each checks CRON_SECRET, which Vercel sends as a
// Bearer token on scheduled calls.
export function isScheduledCall(request: Request) {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret) && request.headers.get("authorization") === `Bearer ${secret}`;
}
