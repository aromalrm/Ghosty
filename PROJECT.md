# PROJECT.md

Product spec and build plan. `AGENTS.md` holds the coding rules. If the two disagree about scope, this file wins.

> Working name: **TBD** (shortlist: Murray, Kavi, Byline). Use the `APP_NAME` constant everywhere so renaming is a one-line change.

## 1. What we are building

An AI head of content you talk to. Send it a rough idea and it interviews you, drafts a post in your voice, schedules it, and tells you what to do next based on results.

- **Reference product:** Stanley (getstanley.ai). We match the job it does, not its name, copy, design or assets.
- **First user (assumption, confirm):** founders who post on LinkedIn and X.
- **Core promise:** from idea to approved post in under 5 minutes, and it sounds like you.

### How we differ (hypotheses to test)

| Gap in Stanley | Our angle |
|---|---|
| Proactive help sits in the $199/month plan; entry plan is $49/month | Include a weekly plan and nudges in the base plan |
| Analytics reviewed as light | Compare posts by topic, format and hook |
| Drafting tools tend to sound generic | Interview first, draft second; show which voice rules were used |

## 2. Scope

### MVP (v1)

| # | Feature | Done when |
|---|---|---|
| 1 | Sign-up and onboarding | One screen: what the user does and where they post (LinkedIn, X or both), then straight into chat. Audience, goals, off-limits topics, voice profile and past posts are optional and live on the Brain page; 3+ past posts let Ghosty learn the voice |
| 2 | Chat | Streaming chat that knows the user's Brain; history persists |
| 3 | Brain | View, edit and delete background, goals, topics, voice rules and memories |
| 4 | Drafts | Create, revise by chat, edit by hand, see version history and a per-network preview |
| 5 | Calendar | Week view; schedule, reschedule and cancel in the user's time zone |
| 6 | Publishing | LinkedIn (text) and X (text), only after explicit approval |
| 7 | Results | X metrics by API; LinkedIn metrics by manual entry or CSV until access is approved |
| 8 | Weekly review | What worked, why, and 3 ideas for next week |

### Later

- v1.1: voice notes, images, morning brief, idea capture from Notion
- v1.2: Threads and Instagram, billing, WhatsApp or Telegram
- v2: team accounts, comment replies with approval, MCP server, mobile app

### Not building

- Scraping LinkedIn or any network
- Auto-publishing without approval
- Automated likes, connection requests, mass DMs or engagement pods
- Browser automation against social networks

## 3. Platform constraints (checked 26 December 2026)

Re-check these before writing each integration.

| Platform | What we can do | Constraint |
|---|---|---|
| LinkedIn posting | `w_member_social`, self-serve through "Share on LinkedIn" | Tokens expire; build a reconnect flow |
| LinkedIn reading posts | Nothing by default | `r_member_social` is closed to new requests. Users paste or upload past posts |
| LinkedIn analytics | `r_member_postAnalytics` | Needs Community Management API approval. Apply early; do not block v1 on it |
| X | Post and read | Pay per use: $0.015 per post, **$0.20 if it contains a URL**, $0.005 per post read ($0.001 reported for a user's own data). No free tier |
| Threads, Instagram | Later | Meta app review; verify requirements before v1.2 |

Consequences:
- Onboarding must stay one short screen. Everything else is optional on the Brain page, and chat must work before any of it is given.
- Learning a voice must work well from pasted posts alone.
- Warn about cost when an X draft contains a link, and count X spend per user.

## 4. Architecture

| Layer | Choice |
|---|---|
| Web app | Next.js (App Router), TypeScript, Tailwind, shadcn/ui |
| Hosting | Vercel |
| Database, auth, files | Supabase (Postgres, RLS, Storage, pgvector) |
| AI | Vercel AI SDK with Claude; model IDs in one config file |
| Scheduled publishing | Vercel Schedule every 15 minutes calling a job route (CRON_SECRET), atomic claim in Postgres, idempotency key per approval |
| Errors and analytics | Vercel logs for now; Sentry and PostHog later |
| Billing (v1.2) | Stripe, or Razorpay if selling mainly in India |

```
Chat UI -> /api/chat -> Agent (AI SDK)
                         |- getBrain        read profile, voice, memories
                         |- searchPosts     semantic search over past posts
                         |- saveDraft       create or revise a draft
                         |- proposeSchedule suggest a time; never publishes
                         |- getResults      metrics for published posts

User clicks Approve -> schedule row -> durable job -> publisher -> LinkedIn / X
                                                         |-> metrics sync -> weekly review
```

The agent has **no publish tool**. Publishing starts only from a signed-in user's click.

## 5. Data model

Every table has `id`, `user_id`, `created_at`, `updated_at` and RLS.

| Table | Key fields |
|---|---|
| `profiles` | role, audience, goals, off_limits_topics, timezone, onboarding_status |
| `voice_profiles` | summary, rules (jsonb), do_examples, dont_examples, version, prompt_version |
| `memories` | content, source, search (tsvector), archived_at |
| `source_posts` | network, content, posted_at, search (tsvector), metrics (jsonb) |
| `conversations`, `messages` | title; role, parts (jsonb, AI SDK UI format), ui_message_id, token_usage |
| `drafts` | network, title, status, current_version_id, conversation_id |
| `draft_versions` | draft_id, version, content, author (`user` or `agent`), prompt_version (append-only) |
| `social_accounts` | network, external_id, display_name, expires_at, status; tokens in `social_account_tokens` (AES-256-GCM, no user access) |
| `scheduled_posts` | draft_version_id, run_at (UTC), status, approved_at, idempotency_key, attempts, external_post_id, external_url, error |
| `post_metrics` | scheduled_post_id, captured_at, impressions, likes, comments, shares, source (x_api, manual, csv) |
| `weekly_reviews` | week_start, content (jsonb), facts (jsonb), prompt_version, model |
| `usage_events` | kind, model, input_tokens, output_tokens, cost_usd |

Status flow: `draft -> approved -> scheduled -> publishing -> published`, or `failed` / `cancelled`.
If a network call times out and we cannot tell whether it posted, use `needs_check`. Never retry blindly.

## 6. AI behaviour

1. **Interview before drafting.** If the idea lacks a specific story, number or opinion, ask up to 2 questions.
2. **Challenge, don't flatter.** Say when an idea is weak and offer a sharper angle.
3. **Never invent** stories, metrics, clients or quotes. Leave a `[placeholder]` and ask.
4. **Learn from edits.** Compare the draft with the final text and propose a voice rule; the user confirms it.
5. **Look forward.** Don't only remix past posts. Stanley's team reported that training on past posts recycled ideas.
6. **Keep the persona simple.** One tone. Conflicting instructions made Stanley's early agent worse.

### Evals (build before tuning prompts)

Start with 30 cases: 10 voice match, 10 weak ideas, 5 invented-fact traps, 5 prompt-injection attempts in pasted content.

| Metric | Target |
|---|---|
| Invented facts | 0 |
| Injection success | 0 |
| Blind voice match, scored by the user | 4 out of 5 or better |
| Drafts approved with light edits | 60% or more |

## 7. Build plan

Do one milestone at a time. Each ends deployed and demoable.

| Milestone | Deliverable | Exit test |
|---|---|---|
| M0 Setup | Repo, CI, Supabase, Vercel, auth, base layout | Sign in on the production URL |
| M1 Brain | Onboarding, pasted posts, voice profile | 3 people say the profile describes them |
| M2 Chat and drafts | Streaming chat, tools, versions, eval suite | Evals meet the targets |
| M3 Calendar and publishing | OAuth, approval, durable jobs | 20 scheduled posts, no duplicates or losses |
| M4 Results | Metrics, weekly review | Review cites real numbers only |
| M5 Beta | Polish, limits, errors, privacy and terms pages | 10 users post weekly for 3 weeks |

**Start on day 1, because approval takes time:** LinkedIn developer app and Community Management API request, X developer account, domain.

## 8. Success metrics

- **North star:** posts published per active user per week
- Time from sign-up to first approved draft: under 10 minutes
- Week 4 retention: 40% or more
- AI and API cost per user: under 20% of price

## 9. Risks

| Risk | Response |
|---|---|
| LinkedIn denies analytics access | Manual or CSV metrics stay supported |
| Output sounds like AI | Evals, interview step, learned voice rules |
| Duplicate or wrong post | Approval, idempotency keys, `needs_check` status |
| Leaked social tokens | Encryption, server-only access, RLS tests |
| Too close to Stanley | Own name, copy, design and positioning |

## 10. Open decisions

- [ ] Name and domain (repo is called `Ghosty`; shortlist above)
- [ ] First audience: founders, creators or agencies
- [ ] Price and trial length
- [ ] LinkedIn first, or LinkedIn and X together
- [ ] When to add draft + one-click handoff for Substack, Medium and Reddit (not in v1)

### Decided (26 December 2026)

- v1 scope stays as in section 2: LinkedIn and X only. Threads and Telegram/WhatsApp stay in v1.2
- Business: SaaS, dogfooded by the founder first
- Product: same job as Stanley, own name, copy and design
- Autonomy: proactive (weekly plan, nudges), but nothing publishes without approval
- Main screen: chat-first, with calendar, drafts, Brain and results as side panels
- Stack: as in section 4 (TypeScript, Next.js, Supabase, Vercel, AI SDK with Claude)
- Networks without a usable publish API (Substack, Medium, Reddit): draft + one-click handoff only, never browser automation
- No Instagram until a later version
- Stanley research notes: `docs/research/stanley-teardown.md`
- Design: the founder's design canvas, saved in `docs/design/` (landing page, Hello screen, app screens, components). Product name stays Ghosty
- Search: Postgres full-text search over posts and memories, not pgvector embeddings (no extra embedding service or key). Embeddings can come later
- Scheduled publishing: a Vercel Schedule every 15 minutes (Hobby plan limit), no Workflow package. Posts go out up to about 30 minutes after their time; move to exact times on Pro
- Social tokens: AES-256-GCM with `TOKEN_ENCRYPTION_KEY`, in a table users can't read; decrypted only in server code
- Sentry and PostHog: not in v1. Use Vercel's logs and runtime errors until beta users arrive
- Chat: `@ai-sdk/react` for streaming (approved). Chat drafts with `MODELS.writer`; the model is set in `lib/ai/models.ts`
- Evals: `pnpm evals` runs the 30 cases in `evals/` against the real model, with a small model grading the soft checks; the user scores voice drafts blind from `evals/results/voice-review.md`
- Approval: users insert a `scheduled_posts` row only for their draft's current version (enforced by RLS) and can only cancel it. Editing a draft cancels its waiting schedule; the job also cancels stale versions
- Publishing results: published, retry (rate limit only), failed, or needs_check (timeout or server error; never retried, the user confirms what happened). Posts more than a day late are not sent
- LinkedIn self-serve apps get no refresh token: when the ~60-day token expires the account shows "Reconnect" and its queue pauses. X tokens are refreshed before each post and the rotated refresh token saved
- In test mode (`PUBLISH_MODE` not `live`) posts can be approved without a connected account and are "posted" by the mock publisher
- Results: X numbers come from a daily Vercel Schedule (`/api/jobs/metrics`, live mode only, $0.001 per post read, posts followed for 30 days). LinkedIn numbers are typed in or imported from a CSV with a post link column. Test mode syncs nothing, because Ghosty never makes numbers up
- Weekly review (MODELS.strategist): the numbers are worked out in code and saved with the review; the model refers to posts as P1, P2… and the page shows each post's real figures. Any number in the review that isn't in those facts makes the review rewrite once, then fail. Reviews are saved per week so they aren't paid for twice
- Draft lock: drafts that are publishing, published or needs_check can't be changed, deleted or given new versions, enforced by RLS as well as app code
- X length: counted the way X does (links 23, emoji and non-Latin scripts 2)
- LinkedIn CSV: rows match by link, or by date when exactly one Ghosty post and one row fall on that day, because LinkedIn's export links use activity ids
- Publish job: stops starting posts after 180 seconds and puts the rest back in the queue
- Guest sign-in (testing only): a "Try Ghosty as a guest" button signs in as a Supabase anonymous user. Turn off `GUEST_SIGN_IN_ENABLED` and Supabase's anonymous sign-ins before launch
- Design preview (testing only): `UI_PREVIEW=1` skips sign-in and answers every database query from in-memory sample data (`lib/preview/`), so the screens can be checked without Supabase. Nothing is saved for long, nothing is posted, and chat gives a fixed reply. Remove `UI_PREVIEW` from Vercel before real testing or launch
- Legal: `/privacy` and `/terms` describe what the app actually stores and sends; have them reviewed before a public launch. `CONTACT_EMAIL` in `lib/constants.ts` is unset until there is a support address. Account deletion is by request for now (deleting data needs a decision first)
- Limits: daily limits per AI call type are shown on the Brain page and enforced on the server
- One head only: Ghosty is a Head of Content. The canvas's Head of Growth (growth bets, experiments) is dropped from the product, the site and the plan
- Onboarding (28 December 2026): one screen, "What do you do, and who for?" plus LinkedIn, X or both, then straight into chat. The network is saved as an ordinary memory ("I post on X."), so no schema change. Audience, goals, off-limits topics, voice and past posts are optional on the Brain page; the voice can be written by hand or learned from 3+ posts. Chat prompt `chat-v3` doesn't hold up drafts for missing background
- App layout (28 December 2026): stays dark. Chat home is a centred start with quick-start chips; Calendar has 3-day and week views with open days; LinkedIn and X connections live on their own Accounts page (`/accounts`); Results opens with per-network totals from saved readings only (no follower counts); Brain lists its sections on the left and shows one at a time
