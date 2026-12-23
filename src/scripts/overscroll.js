// Pull past the top or bottom of a page and the sunrise stripes stretch out, then settle back.
const calm = matchMedia('(prefers-reduced-motion: reduce)'), root = document.documentElement, MAX = 150;
const strip = document.createElement('div'); strip.className = 'over'; strip.hidden = true; strip.setAttribute('aria-hidden', 'true'); document.body.append(strip);
const parts = () => document.querySelectorAll('header.top,#main,.fmap,.foot,.hz');
let pull = 0, side = 0, last = 0, frame = 0, held = false, prev = 0;

const atTop = () => scrollY <= 0, atEnd = () => scrollY + innerHeight >= root.scrollHeight - 1;
const busy = () => calm.matches || document.querySelector('dialog[open]') || document.querySelector('.burger[aria-expanded="true"]') || root.scrollHeight <= innerHeight + 1;
// something inside the page that scrolls by itself (a list, the search results) keeps its own scrolling
const inner = el => { for (; el && el !== document.body && el !== root; el = el.parentElement) if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true; return false; };

function draw() {
  const y = Math.round(pull * 10) / 10;
  strip.hidden = y < .5; strip.style.height = y + 'px'; strip.dataset.side = side < 0 ? 'top' : 'end';
  parts().forEach(p => { p.style.translate = y < .5 ? '' : `0 ${-side * y}px`; });
}
function tick(now) {
  const dt = Math.min(now - prev, 40); prev = now;
  if (!held && now - last > 70) pull *= Math.exp(-dt / 150);
  if (pull < .5 && !held) pull = 0;
  draw(); frame = pull || held ? requestAnimationFrame(tick) : 0;
}
function add(px, dir) {
  if (pull && dir !== side) { pull = Math.max(0, pull - px); return; }
  side = dir; pull += px * (1 - pull / MAX) * .45; pull = Math.min(pull, MAX); last = performance.now();
  if (!frame) { prev = last; frame = requestAnimationFrame(tick); }
}

addEventListener('wheel', e => {
  if (e.defaultPrevented || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const dir = Math.sign(e.deltaY); if (!(dir < 0 ? atTop() : atEnd()) || busy() || inner(e.target)) return;
  add(Math.min(Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), 120), dir);
}, { passive: true });

// Phones: bottom only, so pulling down from the top still refreshes the page.
let from = null;
const move = e => {
  if (e.touches.length > 1) return end();
  const d = from - e.touches[0].clientY; if (d <= 0) { if (held) { pull = 0; } return; }
  if (e.cancelable) e.preventDefault(); held = true; side = 1; pull = MAX * (1 - Math.exp(-d / 260));
  if (!frame) { prev = performance.now(); frame = requestAnimationFrame(tick); }
};
const end = () => { held = false; last = 0; from = null; removeEventListener('touchmove', move); };
addEventListener('touchstart', e => { if (e.touches.length !== 1 || !atEnd() || busy() || inner(e.target)) return; from = e.touches[0].clientY; addEventListener('touchmove', move, { passive: false }); }, { passive: true });
addEventListener('touchend', end); addEventListener('touchcancel', end);
