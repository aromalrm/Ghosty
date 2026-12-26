# Ghosty — Product & System Spec (v0.1, draft)

> Status: **Draft for interview.** Sections marked `ASSUMPTION` are my guesses until you answer the questions in §9.
> Reference product: **getstanley.ai** ("Stanley — AI Head of Content", by Stan). Research date: 2026-12-26.

---

## 1. One-liner

**Ghosty is an AI Head of Content (and later Head of Growth)**: it learns who you are and how you write, finds what's worth posting inside your real week, drafts in your voice, schedules across channels, measures what worked, and feeds that into next week's plan.

It owns the **whole loop**, not one step. That is what separates it from a writing tool (Jasper, ChatGPT) or a scheduler (Buffer, Typefully).

```
Capture → Draft → Approve → Schedule/Publish → Measure → Learn → (back to Capture)
```

---

## 2. Reference teardown: Stanley (getstanley.ai)

### 2.1 What it is
| Aspect | Stanley |
|---|---|
| Positioning | "AI Head of Content" that grows your following |
| Core user | Operating founders, consultants, coaches, agency owners, pros, creators; mostly <2,500 followers at start |
| Core promise | "From voice note to published post." Posts you'd put your name on, without content becoming a second job |
| Primary UI | One chat box: **"Ask Stanley — What's on your mind?"** |
| Moat claim | Trained on "thousands of viral posts" + real ghostwriter frameworks (hooks, threads, structure) |

### 2.2 Feature map
| Module | What it does |
|---|---|
| **Ask Stanley** (chat) | Type, attach a file or send a voice note. Replies with ideas, drafts, schedule, analytics |
| **The Brain** (knowledge base) | Profile, writing instructions, strategy, topics, files, photos, sources. Every draft starts here. Also holds guardrails (confidential topics, people not to mention, claims to check) |
| **Voice learning** | From (1) past published posts, (2) voice notes / text you send, (3) the Brain, (4) **your edits to drafts** |
| **Draft** | In-feed preview under your name. Revise by replying. Tag, copy, regenerate, add image, read aloud |
| **Calendar** | 3-day / week / month views. Tags by topic (teach / story / pitch balance). Flags drafts awaiting review |
| **Schedule / publish** | Official APIs (no browser extension). Nothing goes out without approval. "Next open slot" logic |
| **Insights** | Followers, daily delta, posting streak, 1-year impressions heatmap, best posts with **Redraft** button, best-time-to-post |
| **Rituals** (scheduled workflows) | Morning brief, evening recap, weekly strategy review, "Granola → posts", "Kit newsletter → X", "Reels → Threads", "Schedule Ready Posts" each morning |
| **Proactive mode** | Trend scouting, unprompted check-ins with ideas, "conversations worth joining" (reply suggestions) |
| **Auto-DMs** | X: DM everyone who replies (optional keyword). IG: keyword comment → DM. LinkedIn: manual only |
| **Engagement** | Reply to comments with approval (X, IG) |
| **Multi-surface** | Web app, iPhone app, iMessage, WhatsApp, Telegram, **MCP server** (use inside ChatGPT/Claude) |

### 2.3 Channels & integrations
| Group | Integrations |
|---|---|
| Publish to | LinkedIn, X, Threads, Instagram (all plans). Substack (drafts, via Chrome extension). YouTube (insights only) |
| Sources (where ideas live) | Gmail, Google Drive, Google Calendar, Slack, Notion, GitHub, call recorders (Granola, Fathom, Fireflies, Circleback), Wispr Flow, Kit |
| Surfaces | Web, iOS, iMessage, WhatsApp, Telegram, MCP |

### 2.4 Idea-selection logic (important — this is the "taste")
1. What happened in your business **this week** (customer question, changed decision, mistake + cost, surprising number)
2. What you know deeply / believe / your history
3. Only then: trends in your niche

### 2.5 Autonomy & safety model
- **Human-in-the-loop on publish, always.** Drafts and recommendations are autonomous; publishing needs approval.
- Scheduling is reversible; publishing live / DMs / deletes need explicit intent.
- MCP connections default to **no publish permission**.

### 2.6 Pricing (for reference)
| Plan | Price | Key difference |
|---|---|---|
| Intern | $49/mo | Reactive: drafts on request, morning brief, 3 workflows |
| Locked In | $199/mo | Proactive: unprompted trends, conversations to join, unlimited workflows, weekly review |
| VIP | $1,000/mo | + human strategist tunes it |
| Done For You | $3,000+/mo | + pro human writer |

All plans: 14-day trial, 4 networks, calendar, Brain. **Tiering is on autonomy, not on seats or post count.**

---

## 3. What we're building (ASSUMPTION — confirm in §9)

### 3.1 Product thesis
Same loop as Stanley, with a sharper wedge. Candidate wedges (pick one in §9):
| # | Wedge | Why it could win |
|---|---|---|
| A | **B2B founder-led growth** (Head of Growth, not just content): content + engagement + inbound → pipeline | Stanley optimises for followers; founders care about pipeline |
| B | **Company / team account**, not personal brand (multiple voices, approvals, brand guidelines) | Stanley is single-person |
| C | **GTM-engineer-native**: content tied to CRM / Clay / Apollo signals (who engaged → enrich → outreach) | Closes the loop from post → lead |
| D | Straight Stanley-style clone for personal brands, executed better | Fastest to build, least differentiated |

### 3.2 MVP scope (proposed)
| In MVP | Later |
|---|---|
| Chat-first workspace ("Ask Ghosty") with text + voice note | iMessage / WhatsApp / Telegram surfaces |
| Brain: profile, voice, topics, guardrails, file/URL sources | Gmail / Slack / Drive / call-recorder sources |
| Voice learning from imported past posts + edit diffs | Fine-tuned / proprietary voice model |
| Drafts for **LinkedIn + X** with in-feed preview | Threads, IG, Substack, blog/SEO, newsletter |
| Calendar (week/month), approve → schedule | Auto-DMs, comment replies |
| Publish via official APIs | Engagement suggestions ("conversations worth joining") |
| Basic insights: impressions, followers, best posts, Redraft | Heatmaps, weekly strategy review |
| 2 rituals: morning brief, weekly plan | Custom workflow builder |
| — | MCP server, mobile app, teams, billing tiers |

### 3.3 Non-goals (v1)
- No auto-publish without approval.
- No LinkedIn automation inside the user's session (no extensions, no mass DMs/comments).
- No video generation.

---

## 4. System design

### 4.1 High-level architecture
```
                     ┌───────────────────────────── Surfaces ─────────────────────────────┐
                     │  Web app (Next.js)   Mobile (later)   iMessage/WA (later)   MCP    │
                     └──────────────┬──────────────────────────────────────────┬──────────┘
                                    │ HTTPS / streaming                         │
                     ┌──────────────▼──────────────────────────────────────────▼──────────┐
                     │                     API layer (Next.js route handlers)              │
                     │   auth · workspaces · brain CRUD · drafts · calendar · webhooks      │
                     └──────┬───────────────┬───────────────┬────────────────┬─────────────┘
                            │               │               │                │
               ┌────────────▼───┐  ┌────────▼────────┐ ┌────▼───────────┐ ┌──▼─────────────┐
               │  Agent runtime │  │ Durable workflows│ │  Scheduler     │ │ Integrations   │
               │  (orchestrator │  │ (ingest, rituals,│ │ (publish at T, │ │ OAuth + token  │
               │  + sub-agents) │  │  analytics sync) │ │  rituals cron) │ │ vault, webhooks│
               └───────┬────────┘  └────────┬─────────┘ └────┬───────────┘ └──┬─────────────┘
                       │                    │                │                │
        ┌──────────────▼────────────────────▼────────────────▼────────────────▼──────────────┐
        │  Data: Postgres (+ pgvector) · Object storage (audio, images, files) · Cache       │
        └───────────────────────────────────────┬────────────────────────────────────────────┘
                                                │
                       ┌────────────────────────▼─────────────────────────┐
                       │  LLM gateway (routing, fallbacks, cost, logging) │
                       │  + STT (voice notes) + web search/trends + image │
                       └──────────────────────────────────────────────────┘
```

### 4.2 Agent design
One **orchestrator** ("Ghosty") the user talks to, which calls specialised sub-agents as tools.

| Agent | Job | Inputs | Output |
|---|---|---|---|
| **Orchestrator** | Understand intent, route, keep conversation state | Chat, Brain summary | Tool calls, replies |
| **Interviewer** | Onboarding + fills Brain gaps with questions | Profile, past posts | Brain updates |
| **Miner** | Find post-worthy moments in sources (notes, calls, Slack) | New source items | Idea cards w/ evidence |
| **Scout** | Trends, outliers, conversations worth joining in your niche | Topics, competitors, search | Trend cards |
| **Strategist** | Pillars, mix (teach/story/pitch), cadence, weekly plan | Brain, insights | Plan + calendar slots |
| **Writer** | Draft per channel in user's voice | Idea, voice profile, examples, channel rules | Draft variants |
| **Editor / Critic** | Score hook, voice-match, clarity, claims, guardrails; request rewrite | Draft, Brain | Score + revised draft |
| **Analyst** | Pull metrics, explain why posts worked, feed learnings back | Post metrics | Insights, Brain "learnings" |

**Voice model (v1 = retrieval + few-shot, not fine-tuning):**
1. Import past posts → embed → store with engagement metrics.
2. Extract a **Voice Profile** (structured JSON: sentence length, hook patterns, formatting, vocabulary, taboo phrases, POV, emoji use).
3. At draft time: retrieve top-k similar **high-performing** own posts + Voice Profile + Brain facts → Writer.
4. Every user edit stored as `(draft_before, draft_after)` → periodically distilled into Voice Profile rules ("never says 'leverage'", "opens with a number").
5. Later: fine-tune / preference-tune on accumulated edit pairs.

### 4.3 Core flows
| Flow | Steps |
|---|---|
| **Onboarding** | Sign up → connect LinkedIn/X → import last ~100 posts → Interviewer asks 5–8 questions → Voice Profile + Brain v1 → first 3 drafts |
| **Capture → draft** | Voice note → STT → Orchestrator → Miner/Writer → Critic loop (max 2) → preview in chat |
| **Revise** | User replies "tighter, new hook" → Writer revises → diff stored for voice learning |
| **Schedule** | Approve → pick slot / next open slot → `scheduled_post` row → scheduler fires → publish API → store external id |
| **Measure** | Workflow polls platform metrics at T+1h, +24h, +7d → `metric_snapshot` → Analyst updates learnings |
| **Rituals** | Cron per workspace timezone → workflow runs (e.g. morning brief: Scout + Miner → 3 idea cards → notify) |

### 4.4 Data model (first cut)
| Table | Key fields |
|---|---|
| `workspace` | id, name, plan, timezone |
| `user` / `membership` | role (owner, editor, approver) |
| `persona` | workspace_id, name (the voice: founder / company) |
| `brain_entry` | persona_id, type (profile, instruction, strategy, topic, guardrail, learning), content, source |
| `source` | type (url, file, notion, gmail, call), status, last_synced |
| `chunk` | source_id, text, embedding (vector), metadata |
| `voice_profile` | persona_id, json rules, version |
| `past_post` | persona_id, channel, text, published_at, metrics, embedding |
| `idea` | persona_id, origin (miner/scout/user), summary, evidence refs, status |
| `draft` | idea_id, channel, body, version, critic_scores, status (draft/ready/approved) |
| `edit_event` | draft_id, before, after, user_id (training signal) |
| `channel_connection` | provider, encrypted tokens, scopes, expiry |
| `scheduled_post` | draft_id, connection_id, run_at, status, external_post_id, error |
| `metric_snapshot` | scheduled_post_id, taken_at, impressions, likes, comments, reposts, followers_delta |
| `ritual` | persona_id, type, cron, config, enabled |
| `agent_run` | type, input, output, tokens, cost, latency, trace_id |
| `conversation` / `message` | chat history, attachments |

Multi-tenancy: every row keyed by `workspace_id`, enforced with Postgres Row-Level Security.

---

## 5. Recommended tech stack

### 5.1 Recommendation (TypeScript, one repo, ship fast)
| Layer | Pick | Why |
|---|---|---|
| App framework | **Next.js (App Router) + TypeScript** | One codebase for UI + API, streaming chat built in |
| UI | **Tailwind + shadcn/ui**, Framer Motion | Fast, tasteful, easy to make it look premium |
| Hosting | **Vercel** | Zero-ops, preview deploys, Fluid Compute for long agent calls |
| DB / auth / storage | **Supabase** (Postgres + pgvector + Auth + Storage + RLS) | One service for relational + vector + files; RLS for tenancy |
| LLM SDK | **Vercel AI SDK 7** | Streaming, tool calling, structured output, provider-agnostic |
| LLM routing | **Vercel AI Gateway** | Fallbacks, cost tracking, swap models without code changes |
| Models | Claude **Opus** for strategy/critic, **Sonnet** for drafting, **Haiku** for classify/extract | Claude is strongest at voice-faithful writing; tiered for cost |
| Durable jobs | **Vercel Workflow** (alt: Inngest / Trigger.dev) | Ingestion, rituals, publish-at-T and metric polling must survive retries/crashes |
| Scheduling | **Vercel Schedules** (cron per ritual) | Morning brief, weekly review, metric sync |
| Speech-to-text | OpenAI Whisper / Deepgram via gateway | Voice notes |
| Web / trend research | **Exa** API (+ X search for trends) | Semantic search for niche trends and outliers |
| URL / doc ingestion | Firecrawl or Exa contents | Clean markdown from sites |
| Social APIs | LinkedIn Posts API (Community Mgmt), X API v2, Meta Graph (Threads/IG later) | Official only — account safety |
| Evals / tracing | Langfuse or Braintrust + Vercel observability | Voice-match + hook-quality evals per prompt change |
| Product analytics | PostHog | Funnels, retention, feature flags |
| Billing (later) | Stripe | Tiered on autonomy like Stanley |
| Agent framework option | **eve** (Vercel, durable agents) — evaluate in M0 vs hand-rolled AI SDK + Workflow | Gives sessions, tools, schedules, channels out of the box |

### 5.2 Alternative (if you prefer Python for AI)
| Layer | Pick |
|---|---|
| Frontend | Next.js on Vercel |
| Backend | FastAPI (Python) |
| Agents | LangGraph or Pydantic AI |
| Jobs | Temporal or Celery + Redis |
| DB | Supabase Postgres + pgvector |

**My recommendation: 5.1.** One language, one deploy, fewer moving parts for a small team; Python only pays off if we fine-tune models in-house early.

---

## 6. Key risks & constraints
| Risk | Impact | Mitigation |
|---|---|---|
| **LinkedIn API access** — personal posting needs an approved app; analytics for personal profiles is limited | Blocks core channel | Apply for LinkedIn Community Management / Marketing access in week 1; fallback: copy-to-clipboard + manual post + manual metrics |
| **X API cost** — paid tiers for posting volume / read access | Unit economics | Start on Basic tier, cache reads, cap polling frequency |
| Voice fidelity ("sounds like AI") | Churn | Retrieval of own top posts, edit-diff learning, Critic agent, banned-phrase list, evals |
| Hallucinated claims / numbers | Reputation | Critic flags unverifiable claims; drafts cite Brain/source evidence |
| LLM cost per user | Margin | Tiered models, caching, cap proactive runs per plan |
| Token security (OAuth) | Breach | Encrypt at rest (Supabase Vault / KMS), least scopes, rotation |

---

## 7. Milestones (proposed)
| M | Goal | Done when |
|---|---|---|
| M0 | Spike (1 wk) | Paste 20 posts → Voice Profile → 5 drafts that you'd actually post. Pick eve vs AI SDK+Workflow |
| M1 | Brain + chat drafting | Onboarding, Brain UI, chat with voice notes, LinkedIn + X drafts with preview |
| M2 | Calendar + publish | Approve → schedule → published via API, calendar views |
| M3 | Measure + learn | Metrics sync, Insights page, best posts + Redraft, edit-diff voice learning |
| M4 | Proactive | Morning brief, weekly plan, Scout trends, Miner on 1–2 sources (Notion, call recorder) |
| M5 | Growth layer | Wedge-specific (pipeline/CRM loop, teams, or more channels), billing |

---

## 8. Notes / things I noticed
- **getcandy.ai could not be loaded** (domain doesn't resolve), and searches for it only return **Candy.ai**, an unrelated AI-companion app. This spec uses **getstanley.ai** as the reference, per your correction.
- The repo name **"Ghosty"** fits well (ghostwriter). Is that the product name?
- Stanley is built by **Stan** (creator platform, large distribution). We won't have that distribution, so the **wedge (§3.1) matters more than feature parity**.
- Stanley's pricing tiers on **autonomy** (reactive → proactive → human-assisted). Worth copying as a model.
- Stanley ships an **MCP server** so users can drive it from ChatGPT/Claude. Cheap to add later and a good distribution channel.

---

## 9. Interview — please answer inline

> Short answers are fine. Skip any you don't care about and I'll use the default in brackets.

### A. Vision & wedge
1. In one sentence, what is Ghosty for you: a **Stanley clone**, or a Stanley-like product with a specific twist? Which wedge from §3.1 (A/B/C/D or other)? [default: A — founder-led B2B growth]
2. "Head of Growth" vs "Head of Content": does growth mean more than posting (engagement, inbound leads, outreach, SEO, ads)? Which of these are in scope?
3. Who is the **first user**? You yourself (dogfood), a specific client, or a market segment?
4. What's the success metric you care about for users: followers, impressions, inbound DMs, meetings booked, pipeline $?
5. Is this a **product to sell** (SaaS), an **internal tool**, or a **portfolio/demo** piece?

### B. Users & accounts
6. Personal brand (one founder voice), company page, or both? Multiple voices per workspace?
7. Teams with approval flows (writer → approver) in v1, or single user?
8. Will a human strategist/writer ever be in the loop (like Stanley VIP / Done For You)?

### C. Channels & sources
9. Rank channels for v1: LinkedIn, X, Threads, Instagram, blog/SEO, newsletter (Substack/Beehiiv/Kit), Reddit. [default: LinkedIn + X]
10. Which **sources** matter most for idea mining: Notion, Slack, Gmail, Google Drive, call recorder (Granola/Fathom/Fireflies), GitHub, CRM (HubSpot), Clay/Apollo?
11. Do you already have LinkedIn and X developer apps / API access? (This is the biggest external blocker.)

### D. Autonomy & control
12. Always approve before publish (Stanley model), or allow auto-publish for "trusted" content types?
13. How proactive should it be by default: wait to be asked, daily morning brief, or constant check-ins?
14. Auto-DMs / comment replies: wanted, or out of scope for ethics/account-safety reasons?

### E. Voice & content taste
15. Share 3–5 posts (yours or others') you consider **great**, and 2–3 you consider **AI slop**. This is the best input I can get for the Writer/Critic.
16. Any hard style rules? (No emojis, no hashtags, no "Here's the thing:", no em-dashes, max length, line-break style.)
17. Should drafts lean "viral-optimised" (hooks, frameworks) or "authentic/thoughtful" (fewer tricks)?

### F. Product & UI taste
18. Chat-first (single "What's on your mind?" box like Stanley) or dashboard-first (calendar + pipeline view)? [default: chat-first with calendar side panel]
19. 2–3 apps whose **look & feel** you love (e.g. Linear, Granola, Notion, Arc, Superhuman, Raycast, Cursor)?
20. Light, dark, or both? Any brand colours / font / logo yet?
21. Web only for v1, or do you want mobile / iMessage / WhatsApp early (voice note capture is Stanley's killer path)?

### G. Tech & constraints
22. OK with the recommended stack (§5.1: Next.js + Supabase + Vercel + AI SDK + Claude)? Any must-use or must-avoid tools?
23. You have Supabase, Vercel, Notion, Exa, Clay and Apollo connected here. Should I use your existing **Supabase / Vercel accounts** for this project?
24. Team: solo builder (you + me), or other engineers? Your comfort level with TypeScript vs Python?
25. Timeline and budget: when do you want a usable v1, and a rough monthly cap for LLM + API spend during build?
26. Any data/privacy requirements (EU hosting, SOC 2, no training on customer data)?

### H. Business (only if selling)
27. Pricing idea: copy Stanley's autonomy tiers ($49 / $199 / human-assisted), or something else?
28. Name: is **Ghosty** the product name? Domain secured?

---

## 10. Next steps
1. You answer §9 (inline in this file, or in chat).
2. I update this spec to v0.2: lock wedge, MVP scope, stack, and UI direction.
3. M0 spike: voice-profile + draft quality test on your real posts before any UI work.
