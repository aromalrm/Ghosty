# Design

`canvas/` holds the founder's design canvas ("Two heads"), exported on 26 December 2026.
Each `.dc.html` file is one artboard; `canvas.json` gives their names and order. Build
screens from these files, and keep the copy, sizes and colours.

| Artboard | File | Built in |
|---|---|---|
| Website | `Main.dc.html` | `app/page.tsx`, `features/landing/` |
| 1 Hello | `Onboarding.dc.html` | `app/hello/page.tsx` |
| Components | `Components.dc.html` | `app/globals.css`, `components/ui/`, `components/brand/` |
| 2 Today, 3 New, 4 Draft, 5 Schedule | `Home`, `New`, `Draft`, `Schedule` | M2 and M3 |
| 6 Queue, 9 Review | `Status`, `Insights` | M3 and M4 |
| 7 Growth bet, 8 Set it up, 10 Rituals | `Growth`, `Experiment`, `Rituals` | Head of Growth, after M4 |

Images in the artboards point at `/_blob/...` uploads. They are the two mascots, saved
unchanged in `public/mascots/`:

- `/_blob/feed05b48e774f8e64dcd2dea47713a9` is `public/mascots/content.svg`
- `/_blob/7f93b27355f02bf4f462d2e9717d08cf` is `public/mascots/growth.svg`

The website artboard names the product "Ghostly"; the product name is Ghosty (see
`PROJECT.md`, section 10).
