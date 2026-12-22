// Pool outlines in metres, as points going anticlockwise. x runs along the length, with the steps at the low end.
export const outline = ({ shape, length: L, width: W }) => {
  if (shape === 'roman') {
    const r = Math.min(W * .36, L * .25), x = -L / 2 + r, arc = [];
    for (let i = 0; i <= 32; i++) { const a = Math.PI / 2 + Math.PI * i / 32; arc.push([x + r * Math.cos(a), r * Math.sin(a)]); }
    return [[x, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [x, W / 2], ...arc];
  }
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

export const choices = {
  shape: [['rectangle', 'Rectangle'], ['roman', 'Roman end'], ['l', 'L-shape'], ['kidney', 'Kidney']],
  finish: [['pearl', 'Pearl white', '#eef0ea'], ['blue', 'Pale blue', '#9fd0e2'], ['mosaic', 'Blue mosaic', '#2f86b4'], ['grey', 'Dark grey', '#59666b']],
  paving: [['sand', 'Sandstone', '#d9c4a0'], ['grey', 'Grey stone', '#a9adac'], ['pale', 'Pale stone', '#e4dfd3']],
};
export const extras = [['steps', 'Steps'], ['lights', 'Underwater lights'], ['cover', 'Slatted cover'], ['fence', 'Glass fencing']];
export const start = { shape: 'roman', length: 9, width: 4.5, depth: 1.8, finish: 'blue', paving: 'sand', steps: true, lights: true, cover: false, fence: false };
export const shallow = d => Math.min(1.1, d.depth);

const name = (k, v) => choices[k].find(c => c[0] === v)[1];
export const describe = d => {
  const on = extras.filter(([k]) => d[k]).map(([, l]) => l.toLowerCase());
  return `${name('shape', d.shape)} pool, ${d.length} × ${d.width} m, ${d.depth} m at the deep end. ${name('finish', d.finish)} finish, ${name('paving', d.paving).toLowerCase()} paving.${on.length ? ` With ${on.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : ''}`;
};

// A design as a short code for links, and back again. Anything unexpected falls back to the starting design.
export const pack = d => [d.shape, d.length, d.width, d.depth, d.finish, d.paving, extras.map(([k]) => (d[k] ? 1 : 0)).join('')].join('_');
export const range = { length: [5, 15, .5], width: [2.5, 6, .5], depth: [1.2, 2.4, .1] };
export const unpack = s => {
  const [shape, length, width, depth, finish, paving, on = ''] = String(s || '').split('_'), d = { ...start };
  for (const [k, v] of Object.entries({ shape, finish, paving })) if (choices[k].some(c => c[0] === v)) d[k] = v;
  for (const [k, v] of Object.entries({ length, width, depth })) { const n = parseFloat(v), [a, b, step] = range[k]; if (n >= a && n <= b) d[k] = +(Math.round(n / step) * step).toFixed(1); }
  if (/^[01]{4}$/.test(on)) extras.forEach(([k], i) => (d[k] = on[i] === '1'));
  return d;
};
