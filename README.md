# Ghosty

An AI head of content you talk to. Scope and plan: [`PROJECT.md`](PROJECT.md). Coding rules: [`AGENTS.md`](AGENTS.md).

## Set up (Windows CMD)

Needs Node 22.18 or later and pnpm.

```bat
pnpm install
copy .env.example .env.local
```

Fill in `.env.local` from Supabase: Project Settings, API Keys.

Link the Supabase CLI to the project once, then apply migrations and regenerate types:

```bat
pnpm exec supabase login
pnpm exec supabase link --project-ref YOUR_PROJECT_REF
pnpm db:push
pnpm db:types
```

## Everyday commands

```bat
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e
pnpm evals
```

- `pnpm test` runs unit tests, plus the two-user RLS test when `.env.local` has the Supabase keys. Without them the RLS test is skipped, not passed.
- `pnpm test:e2e` starts the dev server and runs the browser tests at desktop and phone sizes. The first time, run `pnpm exec playwright install chromium`.
- `pnpm evals` is a placeholder until M2 and scores nothing.

## Supabase Auth settings

In the Supabase dashboard (Authentication, URL Configuration), set:

- Site URL: the production URL
- Redirect URLs: `https://YOUR_DOMAIN/auth/callback` and `http://localhost:3000/auth/callback`
