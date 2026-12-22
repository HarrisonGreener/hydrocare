// Puts the pool in a real garden through a phone's camera, at full size.
// Android (Chrome): the pool is sunk into the ground, live. iPhone: the design is saved as a 3D file on the phone and opened in Apple's own viewer.
import { Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, RingGeometry, CanvasTexture, SRGBColorSpace, OrthographicCamera, Vector3, Quaternion, Euler } from 'three';

export const canDo = async () => {
  const apple = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Only Safari opens a design made on the phone. Other iPhone browsers, and pages opened inside another app, do nothing when tapped.
  if (apple) return /Version\/[\d.]+.*Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo|GSA|YaBrowser/.test(navigator.userAgent) && document.createElement('a').relList?.supports?.('ar') ? 'iphone' : 'notsafari';
  try { if (await navigator.xr?.isSessionSupported('immersive-ar')) return 'android'; } catch { /* no camera view */ }
  return '';
};

export async function android(plan, ui) {
  const { renderer, scene } = plan.parts, say = t => (ui.querySelector('[data-say]').textContent = t), again = ui.querySelector('[data-again]'), done = ui.querySelector('[data-done]');
  const session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test', 'local-floor'], optionalFeatures: ['dom-overlay'], domOverlay: { root: ui } });
  ui.hidden = false; const back = plan.toGarden();
  const ring = new Mesh(new RingGeometry(.16, .21, 40).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#f98743', toneMapped: false })); ring.visible = false; scene.add(ring);
  renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local-floor'); await renderer.xr.setSession(session);
  const base = renderer.xr.getReferenceSpace(), looking = await session.requestReferenceSpace('viewer'), source = await session.requestHitTestSource({ space: looking });
  let hit = null, eye = null, spot = null, turn = 0;
  const seat = () => { const q = new Quaternion().setFromEuler(new Euler(0, turn, 0)); renderer.xr.setReferenceSpace(base.getOffsetReferenceSpace(new XRRigidTransform({ x: spot.x, y: spot.y, z: spot.z }, { x: q.x, y: q.y, z: q.z, w: q.w }))); };
  const search = () => { spot = null; plan.pool.visible = false; again.hidden = true; renderer.xr.setReferenceSpace(base); say('Point your phone at the ground and move it slowly.'); };
  // The tap marks the near edge of the paving, and the pool lies beyond it
  const place = () => { if (spot || !hit) return; const away = new Vector3(hit.x - eye.x, 0, hit.z - eye.z).normalize(); if (!away.lengthSq()) away.z = -1; turn = Math.atan2(-away.x, -away.z); spot = hit.clone().addScaledVector(away, plan.near()); seat(); ring.visible = false; plan.pool.visible = true; again.hidden = false; say('Walk around it. Drag to turn it.'); };
  let from = null; const down = e => { from = e.clientX; }, move = e => { if (from === null || !spot) return; turn += (e.clientX - from) * .008; from = e.clientX; seat(); }, up = () => (from = null);
  const stop = e => e.preventDefault(), end = () => session.end();
  for (const b of [again, done]) b.addEventListener('beforexrselect', stop);
  ui.addEventListener('pointerdown', down); ui.addEventListener('pointermove', move); ui.addEventListener('pointerup', up); again.addEventListener('click', search); done.addEventListener('click', end); session.addEventListener('select', place); search();
  renderer.setAnimationLoop((now, frame) => {
    if (frame && !spot) { const p = frame.getHitTestResults(source)[0]?.getPose(base), v = frame.getViewerPose(base); if (p && v) { hit = new Vector3().copy(p.transform.position); eye = new Vector3().copy(v.transform.position); if (!ring.visible) say('Tap to put the near edge here.'); ring.visible = true; ring.position.copy(hit); } }
    plan.tick(now); renderer.render(scene, renderer.xr.getCamera());
  });
  session.addEventListener('end', () => {
    renderer.setAnimationLoop(null); renderer.xr.enabled = false; scene.remove(ring); ring.geometry.dispose(); ui.hidden = true;
    ui.removeEventListener('pointerdown', down); ui.removeEventListener('pointermove', move); ui.removeEventListener('pointerup', up); again.removeEventListener('click', search); done.removeEventListener('click', end); for (const b of [again, done]) b.removeEventListener('beforexrselect', stop); back();
  });
}

// Apple's viewer can't show anything below the ground, so the water is a picture of the pool taken from straight above, set level with the paving.
export function iphoneModel(plan) {
  const { renderer, scene } = plan.parts, { deck, coping, water, box: b, stand } = plan.flat(), out = new Group(); if (!b) { out.add(stand); return out; } // a hot tub alone needs no picture
  const W = b.x1 - b.x0, H = b.y1 - b.y0, px = 1024 / Math.max(W, H), w = Math.round(W * px), h = Math.round(H * px);
  const cam = new OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, .1, 60), pic = document.createElement('canvas'); pic.width = w; pic.height = h;
  cam.up.set(0, 0, -1); cam.position.set((b.x0 + b.x1) / 2, 30, -(b.y0 + b.y1) / 2); cam.lookAt(cam.position.x, 0, cam.position.z);
  const back = plan.snap(w, h); renderer.render(scene, cam); const g = pic.getContext('2d'); g.drawImage(renderer.domElement, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#8fb9c8'; g.fillRect(0, 0, w, h); back(); // the phone lights it a second time, so start darker
  const map = new CanvasTexture(pic); map.colorSpace = SRGBColorSpace;
  const uv = water.attributes.uv, pos = water.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - b.x0) / W, (-pos.getZ(i) - b.y0) / H);
  out.add(new Mesh(deck, plan.parts.paving), new Mesh(coping, plan.parts.coping), new Mesh(water, new MeshStandardMaterial({ map, roughness: .12, metalness: 0 })), stand);
  return out;
}
export async function iphone(plan) {
  const { USDZExporter } = await import('three/addons/exporters/USDZExporter.js'), model = iphoneModel(plan); model.updateMatrixWorld(true);
  return new Blob([await new USDZExporter().parseAsync(model, { quickLookCompatible: true, maxTextureSize: 1024 })], { type: 'model/vnd.usdz+zip' });
}
