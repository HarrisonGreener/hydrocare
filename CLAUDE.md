# Hydrocare website

Static Astro site. Preview: https://harrisongreener.github.io/hydrocare/ (branch `gh-pages`, noindex while `preview` is true in `src/data/site.json`).

## Where things are
- Page text: `src/data/pages.json`, articles `posts.json` and `lifestyle.json`, guides `guides.js`, towns `areas.js`, projects `projects.json`. Read one entry with a small node command; don't open these files whole.
- Most pages come from `src/pages/[slug].astro`. Shared styles: `src/styles/site.css`.
- Planner: `src/pages/build-your-pool.astro` (controls), `src/scripts/planner-shapes.js` (options, sizes, link codes), `planner-scene.js` (3D), `planner-tub.js` (hot tubs), `planner-ar.js` (phone camera).
- Photo descriptions: `src/data/photo-alts.json`, filled in at build.
- Link pictures (what shows when a link is texted): `tools/share.mjs` makes one per page at build from the page's photo. The home one uses `tools/share-home.png`.
- Old addresses must keep working: add a redirect in `astro.config.mjs` for any page removed or renamed.

## Build, check, publish
1. `npx astro build`, then `node tools/pages.mjs` (makes `preview/` with the /hydrocare base), then `node tools/check.mjs`.
2. Commit as the repository owner only. No co-author or generated-with lines.
3. Publishing means pushing `main`, then `preview/` to `gh-pages`.

## Rules
- Dark look, big photos, bold Raleway, brand colours. No small labels above headings, no breadcrumbs, no full stop after a heading unless it has a comma.
- Slow, quiet fades only. Plain, factual copy with no puns or forced jokes, town pages included. Never invent reviews, prices or facts.
- Planner: no prices, always show "For visualisation only…", load 3D only after Start.
- Links in the planner carry the design. Add new parts to the end of `parts` in `planner-shapes.js` so old links still open.

## Phones
- `node ../workshop/phone.mjs 390` (or 360) measures every built page: leftover single words, text off the side, tiny buttons. The skip link and hidden headings it lists are fine. Then look at pictures too: the script misses overlaps and tints.
- `tie` in `astro.config.mjs` joins the last two short words of a line at build, so it does not show in the dev server.

## Working cheaply
- One job per session. Start a new one when the job changes.
- Search for the lines needed and read only those. Keep command output short.
- Check a batch of changes once, with one contact sheet of small screenshots, not a picture per change.
- Run the full link check and accessibility check once, before publishing.
