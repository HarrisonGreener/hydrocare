// "Skim the pool", the small game at the bottom of the footer. Loaded only when its button is clicked (see components/SkimPool.astro).
// The scene is always 640 units tall and as many wide as the screen needs, so the pool gets longer on wide screens instead of stretching.
// The loop runs only while a round is being played.
let W = 1200;
const H = 640, P = { x: 96, y: 66, w: 1008, h: 446 }, MID = P.y + P.h / 2, BIN = { x: 1096, y: 578 }, fit = w => { W = w; P.w = w - 192; BIN.x = w - 104; };
const ROUND = 30, TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const make = (w, h, s, draw) => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const g = c.getContext('2d'); g.scale(s, s); draw(g, c); return c; };
// same "random" stonework every time
const seeded = n => () => (n = (n * 16807) % 2147483647) / 2147483647;

/* ---- leaves ---- */
// Each outline is the half-width of the leaf along its length, except maple, which is drawn point to point
const half = {
  beech: t => 25 * Math.sin(Math.PI * t ** .85) ** .8 * (1 - .22 * t) + (t > .06 && t < .94 ? Math.abs(Math.sin(t * 30)) * 1.3 : 0),
  oak: t => 27 * Math.sin(Math.PI * t ** 1.25) ** .62 * (.74 + .26 * Math.cos(t * 27 + 2.6)),
  willow: t => 12.5 * Math.sin(Math.PI * t ** .8) ** .9,
};
const maple = [[-32, 0], [-34, 9], [-42, 24], [-27, 24], [-22, 34], [-12, 30], [2, 47], [6, 36], [17, 38], [12, 24], [8, 15], [22, 19], [25, 12], [36, 12], [33, 6], [50, 0]];
const outline = (g, kind) => {
  g.beginPath();
  if (kind === 'maple') { maple.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); [...maple].reverse().forEach(([x, y]) => g.lineTo(x, -y)); }
  else { const f = half[kind], n = 60; for (let i = 0; i <= n; i++) g.lineTo(-44 + 94 * i / n, f(i / n) || 0); for (let i = n; i >= 0; i--) g.lineTo(-44 + 94 * i / n, -(f(i / n) || 0)); }
  g.closePath();
};
const KINDS = [['oak', '#c8752c', '#8f4518'], ['beech', '#f0a043', '#c2611f'], ['maple', '#e8622c', '#a5321a'], ['willow', '#d9b548', '#94792a'], ['beech', '#a9a03f', '#6a6c25'], ['oak', '#dd9440', '#a3551d'], ['maple', '#f3ab3c', '#cf6a1f']];
const leaf = (g, [kind, light, dark]) => {
  const m = kind === 'maple';
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = dark; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-32, 0); g.quadraticCurveTo(-50, 1, -60, 6); g.stroke();
  outline(g, kind); const f = g.createLinearGradient(-44, -14, 50, 16); f.addColorStop(0, dark); f.addColorStop(.4, light); f.addColorStop(.8, light); f.addColorStop(1, dark); g.fillStyle = f; g.fill(); g.lineWidth = 1.2; g.stroke();
  g.save(); g.clip(); g.fillStyle = 'rgba(255,240,205,.2)'; g.fillRect(-60, -60, 120, 60); g.fillStyle = 'rgba(60,20,0,.12)'; g.fillRect(-60, 0, 120, 60);
  g.strokeStyle = 'rgba(255,238,200,.6)'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-44, 0); g.lineTo(47, 0);
  if (m) for (const s of [1, -1]) { g.moveTo(-31, 0); g.lineTo(1, 42 * s); g.moveTo(-31, 0); g.lineTo(-40, 22 * s); g.moveTo(-6, 0); g.lineTo(20, 16 * s); }
  g.stroke(); g.lineWidth = .8; g.beginPath(); if (!m) for (let x = -34; x < 40; x += 9) for (const s of [1, -1]) { g.moveTo(x, 0); g.quadraticCurveTo(x + 8, 9 * s, x + 17, 25 * s); } g.stroke();
  g.fillStyle = 'rgba(80,30,5,.28)'; for (const [x, y, r] of [[-12, 8, 1.8], [16, -7, 1.4], [6, 11, 1.1], [-24, -5, 1.3]]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  g.restore();
};

/* ---- water light: a tile of bright wavy lines, two copies of which slide over each other ---- */
const lightTile = () => {
  const n = 256, r = seeded(77), pts = Array.from({ length: 24 }, () => [r() * n, r() * n]);
  return make(n, n, 1, g => {
    const d = g.createImageData(n, n), k = TAU / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x + 7 * Math.sin(y * k * 2) + 4 * Math.sin((x + y) * k * 3), v = y + 7 * Math.sin(x * k * 2 + 1) + 4 * Math.cos((x - y) * k * 3); let a = 1e9, b = 1e9;
      for (const p of pts) { let dx = Math.abs(u - p[0]) % n, dy = Math.abs(v - p[1]) % n; if (dx > n / 2) dx = n - dx; if (dy > n / 2) dy = n - dy; const q = dx * dx + dy * dy; if (q < a) { b = a; a = q; } else if (q < b) b = q; }
      const e = Math.max(0, 1 - (Math.sqrt(b) - Math.sqrt(a)) / 24), i = (y * n + x) * 4; d.data[i] = 236; d.data[i + 1] = 252; d.data[i + 2] = 255; d.data[i + 3] = 255 * (.1 + .9 * e ** 3);
    }
    g.putImageData(d, 0, 0);
  });
};

/* ---- the still parts ---- */
const steps = [178, 128, 78];
const floor = g => {
  const r = seeded(9); g.translate(-P.x + 12, -P.y + 12);
  const f = g.createLinearGradient(P.x, 0, P.x + P.w, 0); f.addColorStop(0, '#7fc3d6'); f.addColorStop(.3, '#4aa9c4'); f.addColorStop(.65, '#288faf'); f.addColorStop(1, '#1e7793'); g.fillStyle = f; g.fillRect(P.x - 12, P.y - 12, P.w + 24, P.h + 24);
  for (let y = P.y - 14; y < P.y + P.h + 14; y += 14) for (let x = P.x - 12; x < P.x + P.w + 12; x += 14) { g.fillStyle = r() > .5 ? `rgba(255,255,255,${r() * .07})` : `rgba(8,50,68,${r() * .08})`; g.fillRect(x, y, 13, 13); }
  for (const [i, s] of steps.entries()) { // half-round steps at the shallow end
    const shape = (o = 0) => { g.beginPath(); g.ellipse(P.x - 12 + o, MID + o, s + 12, s * .92, 0, -Math.PI / 2, Math.PI / 2); g.closePath(); };
    g.save(); g.shadowColor = 'rgba(10,60,80,.55)'; g.shadowBlur = 16; g.shadowOffsetX = 9; g.shadowOffsetY = 7; shape(); g.fillStyle = ['#8dcbdb', '#a5d8e4', '#c0e6ee'][i]; g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; shape(); g.stroke(); g.strokeStyle = 'rgba(30,111,136,.5)'; g.lineWidth = 2; g.setLineDash([9, 3]); g.beginPath(); g.ellipse(P.x - 12, MID, s + 3, s * .92 - 9, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); g.setLineDash([]);
  }
  const dx = P.x + P.w * .8; for (const y of [MID - 60, MID + 60]) { g.fillStyle = 'rgba(220,240,245,.5)'; g.beginPath(); g.arc(dx, y, 13, 0, TAU); g.fill(); g.strokeStyle = 'rgba(15,60,78,.7)'; g.lineWidth = 2; for (let o = -8; o <= 8; o += 4) { const l = Math.sqrt(110 - o * o); g.beginPath(); g.moveTo(dx - l, y + o); g.lineTo(dx + l, y + o); g.stroke(); } }
};
const ground = (g, c) => {
  const r = seeded(31), tones = ['#e4ded4', '#dcd5c9', '#e9e4db', '#d8d1c6', '#e1d9cd'];
  g.fillStyle = '#c4bbad'; g.fillRect(0, 0, W, H);
  // paving, laid in staggered rows
  for (let y = -34, row = 0; y < H; y += 82, row++) for (let x = -(row * 57 % 130) - 20; x < W;) {
    const w = [96, 130, 164][Math.floor(r() * 3)], n = tones[Math.floor(r() * 5)]; g.fillStyle = n; g.fillRect(x + 1.2, y + 1.2, w - 2.4, 79.6);
    g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(x + 1.2, y + 1.2, w - 2.4, 1.4); g.fillStyle = 'rgba(90,75,55,.12)'; g.fillRect(x + 1.2, y + 79, w - 2.4, 1.8);
    for (let i = 0; i < 34; i++) { g.fillStyle = r() > .5 ? 'rgba(110,95,75,.14)' : 'rgba(255,255,255,.3)'; g.fillRect(x + 3 + r() * (w - 8), y + 3 + r() * 74, .8 + r() * 1.8, .8 + r()); }
    x += w;
  }
  // stone edge
  const E = 30, X = P.x - E, Y = P.y - E, w = P.w + 2 * E, h = P.h + 2 * E;
  g.save(); g.shadowColor = 'rgba(60,45,30,.4)'; g.shadowBlur = 9 * c.width / W; g.shadowOffsetY = g.shadowOffsetX = 3 * c.width / W; g.fillStyle = '#f7f4ef'; g.fillRect(X, Y, w, h); g.restore();
  g.strokeStyle = 'rgba(120,105,85,.4)'; g.lineWidth = 1.3; g.beginPath(); const slab = P.w / Math.round(P.w / 84); for (let x = P.x; x <= P.x + P.w + 1; x += slab) { g.moveTo(x, Y); g.lineTo(x, P.y); g.moveTo(x, P.y + P.h); g.lineTo(x, Y + h); } for (let y = P.y; y <= P.y + P.h + 1; y += P.h / 5) { g.moveTo(X, y); g.lineTo(P.x, y); g.moveTo(P.x + P.w, y); g.lineTo(X + w, y); } g.stroke();
  const n = g.createLinearGradient(0, P.y - 9, 0, P.y); n.addColorStop(0, 'rgba(120,105,85,0)'); n.addColorStop(1, 'rgba(120,105,85,.3)'); g.fillStyle = n; g.fillRect(P.x, P.y - 9, P.w, 9);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(P.x - 3, P.y + P.h, P.w + 6, 3); g.fillRect(P.x + P.w, P.y - 3, 3, P.h + 6);
  g.clearRect(P.x, P.y, P.w, P.h);
  // band of small tiles at the waterline, then the shade the edge throws on the water
  const tile = (x, y) => { g.fillStyle = ['#1e6f88', '#2a7f99', '#16566b', '#3a93ad', '#60a8c0'][Math.floor(r() * 5)]; g.fillRect(x, y, 7, 7); };
  g.fillStyle = '#b9d9e2'; g.fillRect(P.x, P.y, P.w, 17); g.fillRect(P.x, P.y, 9, P.h); for (let x = P.x + 1; x < P.x + P.w - 6; x += 8) { tile(x, P.y + 1); tile(x, P.y + 9); } for (let y = P.y + 17; y < P.y + P.h - 6; y += 8) tile(P.x + 1, y);
  g.save(); g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip(); let s = g.createLinearGradient(0, P.y, 0, P.y + 46); s.addColorStop(0, 'rgba(8,45,62,.62)'); s.addColorStop(.45, 'rgba(8,45,62,.34)'); s.addColorStop(1, 'rgba(8,45,62,0)'); g.fillStyle = s; g.fillRect(P.x, P.y, P.w, 46);
  s = g.createLinearGradient(P.x, 0, P.x + 32, 0); s.addColorStop(0, 'rgba(8,45,62,.5)'); s.addColorStop(1, 'rgba(8,45,62,0)'); g.fillStyle = s; g.fillRect(P.x, P.y, 32, P.h); g.restore();
  // bucket
  const k = c.width / W, { x, y } = BIN; g.save(); g.shadowColor = 'rgba(50,40,30,.5)'; g.shadowBlur = 14 * k; g.shadowOffsetX = 9 * k; g.shadowOffsetY = 11 * k; g.fillStyle = '#1e6f88'; g.beginPath(); g.arc(x, y, 43, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = '#60a8c0'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 41, 0, TAU); g.stroke(); const b = g.createRadialGradient(x + 9, y + 11, 6, x, y, 37); b.addColorStop(0, '#1b5468'); b.addColorStop(1, '#0f2f3b'); g.fillStyle = b; g.beginPath(); g.arc(x, y, 36, 0, TAU); g.fill();
};
const NW = 82, ND = 56; // half the width and depth of the net
const head = g => { g.beginPath(); g.moveTo(-NW + 14, -ND); g.lineTo(NW - 14, -ND); g.quadraticCurveTo(NW, -ND, NW, -ND + 14); g.lineTo(NW - 6, 14); g.quadraticCurveTo(NW - 14, ND, 26, ND); g.lineTo(-26, ND); g.quadraticCurveTo(-NW + 14, ND, -NW + 6, 14); g.lineTo(-NW, -ND + 14); g.quadraticCurveTo(-NW, -ND, -NW + 14, -ND); g.closePath(); };
const netTop = g => {
  g.translate(100, 80); g.lineJoin = g.lineCap = 'round'; head(g); g.fillStyle = 'rgba(235,248,252,.16)'; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = .9; g.beginPath();
  for (let x = -NW; x <= NW; x += 7) { g.moveTo(x, -ND); g.quadraticCurveTo(x * .9, 6, x, ND); } for (let y = -ND; y <= ND; y += 7) { g.moveTo(-NW, y); g.quadraticCurveTo(0, y + 7, NW, y); } g.stroke(); g.restore();
  head(g); g.strokeStyle = '#123f4f'; g.lineWidth = 9; g.stroke(); g.strokeStyle = '#2f93b2'; g.lineWidth = 6; g.stroke(); g.save(); g.translate(-.8, -1.2); head(g); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.3; g.stroke(); g.restore();
};
const pole = (g, shade) => {
  g.lineCap = 'round'; const tube = (w, y, l, a, b) => { if (shade) { g.fillStyle = shade; } else { const f = g.createLinearGradient(-w, 0, w, 0); f.addColorStop(0, a); f.addColorStop(.3, '#fff'); f.addColorStop(.55, b); f.addColorStop(1, a); g.fillStyle = f; } g.fillRect(-w, y, 2 * w, l); };
  g.strokeStyle = shade || '#123f4f'; g.lineWidth = 7; g.beginPath(); g.moveTo(-26, ND); g.lineTo(0, ND + 30); g.lineTo(26, ND); g.stroke(); if (!shade) { g.strokeStyle = '#2f93b2'; g.lineWidth = 4; g.stroke(); }
  tube(5.5, ND + 46, 260, '#8d9a9f', '#cfd8db'); tube(7.5, ND + 270, 700, '#7d8b90', '#bcc8cc'); tube(8.5, ND + 24, 30, '#16566b', '#2f93b2'); tube(9.5, ND + 262, 22, '#16323b', '#2a5c6b');
};

/* ---- the game ---- */
export function mount(root) {
  const $ = n => root.querySelector('.skim-' + n), game = $('game'), cv = $('water'), card = $('card'), title = $('title'), text = $('text'), go = $('go'), say = $('say'), help = $('keys'), score = $('score'), time = $('time');
  const g = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, pace = calm ? .5 : 1, on = (t, e, f) => t.addEventListener(e, f);
  let S = 0, art, state = 'ready', leaves, rings, pile, net, keys = {}, left, got, sank, next, clock = 0, last = 0, raf = 0, quiet = 0, mem = 0, later = 0, seen = false;
  const best = v => { try { if (v) localStorage.setItem('hydrocare-skim', v); return +localStorage.getItem('hydrocare-skim') || 0; } catch { if (v) mem = v; return mem; } };

  // draw every still part once, at the size it will be shown
  const paint = () => {
    const cw = cv.clientWidth, ch = cv.clientHeight, sharp = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5e6 / (cw * ch))), px = Math.round(cw * sharp), py = Math.round(ch * sharp); if (px === cv.width && py === cv.height && art) return;
    const old = P.w, bin = BIN.x, s = S = py / H; cv.width = px; cv.height = py; fit(px / s);
    const move = x => P.x + (x - P.x) * P.w / old; net.x = move(net.x); for (const l of leaves) { l.x = move(l.x); l.from[0] = move(l.from[0]); l.to[0] = l.st === 'fly' ? l.to[0] + BIN.x - bin : move(l.to[0]); } for (const l of pile) l.to[0] += BIN.x - bin; rings = [];
    const blurred = (w, h, blur, col, draw) => make(w, h, s, x => { x.shadowColor = col; x.shadowBlur = blur * s; x.shadowOffsetX = 3000 * s; x.translate(w / 2 - 3000, h / 2); x.fillStyle = x.strokeStyle = '#000'; draw(x); });
    art = {
      floor: make(P.w + 24, P.h + 24, s, floor), ground: make(W, H, s, ground), net: make(200, 160, s, netTop), tile: art?.tile || lightTile(), glow: make(P.w, P.h, .7, () => {}),
      leaves: KINDS.map(k => { const put = x => { x.translate(43, 43); x.scale(.64, .64); leaf(x, k); }; return { top: make(86, 86, s * 1.3, put), under: make(86, 86, s, x => { x.save(); put(x); x.restore(); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(38,120,146,.62)'; x.fillRect(0, 0, 86, 86); }), shade: blurred(110, 110, 7, 'rgba(6,42,58,.9)', x => { x.scale(.64, .64); outline(x, k[0]); x.fill(); }) }; }),
      shade: blurred(240, 200, 7, 'rgba(6,36,50,1)', x => { head(x); x.lineWidth = 9; x.stroke(); x.globalAlpha = .4; x.fill(); }),
    };
  };
  const spot = () => [rnd(P.x + 70, P.x + P.w - 70), rnd(P.y + 60, P.y + P.h - 55)];
  const drop = floating => {
    let a = spot(), far = 0; for (let i = 0; i < 8; i++) { const b = spot(), d = Math.min(400, ...leaves.filter(l => l.st !== 'fly').map(l => Math.hypot(l.x - b[0], l.y - b[1]))); if (d > far) { far = d; a = b; } } // keep them spread out
    const v = rnd(0, TAU), q = rnd(9, 17) * pace; leaves.push({ st: floating ? 'float' : 'air', t: floating ? rnd(0, 2) : 0, x: a[0], y: a[1], to: a, from: [a[0] + rnd(180, 420), a[1] - rnd(200, 380)], vx: Math.cos(v) * q, vy: Math.sin(v) * q * .7, r: rnd(0, TAU), vr: rnd(-.25, .25) * pace, k: Math.floor(Math.random() * KINDS.length), size: rnd(.95, 1.18), life: rnd(9.5, 12), wob: rnd(0, TAU) });
  };
  const ring = (x, y, size, a) => { if (rings.length < 40) rings.push({ x, y, size, a, t: 0 }); };
  const reset = () => { leaves = []; rings = []; pile = []; net = { x: W / 2, y: 330, vx: 0, vy: 0, dip: 1, wake: 0 }; keys = {}; left = ROUND; got = sank = 0; next = .8; for (let i = 0; i < 5; i++) drop(true); score.textContent = 0; time.textContent = ROUND; };
  const angle = () => -Math.atan2(W / 2 + (net.x - W / 2) * .62 - net.x, 960 - net.y);

  const step = dt => {
    clock += dt * (calm ? .4 : 1);
    if (state === 'play') { left -= dt; const s = Math.max(0, Math.ceil(left)); if (time.textContent != s) time.textContent = s; if (left <= 0) finish(); else if ((next -= dt) <= 0 && left > 2.6) { drop(); next = rnd(1.05, 1.65) / (calm ? .8 : 1); } }
    // the net speeds up and slows down softly
    const live = state === 'play', kx = live ? (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0) : 0, ky = live ? (keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0) : 0, top = (calm ? 330 : 470) * clamp(P.w / 1008, 1, 1.8) / (kx && ky ? 1.41 : 1), pull = 1 - Math.exp(-dt * 9);
    net.vx += (kx * top - net.vx) * pull; net.vy += (ky * top - net.vy) * pull; net.x = clamp(net.x + net.vx * dt, P.x + 62, P.x + P.w - 62); net.y = clamp(net.y + net.vy * dt, P.y + 50, P.y + P.h - 40);
    if ((net.wake -= dt) <= 0 && Math.hypot(net.vx, net.vy) > 120 && net.dip >= 1) { ring(net.x + rnd(-50, 50), net.y - 30, 46, .35); net.wake = .2; }
    if (live && (keys[' '] || keys.tap) && net.dip >= 1) { net.dip = 0; keys.tap = false; ring(net.x, net.y, 120, .8); }
    if (net.dip < 1) {
      net.dip = Math.min(1, net.dip + dt / .5); const a = angle(), c = Math.cos(-a), s = Math.sin(-a);
      if (net.dip < .6) for (const l of leaves) if (l.st === 'float' || (l.st === 'sink' && l.t < 1.6)) { const dx = l.x - net.x, dy = l.y - net.y, x = dx * c - dy * s, y = dx * s + dy * c; if (Math.abs(x) < NW + 34 && Math.abs(y) < ND + 34) { Object.assign(l, { st: 'net', t: 0, nx: clamp(x, -48, 48), ny: clamp(y, -30, 26), lx: x, ly: y }); score.textContent = ++got; if (got % 5 === 0) say.textContent = got + ' leaves scooped'; } }
    }
    for (const l of leaves) {
      l.t += dt; l.r += l.vr * dt;
      if (l.st === 'air') { const q = Math.min(1, l.t / 1.7), e = 1 - (1 - q) ** 2; l.h = calm ? 0 : 1 - ease(q); if (!calm) { l.x = mix(l.from[0], l.to[0], e) + Math.sin(l.t * 4 + l.wob) * 22 * l.h; l.y = mix(l.from[1], l.to[1], e); l.r += Math.sin(l.t * 3 + l.wob) * 1.6 * dt; } if (q === 1) { l.st = 'float'; l.t = 0; ring(l.x, l.y, 48, .6); } }
      else if (l.st === 'float' || l.st === 'sink') {
        const m = l.st === 'sink' ? .35 : 1; l.x += (l.vx + Math.sin(clock * .8 + l.wob) * 5 * pace) * m * dt; l.y += (l.vy + Math.cos(clock * .7 + l.wob) * 4 * pace) * m * dt;
        if (l.x < P.x + 40 || l.x > P.x + P.w - 40) l.vx = Math.abs(l.vx) * (l.x < W / 2 ? 1 : -1); if (l.y < P.y + 44 || l.y > P.y + P.h - 34) l.vy = Math.abs(l.vy) * (l.y < MID ? 1 : -1);
        if (l.st === 'float' && l.t > l.life && state === 'play') { l.st = 'sink'; l.t = 0; sank++; }
      } else if (l.st === 'net') { const a = angle(), c = Math.cos(a), s = Math.sin(a), q = ease(Math.min(1, l.t / .18)), x = mix(l.lx, l.nx, q), y = mix(l.ly, l.ny, q); l.x = net.x + x * c - y * s; l.y = net.y + x * s + y * c; if (l.t > .36) { l.st = 'fly'; l.t = 0; l.from = [l.x, l.y]; const b = rnd(0, TAU), d = rnd(0, 17); l.to = [BIN.x + Math.cos(b) * d, BIN.y + Math.sin(b) * d]; } }
      else { const q = Math.min(1, l.t / .75); l.h = Math.sin(q * Math.PI) * .55; l.x = mix(l.from[0], l.to[0], ease(q)); l.y = mix(l.from[1], l.to[1], ease(q)) - Math.sin(q * Math.PI) * 46; l.r += 2.2 * dt * pace; if (q === 1) { l.gone = true; pile.push(l); if (pile.length > 14) pile.shift(); } }
      if (l.st === 'sink' && l.t > 7) l.gone = true;
    }
    leaves = leaves.filter(l => !l.gone); rings = rings.filter(r => (r.t += dt / (calm ? 2.4 : 1.6)) < 1);
  };

  const at = (img, x, y, r, w, a = 1) => { if (a <= 0) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(r); g.drawImage(img, -w / 2, -w * img.height / img.width / 2, w, w * img.height / img.width); g.restore(); };
  const light = () => {
    const c = art.glow, x = c.getContext('2d'), pt = x.createPattern(art.tile, 'repeat'), lay = (k, ox, oy, flip) => { x.save(); x.scale(k * flip, k); x.translate(-ox, -oy); x.fillStyle = pt; x.fillRect(ox - 6000, oy - 20, 12000, 900); x.restore(); };
    x.setTransform(.7, 0, 0, .7, 0, 0); x.globalCompositeOperation = 'copy'; x.fillStyle = '#0000'; x.fillRect(0, 0, 1, 1); x.globalCompositeOperation = 'source-over'; lay(.66, clock * 13, clock * 6, 1); x.globalCompositeOperation = 'destination-in'; lay(.83, clock * 10, -clock * 9 + 60, -1);
    const f = x.createLinearGradient(0, 0, P.w, 0); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = f; x.fillRect(0, 0, P.w, P.h);
  };
  const draw = () => {
    g.setTransform(S, 0, 0, S, 0, 0); g.save(); g.beginPath(); g.rect(P.x, P.y, P.w, P.h); g.clip();
    // the floor sways a little, as it does through moving water
    const f = art.floor, sw = f.width, rows = Math.ceil((P.h + 24) / 5); for (let i = 0; i < rows; i++) { const y = i * 5, o = calm ? 0 : Math.sin(y * .03 + clock * 1.2) * 1.5 + Math.sin(y * .07 - clock * 1.7) * .5; g.drawImage(f, 0, y * S, sw, Math.min(6 * S, f.height - y * S), P.x - 12 + o, P.y - 12 + y, P.w + 24, Math.min(6, f.height / S - y)); }
    for (const l of leaves) if (l.st === 'sink') { const d = ease(Math.min(1, l.t / 3.4)), out = clamp((7 - l.t) / 2, 0, 1); at(art.leaves[l.k].shade, l.x + 18 * (1 - d) + 3, l.y + 24 * (1 - d) + 4, l.r, 110 * l.size * .9, .5 * out); at(art.leaves[l.k].top, l.x, l.y, l.r, 86 * l.size * (1 - .2 * d), (1 - d) * out); at(art.leaves[l.k].under, l.x, l.y, l.r, 86 * l.size * (1 - .2 * d), Math.min(1, d * 1.6) * .85 * out); }
    light(); g.globalAlpha = .62; g.drawImage(art.glow, P.x, P.y, P.w, P.h); g.globalAlpha = 1;
    for (const l of leaves) if (l.st === 'float') at(art.leaves[l.k].shade, l.x + 18, l.y + 24, l.r, 110 * l.size, .5);
    for (const r of rings) { const q = 1 - (1 - r.t) ** 2, a = r.a * (1 - r.t); for (const [o, col] of [[0, '255,255,255'], [3.5, '10,70,92']]) { g.strokeStyle = `rgba(${col},${a * (o ? .3 : .7)})`; g.lineWidth = 2.2; g.beginPath(); g.arc(r.x, r.y, r.size * q + o + 8, 0, TAU); g.stroke(); if (r.size > 40) { g.beginPath(); g.arc(r.x, r.y, r.size * q * .6 + o + 4, 0, TAU); g.stroke(); } } }
    for (const l of leaves) if (l.st === 'float') at(art.leaves[l.k].top, l.x, l.y, l.r, 86 * l.size * (1 + .02 * Math.sin(clock * 2 + l.wob)));
    g.restore(); g.drawImage(art.ground, 0, 0, W, H);
    g.save(); g.beginPath(); g.arc(BIN.x, BIN.y, 35, 0, TAU); g.clip(); for (const l of pile) at(art.leaves[l.k].top, l.to[0], l.to[1], l.r, 72); g.restore();
    for (const l of leaves) if (l.st === 'air') at(art.leaves[l.k].shade, l.x + 18 + l.h * 60, l.y + 24 + l.h * 80, l.r, 110 * l.size, .45 * (1 - l.h * .7) * Math.min(1, l.t * 2));
    // net and pole
    const a = angle(), up = net.dip < 1 ? Math.sin(net.dip * Math.PI) : 0, k = 1 + up * .1;
    g.save(); g.globalAlpha = .4 - up * .12; g.translate(net.x + 12 + up * 26, net.y + 16 + up * 34); g.rotate(a); g.scale(k, k); g.drawImage(art.shade, -120, -100, 240, 200); g.globalAlpha *= .75; pole(g, '#06303f'); g.restore();
    g.save(); g.translate(net.x, net.y - up * 6); g.rotate(a); g.scale(k, k); pole(g); g.drawImage(art.net, -100, -80, 200, 160); g.restore();
    for (const l of leaves) if (l.st === 'net') at(art.leaves[l.k].top, l.x, l.y - up * 6, l.r, 86 * l.size * k); else if (l.st === 'fly') { at(art.leaves[l.k].shade, l.x + 14 + l.h * 40, l.y + 18 + l.h * 80, l.r, 110, .35); at(art.leaves[l.k].top, l.x, l.y, l.r, 86 * mix(l.size, .84, Math.min(1, l.t / .75)) * (1 + l.h * .4)); } else if (l.st === 'air') at(art.leaves[l.k].top, l.x, l.y, l.r, 86 * l.size * (1 + l.h * .6), Math.min(1, l.t * 2.5));
  };

  // before the first game, leaves drift only while the pool is on screen
  const idle = () => state === 'ready' && seen && !calm && !document.hidden;
  const frame = now => { raf = 0; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; step(dt); draw(); if (state === 'play' || state === 'end' || idle()) raf = requestAnimationFrame(frame); };
  const run = () => { last = performance.now(); if (!raf) raf = requestAnimationFrame(frame); }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
  const show = (h, p, b) => { stop(); title.textContent = h; text.textContent = p; go.textContent = b; help.hidden = state === 'done'; card.inert = false; card.classList.add('skim-on'); cv.tabIndex = -1; };
  const play = () => { if (state !== 'paused') { reset(); say.textContent = ''; } state = 'play'; keys = {}; game.classList.add('skim-live'); card.classList.remove('skim-on'); { const b = game.getBoundingClientRect(); if (b.top < 80 || b.bottom > innerHeight) game.scrollIntoView({ block: 'end', behavior: calm ? 'auto' : 'smooth' }); } card.inert = true; cv.tabIndex = 0; cv.focus({ preventScroll: true }); run(); };
  const pause = () => { if (state !== 'play') return; state = 'paused'; keys = {}; show('Paused', `${Math.ceil(left)} seconds left`, 'Carry on'); };
  const finish = () => {
    state = 'end'; keys = {}; quiet = performance.now() + 2100; setTimeout(() => {
      if (state !== 'end') return; state = 'done'; const was = best(), n = c => c === 1 ? '1 leaf' : c + ' leaves', record = got > was; if (record) best(got);
      const line = record ? 'That’s your best score so far.' : got === was && got ? 'That matches your best score.' : `Your best score is ${was}.`; const had = document.activeElement === cv; show(`You scooped ${n(got)}`, line, 'Play again'); say.textContent = `Time’s up. You scooped ${n(got)}. ${line}`; if (had) go.focus({ preventScroll: true });
    }, 1200);
  };
  const rest = () => { state = 'ready'; reset(); game.classList.remove('skim-live'); show('Skim the pool', 'How many leaves can you scoop in 30 seconds?', 'Start'); draw(); if (idle()) run(); };
  const close = () => { rest(); go.focus({ preventScroll: true }); };

  // keys only do anything here while the pool itself has the focus; `quiet` swallows presses left over when the time runs out
  on(root, 'keydown', e => {
    if (e.key === 'Escape' && state !== 'ready') { e.preventDefault(); return close(); } const mine = /^(Arrow(Up|Down|Left|Right)| )$/.test(e.key); if (!mine || e.ctrlKey || e.metaKey || e.altKey) return;
    if (performance.now() < quiet) return e.preventDefault(); if (state === 'play' && e.target === cv) { e.preventDefault(); keys[e.key] = true; if (e.key === ' ') keys.tap = true; }
  });
  on(window, 'keyup', e => { keys[e.key] = false; });
  on(cv, 'blur', () => pause()); on(document, 'visibilitychange', () => { if (document.hidden) pause(); else if (idle()) run(); }); on(go, 'click', () => performance.now() > quiet && play()); on(card, 'click', e => { if (e.target === card && performance.now() > quiet) play(); }); on($('close'), 'click', close);
  on(cv, 'pointerdown', () => state === 'play' && cv.focus());
  const eye = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen) pause(); else if (idle()) run(); }, { threshold: .3 }), size = new ResizeObserver(() => { clearTimeout(later); later = setTimeout(() => { if (cv.clientWidth) { paint(); if (!raf) draw(); if (state === 'play') game.scrollIntoView({ block: 'end' }); } }, 120); });

  S = 0; fit(clamp(cv.clientWidth / cv.clientHeight * H, 700, 4000)); reset(); paint(); rest(); eye.observe(cv); size.observe(cv);
}
