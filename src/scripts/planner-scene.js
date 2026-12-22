// The 3D garden and pool for the pool planner. Everything is drawn in code, so there are no models or textures to download.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, Group, Mesh, InstancedMesh, Object3D, Vector3, Vector2, Shape, Path, ShapeGeometry, ExtrudeGeometry, BufferGeometry, Float32BufferAttribute,
  BoxGeometry, CylinderGeometry, ConeGeometry, TubeGeometry, CatmullRomCurve3, SphereGeometry, PlaneGeometry, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, CanvasTexture, RepeatWrapping, SRGBColorSpace, EquirectangularReflectionMapping,
  PMREMGenerator, DirectionalLight, PointLight, HemisphereLight, PCFSoftShadowMap, ACESFilmicToneMapping, DoubleSide, Raycaster, Plane,
} from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { outline, grow, cut, box, shallow, choices, EDGE, patio, place, clear, tubPad } from './planner-shapes.js';
import { buildTub, stillWater } from './planner-tub.js';

const WATER = -.12, colour = (k, v) => choices[k].find(c => c[0] === v)[2];
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const tex = (c, metres) => { const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.repeat.setScalar(1 / metres); return t; };
const shade = (hex, by) => '#' + new Color(hex).offsetHSL(0, 0, by).getHexString();

const lawnTex = () => tex(canvas(512, 512, (g, w) => {
  g.fillStyle = '#5b7d43'; g.fillRect(0, 0, w, w / 2); g.fillStyle = '#50723b'; g.fillRect(0, w / 2, w, w / 2);
  for (let i = 0; i < 26000; i++) { g.strokeStyle = ['rgba(120,160,76,.35)', 'rgba(38,66,28,.35)', 'rgba(92,134,58,.4)'][i % 3]; const x = rnd() * w, y = rnd() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - .5) * 4, y - 2 - rnd() * 5); g.stroke(); }
}), 3);
const paveTex = hex => tex(canvas(1024, 1024, (g, w) => {
  g.fillStyle = shade(hex, -.16); g.fillRect(0, 0, w, w); const n = 4, s = w / n;
  for (let r = 0; r < n; r++) for (let c = -1; c < n; c++) {
    const x = c * s + (r % 2) * s / 2, tone = shade(hex, (rnd() - .5) * .07);
    for (const o of [0, w]) { g.fillStyle = tone; g.fillRect(x + o + 3, r * s + 3, s - 6, s - 6); }
  }
  for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(60,45,25,.05)'; g.beginPath(); g.ellipse(rnd() * w, rnd() * w, 1 + rnd() * 9, 1 + rnd() * 3, .3, 0, 7); g.fill(); }
}), 2.4);
// Boards for decks and cabinets. Lengthways boards run along the texture's width.
const boardTex = (hex, wide, upright) => tex(canvas(512, 512, (g, w) => {
  const n = 6, s = w / n; if (upright) { g.translate(0, w); g.rotate(-Math.PI / 2); }
  for (let i = 0; i < n; i++) { const tone = new Color(hex).offsetHSL((rnd() - .5) * .012, 0, (rnd() - .5) * .07); g.fillStyle = '#' + tone.getHexString(); g.fillRect(0, i * s, w, s); for (let k = 0; k < 26; k++) { g.fillStyle = k % 2 ? 'rgba(255,240,215,.05)' : 'rgba(40,22,8,.07)'; g.fillRect(0, i * s + rnd() * s, w, 1 + rnd() * 2); } g.fillStyle = 'rgba(20,14,8,.6)'; g.fillRect(0, i * s, w, 4); }
}), wide * 6);
const poolTex = kind => tex(canvas(512, 512, (g, w) => {
  const [, , hex, tile] = choices.finish.find(f => f[0] === kind); g.fillStyle = hex; g.fillRect(0, 0, w, w);
  if (tile) { const n = 16, s = w / n; g.fillStyle = shade(hex, .12); g.fillRect(0, 0, w, w); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = shade(hex, (rnd() - .5) * (kind === 'mosaic' || kind === 'aqua' ? .2 : .08)); g.fillRect(x * s + 1, y * s + 1, s - 2, s - 2); } }
  else for (let i = 0; i < 3000; i++) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(rnd() * w, rnd() * w, 3, 3); }
}), .8);
const slatTex = () => tex(canvas(64, 64, (g, w) => { g.fillStyle = '#dfe5e6'; g.fillRect(0, 0, w, w); g.fillStyle = '#aebabd'; g.fillRect(0, 0, 5, w); g.fillStyle = '#f6f8f8'; g.fillRect(5, 0, 10, w); }), .14);

const HAZE = ['#8dab88', '#1b2c2b']; // the far fields, shared by the sky picture and the fog so the two meet
const skyTex = night => {
  const c = canvas(2048, 1024, (g, w, h) => {
    const m = h / 2, s = g.createLinearGradient(0, 0, 0, m); (night ? [[0, '#0a1720'], [.5, '#17394a'], [.8, '#6d5a66'], [.93, '#e08a55'], [1, '#f6b987']] : [[0, '#3f86b8'], [.55, '#8fc1dd'], [.9, '#d3e6ee'], [1, '#e6eef0']]).forEach(a => s.addColorStop(...a));
    g.fillStyle = s; g.fillRect(0, 0, w, m + 1); g.fillStyle = night ? HAZE[1] : HAZE[0]; g.fillRect(0, m, w, m);
    if (!night) for (let i = 0; i < 16; i++) { const x = rnd() * w, y = m * (.45 + rnd() * .38), l = 60 + rnd() * 160; for (let k = 0; k < 26; k++) { g.fillStyle = 'rgba(255,255,255,.055)'; g.beginPath(); g.ellipse(x + (rnd() - .5) * l, y + (rnd() - .5) * 16, 16 + rnd() * 46, 5 + rnd() * 11, 0, 0, 7); g.fill(); } }
    for (const [col, up] of night ? [['#2a3a44', 34], ['#1f3032', 20]] : [['#a3bcb6', 34], ['#8aa892', 20]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, m + 2); for (let x = 0; x <= w; x += 7) { const a = x / w * Math.PI * 2; g.lineTo(x, m - up * (.55 + .2 * Math.sin(a * 5 + up) + .12 * Math.sin(a * 13) + .1 * Math.sin(a * 41 + up))); } g.lineTo(w, m + 2); g.fill(); }
  });
  const t = new CanvasTexture(c); t.mapping = EquirectangularReflectionMapping; t.colorSpace = SRGBColorSpace; return t;
};

const toShape = (p, hole) => { const s = new Shape(p.map(q => new Vector2(...q))); if (hole) s.holes.push(new Path(hole.map(q => new Vector2(...q)))); return s; };
const flat = (p, y, hole) => { const g = new ShapeGeometry(toShape(p, hole)); g.rotateX(-Math.PI / 2); g.translate(0, y, 0); return g; };
const slab = (p, y0, y1, hole) => { const g = new ExtrudeGeometry(toShape(p, hole), { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return g; };

const RIPPLE = `
float wave(vec2 p,float t){return sin(p.x*2.1+t*1.1)*.5+sin(p.y*2.7-t*.9+p.x*.8)*.4+sin((p.x+p.y)*4.6+t*1.7)*.22+sin((p.x*1.3-p.y)*7.3-t*2.1)*.12+sin(p.y*13.+p.x*5.+t*2.6)*.05;}
float caustic(vec2 u,float t){vec2 p=mod(u*2.4,6.2831)-250.,i=p;float c=1.;for(int n=0;n<4;n++){float q=t*(1.-3.5/float(n+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}`;

export function createPlanner(el, { still = false, onLabels, onMove, lines = true } = {}) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.6 : 1.8)); renderer.toneMapping = ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  el.append(renderer.domElement);
  const scene = new Scene(), camera = new PerspectiveCamera(38, 1, .1, 500), controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: !still, dampingFactor: .07, enablePan: false, minPolarAngle: .02, maxPolarAngle: 1.46, minDistance: 2.2, maxDistance: 60, rotateSpeed: .7 });
  const sun = new DirectionalLight(0xfff1dc, 3), hemi = new HemisphereLight(0xcfe6f2, 0x5a6b40, 1); scene.add(sun, sun.target, hemi);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(small ? 1024 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 70 });

  const spill = new PointLight(0x7fd6ee, 0, 16, 1.6), lantern = [-1, 1].map(s => { const l = new PointLight(0xffb070, 0, 13, 1.7); l.position.set(s * 5, 1.6, -7.5); return l; }); spill.position.set(0, .7, 0); const spill2 = new PointLight(0x7fd6ee, 0, 9, 1.6); scene.add(spill, spill2, ...lantern);
  const pm = new PMREMGenerator(renderer), skies = [false, true].map(n => { const t = skyTex(n); return { bg: t, env: pm.fromEquirectangular(t).texture }; }); pm.dispose();
  const time = { value: 0 }, light = { value: 1 }, glow = { value: 0 }, six = () => ({ value: Array.from({ length: 6 }, () => new Vector3(0, -99, 0)) }), lamps = six(), tubLamps = six(), tint = { value: new Color('#80e0ff') }, tubTop = { value: 0 };

  // Inside of the pool: light ripples on the floor, blue building up with depth, and a glow round each lamp
  const wet = (look, top, spots, on) => { const m = new MeshStandardMaterial({ side: DoubleSide, ...look }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uT: time, uL: light, uG: on, uP: spots, uC: tint, uY: top });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW;uniform float uT,uL,uG,uY;uniform vec3 uP[6],uC;${RIPPLE}`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
float dp=max(0.,uY-vW.y);
if(dp>0.){vec3 v=normalize(cameraPosition-vW);float path=dp*(1.+.55/max(v.y,.25));vec3 base=diffuseColor.rgb;
gl_FragColor.rgb*=1.+caustic(vW.xz+vW.y*.5,uT*.6)*.75*uL;
vec3 g=vec3(0.);for(int i=0;i<6;i++){vec3 r=uP[i]-vW;g+=uC*.62/(1.+dot(r,r)*.55);}
gl_FragColor.rgb+=base*g*uG*(1.+caustic(vW.xz,uT*.5)*.35);
gl_FragColor.rgb*=exp(-path*vec3(.42,.085,.05));
gl_FragColor.rgb+=vec3(.012,.085,.11)*(1.-exp(-path*.4))*(.25+uL*.75);}`);
  }; return m; };
  const glow2 = { value: 0 }, inside = wet({ roughness: .55, envMapIntensity: .5 }, { value: WATER }, lamps, glow), shell = wet({ roughness: .22, envMapIntensity: .7 }, tubTop, tubLamps, glow2);
  const water = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uT: time, uTop: { value: new Color() }, uLow: { value: new Color() }, uSun: { value: new Vector3() }, uS: { value: 1 } },
    vertexShader: 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vW;uniform float uT,uS;uniform vec3 uTop,uLow,uSun;${RIPPLE}
void main(){vec2 p=vW.xz*1.5;float e=.05,h=wave(p,uT);vec3 v=normalize(cameraPosition-vW);float far=1./(1.+length(cameraPosition-vW)*.05);
vec3 n=normalize(vec3((h-wave(p+vec2(e,0.),uT))*.055/e*far,1.,(h-wave(p+vec2(0.,e),uT))*.055/e*far));
float f=.02+.98*pow(1.-max(dot(n,v),0.),5.);vec3 r=reflect(-v,n);vec3 sky=mix(uLow,uTop,smoothstep(0.,.65,r.y));
float s=pow(max(dot(r,uSun),0.),420.)*7.*uS;float a=clamp(f*.92+.03+s,0.,1.);gl_FragColor=vec4((sky*(f*.92+.03)+vec3(1.,.95,.85)*s)/a,a);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  const std = (o) => new MeshStandardMaterial({ roughness: .9, envMapIntensity: .6, ...o });
  const lawn = std({ map: lawnTex(), roughness: 1 }), paving = std({}), coping = std({ roughness: .8 }), cover = std({ map: slatTex(), roughness: .5 }), wood = std({ color: '#8a6a4b' }), cloth = std({ color: '#eee9df' }), steel = std({ color: '#c9d0d2', metalness: .9, roughness: .3, envMapIntensity: 1 });
  const glass = new MeshStandardMaterial({ color: '#cfe6ea', transparent: true, opacity: .16, roughness: .05, metalness: .1, envMapIntensity: 1.6, side: DoubleSide, depthWrite: false }), cabinet = std({ roughness: .75 }), soft = std({ color: '#3a4246', roughness: .8 }), canopy = std({ color: '#f1ece1', side: DoubleSide }), stream = new MeshStandardMaterial({ color: '#dff4fa', transparent: true, opacity: .5, roughness: .1, side: DoubleSide, depthWrite: false }), lamp = new MeshBasicMaterial({ color: '#eafcff' }), mark = new MeshBasicMaterial({ color: '#f98743', toneMapped: false });
  const textures = {}; const finishMap = k => (textures['f' + k] ||= poolTex(k)), paveMap = k => (textures['p' + k] ||= k === 'timber' || k === 'silver' ? boardTex(colour('paving', k), .15) : paveTex(colour('paving', k))), cabMap = (k, up) => (textures['c' + k + up] ||= boardTex(colour('cabinet', k), .11, up));

  // Hedge and trees: thousands of small leaves drawn as one object
  const bark = std({ color: '#5a4836' }), leaf = std({ roughness: .8, side: DoubleSide, color: '#ffffff' });
  const spots = [], greens = ['#3d6630', '#4f7d3a', '#2f5228', '#648f45'];
  const garden = new Group(); scene.add(garden);
  const HX = 15, HZ = 12.5;
  const hedge = (x0, z0, x1, z1) => {
    const len = Math.hypot(x1 - x0, z1 - z0), along = [(x1 - x0) / len, (z1 - z0) / len], m = new Mesh(new BoxGeometry(len, 1.75, .8), std({ color: '#23401f', roughness: 1 }));
    m.position.set((x0 + x1) / 2, .87, (z0 + z1) / 2); m.rotation.y = -Math.atan2(along[1], along[0]); m.castShadow = m.receiveShadow = true; garden.add(m);
    for (let i = 0; i < len * (small ? 95 : 190); i++) { const t = rnd() * len, side = rnd(), o = side < .3 ? (rnd() - .5) : side < .65 ? .5 : -.5, y = side < .3 ? 1.78 + rnd() * .09 : rnd() * 1.8; spots.push([x0 + along[0] * t - along[1] * o * .92, y, z0 + along[1] * t + along[0] * o * .92, .13]); }
  };
  hedge(-HX, -HZ, HX, -HZ); hedge(-HX, -HZ, -HX, 6); hedge(HX, -HZ, HX, 6);
  for (const [x, z, s] of [[-11.5, -15.5, 1.15], [-5, -17, .95], [3, -16, 1.2], [10.5, -15.5, 1], [-18, -8, 1.1], [18.5, -6, 1.2], [-18.5, 2, .95]]) {
    const t = new Mesh(new CylinderGeometry(.13 * s, .24 * s, 3 * s, 9), bark); t.position.set(x, 1.5 * s, z); t.castShadow = true; garden.add(t);
    for (let k = 0; k < 7; k++) { const a = k * 2.4, r = k ? 1.05 * s : 0, cx = x + Math.cos(a) * r, cy = (3.6 + (k % 3) * .62) * s, cz = z + Math.sin(a) * r, R = (1.15 + rnd() * .3) * s; const b = new Mesh(new SphereGeometry(R * .84, 12, 9), std({ color: '#27451f', roughness: 1 })); b.position.set(cx, cy, cz); b.castShadow = true; garden.add(b); for (let i = 0; i < (small ? 130 : 280); i++) { const u = rnd() * 2 - 1, q = rnd() * 6.283, w = Math.sqrt(1 - u * u), d = R * (.84 + rnd() * .2); spots.push([cx + w * Math.cos(q) * d, cy + u * d, cz + w * Math.sin(q) * d, .2]); } }
  }
  const leafGeo = new BufferGeometry(); leafGeo.setAttribute('position', new Float32BufferAttribute([-.5, 0, 0, 0, .18, -.6, .5, 0, 0, -.5, 0, 0, .5, 0, 0, 0, .18, .6], 3)); leafGeo.computeVertexNormals();
  const leaves = new InstancedMesh(leafGeo, leaf, spots.length), o = new Object3D(), col = new Color();
  spots.forEach(([x, y, z, s], i) => { o.position.set(x, y, z); o.rotation.set(rnd() * 3, rnd() * 6, rnd() * 3); o.scale.setScalar(s * (.7 + rnd() * .7)); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix); leaves.setColorAt(i, col.set(greens[i % 4]).offsetHSL(0, 0, (rnd() - .5) * .05)); });
  leaves.receiveShadow = true; garden.add(leaves);

  const seat = new Group();
  { const add = (g, m, x, y, z, rz = 0) => { const b = new Mesh(g, m); b.position.set(x, y, z); b.rotation.z = rz; b.castShadow = b.receiveShadow = true; seat.add(b); }; // points along x, feet at the low end
    add(new BoxGeometry(1.95, .06, .66), wood, 0, .27, 0); add(new BoxGeometry(1.3, .09, .6), cloth, -.3, .345, 0); add(new BoxGeometry(.72, .09, .6), cloth, .63, .53, 0, .62); for (const x of [-.85, .85]) for (const z of [-.27, .27]) add(new BoxGeometry(.06, .27, .06), wood, x, .135, z); }

  const pool = new Group(); scene.add(pool); let design, marks, spa = null, what = '', centre = new Vector3(0, -.2, 0), radius = 0, night = false, w = 1, h = 1, dirty = true;
  let ground, plot; const seats = [], posts = [];
  const put = (geo, mat, { cast = false, receive = true } = {}) => { const m = new Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = receive; pool.add(m); return m; };
  const wallGeo = (p, yAt) => { const pos = [], uv = []; let run = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), ya = yAt(a[0]), yb = yAt(b[0]); pos.push(a[0], 0, -a[1], b[0], yb, -b[1], a[0], ya, -a[1], a[0], 0, -a[1], b[0], 0, -b[1], b[0], yb, -b[1]); uv.push(run, 0, run + l, yb, run, ya, run, 0, run + l, 0, run + l, yb); run += l; }); const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };

  const update = d => {
    design = d; const at0 = place(d); d.tx = +at0.x.toFixed(2); d.tz = +at0.z.toFixed(2); seats.length = posts.length = 0; spa = null; tint.value.set(colour('light', d.light)); const wantPool = d.what !== 'tub', wantTub = d.what !== 'pool';
    paving.map = paveMap(d.paving); paving.needsUpdate = true; coping.color.set(d.edge === 'match' ? colour('paving', d.paving) : colour('edge', d.edge)).offsetHSL(0, d.edge === 'match' ? -.05 : 0, d.edge === 'match' ? .07 : 0);  seed = 99; pool.children.slice().forEach(c => { pool.remove(c); c.traverse(x => { if (x.geometry && x.userData.keep !== true) x.geometry.dispose(); }); });
    lamps.value.forEach(v => v.set(0, -99, 0)); const G = 220, turf = [[-G, -G], [G, -G], [G, G], [-G, G]]; marks = new Group(); marks.at = {}; let b, a;
    const bar = (wx, wz, px, pz) => { const m = new Mesh(new BoxGeometry(wx, .012, wz), mark); m.position.set(px, .06, pz); marks.add(m); };
    if (wantPool) {
    const p = outline(d); b = box(p); const rim = grow(p, EDGE), low = shallow(d), yAt = x => -(low + (d.depth - low) * Math.min(1, Math.max(0, (x - b.x0) / (b.x1 - b.x0))));
    a = patio(d); const deck = [[a.x0, a.y0], [a.x1, a.y0], [a.x1, a.y1], [a.x0, a.y1]];
    inside.map = finishMap(d.finish); inside.needsUpdate = true; 
    plot = { p, rim, deck, b, near: -a.y0 }; ground = put(flat(turf, 0, deck), lawn);
    put(slab(deck, -.05, .02, rim), paving, { cast: true }); put(slab(rim, -.08, .06, p), coping, { cast: true });
    const floor = flat(p, 0), fp = floor.attributes.position; for (let i = 0; i < fp.count; i++) fp.setY(i, yAt(fp.getX(i))); floor.computeVertexNormals(); put(floor, inside); put(wallGeo(p, yAt), inside);
    if (d.steps) for (let i = 0; i < 3; i++) { const s = cut(p, b.x0 + (['roman', 'double', 'oval', 'round', 'kidney'].includes(d.shape) ? .55 : .4) + (i + 1) * .34); if (s.length > 2) put(slab(grow(s, -.004), -low - .2, WATER - .16 - i * .26), inside); }
    const surf = put(flat(p, WATER), water, { receive: false }); surf.renderOrder = 2;
    if (d.cover) { const c = cut(grow(p, -.03), b.x0 + (b.x1 - b.x0) * .52, 1); if (c.length > 2) put(slab(c, WATER - .02, WATER + .035), cover, { cast: true }); }
    const at = []; if (d.lights) { const n = d.length > 9 ? 3 : 2; for (let i = 0; i < n; i++) for (const s of [0, 1]) { const x = b.x0 + (b.x1 - b.x0) * (.3 + .55 * i / (n - 1)), hits = p.map((q, k) => [q, p[(k + 1) % p.length]]).filter(([q, r]) => (q[0] - x) * (r[0] - x) < 0).map(([q, r]) => q[1] + (r[1] - q[1]) * (x - q[0]) / (r[0] - q[0])).sort((m, k) => m - k); if (hits.length < 2) continue; const y = s ? hits.at(-1) - .02 : hits[0] + .02; at.push(new Vector3(x, -.62, -y)); } }
    lamps.value.forEach((v, i) => at[i] && v.copy(at[i]));
    for (const v of at) { const l = put(new CylinderGeometry(.11, .11, .03, 20), lamp, { receive: false }); l.rotation.x = Math.PI / 2; l.position.copy(v); }
    if (d.fence) {
      const gap = 1.2, side = (x0, z0, x1, z1, open) => { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 1.5)); for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t; const q = put(new CylinderGeometry(.025, .025, 1.12, 10), steel, { cast: true }); q.position.set(x, .56, z); posts.push(q); if (i < n && !(open && i === n - 1)) { const g = put(new BoxGeometry(len / n - .1, .98, .012), glass, { receive: false }); g.position.set(x + (x1 - x0) / n / 2, .57, z + (z1 - z0) / n / 2); g.rotation.y = -Math.atan2(z1 - z0, x1 - x0); g.renderOrder = 3; posts.push(g); } } };
      const i = .08; side(a.x0 + i, -a.y0 - i, a.x1 - i, -a.y0 - i, true); side(a.x1 - i, -a.y0 - i, a.x1 - i, -a.y1 + i); side(a.x1 - i, -a.y1 + i, a.x0 + i, -a.y1 + i); side(a.x0 + i, -a.y1 + i, a.x0 + i, -a.y0 - i);
    }
    if (d.ladder) { const x = b.x0 + (b.x1 - b.x0) * .82, ys = p.map((q, k) => [q, p[(k + 1) % p.length]]).filter(([q, s]) => (q[0] - x) * (s[0] - x) < 0).map(([q, s]) => q[1] + (s[1] - q[1]) * (x - q[0]) / (s[0] - q[0])), z = -Math.min(...ys); // rails curve up and over the edge
      for (const s of [-.24, .24]) { const rail = put(new TubeGeometry(new CatmullRomCurve3([[0, -1, -.1], [0, .2, -.1], [0, .72, -.02], [0, .82, .2], [0, .66, .42], [0, .02, .5]].map(q => new Vector3(...q))), 28, .021, 10), steel, { cast: true }); rail.position.set(x + s, 0, z); posts.push(rail); }
      for (const y of [-.3, -.58, -.86]) posts.push(Object.assign(put(new BoxGeometry(.48, .03, .09), steel), { name: 'rung' })), posts.at(-1).position.set(x, y, z - .1); }
    if (d.blade) { const x = d.shape === 'l' ? b.x1 - Math.min(d.width, d.length * .5) / 2 : 0, top = Math.max(...p.map((q, k) => [q, p[(k + 1) % p.length]]).filter(([q, s]) => (q[0] - x) * (s[0] - x) <= 0 && q[0] !== s[0]).map(([q, s]) => q[1] + (s[1] - q[1]) * (x - q[0]) / (s[0] - q[0]))), z = -top - EDGE - .16, wide = Math.min(1.5, d.length * .3); // a low wall with a sheet of water falling from it
      const w1 = put(new BoxGeometry(wide + .5, .95, .3), coping, { cast: true }); w1.position.set(x, .475, z); const lip = put(new BoxGeometry(wide, .03, .24), steel, { cast: true }); lip.position.set(x, .8, z + .2); posts.push(w1, lip);
      const reach = EDGE + .12, fall = new PlaneGeometry(wide, 1, 1, 14), f = fall.attributes.position; for (let i = 0; i < f.count; i++) { const t = .5 - f.getY(i); f.setXYZ(i, f.getX(i), .8 + (WATER - .8) * t * t, z + .3 + reach * t); } fall.computeVertexNormals(); const sheet = put(fall, stream, { receive: false }); sheet.renderOrder = 3; posts.push(sheet); }
    const by = d.blade && d.shape !== 'l' ? Math.min(1.5, d.length * .3) / 2 + 1.2 : 0; // beside the water blade, not behind it
    if (d.parasol) { const x = d.loungers ? .48 + by : b.x0, z = -(b.y1 + EDGE + (d.loungers ? 1.75 : Math.min(d.margin * .6, 1.2))), pole = put(new CylinderGeometry(.03, .03, 2.4, 12), wood, { cast: true }), top = put(new ConeGeometry(1.45, .5, 8, 1, true), canopy, { cast: true }), foot = put(new CylinderGeometry(.27, .29, .07, 24), soft, { cast: true }); pole.position.set(x, 1.2, z); top.position.set(x, 2.3, z); foot.position.set(x, .055, z); posts.push(pole, top, foot); }
    if (d.loungers) for (const x of [-.1 + by, 1.05 + by]) { const s = seat.clone(true); s.traverse(q => (q.userData.keep = true)); s.position.set(x, .02, -(b.y1 + EDGE + 1.45)); s.rotation.y = Math.PI / 2; seats.push(s); pool.add(s); }
    // orange measuring lines
    const z = -b.y0 + EDGE + .5, x = b.x1 + EDGE + .5; bar(b.x1 - b.x0, .035, (b.x0 + b.x1) / 2, z); for (const q of [b.x0, b.x1]) bar(.035, .3, q, z); const W0 = -b.y0, W1 = W0 - d.width; if (d.shape === 'l') { bar(.035, d.width, x, (W0 + W1) / 2); for (const q of [W0, W1]) bar(.3, .035, x, q); } else { bar(.035, b.y1 - b.y0, x, -(b.y0 + b.y1) / 2); for (const q of [-b.y0, -b.y1]) bar(.3, .035, x, q); }
    marks.at = { length: new Vector3((b.x0 + b.x1) / 2, .05, z + .1), width: new Vector3(x + .1, .05, d.shape === 'l' ? (W0 + W1) / 2 : -(b.y0 + b.y1) / 2) };
    } else { ground = put(flat(turf, 0), lawn); plot = null; }
    if (wantTub) {
      const wooden = d.shell === 'wood'; shell.color.set(colour('shell', d.shell)); shell.map = wooden ? (textures.staves ||= boardTex('#ffffff', .11, true)) : null; shell.roughness = wooden ? .7 : .22; shell.needsUpdate = true; cabinet.map = cabMap(d.cabinet, wooden); cabinet.needsUpdate = true;
      spa = buildTub(d, { shell, cabinet, water, wood, steel, paving, soft, lamp, flat, slab }); spa.group.rotation.y = -d.turn * Math.PI / 180; pool.add(spa.group); tubTop.value = spa.level; moveTub(d.tx, d.tz);
      const t = d.turn * Math.PI / 180, c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t)), hx = d.tl / 2 * c + d.tw / 2 * s, hz = d.tl / 2 * s + d.tw / 2 * c, pad = tubPad(d), box2 = { x0: d.tx - hx, x1: d.tx + hx, y0: -d.tz - hz, y1: -d.tz + hz };
      if (!wantPool) { b = box2; a = { x0: b.x0 - pad, x1: b.x1 + pad, y0: b.y0 - pad, y1: b.y1 + pad }; plot = { near: d.tw / 2 + pad + (d.tsteps ? .9 : 0) };
        const g = new Group(); g.rotation.y = spa.group.rotation.y; const own = marks; marks = g; marks.at = {}; const z = -d.tw / 2 - pad - .2, x = d.tl / 2 + pad + .2; bar(d.tl, .03, 0, z); for (const q of [-1, 1]) bar(.03, .2, q * d.tl / 2, z); bar(.03, d.tw, x, 0); for (const q of [-1, 1]) bar(.2, .03, x, q * d.tw / 2); own.clear();
        marks.at = { length: new Vector3(0, .05, z - .1).applyAxisAngle(up, g.rotation.y), width: new Vector3(x + .1, .05, 0).applyAxisAngle(up, g.rotation.y) }; }
      else { a = { x0: Math.min(a.x0, box2.x0 - pad), x1: Math.max(a.x1, box2.x1 + pad), y0: Math.min(a.y0, box2.y0 - pad), y1: Math.max(a.y1, box2.y1 + pad) }; plot.near = -a.y0; }
    } else tubLamps.value.forEach(v => v.set(0, -99, 0));
    marks.visible = lines; pool.add(marks);
    garden.scale.set(Math.max(1, (Math.max(-a.x0, a.x1) + 1.2) / HX), 1, Math.max(1, (a.y1 + 1.2) / HZ)); // a bigger garden for a bigger design
    centre = wantPool && wantTub ? new Vector3((a.x0 + a.x1) / 2 * .7, -.2, -(a.y0 + a.y1) / 2 * .7) : new Vector3(0, wantPool ? -.2 : .3, 0);
    const R = !wantPool ? Math.max(3.1, Math.max(d.tl, d.tw) * 1.5 + (d.setting === 'deck' ? 1 : 0) + (d.pergola ? .9 : 0)) : wantTub ? Math.max((a.x1 - a.x0) * .85, (a.y1 - a.y0) * 1.05) : Math.max(b.x1 - b.x0 + 2, (b.y1 - b.y0) * 1.5);
    if (what !== d.what) { radius = 0; what = d.what; } controls.target.copy(centre); if (!radius) { radius = R; view('corner', true); } else if (Math.abs(R - radius) > .01) { camera.position.sub(controls.target).multiplyScalar(R / radius).add(controls.target); radius = R; }
    lit(); renderer.shadowMap.needsUpdate = true; dirty = true;
  };

  const up = new Vector3(0, 1, 0), lit = () => { spill.color.copy(tint.value); spill2.color.copy(tint.value); spill.intensity = night && design?.lights && design.what !== 'tub' ? 9 : 0; spill2.intensity = night && spa && design.tlights && !design.tcover ? 3.5 : 0; };
  const moveTub = (x, z) => { spa.group.position.set(x, .02, z); spa.group.updateMatrixWorld(true); tubLamps.value.forEach((v, i) => (spa.lamps[i] ? v.set(...spa.lamps[i]).applyMatrix4(spa.group.matrixWorld) : v.set(0, -99, 0))); spill2.position.set(x, design.th + .5, z); };
  // Camera moves glide rather than jump
  let glide; const reach = () => radius * 1.42 * Math.max(1, 1.5 / camera.aspect);
  const view = (name, now) => { const r = reach(), to = name === 'above' ? new Vector3(0, r * 1.02, .02) : name === 'side' ? new Vector3(0, r * .22, r * .92) : new Vector3(r * .5, r * .37, r * .8); to.add(centre); if (now || still) { camera.position.copy(to); controls.target.copy(centre); controls.update(); dirty = true; } else glide = { from: camera.position.clone().sub(centre), to: to.sub(centre), t: 0 }; };
  controls.addEventListener('start', () => (glide = null)); controls.addEventListener('change', () => (dirty = true));

  const setNight = n => {
    night = n; const s = skies[+n]; scene.background = s.bg; scene.environment = s.env; scene.environmentIntensity = n ? 1.1 : .75;  scene.fog = new Fog(HAZE[+n], 26, 110);
    sun.color.set(n ? 0xffa468 : 0xfff0d8); sun.intensity = n ? .5 : 3.1; sun.position.set(...(n ? [-20, 7, -14] : [-11, 17, 9])); hemi.intensity = n ? 1.5 : .75; lit(); lantern.forEach(l => (l.intensity = n ? 26 : 0)); hemi.color.set(n ? 0x5a7f97 : 0xcfe6f2); light.value = n ? .06 : 1; lamp.color.set(n ? '#ffffff' : '#dbeef2');
    water.uniforms.uTop.value.set(n ? '#1b3f52' : '#6fb0d6'); water.uniforms.uLow.value.set(n ? '#c98261' : '#dcebf1'); water.uniforms.uSun.value.copy(sun.position).normalize(); water.uniforms.uS.value = n ? .25 : 1; renderer.toneMappingExposure = n ? 1.25 : .92; renderer.shadowMap.needsUpdate = true; dirty = true;
  };

  // Drag the hot tub to stand it somewhere else
  const ray = new Raycaster(), lawnPlane = new Plane(up, 0), spot = new Vector3(), hold = new Vector3(); let held = null;
  const aim = e => { const q = renderer.domElement.getBoundingClientRect(); ray.setFromCamera(new Vector2((e.clientX - q.left) / q.width * 2 - 1, 1 - (e.clientY - q.top) / q.height * 2), camera); }, over = e => { if (design?.what !== 'both' || !spa || e.target !== renderer.domElement) return false; aim(e); return ray.intersectObject(spa.group, true).length > 0; };
  el.addEventListener('pointerdown', e => { if (!over(e) || !ray.ray.intersectPlane(lawnPlane, spot)) return; e.stopPropagation(); held = e.pointerId; hold.copy(spa.group.position).sub(spot); glide = null; renderer.domElement.setPointerCapture(held); renderer.domElement.style.cursor = 'move'; }, true);
  el.addEventListener('pointermove', e => { if (held === null) { if (e.pointerType === 'mouse' && !e.buttons) renderer.domElement.style.cursor = over(e) ? 'move' : ''; return; } if (e.pointerId !== held) return; e.stopPropagation(); aim(e); if (!ray.ray.intersectPlane(lawnPlane, spot)) return; const m = Math.max(design.tl, design.tw) / 2 + tubPad(design), X = HX * garden.scale.x - m - .5, x = Math.min(X, Math.max(-X, spot.x + hold.x)), z = Math.min(13, Math.max(-HZ * garden.scale.z + m + .5, spot.z + hold.z)); if (!clear(design, x, z)) return; moveTub(x, z); dirty = renderer.shadowMap.needsUpdate = true; }, true);
  const drop = e => { if (e.pointerId !== held) return; held = null; renderer.domElement.style.cursor = ''; onMove?.(+spa.group.position.x.toFixed(1), +spa.group.position.z.toFixed(1)); }; el.addEventListener('pointerup', drop, true); el.addEventListener('pointercancel', drop, true);

  let away = false;
  const size = () => { w = el.clientWidth; h = el.clientHeight; if (!w || !h || away) return; const old = camera.aspect; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); if (radius) camera.position.sub(controls.target).multiplyScalar(Math.max(1, 1.5 / camera.aspect) / Math.max(1, 1.5 / old)).add(controls.target); dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(el); size();
  const v = new Vector3(), labels = () => { if (!onLabels || !marks) return; const out = {}; for (const [k, q] of Object.entries(marks.at)) { v.copy(q).project(camera); out[k] = { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, show: v.z < 1 && Math.abs(v.x) < .97 && Math.abs(v.y) < .95 }; } if (design.what === 'both' && spa && design.spot !== 'free') { v.copy(spa.group.position).setY(design.th + .55).project(camera); out.tub = { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, show: v.z < 1 && Math.abs(v.x) < .93 && Math.abs(v.y) < .9 }; } onLabels(out); };

  let shown = true, raf = 0, last = 0; const io = new IntersectionObserver(e => { shown = e.at(-1).isIntersecting; go(); }); io.observe(el);
  const frame = now => {
    raf = 0; if (away) return; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    if (glide) { glide.t = Math.min(1, glide.t + dt / 1.1); const e = glide.t < .5 ? 2 * glide.t ** 2 : 1 - (2 - 2 * glide.t) ** 2 / 2; camera.position.lerpVectors(glide.from, glide.to, e).setLength(glide.from.length() * (1 - e) + glide.to.length() * e).add(centre); if (glide.t === 1) glide = null; dirty = true; }
    controls.update(); glow2.value += ((design?.tlights ? (night ? 1 : .05) : 0) - glow2.value) * (still ? 1 : Math.min(1, dt * 3)); glow.value += ((night && design?.lights ? 1 : design?.lights ? .05 : 0) - glow.value) * (still ? 1 : Math.min(1, dt * 3));
    if (!still) time.value += dt; if (!still || dirty) { dirty = false; renderer.render(scene, camera); labels(); } go();
  };
  const go = () => { if (!raf && shown && !document.hidden && !away) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', go); setNight(false); go();

  // Used by planner-ar.js. Hides our garden and lawn; an unseen sheet of ground stops you seeing the pool walls through the grass.
  const hideMat = new MeshBasicMaterial({ colorWrite: false });
  const toGarden = () => {
    away = true; const was = [scene.background, scene.fog, renderer.toneMappingExposure], sheet = new Mesh(ground.geometry, hideMat); sheet.renderOrder = -1; pool.add(sheet);
    scene.background = scene.fog = null; garden.visible = ground.visible = marks.visible = false; renderer.shadowMap.needsUpdate = true; onLabels?.({});
    return () => { pool.remove(sheet); [scene.background, scene.fog, renderer.toneMappingExposure] = was; garden.visible = ground.visible = pool.visible = true; marks.visible = lines; away = false; camera.aspect = 0; size(); view('corner', true); renderer.shadowMap.needsUpdate = dirty = true; go(); };
  };
  const snap = (sw, sh) => { const hid = [marks, ...seats, ...posts, ...(spa ? [spa.group] : [])], pr = renderer.getPixelRatio(), n = night; setNight(false); hid.forEach(m => (m.visible = false)); renderer.setPixelRatio(1); renderer.setSize(sw, sh, false); return () => { hid.forEach(m => (m.visible = true)); marks.visible = lines; renderer.setPixelRatio(pr); renderer.setSize(w, h); setNight(n); renderer.render(scene, camera); }; };
  const flatParts = () => { const stand = new Group(); [...seats, ...posts].filter(m => m.name !== 'rung').forEach(m => { const c = m.clone(); c.position.y += .04; stand.add(c); }); if (spa) { const c = spa.group.clone(true); c.traverse(m => { if (m.material === water) m.material = stillWater; }); if (plot.p) c.position.y += .03; stand.add(c); } if (!plot.p) return { stand }; return { deck: slab(plot.deck, 0, .05, plot.rim), coping: slab(plot.rim, 0, .08, plot.p), water: flat(plot.p, .015), box: plot.b, stand }; };
  const tick = now => { const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; time.value += dt; };
  return { update, view, setNight, toGarden, snap, flat: flatParts, tick, near: () => plot.near, pool, screen: () => { const v = spa.group.position.clone().project(camera); return [(v.x + 1) / 2 * w, (1 - v.y) / 2 * h]; }, parts: { renderer, scene, paving, coping }, info: () => renderer.info.render };
}
