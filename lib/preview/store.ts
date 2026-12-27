import { PREVIEW_USER } from "./mode";

// The in-memory tables behind the design preview. Rows are plain objects keyed by column
// name, the same shape the real tables return. The sample data is built on first use, with
// dates around today so the calendar and results have something to show.

export type Row = Record<string, unknown>;
export type Tables = Record<string, Row[]>;

const DAY = 24 * 60 * 60 * 1000;

function iso(date: Date) {
  return date.toISOString();
}

function at(daysFromNow: number, hourUtc: number) {
  const date = new Date(Date.now() + daysFromNow * DAY);
  date.setUTCHours(hourUtc, 0, 0, 0);
  return date;
}

function dateKey(date: Date) {
  return iso(date).slice(0, 10);
}

// Monday of the week before this one, as YYYY-MM-DD (UTC).
function lastMonday() {
  const today = new Date();
  const weekday = (today.getUTCDay() + 6) % 7;
  return dateKey(new Date(today.getTime() - (weekday + 7) * DAY));
}

function base(id: string, created: Date): Row {
  return { id, user_id: PREVIEW_USER.id, created_at: iso(created), updated_at: iso(created) };
}

function sampleTables(): Tables {
  const now = new Date();
  const id = () => crypto.randomUUID();

  const profile: Row = {
    ...base(id(), now),
    role: null,
    audience: null,
    goals: null,
    off_limits_topics: "",
    onboarding_status: "not_started",
    timezone: "Asia/Kolkata",
  };

  // Drafts: one being written, one approved and waiting, two already out.
  const drafts: Row[] = [];
  const versions: Row[] = [];
  const scheduled: Row[] = [];
  const metrics: Row[] = [];

  function addDraft(input: {
    network: "linkedin" | "x";
    title: string;
    status: string;
    texts: string[];
    created: Date;
  }) {
    const draftId = id();
    let currentId: string | null = null;
    input.texts.forEach((content, index) => {
      const versionId = id();
      currentId = versionId;
      versions.push({
        ...base(versionId, new Date(input.created.getTime() + index * 60_000)),
        draft_id: draftId,
        version: index + 1,
        content,
        author: index % 2 === 0 ? "agent" : "user",
        prompt_version: index % 2 === 0 ? "chat-v2" : null,
      });
    });
    drafts.push({
      ...base(draftId, input.created),
      network: input.network,
      title: input.title,
      status: input.status,
      current_version_id: currentId,
      conversation_id: null,
    });
    return { draftId, versionId: currentId ?? "" };
  }

  addDraft({
    network: "linkedin",
    title: "We stopped sending proposals as PDFs",
    status: "draft",
    created: at(-1, 6),
    texts: [
      "We stopped sending proposals as PDFs.\n\nNow every proposal is a 10-minute call where we build the scope together on screen.\n\nClose rate went from about 1 in 4 to 1 in 2. [Check this number before posting]\n\nThe PDF was never the problem. Nobody reads page 6.",
    ],
  });

  const waiting = addDraft({
    network: "x",
    title: "Your pricing page is lying to you",
    status: "scheduled",
    created: at(-2, 9),
    texts: [
      "Your pricing page is lying to you.",
      "Your pricing page is lying to you.\n\nOurs did for a year. We tested the button colour. We never asked anyone why they left.",
    ],
  });
  scheduled.push({
    ...base(id(), at(-1, 10)),
    draft_id: waiting.draftId,
    draft_version_id: waiting.versionId,
    network: "x",
    social_account_id: null,
    run_at: iso(at(2, 4)),
    status: "scheduled",
    approved_at: iso(at(-1, 10)),
    idempotency_key: id(),
    attempts: 0,
    claimed_at: null,
    published_at: null,
    external_post_id: null,
    external_url: null,
    error: null,
  });

  const published = [
    {
      network: "linkedin" as const,
      title: "We don't have a free plan",
      text: "We don't have a free plan.\n\nA customer asked me why today. So I told her: free users would get our worst support.",
      daysAgo: 6,
      numbers: { impressions: 4120, likes: 96, comments: 18, shares: 7 },
    },
    {
      network: "x" as const,
      title: "Late invoices are a follow-up problem",
      text: "Late invoices are rarely a client problem. They're a follow-up problem.",
      daysAgo: 4,
      numbers: { impressions: 1830, likes: 41, comments: 5, shares: 3 },
    },
  ];
  for (const item of published) {
    const post = addDraft({ network: item.network, title: item.title, status: "published", created: at(-item.daysAgo - 1, 8), texts: [item.text] });
    const scheduledId = id();
    const publishedAt = at(-item.daysAgo, 4);
    scheduled.push({
      ...base(scheduledId, at(-item.daysAgo - 1, 9)),
      draft_id: post.draftId,
      draft_version_id: post.versionId,
      network: item.network,
      social_account_id: null,
      run_at: iso(publishedAt),
      status: "published",
      approved_at: iso(at(-item.daysAgo - 1, 9)),
      idempotency_key: id(),
      attempts: 1,
      claimed_at: iso(publishedAt),
      published_at: iso(publishedAt),
      external_post_id: item.network === "x" ? "1871234567890123456" : "urn:li:share:7290000000000000000",
      external_url: item.network === "x" ? "https://x.com/i/status/1871234567890123456" : "https://www.linkedin.com/feed/update/urn:li:share:7290000000000000000/",
      error: null,
    });
    metrics.push({
      ...base(id(), at(-1, 2)),
      scheduled_post_id: scheduledId,
      captured_at: iso(at(-1, 2)),
      source: item.network === "x" ? "x_api" : "manual",
      ...item.numbers,
    });
  }

  const conversationId = id();
  const firstMessage = at(-1, 5);

  return {
    profiles: [profile],
    source_posts: [],
    voice_profiles: [],
    memories: [
      { ...base(id(), at(-3, 6)), content: "Prefers stories from client calls over industry news.", source: "user", archived_at: null, search: null },
      { ...base(id(), at(-2, 6)), content: "Never mention competitors by name.", source: "user", archived_at: null, search: null },
    ],
    conversations: [{ ...base(conversationId, firstMessage), title: "Post about proposals" }],
    messages: [
      {
        ...base(id(), firstMessage),
        conversation_id: conversationId,
        ui_message_id: "preview-user-1",
        role: "user",
        parts: [{ type: "text", text: "I want to post about how we changed our proposals." }],
        token_usage: null,
      },
      {
        ...base(id(), new Date(firstMessage.getTime() + 30_000)),
        conversation_id: conversationId,
        ui_message_id: "preview-assistant-1",
        role: "assistant",
        parts: [
          {
            type: "text",
            text: "Good topic. What actually changed, and what happened after? A number or a client's reaction will make it land.",
          },
        ],
        token_usage: null,
      },
    ],
    drafts,
    draft_versions: versions,
    scheduled_posts: scheduled,
    post_metrics: metrics,
    social_accounts: [
      {
        ...base(id(), at(-5, 6)),
        network: "linkedin",
        external_id: "preview-linkedin",
        display_name: "Preview User",
        scopes: "w_member_social",
        status: "active",
        expires_at: iso(at(50, 0)),
      },
    ],
    social_account_tokens: [],
    usage_events: [
      { ...base(id(), now), kind: "chat", model: "preview", input_tokens: 0, output_tokens: 0, cost_usd: 0 },
    ],
    weekly_reviews: [
      {
        ...base(id(), at(-1, 3)),
        week_start: lastMonday(),
        prompt_version: "weekly-review-v1",
        model: "preview",
        content: {
          summary:
            "A quieter week with one clear winner. P1 drew far more comments than usual, mostly from people who disagreed, which kept it in feeds for two days.",
          worked: [{ post: "P1", why: "A firm opinion in the first line, then one short story that backed it up." }],
          didntWork: [{ post: "P2", why: "The point came in the second sentence; most people never got there." }],
          ideas: [
            { idea: "Why we turn down projects under two weeks", why: "Same kind of firm opinion that worked for P1." },
            { idea: "The follow-up email we send on day 3", why: "P2 readers asked for it in the replies." },
            { idea: "What a client said after our first call", why: "Stories from calls are what you write best." },
          ],
        },
        facts: {
          weekStart: lastMonday(),
          posts: [
            { ref: "P1", network: "linkedin", title: "We don't have a free plan", publishedAt: iso(at(-6, 4)), impressions: 4120, likes: 96, comments: 18, shares: 7, engagementRate: 2.9 },
            { ref: "P2", network: "x", title: "Late invoices are a follow-up problem", publishedAt: iso(at(-4, 4)), impressions: 1830, likes: 41, comments: 5, shares: 3, engagementRate: 2.7 },
          ],
          totals: { posts: 2, withNumbers: 2, impressions: 5950, likes: 137, comments: 23, shares: 10 },
          previousWeek: { posts: 1, withNumbers: 1, impressions: 2100, likes: 40, comments: 6, shares: 2 },
        },
      },
    ],
  };
}

// One copy per server process, kept on globalThis: Next.js can load this module more than
// once (pages and route handlers are bundled separately), and each copy must see the same
// rows. On Vercel, separate server instances still have their own copies, so changes can
// reset now and then. resetPreviewStore puts the sample data back.
declare global {
  var ghostyPreviewTables: Tables | undefined;
}

export function previewTables(): Tables {
  globalThis.ghostyPreviewTables ??= sampleTables();
  return globalThis.ghostyPreviewTables;
}

export function resetPreviewStore() {
  globalThis.ghostyPreviewTables = sampleTables();
}
