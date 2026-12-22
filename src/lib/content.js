import fs from 'node:fs';
import products from '../data/products.json';
const has = s => s && fs.existsSync('public' + s);
// Photos not carried over from the old site, with what stands in for them
const swap = { '/img/2025-11-hydrocare-lifestyle-post-featured-images.webp': '/img/cold-water.webp' };
export const pic = (s, fb = '/hero/night.webp') => (has(s) ? s : swap[s] || fb);
// Drop images that no longer exist on the server, headings with nothing under them, and the review heading (reviews have their own block)
// Copies each column heading onto its cells, so tables can stack on a phone
const labels = h => h.replace(/<table[\s\S]*?<\/table>/g, t => { const rows = [...t.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r => [...r[1].matchAll(/<t[dh]>([\s\S]*?)<\/t[dh]>/g)].map(c => c[1].replace(/<[^>]+>/g, "").trim())); let r = -1; return t.replace(/<tr>([\s\S]*?)<\/tr>/g, (m, c) => { r++; let i = -1; return r ? `<tr>${c.replace(/<td>/g, () => (++i ? `<td data-l="${rows[0][i]}">` : "<td>"))}</tr>` : `<tr class="hd">${c}</tr>`; }); });
export function tidy(h) {
  return labels(h).replace(/<img src="([^"]+)"[^>]*>/g, (m, s) => (has(s) ? m : ''))
    .replace(/<figure>\s*<\/figure>/g, '')
    .replace(/<h2>(<strong>)?Client testimonials(<\/strong>)?<\/h2>\s*(<p>We take pride[^<]*<\/p>)?/g, '')
    .replace(/(<h[23][^>]*>)\s*<strong>(.*?)<\/strong>\s*(<\/h[23]>)/g, '$1$2$3')
    .replace(/<h([23])[^>]*>[^<]*<\/h\1>\s*(?=<h2|$)/g, '')
    .replace(/href="tel:[^"]*"/g, 'href="tel:+441444236578"').replace(/£60k—£200,000k/g, '£60k to £200k').replace(/£20k—£60k/g, '£20k to £60k').replace(/TN22 3QB/g, 'TN22 3FB').replace(/Sheffield Park Business Park/g, 'Sheffield Park Business Estate').replace(/<div class="col">\s*<\/div>/g, '').replace(/(?<!<div class="col">\s*|alt="Before"[^>]*>\s*)(<img [^>]*alt="(Before|After)"[^>]*>)/g, (m, i, l) => `<div class="ba one"><figure class="${l.toLowerCase()}"><figcaption>${l}</figcaption>${i}</figure></div>`).trim();
}
export const plain = h => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export const date = d => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
export const gbp = n => '£' + Number(n).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const slugify = s => s.toLowerCase().replace(/[^a-z]+/g, '-');

const short = {
  'aquagem-inverjet-swim-machine-12v': ['Aquagem InverJet SJ230', 'Swim against an adjustable current in the pool you already have. 12V, up to 230 m³/h.'],
  'heat-pump-mr-perfect': ['Mr Perfect silent heat pump', 'Inverter heat pumps from 22 to 41kW. 38.4dB(A), works down to -15°C.'],
  'ledge-lounger-chaise-white': ['Ledge Lounger chaise, white', 'An in-pool lounger for shelves 10 to 15 inches deep.'],
  'ra-6500-iq': ['Zodiac Alpha iQ Pro RA 6500 iQ', 'Maps the pool, then cleans floor, walls and waterline. App controlled.'],
  'zodiac-freerider-rf-5400iq-swimming-pool-robot-cleaner': ['Zodiac Freerider RF 5400 iQ', 'Cordless. 2.5 hours of cleaning on a single charge.'],
  'zodiac-voyager-re-4200-swimming-pool-robot-cleaner': ['Zodiac Voyager RE 4200', 'Floor, walls and waterline for pools up to 10 × 5m.'],
};
const gift = (n, img, price, list) => ({ slug: `spa-gift-set-${n}`, h1: `Spa Gift Set ${n}`, name: `Spa Gift Set ${n}`, title: `Spa Gift Set ${n} | Hydrocare Shop`, desc: `Hot tub gift set: ${list.join(', ')}. £${price} including postage.`, cat: 'Spa gifts', price, stock: true, sku: '', postage: true,
  gallery: [img], blurb: list.join(', ') + '.', short: `<ul>${list.map(l => `<li>${l}</li>`).join('')}</ul>`, variants: [], panels: [{ label: 'Delivery', html: '<p>The price includes postage. You can also collect from the shop at Sheffield Park.</p>' }] });
export const shop = [...products.map(p => ({ ...p, name: short[p.slug][0], blurb: short[p.slug][1] })),
  gift(1, '/img/2021-12-1-muscle-therapy.webp', 39.95, ['Muscle Therapy hot tub salts', 'Spa Eucalyptus (menthol)', 'Mentha Spazazz spa bomb']),
  gift(2, '/img/2021-12-2-hot-tub-spa-set.webp', 54.95, ['Hot Tub No Foam', 'Hot tub bromine granules', 'Bromine test strips', 'Three spa bombs: coconut, honey and lavender']),
  gift(3, '/img/2021-12-3-joint-therapy.webp', 39.95, ['Joint Therapy hot tub salts', 'Spazazz vanilla and jasmine elixir', 'Coconut spa bomb']),
].map(p => ({ ...p, catSlug: slugify(p.cat) }));
export const cats = [...new Map(shop.map(p => [p.catSlug, p.cat])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
export const from = p => (p.variants.length > 1 ? 'From ' : '') + gbp(p.price);
