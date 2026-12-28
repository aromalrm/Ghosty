# Turning on the real backend

Ghosty runs as a design preview (`UI_PREVIEW=1`) until these steps are done. Follow them in
order. Each key goes straight into Vercel (and your own `.env.local` if you run the app on
your computer). **Don't paste a key into a chat, an issue or a commit.**

Production URL used below: `https://ghosty-eight.vercel.app`. If you add a custom domain
later, repeat the URL steps with it.

## 1. Make the two random secrets

Run each command in Windows CMD and keep the line it prints.

```bat
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

That is `TOKEN_ENCRYPTION_KEY`. It encrypts the LinkedIn and X tokens in the database.
Never change it once accounts are connected: tokens saved with the old key can't be read,
and everyone has to reconnect.

```bat
node -e "console.log(require('crypto').randomBytes(24).toString('base64url'))"
```

That is `CRON_SECRET`. The scheduled publish and metrics jobs check it.

## 2. Supabase (project "Ghosty")

| Where in the Supabase dashboard | What to do |
|---|---|
| Project Settings → API Keys | Create a **secret** key. That is `SUPABASE_SECRET_KEY`. The URL and publishable key are already in Vercel. |
| Authentication → URL Configuration | Site URL: `https://ghosty-eight.vercel.app`. Redirect URLs: add `https://ghosty-eight.vercel.app/auth/callback` and `http://localhost:3000/auth/callback`. |
| Authentication → Sign In / Providers | Turn on **Allow anonymous sign-ins** while you test with the guest button. Turn it off before launch. |
| Authentication → Emails | Supabase's built-in email sends only a few emails an hour. Fine for testing; add your own SMTP before real users sign up. |

## 3. Claude

In the Claude Console, create an API key and add some credit. That is `ANTHROPIC_API_KEY`.

## 4. LinkedIn app (optional for drafting, needed to post)

1. On LinkedIn Developers, create an app. LinkedIn asks for a Company Page to link it to.
2. Products: add **Sign In with LinkedIn using OpenID Connect** and **Share on LinkedIn**.
3. Auth tab → Authorized redirect URLs: add
   `https://ghosty-eight.vercel.app/api/connect/linkedin/callback` and
   `http://localhost:3000/api/connect/linkedin/callback`.
4. The Client ID and Client Secret on the Auth tab are `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET`.

Ghosty asks for `openid profile w_member_social`.

## 5. X app (optional for drafting, needed to post)

1. In the X developer portal, create an app and set up **OAuth 2.0** as a **Web App**, with **Read and write** permission.
2. Callback URLs: add
   `https://ghosty-eight.vercel.app/api/connect/x/callback` and
   `http://localhost:3000/api/connect/x/callback`.
3. The OAuth 2.0 Client ID and Client Secret are `X_CLIENT_ID` and `X_CLIENT_SECRET`.
4. X charges per post. Add credit before posting for real.

Ghosty asks for `tweet.read tweet.write users.read offline.access`.

## 6. Put the keys in Vercel

Vercel → project **ghosty** → Settings → Environment Variables. Add each one for
**Production** and **Preview**, marked **Sensitive**:

| Name | From step |
|---|---|
| `SUPABASE_SECRET_KEY` | 2 |
| `ANTHROPIC_API_KEY` | 3 |
| `TOKEN_ENCRYPTION_KEY` | 1 |
| `CRON_SECRET` | 1 |
| `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET` | 4 |
| `X_CLIENT_ID`, `X_CLIENT_SECRET` | 5 |

Then:

- **Delete `UI_PREVIEW`.** While it is set, the app ignores every key above and shows sample data.
- Leave `PUBLISH_MODE` as `mock`. Approved posts then go through the mock publisher and nothing reaches a real account. Switching to `live` is a separate decision.
- Redeploy (Deployments → the latest one → Redeploy), because a new variable only reaches new deployments.

## 7. Check it

On your computer, with the same keys in `.env.local`:

```bat
pnpm check:env
```

It lists each key as ok, missing or wrong, without printing any value. Then tell Claude the
keys are in, and it will check the names on Vercel (never the values), run the evals, and
walk the live site: sign up, onboarding, a first draft, approve with the mock publisher, and
the scheduled jobs' first runs.

## Before launch (not needed for testing)

- Turn off the guest button: `GUEST_SIGN_IN_ENABLED` in `lib/constants.ts`, and anonymous sign-ins in Supabase.
- Set `CONTACT_EMAIL` in `lib/constants.ts` (shown on the privacy and terms pages).
- Check that LinkedIn still supports API version `202611` (`LINKEDIN_VERSION` in `lib/social/linkedin.ts`). LinkedIn retires a version about a year after release.
- Optional: turn on leaked-password protection in Supabase Auth settings (paid plans).
