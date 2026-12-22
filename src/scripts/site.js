const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
// header
const top = $('.top'); const onScroll = () => top.classList.toggle('solid', scrollY > 60); addEventListener('scroll', onScroll, { passive: true }); onScroll();
const b = $('.burger'); b.addEventListener('click', () => { const o = document.body.classList.toggle('open'); b.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; });
// gentle rise
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.rise').forEach(e => io.observe(e));
// photo viewer
const lb = $('.lb'); $$('.copy .gallery img').forEach(i => { i.tabIndex = 0; const go = () => { const im = $('img', lb); im.src = i.src; im.alt = i.alt; lb.showModal(); }; i.addEventListener('click', go); i.addEventListener('keydown', e => e.key === 'Enter' && go()); }); lb.addEventListener('click', () => lb.close());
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
