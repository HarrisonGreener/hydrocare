import { defineConfig } from 'astro/config';
import share from './tools/share.mjs'; import fs from 'node:fs'; import { fileURLToPath } from 'node:url';
// Adds the description from src/data/photo-alts.json to any photo that hasn't got one
// Ties the last two short words of each line of text together, so no word is left on its own
const tie = h => h.split(/(<(?:script|style|title|svg|textarea|select|option)\b[\s\S]*?<\/(?:script|style|title|svg|textarea|select|option)>|^[\s\S]*?<body[^>]*>)/).map((x, i) => i % 2 ? x : x.replace(/(?<=[^<>\s]\s)([^<>\s]+)\s([^<>\s]+)(?=\s*(?:<\/(?:a|strong|em|b|span)>)*<\/(p|li|td|th|summary|small|dd|b|a|span|legend|figcaption|h[3-6])>)/g, (m, a, b, t) => (a + b).replace(/&\w+;/g, ".").length <= (/^(p|li)$/.test(t) ? 28 : 20) ? a + "\u00a0" + b : m)).join("");
const photoAlts = { name: 'photo-alts', hooks: { 'astro:build:done': ({ dir }) => {
  const alts = JSON.parse(fs.readFileSync('src/data/photo-alts.json', 'utf8')), root = fileURLToPath(dir), esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  for (const f of fs.readdirSync(root, { recursive: true })) { if (!String(f).endsWith('.html')) continue; const p = root + '/' + f, h = fs.readFileSync(p, 'utf8');
    const out = h.replace(/<img\b[^>]*>/g, m => { const s = m.match(/ src="([^"]+)"/)?.[1]; return !alts[s] || /brand-/.test(s) || / data-deco/.test(m) || / alt="[^"]+"/.test(m) ? m : m.replace(/ alt(="")?(?=[\s>])/, '').replace('<img', `<img alt="${esc(alts[s])}"`); }); const done = tie(out); if (done !== h) fs.writeFileSync(p, done); }
} } };
export default defineConfig({
  site: 'https://www.hydrocare.co.uk',
  trailingSlash: 'always',
  vite: { build: { modulePreload: false } },
  integrations: [photoAlts, share],
  build: { format: 'directory' },
  // Old addresses that should keep working
  redirects: {
    // old news category and paged addresses
    '/news/category/swimming-pool-refurbishment/': '/news/?topic=swimming-pool-refurbishment',
    '/news/category/swimming-pool-maintenance/': '/news/?topic=swimming-pool-maintenance',
    '/news/category/outdoor-swimming/': '/news/?topic=outdoor-swimming',
    '/news/category/eco-friendly-swimming-pools/': '/news/?topic=eco-friendly-swimming-pools',
    '/news/category/swimming-pool-construction/': '/news/?topic=swimming-pool-construction',
    '/news/category/hydrocare-news/': '/news/?topic=hydrocare-news',
    '/news/category/pool-covers/': '/news/?topic=pool-covers',
    '/news/category/swimming-pool-survey/': '/news/?topic=swimming-pool-survey',
    '/news/category/swimming-pool-design/': '/news/?topic=swimming-pool-design',
    '/news/category/hot-tubs/': '/news/?topic=hot-tubs',
    '/news/page/2/': '/news/',
    '/news/page/3/': '/news/',
    '/news/page/4/': '/news/',
    '/news/page/5/': '/news/',
    '/shop-archive/': '/our-shop/',
    '/my-account/': '/our-shop/',
    '/plan-your-pool/': '/build-your-pool/',
    '/news/introducing-the-hydrocare-youtube-channel/': '/',
    '/product-category/furniture/': '/our-shop/?cat=furniture',
    '/product-category/heat-pumps/': '/our-shop/?cat=heat-pumps',
    '/product-category/robot-cleaners/': '/our-shop/?cat=robot-cleaners',
    '/product-category/swim-jets/': '/our-shop/?cat=swim-jets',
  },
});
