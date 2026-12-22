// Makes the browser tab and phone icons from the logo files. Run: node tools/icons.mjs
import s from 'sharp'; import f from 'node:fs';
const mark = n => f.readFileSync(`public/logo/hydrocare-mark-${n}.svg`), clear = { r: 0, g: 0, b: 0, alpha: 0 };
const icon = async (n, bg, k, size) => { const w = Math.round(1024 * k), a = await s(mark(n), { density: 720 }).resize(w, w, { fit: 'contain', background: clear }).png().toBuffer(); const big = await s({ create: { width: 1024, height: 1024, channels: 4, background: bg } }).composite([{ input: a }]).png().toBuffer(); return s(big).resize(size, size, { kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer(); };
f.mkdirSync('public/icons', { recursive: true });
// phones: white mark on Deep water. "maskable" has a wider margin because Android crops it to its own shape
for (const [name, k, size] of [['apple-touch-icon', .72, 180], ['icon-192', .72, 192], ['icon-512', .72, 512], ['icon-maskable-512', .6, 512]]) f.writeFileSync(`public/icons/${name}.png`, await icon('white', '#1e6f88', k, size));
// browser tabs: full-colour mark, no background
const sizes = [16, 32, 48], pngs = await Promise.all(sizes.map(z => icon('colour', clear, 1, z))), head = Buffer.alloc(6 + 16 * sizes.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4); let at = head.length;
sizes.forEach((z, i) => { const o = 6 + 16 * i; head[o] = z; head[o + 1] = z; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(pngs[i].length, o + 8); head.writeUInt32LE(at, o + 12); at += pngs[i].length; });
f.writeFileSync('public/favicon.ico', Buffer.concat([head, ...pngs]));
f.writeFileSync('public/site.webmanifest', JSON.stringify({ name: 'Hydrocare Leisure', short_name: 'Hydrocare', description: 'Swimming pools and hot tubs across Sussex, Surrey and Kent.', id: './', start_url: './', scope: './', display: 'standalone', background_color: '#0f2228', theme_color: '#0f2228', lang: 'en-GB', icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }], shortcuts: [{ name: 'Book a visit', url: 'book-a-visit/' }, { name: 'Shop', url: 'our-shop/' }] }, null, 1));
