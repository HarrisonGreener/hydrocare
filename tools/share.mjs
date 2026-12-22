// Makes the picture people see when a link is texted or shared: 1200 x 630, with the Hydrocare logo.
// Runs at the end of every build. The home page also carries the headline in tools/share-home.png.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import sharp from 'sharp';
const W = 1200, H = 630, SITE = 'https://www.hydrocare.co.uk', NAME = 'Hydrocare';
const logo = (c, w) => sharp(`public/logo/hydrocare-horizontal-${c}.svg`, { density: 300 }).resize(w).png().toBuffer();
const shade = home => Buffer.from(`<svg width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#0f2228" stop-opacity=".9"/><stop offset=".55" stop-color="#0f2228" stop-opacity="${home ? .45 : .12}"/><stop offset="1" stop-color="#0f2228" stop-opacity="${home ? .55 : 0}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
export default { name: 'share-pictures', hooks: { 'astro:build:done': async ({ dir }) => {
  const root = decodeURIComponent(dir.pathname).replace(/^\/([A-Z]:)/i, '$1'), white = await logo('white', 440), colour = await logo('colour', 420), jobs = new Map();
  fs.mkdirSync(path.join(root, 'share'), { recursive: true });
  for (const f of fs.readdirSync(root, { recursive: true })) { if (!String(f).endsWith('.html')) continue; const p = path.join(root, f), h = fs.readFileSync(p, 'utf8');
    const src = h.match(/property="og:image" content="https:\/\/www\.hydrocare\.co\.uk([^"]+)"/)?.[1]; if (!src) continue;
    const kind = f === 'index.html' ? 'home' : /^product[\\/]/.test(f) ? 'product' : 'page', name = kind === 'home' ? 'home' : createHash('md5').update(kind + src).digest('hex').slice(0, 10), out = `/share/${name}.jpg`;
    jobs.set(out, { src, kind }); const title = h.match(/property="og:title" content="([^"]*)"/)?.[1] || NAME;
    fs.writeFileSync(p, h.replace(/<meta property="og:image" content="[^"]+">/, `<meta property="og:image" content="${SITE}${out}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="${W}"><meta property="og:image:height" content="${H}"><meta property="og:image:alt" content="${title}"><meta property="og:site_name" content="${NAME}">`)); }
  const list = [...jobs], work = async () => { for (let j; (j = list.pop());) { const [out, { src, kind }] = j, file = path.join(root, decodeURIComponent(src)); let img;
    if (kind === 'product') { const pic = await sharp(file).flatten({ background: '#fff' }).resize(600, 540, { fit: 'contain', background: '#fff' }).toBuffer();
      img = sharp({ create: { width: W, height: H, channels: 3, background: '#fff' } }).composite([{ input: pic, left: 560, top: 45 }, { input: colour, left: 70, top: 260 }]); }
    else img = sharp(await sharp(file).resize(W, H, { fit: 'cover' }).toBuffer()).composite([{ input: shade(kind === 'home') }, kind === 'home' ? { input: 'tools/share-home.png' } : { input: white, gravity: 'southwest', left: 64, top: 500 }]);
    await img.jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(root, out)); } };
  await Promise.all([work(), work(), work(), work()]); console.log(`share pictures: ${jobs.size}`);
} } };
