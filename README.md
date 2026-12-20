# Albastini Website

The official website for **Albastini**, the Tanzanian card game you can play two ways:
with the physical cards around a table, or on the Albastini app.

**INGIA UWANJANI TUCHEZE.**

## Two ways to play

The homepage includes an animated deck section at `/#cards`. The dedicated shop at
`/shop` shows the product gallery, published availability, price and an Instagram
contact link. The admin panel remains at `/admin`. The phase documents in
`docs/` cover the earlier design and asset history.

Genuine source originals live untouched in `assets-source/` (not bundled), with
derivative steps documented next to them.

Ground rules for anyone editing this repo:

- **Never invent data.** No placeholder winners, stats, prices, dates or product specs.
  If something isn't verified, leave it out; the UI has neutral empty states.
- **One theme.** No light/dark mode. Colours come only from the logo: blue, yellow,
  red, green, black, white (and tints of them).
- **Official assets only.** Don't redraw, regenerate or "improve" the logo, cards,
  packaging or app screenshots.
- **Lovable sync.** This repo syncs with Lovable. Don't force-push or rewrite pushed
  history (see `AGENTS.md`).

## Stack

React 19 + TypeScript, TanStack Start (SSR) + TanStack Router, Vite, Tailwind v4.
Deployed on Vercel.

```bash
npm ci
npm run dev      # local dev server
npm run build    # production build (set VITE_SITE_URL=https://… once the domain is verified)
npx tsc --noEmit # type-check
npm run lint
```

## Editing the site

| Change | Where to edit |
|---|---|
| Safari Edition page and gallery | `src/shop.html`, `public/two-ways/shop.css` and `public/two-ways/shop.js` |
| Sections, English and Swahili captions, app downloads and social links | `src/two-ways.html` |
| Visuals and motion | `public/two-ways/screen.css`, `main.js` and `reveal.js` |
| Mobile layout and swipe controls | `public/two-ways/mobile.css` and `mobile.js` |
| Approved images | `public/two-ways/assets/` |
| Published winners, tournaments, product details and tutorial videos | Admin panel. The public page reads published records via `public/two-ways/content.js`. |
| Fallback schedule, prize amounts and countdown | `public/two-ways/tournament.js` and the initial markup in `src/two-ways.html` |

The homepage and shop are served through `src/home.server.ts`. Keep its links and assets
root-relative. Check `/#social` on desktop and mobile after changing a card.
The three social destinations should stay the same across languages while
the tutorial in `/#how-to-play` switches languages.

## Deploying on Vercel

1. Import the GitHub repo in Vercel. `vercel.json` pins `npm ci` + `npm run build`
   (the repo also contains `bun.lock`; the tested path is npm).
2. No framework preset needed: the build emits Vercel Build Output API v3
   (`.vercel/output`, Node 22 server function + static assets).
3. After the first production deploy, set **`VITE_SITE_URL`** (Production) to the real
   public URL (e.g. `https://<project>.vercel.app`, or a custom domain later) and
   redeploy. That enables canonical, `og:url`, `sitemap.xml` and Organization/WebSite
   JSON-LD. Never guess it. See `.env.example`.
4. Preview deployments are not indexed by Vercel by default; canonical/sitemap only
   ever point at `VITE_SITE_URL`.
