const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// header
const top = $('.top'); const pill = $('.pill'); const onScroll = () => { top.classList.toggle('solid', scrollY > 60); pill?.classList.toggle('on', scrollY > innerHeight * .75); }; addEventListener('scroll', onScroll, { passive: true }); onScroll();
const b = $('.burger'), main = $('.main'); const menu = o => { document.body.classList.toggle('open', o); b.setAttribute('aria-expanded', o); b.setAttribute('aria-label', o ? 'Close menu' : 'Menu'); document.body.style.overflow = o ? 'hidden' : ''; }; b.addEventListener('click', () => menu(!document.body.classList.contains('open')));
matchMedia('(min-width:1201px)').addEventListener('change', () => menu(false)); document.addEventListener('click', e => { if (document.body.classList.contains('open') && !top.contains(e.target)) menu(false); });
$$('.exp').forEach(x => x.addEventListener('click', () => { const d = x.closest('.drop'), o = !d.classList.contains('on'); $$('.drop.on').forEach(y => { y.classList.remove('on'); $('.exp', y).setAttribute('aria-expanded', false); }); d.classList.toggle('on', o); x.setAttribute('aria-expanded', o); }));
addEventListener('keydown', e => { if (e.key !== 'Escape') return; menu(false); main.classList.add('shut'); if (main.contains(document.activeElement)) document.activeElement.blur(); }); ['pointermove', 'focusin'].forEach(t => main.addEventListener(t, () => main.classList.remove('shut')));
// site search
const fd = $('.find'), fi = $('input', fd), fr = $('.res', fd), fs = $('.say', fd), root = $('.logo').getAttribute('href'); let idx; const norm = s => s.toLowerCase().replace(/[’']/g, '');
const popular = ['/book-a-visit/', '/our-shop/', '/pool-renovation/', '/pool-servicing-and-maintenance/', '/swimming-pool-leak-detection/', '/help/why-is-my-pool-green/'];
const list = l => fr.replaceChildren(...l.map(x => el('a', { href: root + x[1].slice(1) }, el('strong', { textContent: x[0] }), el('span', { textContent: x[2] + (x[3] ? ' · ' + (x[3].length > 96 ? x[3].slice(0, 95).replace(/\s+\S*$/, '') + '…' : x[3]) : '') }))));
const look = () => { if (!idx) return; const w = norm(fi.value).split(/[^a-z0-9]+/).filter(Boolean); if (!w.length) { fs.textContent = 'Often looked for'; return list(popular.map(u => idx.find(x => x[1] === u)).filter(Boolean)); }
  const hit = idx.map(x => { const t = norm(x[0]), d = norm(x[3] || ''), k = norm(x[4] || ''); let n = 0; for (const q of w) { const r = new RegExp('\\b' + q), s = r.test(t) ? 10 : r.test(k) ? 5 : r.test(d) ? 3 : 0; if (!s) return [0]; n += s; } return [n + ({ Service: 3, Page: 3, Guide: 2, Shop: 2, Area: 1, Policy: -4 }[x[2]] || 0), x]; }).filter(h => h[0] > 0).sort((p, q) => q[0] - p[0]);
  fs.textContent = hit.length ? hit.length + (hit.length === 1 ? ' result' : ' results') + (hit.length > 12 ? ', best 12 shown' : '') : 'Nothing found. Try another word, or call us on 01444 236578.'; list(hit.slice(0, 12).map(h => h[1])); };
$$('[data-find]').forEach(x => x.addEventListener('click', async () => { menu(false); fd.showModal(); fi.focus(); if (!idx) { try { idx = await (await fetch(root + 'search.json')).json(); } catch { fs.textContent = 'Search isn’t loading. Please try again.'; return; } } look(); }));
fi.addEventListener('input', look); $('form', fd).addEventListener('submit', e => { e.preventDefault(); $('a', fr)?.click(); }); $('[data-shut]', fd).addEventListener('click', () => fd.close()); fd.addEventListener('click', e => e.target === fd && fd.close());
// gentle rise
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.rise').forEach(e => io.observe(e));
// photo viewer
const lb = $('.lb'); $$('.copy .gallery img').forEach(i => { i.tabIndex = 0; i.setAttribute('role', 'button'); i.setAttribute('aria-label', `Enlarge photo: ${i.alt || 'project photo'}`); const go = () => { const im = $('img', lb); im.src = i.src; im.alt = i.alt; lb.showModal(); }; i.addEventListener('click', go); i.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), go())); }); lb.addEventListener('click', () => lb.close());
// basket
const KEY = 'hydrocare-basket'; const gbp = n => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
let mem = []; const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return mem; } }; const write = v => { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} draw(); };
const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
function row(x, i) {
  const set = d => { const v = read(); v[i].qty += d; if (v[i].qty < 1) v.splice(i, 1); write(v); };
  return el('div', { className: 'line' }, el('img', { src: x.img, alt: '' }), el('div', {}, el('b', { textContent: x.name }), el('small', { textContent: x.variant || '' }), el('div', { className: 'qty' }, el('button', { type: 'button', textContent: '–', ariaLabel: 'One fewer ' + x.name, onclick: () => set(-1) }), el('span', { textContent: x.qty }), el('button', { type: 'button', textContent: '+', ariaLabel: 'One more ' + x.name, onclick: () => set(1) }))), el('strong', { textContent: gbp(x.price * x.qty) }));
}
function draw() {
  const v = read(), n = v.reduce((a, x) => a + x.qty, 0), t = v.reduce((a, x) => a + x.qty * x.price, 0);
  $$('[data-count]').forEach(e => (e.textContent = n || '')); $$('[data-total]').forEach(e => (e.textContent = gbp(t))); $$('[data-foot]').forEach(e => (e.hidden = !n));
  $$('[data-lines]').forEach(e => e.replaceChildren(...(n ? v.map(row) : [el('p', { textContent: 'Your basket is empty.' }), el('a', { href: '/our-shop/', className: 'btn', textContent: 'Go to the shop' })])));
}
const dr = $('.drawer'); $$('[data-open-basket]').forEach(x => x.addEventListener('click', () => { draw(); dr.showModal(); })); $('[data-close]', dr).addEventListener('click', () => dr.close()); dr.addEventListener('click', e => e.target === dr && dr.close());
document.addEventListener('click', e => { const a = e.target.closest('[data-add]'); if (!a) return; const p = JSON.parse(a.dataset.add), v = read(), f = v.find(x => x.id === p.id); f ? f.qty++ : v.push({ ...p, qty: 1 }); write(v); if (!dr.open) dr.showModal(); });
addEventListener('storage', draw); draw();
