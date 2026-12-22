# Hydrocare website

Static site built with Astro. `npm install`, then `npm run dev` to work on it or `npm run build` to make `dist/`.

- Town and service pages: `src/data/areas.js`. Run `node tools/similar.mjs new` after editing to check nothing is copied.
- Help guides: `src/data/guides.js`
- Team: `src/data/team.json`, photos in `public/team/<first name>.jpg` (stand-ins for now)
- Contact details and hours: `src/data/site.json`
- Free stock photos in use: `src/data/stock-photos.json`
- Check links and old addresses after a build: `node tools/check.mjs <list of old URLs>`

Before launch: set `preview` to `false` in `site.json` (this lifts the block on search engines), connect the booking form and card payments, and have an engineer read the help guides.

Preview site: https://harrisongreener.github.io/hydrocare/ is the `gh-pages` branch. To update it, run `npm run build`, then `node tools/pages.mjs`, and push the `preview/` folder to that branch.
