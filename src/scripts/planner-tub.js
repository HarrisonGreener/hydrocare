// The hot tub: a moulded shell, a panelled cabinet and what stands round it, all drawn in code to the size asked for.
import { BufferGeometry, Float32BufferAttribute, BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { tubOutline } from './planner-shapes.js';

// Even steps round an outline, so the seats can be spaced along it
const even = (p, n) => {
  const len = [0]; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }); const all = len.at(-1), out = []; let k = 0;
  for (let i = 0; i < n; i++) { const at = all * i / n; while (len[k + 1] <= at) k++; const a = p[k], b = p[(k + 1) % p.length], t = (at - len[k]) / (len[k + 1] - len[k]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  return { p: out, all };
};
// Skin stretched over rings. Each ring is [how far in from the outside, height]; the first can vary from point to point.
const skin = (p, all, L, W, rings, cap) => {
  const n = p.length, pos = [], uv = [], idx = [];
  for (const [d, y] of rings) for (let i = 0; i <= n; i++) { const q = p[i % n], e = typeof d === 'function' ? d(q, i / n) : d; pos.push(q[0] * (1 - 2 * e / L), y, -q[1] * (1 - 2 * e / W)); uv.push(all * i / n, y); }
  for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  if (cap) { const c = pos.length / 3, r = (rings.length - 1) * (n + 1); pos.push(0, rings.at(-1)[1], 0); uv.push(0, 0); for (let i = 0; i < n; i++) idx.push(r + i, r + i + 1, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let r = 0; r < rings.length; r++) { const a = r * (n + 1), b = a + n, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; for (const i of [a, b]) N.setXYZ(i, x / l, y / l, z / l); } // hide the join
  return g;
};

export function buildTub(d, { shell, cabinet, water, wood, steel, paving, soft, lamp, flat, slab }) {
  const g = new Group(), L = d.tl, W = d.tw, h = d.th, { p, all } = even(tubOutline(d), 160), spa = L >= 3.5, wooden = d.shell === 'wood', lamps = [];
  const put = (geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
  const wall = wooden ? .08 : .2, room = Math.min(L, W) / 2 - wall - .3, deep = Math.max(.12, Math.min(.38, room)), seats = wooden || spa ? 0 : Math.max(4, Math.round(all / 1.35));
  const bump = t => (seats ? .035 * Math.cos(t * seats * Math.PI * 2) ** 2 : 0), bench = q => (spa ? .05 + (deep + .1 - .05) * Math.min(1, Math.max(0, (-q[0] - L * .14) / .25)) : deep);
  const seatY = Math.max(.3, h - .5), top = h + .012;
  put(skin(p, all, L, W, wooden
    ? [[-.03, h - .05], [-.03, h], [.09, h], [.09, h - .05], [.08, h - .06], [.08, seatY + .01], [.08, seatY], [q => .08 + bench(q), seatY], [q => .08 + bench(q), seatY - .04], [.1, seatY - .05], [.1, .1]]
    : [[-.025, h - .075], [-.035, h - .045], [-.03, h - .012], [0, top], [.13, top], [.17, h], [(q, t) => .2 + bump(t), h - .07], [(q, t) => .23 + bump(t) * 1.3, seatY + .1], [(q, t) => .27 + bump(t), seatY + .02], [(q, t) => .31 + bump(t), seatY], [(q, t) => .23 + bench(q) + bump(t) * 1.6, seatY - .015], [(q, t) => .28 + bench(q) + bump(t) * 1.6, seatY - .06], [q => .32 + bench(q), .16], [q => .37 + bench(q), .11]], true), shell);
  put(skin(p, all, L, W, [[.02, 0], [.02, .06], [0, .06], [0, h - .05]]), cabinet);
  if (wooden) for (const y of [.22, h - .24]) put(skin(p, all, L, W, [[-.004, y], [-.012, y + .005], [-.012, y + .035], [-.004, y + .04]]), steel);
  const level = h - (wooden ? .16 : .12); let surface = null;
  if (!d.tcover) { surface = put(flat(p.map(q => [q[0] * (1 - 2 * (wall + .012) / L), q[1] * (1 - 2 * (wall + .012) / W)]), level), water, 0, 0, 0, false); surface.receiveShadow = false; surface.renderOrder = 2; }
  if (!wooden && !d.tcover) {
    // jets in the seat backs, and a headrest above every other one
    const jet = new CylinderGeometry(.028, .034, .02, 14).rotateX(Math.PI / 2), pad = new BoxGeometry(.24, .07, .055), n = seats || 6;
    for (let i = 0; i < n; i++) { const t = spa ? .5 + (i - 2.5) * .055 : (i + .25) / n, q = p[Math.floor(((t + 1) % 1) * p.length)], at = (e, y) => [q[0] * (1 - 2 * e / L), y, -q[1] * (1 - 2 * e / W)], face = Math.atan2(-q[0] / L, q[1] / W);
      for (const y of [seatY + .16, seatY + .25]) if (y < level - .03) put(jet, steel, ...at(.235, y), false).rotation.y = face;
      if (i % 2 === 0) put(pad, soft, ...at(.185, h - .005), false).rotation.y = face; }
    const c = put(new BoxGeometry(.2, .012, .1), soft, 0, top + .004, W / 2 - .08, false); c.rotation.y = 0;
  }
  if (d.tcover) { put(skin(p, all, L, W, [[-.03, h - .06], [-.045, h - .02], [-.045, h + .075], [-.02, h + .1], [.1, h + .105]], true), soft); put(new BoxGeometry(.02, .012, W + .05), steel, 0, h + .106, 0, false); }
  if (d.tlights) for (const x of spa ? [-.3, 0, .3] : [-.12, .12]) { const v = [x * L, seatY - .12, 0]; lamps.push(v); if (!d.tcover) put(new CylinderGeometry(.05, .05, .012, 18), lamp, v[0], .12, 0, false); }

  // what it stands on
  let floor = 0; const step = (y, z, w, mat) => { put(new BoxGeometry(w, .05, .3), mat, 0, y - .025, z); for (const x of [-w / 2 + .03, w / 2 - .03]) put(new BoxGeometry(.05, y - .05, .28), mat, x, (y - .05) / 2, z); };
  if (d.setting === 'deck') {
    floor = Math.max(.3, h - .22); const x = L / 2 + .99, z = W / 2 + .99, rect = [[-x, -z], [x, -z], [x, z], [-x, z]]; put(slab(rect, 0, floor, p.map(q => [q[0] * (1 - .02 / L), q[1] * (1 - .02 / W)])), paving);
    if (d.tsteps) { const n = Math.ceil(floor / .2) - 1; for (let i = 1; i <= n; i++) step(floor * i / (n + 1), z + .15 + (n - i) * .3, 1.4, wood); }
  } else {
    const x = L / 2 + .45, z = W / 2 + .45; put(slab([[-x, -z], [x, -z], [x, z], [-x, z]], 0, .045), paving, 0, 0, 0, false);
    if (d.tsteps) { const n = Math.max(1, Math.round(h / .22) - 2); for (let i = 1; i <= n; i++) step(.045 + (h - .05) * i / (n + 1), W / 2 + .2 + (n - i) * .3, .8, wood); }
  }
  if (d.pergola) {
    const x = L / 2 + (floor ? .88 : .36), z = W / 2 + (floor ? .88 : .36), y = Math.max(2.35, floor + 2.15); for (const a of [-x, x]) { for (const b of [-z, z]) put(new BoxGeometry(.11, y - .02, .11), wood, a, y / 2, b); }
    for (const b of [-z, z]) put(new BoxGeometry(x * 2 + .5, .16, .06), wood, 0, y, b); const n = Math.round(x * 2 / .38); for (let i = 0; i <= n; i++) put(new BoxGeometry(.045, .12, z * 2 + .5), wood, -x + x * 2 * i / n, y + .13, 0);
  }
  return { group: g, level, lamps, surface };
}
// For Apple's viewer, which knows nothing of our moving water
export const stillWater = new MeshStandardMaterial({ color: '#7fc4d6', transparent: true, opacity: .55, roughness: .05 });
