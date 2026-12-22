// Turns the saved pages of the current site into clean JSON plus optimised images.
// Usage: node tools/import.mjs <audit folder>
import fs from 'node:fs'; import path from 'node:path'; import * as cheerio from 'cheerio'; import sharp from 'sharp';
const A = process.argv[2], H = path.join(A, 'html'), out = 'src/data';
const ORIGIN = /^https?:\/\/(www\.)?hydrocare\.co\.uk/;
const images = new Map();
const full = u => u.replace(/-\d+x\d+(-optimized)?(\.\w+)$/, '$1$2');
function img(u) {
  if (!u || !ORIGIN.test(u) || !/\.(jpe?g|png|webp)(\?|$)/i.test(u)) return null;
  const f = full(u.split('?')[0]);
  const m = f.match(/uploads\/(\d+)\/(\d+)\/(.+)\.\w+$/); if (!m) return null;
  const name = `/img/${m[1]}-${m[2]}-${decodeURIComponent(m[3]).toLowerCase().replace(/-(scaled|optimized)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.webp`;
  images.set(name, [f, u.split('?')[0]]); return name;
}
const link = h => { if (!h) return h; h = h.trim(); if (ORIGIN.test(h)) h = h.replace(ORIGIN, '') || '/'; 
  if (/\/uploads\/.*\.(jpe?g|png|webp)$/i.test(h)) return null; const pdf = h.startsWith("/") && h.match(/\/uploads\/.*\/([^/]+\.pdf)$/i); if (pdf) { files.add('https://www.hydrocare.co.uk' + h); return '/files/' + pdf[1]; } return h; };
const files = new Set();
const KEEP = new Set(['p','h2','h3','h4','h5','ul','ol','li','a','strong','em','b','i','br','figure','figcaption','img','table','thead','tbody','tr','td','th','blockquote','sup','sub','details','summary','div','iframe']);

function clean($, root) {
  root.find('script,style,noscript,svg,form,hr,.ti-widget,.wp-block-spacer,.wpcf7,.gform_wrapper,.wp-block-rank-math-toc-block,.wp-block-post-template,.wp-block-latest-posts,.wp-block-lazyblock-recent-projects,.woocommerce-tabs .tabs,input,button,select,label').remove();
  root.find('.wp-block-lazyblock-accordion .card').each((_, c) => { const q = $(c).find('.card-header').first().text().trim(), a = $(c).find('.card-body').html(); $(c).replaceWith(`<details><summary>${q}</summary><div>${a}</div></details>`); });
  root.find('iframe').each((_, f) => { const s = $(f).attr('data-src-cmplz') || $(f).attr('data-src') || $(f).attr('data-lazy-src') || $(f).attr('src'); const y = s && s.match(/youtube[^/]*\/embed\/([\w-]+)/); y ? $(f).replaceWith(`<p><a class="video" href="https://www.youtube.com/watch?v=${y[1]}">Watch the video on YouTube</a></p>`) : $(f).remove(); });
  root.find('img').each((_, e) => { const el = $(e); const s = img(el.attr('data-src') && ORIGIN.test(el.attr('data-src')) ? el.attr('data-src') : el.attr('src')); s ? el.replaceWith(`<img src="${s}" alt="${(el.attr('alt') || '').replace(/"/g, '&quot;')}" loading="lazy">`) : el.remove(); });
  root.find('.wp-block-button__link').each((_, e) => { $(e).attr('data-c', 'btn'); });
  root.find('.wp-block-gallery,[class*=coblocks-gallery]').each((_, e) => { const im = $(e).find('img').toArray().map(i => $.html(i)); $(e).replaceWith(im.length ? `<div data-c="gallery">${im.join('')}</div>` : ''); });
  root.find('.wp-block-columns').attr('data-c', 'cols'); root.find('.wp-block-column').attr('data-c', 'col');
  root.find('.wp-block-media-text').attr('data-c', 'media'); root.find('.wp-block-pullquote').each((_, e) => { $(e).replaceWith(`<blockquote>${$(e).find('blockquote').html() || $(e).html()}</blockquote>`); });
  let changed = true;
  root.find('*').get().reverse().forEach(e => {
    const el = $(e), t = e.tagName; const c = el.attr('data-c'); const a = {};
    if (t === 'a') { const h = link(el.attr('href')); if (h) { a.href = h; } else { el.replaceWith(el.contents()); return; } }
    if (t === 'img') { a.src = el.attr('src'); a.alt = el.attr('alt'); a.loading = 'lazy'; }
    const id = /^h\d/.test(t) ? el.attr('id') : null;
    if (!KEEP.has(t) || (t === 'div' && !c && el.parent()[0]?.tagName !== 'details')) { el.replaceWith(el.contents()); return; }
    for (const k of Object.keys(e.attribs)) el.removeAttr(k);
    for (const k in a) el.attr(k, a[k]); if (c) el.attr('class', c); if (id) el.attr('id', id);
  });
  root.contents().each((_, n) => { if (n.type === 'comment') $(n).remove(); });
  root.find('*').contents().each((_, n) => { if (n.type === 'comment') $(n).remove(); });
  root.find('p,li,h2,h3,h4,strong,a,div,figure').get().reverse().forEach(e => { if (!$(e).text().trim() && !$(e).find('img').length) $(e).remove(); });
  return (root.html() || '').replace(/\u00a0/g, ' ').replace(/\s*\n\s*/g, '\n').replace(/\n{2,}/g, '\n').trim();
}

const D = { pages: {}, posts: [], projects: [], products: [] };
for (const f of fs.readdirSync(H)) {
  const $ = cheerio.load(fs.readFileSync(path.join(H, f), 'utf8')); const [type, rest] = f.replace('.html', '').split('--');
  const slug = rest.split('__').pop(); const title = $('title').text().trim(), desc = $('meta[name=description]').attr('content') || ''; const og = img($('meta[property="og:image"]').attr('content'));
  const canon = $('link[rel=canonical]').attr('href') || ''; const h1 = $('h1').first().text().replace(/\s+/g, ' ').trim(); const base = { slug, title, desc, h1 };
  if (['basket', 'checkout', 'my-account', 'shop-archive', 'news', 'portfolio'].includes(rest) ) continue;
  if (type === "life") { const c = $("main .entry-content, article .entry-content, .entry-content").first(); (D.lifestyle ||= []).push({ ...base, img: og, html: clean($, c) }); }
  else if (type === "post") {
    if (!$('article.type-post').length) { console.log('not a post (redirects):', slug, canon); continue; }
    const date = ($('meta[property="article:published_time"]').attr('content') || '').slice(0, 10), mod = ($('meta[property="article:modified_time"]').attr('content') || '').slice(0, 10);
    const cat = $('.cat-links a').toArray().map(a => $(a).text()); const c = $('article.type-post .entry-content').first();
    D.posts.push({ ...base, date, mod, cat, img: og, html: clean($, c) });
  } else if (type === 'portfolio') {
    const hero = img($('article header img').attr('src')) || og; D.projects.push({ ...base, img: hero, html: clean($, $('article .entry-content').first()) });
  } else if (type === 'product') {
    const p = $('div.product').first(); const vars = p.find('[data-product_variations]').attr('data-product_variations');
    const gal = [...new Set(p.find('.woocommerce-product-gallery__image a').toArray().map(a => img($(a).attr('href'))).filter(Boolean))];
    const panels = p.find('.woocommerce-Tabs-panel').toArray().map(x => { const id = $(x).attr('id'); const label = $(`a[href="#${id}"]`).first().text().trim(); return { label, html: clean($, $(x)) }; }).filter(x => !/^Reviews/.test(x.label) && x.html);
    const short = clean($, p.find('.woocommerce-product-details__short-description').first());
    D.products.push({ ...base, cat: $('.woocommerce-breadcrumb a').last().text(), price: Number(p.find('.summary .price .amount').first().text().replace(/[^\d.]/g, '')), stock: p.hasClass('instock'), sku: p.find('.sku').first().text().trim(), gallery: gal.length ? gal : [og], short, panels,
      variants: vars ? JSON.parse(vars).map(v => ({ name: Object.values(v.attributes)[0], price: v.display_price, sku: v.sku, stock: v.is_in_stock })) : [] });
  } else {
    const c = $('main .entry-content').first(); const banner = c.find('.title-banner').first(); const hero = img(banner.find('img').attr('src') || (banner.attr('style') || '').match(/url\(([^)]+)\)/)?.[1]) || og; banner.remove(); c.find('h1').remove();
    const secs = []; const push = (tone, h) => { if (h) secs.push({ tone, html: h }); };
    let loose = '';
    for (const n of c.contents().get()) { const el = $(n); if (n.type !== 'tag') continue; const s = el.find('.page-section').first();
      if (s.length) { push('', loose); loose = ''; push((s.attr('class').match(/navy|l-grey/) || [''])[0], clean($, s.find('.lazyblock-inner-blocks').first())); }
      else { const w = $('<div></div>').append(el); loose += clean($, w); } }
    push('', loose); D.pages[slug] = { ...base, img: hero, sections: secs };
  }
}
D.posts.sort((a, b) => b.date.localeCompare(a.date));
for (const k in D) fs.writeFileSync(`${out}/${k}.json`, JSON.stringify(D[k], null, 1));
fs.writeFileSync(`${out}/image-sources.json`, JSON.stringify(Object.fromEntries(images), null, 1));
console.log('pages', Object.keys(D.pages).length, 'posts', D.posts.length, 'projects', D.projects.length, 'products', D.products.length, 'images', images.size, 'files', files.size);
if (process.argv.includes('--fetch')) {
  fs.mkdirSync('public/img', { recursive: true }); fs.mkdirSync('public/files', { recursive: true }); const fail = [];
  const q = [...images].filter(([n]) => !fs.existsSync('public' + n)); const get = async u => { const r = await fetch(u); if (!r.ok) throw r.status; return Buffer.from(await r.arrayBuffer()); };
  const work = async () => { for (let j; (j = q.shift());) { const [n, us] = j; let ok = false; for (const u of [us[0], us[0].replace(/-optimized(\.\w+)$/, '$1'), us[1]]) { try { await sharp(await get(u)).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 76 }).toFile('public' + n); ok = true; break; } catch {} } if (!ok) fail.push(n); } };
  await Promise.all(Array.from({ length: 8 }, work));
  for (const u of files) { const p = 'public/files/' + u.split('/').pop(); if (!fs.existsSync(p)) try { fs.writeFileSync(p, await get(u)); } catch { fail.push(u); } }
  console.log('failed', fail);
}
