# Design

`canvas/` holds the founder's design canvas, exported on 26 December 2026.
Each `.dc.html` file is one artboard; `canvas.json` gives their names and order. Build
screens from these files, and keep the copy, sizes and colours.

| Artboard | File | Built in |
|---|---|---|
| Website | `Main.dc.html` | `app/page.tsx`, `features/landing/` |
| 1 Hello | `Onboarding.dc.html` | `app/hello/page.tsx` |
| Components | `Components.dc.html` | `app/globals.css`, `components/ui/`, `components/brand/` |
| 2 Today, 3 New, 4 Draft, 5 Schedule | `Home`, `New`, `Draft`, `Schedule` | M2 and M3 |
| 6 Queue, 9 Review | `Status`, `Insights` | M3 and M4 |
| 10 Rituals | `Rituals` | v1.1 (morning brief) |

Ghosty has one head, the Head of Content. The canvas also drew a Head of Growth; that is
dropped. Its own artboards (7 Growth bet, 8 Set it up) were removed from this folder, and
when building from the others, leave out every Growth part: the Growth tab and card on
Today, Test on New, trend alerts on Rituals, the orange mascot, and on the website the
Growth section, nav link and two-heads wording. The built landing page has new copy there.

Images in the artboards point at `/_blob/...` uploads. The Content mascot
(`/_blob/feed05b48e774f8e64dcd2dea47713a9`, a blue chat bubble) has been replaced by a
ghost in the logo's shape: see `components/brand/mascot.tsx`.
The other upload, `/_blob/7f93b27355f02bf4f462d2e9717d08cf`, was the Growth mascot.

The website artboard names the product "Ghostly"; the product name is Ghosty (see
`PROJECT.md`, section 10).
