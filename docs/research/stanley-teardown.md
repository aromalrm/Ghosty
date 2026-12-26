# Research: Stanley (getstanley.ai) teardown

> Background research only, gathered 26 December 2026 from getstanley.ai (how-it-works, FAQ, integrations, pricing, MCP docs) and launch posts.
> **`PROJECT.md` is the source of truth for scope.** Per `AGENTS.md`, do not copy Stanley's name, text, design or assets.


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
