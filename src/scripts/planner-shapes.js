// Pool outlines in metres, as points going anticlockwise. x runs along the length, with the steps at the low end.
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(Math.PI * 2 * i / n));
export const rounded = (L, W, r, n = 8) => { const p = []; [[1, -1, -90], [1, 1, 0], [-1, 1, 90], [-1, -1, 180]].forEach(([x, y, a]) => { for (let i = 0; i <= n; i++) { const t = (a + 90 * i / n) * Math.PI / 180; p.push([x * (L / 2 - r) + r * Math.cos(t), y * (W / 2 - r) + r * Math.sin(t)]); } }); return p; };
export const outline = ({ shape, length: L, width: W }) => {
  if (shape === 'roman') {
    const r = Math.min(W * .36, L * .25), x = -L / 2 + r, arc = [];
    for (let i = 0; i <= 32; i++) { const a = Math.PI / 2 + Math.PI * i / 32; arc.push([x + r * Math.cos(a), r * Math.sin(a)]); }
    return [[x, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [x, W / 2], ...arc];
  }
  if (shape === 'double') {
    const r = Math.min(W * .36, L * .2), x = L / 2 - r, arc = s => Array.from({ length: 25 }, (_, i) => { const a = Math.PI / 2 * s + Math.PI * i / 24; return [s * -x + r * Math.cos(a), r * Math.sin(a)]; });
    return [[-x, -W / 2], [x, -W / 2], ...arc(-1), [x, W / 2], [-x, W / 2], ...arc(1)];
  }
  if (shape === 'soft') return rounded(L, W, Math.min(W * .22, .9));
  if (shape === 'oval' || shape === 'round') return ring(72, a => [L / 2 * Math.cos(a), W / 2 * Math.sin(a)]);
  if (shape === 'l') {
    const leg = W * .7, s = leg / 2, w = Math.min(W, L * .5);
    return [[-L / 2, -W / 2 - s], [L / 2, -W / 2 - s], [L / 2, W / 2 + leg - s], [L / 2 - w, W / 2 + leg - s], [L / 2 - w, W / 2 - s], [-L / 2, W / 2 - s]];
  }
  if (shape === 'kidney') {
    const p = [];
    // two rounded ends, one a little bigger, with a dip along one side
    const soft = (q, n) => Math.sign(q) * Math.abs(q) ** n;
    for (let i = 0; i < 84; i++) { const a = Math.PI * 2 * i / 84, x = soft(Math.cos(a), .82), v = soft(Math.sin(a), .82); p.push([x * L / 2, (v * .5 - (v > 0 ? v * .36 * Math.exp(-((x / .42) ** 2)) : 0)) * (1 - .1 * x)]); }
    const y = p.map(q => q[1]), low = Math.min(...y), tall = Math.max(...y) - low; p.forEach(q => (q[1] = ((q[1] - low) / tall - .5) * W));
    return p;
  }
  return [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]];
};

// The same outline moved outwards by d metres
export const grow = (p, d) => p.map((b, i) => {
  const a = p[(i + p.length - 1) % p.length], c = p[(i + 1) % p.length];
  const n = (s, e) => { const x = e[0] - s[0], y = e[1] - s[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; };
  const m = n(a, b), k = n(b, c), dot = 1 + m[0] * k[0] + m[1] * k[1], s = d / Math.max(dot, .35);
  return [b[0] + (m[0] + k[0]) * s, b[1] + (m[1] + k[1]) * s];
});

// The part of an outline on one side of a line across the pool
export const cut = (p, x, side = -1) => {
  const inside = q => (q[0] - x) * side >= 0, out = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) { const t = (x - a[0]) / (b[0] - a[0]); out.push([x, a[1] + (b[1] - a[1]) * t]); }
  });
  return out;
};

export const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
export const box = p => { const x = p.map(q => q[0]), y = p.map(q => q[1]); return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) }; };

export const inside = (q, p) => p.reduce((on, a, i) => { const b = p[(i + 1) % p.length]; return (a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0] ? !on : on; }, false);

export const choices = {
  what: [['pool', 'Pool'], ['tub', 'Hot tub'], ['both', 'Both']],
  shape: [['rectangle', 'Rectangle'], ['soft', 'Rounded'], ['roman', 'Roman end'], ['double', 'Two Roman ends'], ['l', 'L-shape'], ['kidney', 'Kidney'], ['oval', 'Oval'], ['round', 'Round']],
  floor: [['slope', 'Sloping'], ['flat', 'Level']],
  // the last word marks finishes drawn as small tiles
  finish: [['pearl', 'Pearl white', '#eef0ea'], ['sandy', 'Warm sand', '#dccba8'], ['blue', 'Pale blue', '#9fd0e2'], ['aqua', 'Turquoise', '#4fb9b4', 'tile'], ['mosaic', 'Blue mosaic', '#2f86b4', 'tile'], ['silver', 'Silver grey', '#a7b2b5', 'tile'], ['grey', 'Dark grey', '#59666b', 'tile'], ['black', 'Black', '#2b3235', 'tile']],
  paving: [['sand', 'Sandstone', '#d9c4a0'], ['pale', 'Pale stone', '#e4dfd3'], ['grey', 'Grey stone', '#a9adac'], ['slate', 'Dark slate', '#5d666a'], ['timber', 'Timber deck', '#a77f58'], ['silver', 'Grey deck', '#8f8d87']],
  edge: [['match', 'Match paving', ''], ['white', 'White', '#f1efe9'], ['dark', 'Dark', '#4a5357']],
  light: [['white', 'White', '#d9f3ff'], ['blue', 'Blue', '#4aa8ff'], ['green', 'Green', '#4dffb0'], ['purple', 'Purple', '#b57bff']],
  tshape: [['square', 'Square'], ['round', 'Round'], ['octagon', 'Eight-sided']],
  shell: [['white', 'White', '#f0f1ee'], ['pearl', 'Pearl grey', '#b9c0c2'], ['sky', 'Sky blue', '#a5cfde'], ['dark', 'Graphite', '#4b5357'], ['wood', 'Timber', '#b98a5c']],
  cabinet: [['cedar', 'Cedar', '#a8683f'], ['oak', 'Pale oak', '#c3a27a'], ['ash', 'Ash grey', '#8d9294'], ['coal', 'Charcoal', '#3c4346']],
  setting: [['free', 'Standing on paving'], ['deck', 'Set into a raised deck']],
  spot: [['right', 'Right'], ['left', 'Left'], ['behind', 'Behind'], ['front', 'In front']],
};
export const extras = [['steps', 'Steps'], ['lights', 'Underwater lights'], ['cover', 'Slatted cover'], ['fence', 'Glass fencing'], ['loungers', 'Loungers'], ['parasol', 'Parasol'], ['blade', 'Water blade'], ['ladder', 'Ladder']];
export const tubExtras = [['tlights', 'Lights'], ['tsteps', 'Steps'], ['tcover', 'Cover on'], ['pergola', 'Pergola']];
export const range = { length: [3, 20, .5], width: [2, 8, .5], depth: [1, 3, .1], margin: [.5, 4, .1], tl: [1.4, 6, .1], tw: [1.2, 3, .1], th: [.7, 1.4, .05], turn: [0, 345, 15] };
// Ready-made starting points. These are typical sizes, not particular products.
export const poolSizes = [['Plunge', { length: 4, width: 2.5, depth: 1.4 }], ['Family', { length: 8, width: 4, depth: 1.8 }], ['Large', { length: 12, width: 5, depth: 2 }], ['Lane', { length: 20, width: 2.5, depth: 1.4 }]];
export const tubs = [
  ['For two', { tshape: 'square', tl: 2, tw: 1.5, th: .8, shell: 'pearl', cabinet: 'ash' }], ['Family', { tshape: 'square', tl: 2.2, tw: 2.2, th: .9, shell: 'white', cabinet: 'coal' }],
  ['Round', { tshape: 'round', tl: 2, tw: 2, th: .9, shell: 'sky', cabinet: 'ash' }], ['Wooden', { tshape: 'round', tl: 1.9, tw: 1.9, th: 1.05, shell: 'wood', cabinet: 'cedar' }],
  ['Eight-sided', { tshape: 'octagon', tl: 2.2, tw: 2.2, th: .95, shell: 'dark', cabinet: 'cedar' }], ['Swim spa', { tshape: 'square', tl: 4.6, tw: 2.3, th: 1.3, shell: 'white', cabinet: 'coal' }],
];
export const start = { what: 'pool', shape: 'roman', length: 9, width: 4.5, depth: 1.8, floor: 'slope', finish: 'blue', paving: 'sand', edge: 'match', margin: 1.7, light: 'white', steps: true, lights: true, cover: false, fence: false, loungers: true, parasol: false, blade: false, ladder: false,
  tshape: 'square', tl: 2.2, tw: 2.2, th: .9, shell: 'white', cabinet: 'coal', setting: 'free', tlights: true, tsteps: true, tcover: false, pergola: false, spot: 'right', tx: 0, tz: 0, turn: 0 };
export const shallow = d => (d.floor === 'flat' ? d.depth : Math.min(1.1, d.depth));
// Round things have one size, so the width follows the length
export const tidy = d => { if (d.shape === 'round') d.width = d.length = Math.min(d.length, range.width[1]); if (d.tshape !== 'square') d.tw = d.tl = Math.min(d.tl, range.tw[1]); return d; };

export const EDGE = .32;
// The paved area round the pool: deeper at the back when there are loungers to stand on it
export const patio = d => { const b = box(outline(d)), m = d.margin + EDGE; return { x0: b.x0 - m, x1: b.x1 + m, y0: b.y0 - m, y1: b.y1 + (d.loungers ? Math.max(m, EDGE + 2.7) : m) }; };
export const tubOutline = (d, out = 0) => { const L = d.tl + out * 2, W = d.tw + out * 2; return d.tshape === 'round' ? ring(64, a => [L / 2 * Math.cos(a), W / 2 * Math.sin(a)]) : d.tshape === 'octagon' ? rounded(L, W, L * .29, 1) : rounded(L, W, Math.min(L, W) * .14); };
export const tubPad = d => (d.setting === 'deck' ? 1 : .45); // paving showing on each side of the tub
// Where the hot tub stands, in metres from the middle of the pool. It never overlaps the water.
export const place = d => {
  if (d.what !== 'both') return { x: 0, z: 0 };
  const a = patio(d), t = d.turn * Math.PI / 180, L = d.tl / 2 + tubPad(d), W = d.tw / 2 + tubPad(d), hx = Math.abs(L * Math.cos(t)) + Math.abs(W * Math.sin(t)), hz = Math.abs(L * Math.sin(t)) + Math.abs(W * Math.cos(t));
  if (d.spot === 'free' && clear(d, d.tx, d.tz)) return { x: d.tx, z: d.tz };
  const step = d.tsteps ? .8 : 0;
  return { left: { x: a.x0 - hx, z: 0 }, behind: { x: 0, z: -a.y1 - hz - step }, front: { x: 0, z: -a.y0 + hz } }[d.spot] || { x: a.x1 + hx, z: 0 };
};
export const clear = (d, x, z) => {
  const rim = grow(outline(d), EDGE + .15), t = -d.turn * Math.PI / 180, turn = ([a, b], s) => [a * Math.cos(s) - b * Math.sin(s), a * Math.sin(s) + b * Math.cos(s)], tub = tubOutline(d, .1);
  return !tub.some(q => { const [a, b] = turn(q, -t); return inside([a + x, b - z], rim); }) && !rim.some((q, i) => { const r = rim[(i + 1) % rim.length]; return [0, .25, .5, .75].some(k => inside(turn([q[0] + (r[0] - q[0]) * k - x, q[1] + (r[1] - q[1]) * k + z], t), tub)); });
};

const name = (k, v) => choices[k].find(c => c[0] === v)[1], and = a => a.join(', ').replace(/, ([^,]*)$/, ' and $1'), having = (list, d) => { const on = list.filter(([k]) => d[k]).map(([, l]) => l.toLowerCase()); return on.length ? ` With ${and(on)}.` : ''; };
export const describe = d => {
  const pool = `${name('shape', d.shape)} pool, ${d.shape === 'round' ? d.length + ' m across' : `${d.length} × ${d.width} m`}, ${d.depth} m ${d.floor === 'flat' ? 'deep' : 'at the deep end'}. ${name('finish', d.finish)} finish, ${name('paving', d.paving).toLowerCase()} paving${d.edge === 'match' ? '' : `, ${name('edge', d.edge).toLowerCase()} edge`}.${having(extras, d)}`;
  const spa = d.tshape === 'square' && d.tl >= 3.5, tub = `${spa ? 'Swim spa' : name('tshape', d.tshape) + ' hot tub'}, ${d.tshape === 'square' ? `${d.tl} × ${d.tw} m` : d.tl + ' m across'}, ${d.th} m high, ${d.setting === 'deck' ? 'set into a raised deck' : 'standing on paving'}. ${name('shell', d.shell)} inside, ${name('cabinet', d.cabinet).toLowerCase()} outside${d.what === 'tub' ? `, ${name('paving', d.paving).toLowerCase()} paving` : ''}.${having(tubExtras, d)}`;
  return d.what === 'pool' ? pool : d.what === 'tub' ? tub : `${pool} ${tub}`;
};

// A design as a short code for links, and back again. Anything unexpected falls back to the starting design. Add new parts at the end, so older links keep working.
const parts = ['shape', 'length', 'width', 'depth', 'finish', 'paving', extras, 'what', 'floor', 'edge', 'margin', 'light', 'tshape', 'tl', 'tw', 'th', 'shell', 'cabinet', 'setting', tubExtras, 'spot', 'tx', 'tz', 'turn'];
export const pack = d => parts.map(k => (Array.isArray(k) ? k.map(([e]) => (d[e] ? 1 : 0)).join('') : d[k])).join('_');
export const unpack = s => {
  const bits = String(s || '').split('_'), d = { ...start };
  parts.forEach((k, i) => {
    const v = bits[i]; if (v === undefined || v === '') return;
    if (Array.isArray(k)) { if (/^[01]+$/.test(v)) k.forEach(([e], n) => { if (v[n]) d[e] = v[n] === '1'; }); }
    else if (choices[k]) { if (choices[k].some(c => c[0] === v) || (k === 'spot' && v === 'free')) d[k] = v; }
    else { const n = parseFloat(v), [a, b, step] = range[k] || [-30, 30, .1]; if (n >= a && n <= b) d[k] = +(Math.round(n / step) * step).toFixed(2); }
  });
  return tidy(d);
};
