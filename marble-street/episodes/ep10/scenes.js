import * as THREE from 'three';
import { recap } from './recap.js';
import { C, M, W, H, world, box, cyl, sph, mesh, place, prog, eio, eo, back, lerp, clamp, camTo, label, setI, doneI, rand } from './world.js';
import { marlo, person } from './marlo.js';
import { jar, marble, street, tickGutter, townsperson, PAT } from './sets.js';

const popIn = (o, t, a, s = 1, dur = .35) => { const p = prog(t, a, a + dur); o.visible = p > 0; o.scale.setScalar(Math.max(.0001, back(p) * s)); };
const stampIn = (o, t, a, s = 1) => { const p = prog(t, a, a + .24); o.visible = p > 0; o.scale.setScalar(p <= 0 ? .0001 : lerp(2.3, 1, eo(p)) * s); };
const blinkAt = t => (Math.sin(t * 3.1) > .985 ? .1 : 1);
const MS = () => marlo({ sockL: PAT.stripe(), sockR: PAT.dots() });
const GOLD = '#f5b700', RED = '#e4572e', CREAM = '#fbf7ee', INK = '#14213d', PINK = '#f2a9a0', GREEN = '#3fae5a', NOTE = '#fff07a', BLUE = '#2e86ff';
export const F = {};

// ---------- cast / layout
const BOSS = { top: 0x3a3a48, pant: 0x23232b, skin: 0xf0c49c, hair: 0xe4572e, style: 'cap', shoe: 0x14213d, sockL: 0xe4572e, sockR: 0xe4572e };
const hold = (p, o, y = 1.3, z = 1.0) => { place(o, 0, y, z, p); return o; };
const HX = i => (i - 3) * 6.55; // 3 = Marlo's house
const HH = [6.4, 7.6, 6, 6.6, 7.8, 6.2, 7];
const lift = (w, y = 4.8) => w.houses.forEach(h => { if (h.userData.sign) h.userData.sign.position.y = y; });
const SHOP = ['', '', '', 'UNTANGLED', '', '', ''];
const ALL = ['ODD PAIRS', 'STANDING ROOM', 'PLANT HOTEL', 'UNTANGLED', 'SORRY CAKE', 'PEDAL POWER', 'NO SCRAPE'];
const crossed = { armL: [1.25, -.32], armR: [1.25, -.32] };
const carry = { armL: [1.35, .1], armR: [1.35, .1] };
const DUSK = { bg: 0x34477d, sun: 1.25, env: .62 };
const NIGHT = { bg: 0x1d2b4f, sun: .6, env: .36 };
const DAWN = { bg: 0xf9c98a, sun: 2.0, env: .8 };
const doorLight = (w, x = 0, i = 22) => { const l = new THREE.PointLight(0xffc47a, i, 14); place(l, x + 1.2, 4.6, -1.2, w.scene); return l; };

// ---------- props: Christmas lights
const BULB = [0xff4d4d, 0xffc400, 0x3fa9ff, 0x3fdc6a, 0xff8ad8];
const OFF = new THREE.Color(0x3a3f4a), WIRE = 0x1f4a2a;
const bulbMat = () => new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
const BULBG = new THREE.SphereGeometry(1, 10, 8);
// a string of bulbs along a curve. userData.set(f) with f(i) -> 0..1 (lit)
export function strand(pts, n, o = {}) {
  const g = new THREE.Group(); const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const wire = mesh(new THREE.TubeGeometry(curve, Math.max(24, n * 3), o.wire ?? .035, 6, false), M(WIRE, .6)); wire.castShadow = false; g.add(wire);
  const bm = new THREE.InstancedMesh(BULBG, bulbMat(), n); bm.frustumCulled = false; g.add(bm);
  const col = new THREE.Color(), r = o.r ?? .12;
  for (let i = 0; i < n; i++) { const p = curve.getPointAt((i + .5) / n); setI(bm, i, p.x, p.y - r * .5, p.z + .02, r); bm.setColorAt(i, col.set(BULB[i % 5])); }
  doneI(bm); bm.instanceColor.needsUpdate = true;
  let last = null;
  g.userData = { bm, n, set(f) { const k0 = []; for (let i = 0; i < n; i++) k0.push(Math.round(clamp(f(i)) * 20) / 20); const key = k0.join(); if (key === last) return; last = key; for (let i = 0; i < n; i++) { col.set(BULB[i % 5]).lerp(OFF, 1 - k0[i]); bm.setColorAt(i, col); } bm.instanceColor.needsUpdate = true; } };
  g.userData.set(() => o.lit ?? 1);
  return g;
}
// lights along the eave of house i, in world coords
export function eave(i, o = {}) {
  const x0 = HX(i), h = HH[i], pts = []; for (let j = 0; j <= 12; j++) pts.push([x0 - 3 + j * .5, h - .2 - (j % 2 ? .38 : 0), -3.82]);
  return strand(pts, o.n ?? 26, o);
}
const doorFrame = (i, o = {}) => { const x0 = HX(i); return strand([[x0 - .95, .3, -3.85], [x0 - .95, 2.9, -3.85], [x0, 3.15, -3.85], [x0 + .95, 2.9, -3.85], [x0 + .95, .3, -3.85]], o.n ?? 16, { r: .1, ...o }); };
// a tangled ball of light string
class KnotCurve extends THREE.Curve {
  constructor(p, q, e) { super(); this.p = p; this.q = q; this.e = e; }
  getPoint(t, o = new THREE.Vector3()) { const u = t * Math.PI * 2 * this.p, cs = Math.cos(this.q / this.p * u); return o.set((2 + cs) * .25 * Math.cos(u), (2 + cs) * .25 * Math.sin(u), Math.sin(this.q / this.p * u) * .3).applyEuler(this.e); }
}
export function knotBall(s = 1, seed = 1, o = {}) {
  const g = new THREE.Group(); const r = rand(seed); const wm = M(WIRE, .6); const cs = [];
  [[2, 3], [3, 5], [2, 5], [3, 7], [3, 4]].forEach(([p, q]) => { const c = new KnotCurve(p, q, new THREE.Euler(r() * 6, r() * 6, r() * 6)); cs.push(c); const tb = mesh(new THREE.TubeGeometry(c, 150, .03, 5, true), wm); tb.castShadow = true; g.add(tb); });
  const n = o.n ?? 46, bm = new THREE.InstancedMesh(BULBG, bulbMat(), n); bm.frustumCulled = false; g.add(bm); const col = new THREE.Color(); const v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { cs[i % cs.length].getPoint(r(), v); setI(bm, i, v.x, v.y, v.z, .085); bm.setColorAt(i, col.set(BULB[i % 5])); }
  doneI(bm);
  // a couple of loose ends
  [[.6, -.2, .2, 1.3, -.9, .5], [-.5, -.3, -.1, -1.2, -1.0, .3]].forEach(([a, b, c, x, y, z]) => { const cv = new THREE.CatmullRomCurve3([new THREE.Vector3(a, b, c), new THREE.Vector3((a + x) / 2, y * .4, (c + z) / 2 + .2), new THREE.Vector3(x, y, z)]); g.add(mesh(new THREE.TubeGeometry(cv, 20, .03, 5, false), wm)); });
  const plug = box(.16, .1, .22, C.ink, .03); place(plug, 1.3, -.92, .5, g);
  let last = -1;
  g.userData.lit = k => { const q = Math.round(k * 20); if (q === last) return; last = q; for (let i = 0; i < n; i++) { col.set(BULB[i % 5]).lerp(OFF, 1 - q / 20 * ((i * 7) % 3 ? 1 : .6)); bm.setColorAt(i, col); } bm.instanceColor.needsUpdate = true; };
  g.userData.lit(o.lit ?? 0); g.scale.setScalar(s); return g;
}
// a spool with the string wound neatly, gold marble caps
export function spool(s = 1, o = {}) {
  const g = new THREE.Group(); const a = new THREE.Group(); g.add(a); a.rotation.z = Math.PI / 2;
  place(cyl(.2, .2, 1.0, 0xc49a6c, 20, .6), 0, 0, 0, a);
  const wound = cyl(.42, .42, .78, WIRE, 28, .6); place(wound, 0, 0, 0, a);
  [-.45, .45].forEach(y => { place(cyl(.6, .6, .08, C.gold, 32, .3), 0, y, 0, a); place(sph(.1, M(C.gold, .14, .55)), 0, y * 1.18, 0, a); });
  const n = 28, bm = new THREE.InstancedMesh(BULBG, bulbMat(), n); bm.frustumCulled = false; a.add(bm); const col = new THREE.Color();
  for (let i = 0; i < n; i++) { const an = i * 2.4, y = -.33 + (i % 7) * .11; setI(bm, i, Math.cos(an) * .45, y, Math.sin(an) * .45, .07); bm.setColorAt(i, col.set(BULB[i % 5])); }
  doneI(bm); bm.instanceColor.needsUpdate = true;
  if (o.tag) { const t = label(o.tag, .7, .42, { bg: CREAM, rad: 10 }); place(t, 0, .0, .63, g); }
  g.userData = { a }; g.scale.setScalar(s); return g;
}
function ladder(h = 4.5) {
  const g = new THREE.Group(); [-.4, .4].forEach(x => place(box(.1, h, .1, 0xc9ced8, .03, .4), x, h / 2, 0, g));
  for (let y = .45; y < h; y += .55) place(box(.8, .07, .08, 0xc9ced8, .02, .4), 0, y, 0, g); return g;
}
function robot() {
  const g = new THREE.Group(); const bm = new THREE.MeshStandardMaterial({ color: 0xc9ced8, roughness: .35 });
  place(box(1.1, 1.1, .85, bm, .18), 0, 1.0, 0, g); place(box(.85, .62, .72, bm, .16), 0, 1.95, 0, g);
  const em = new THREE.MeshBasicMaterial({ color: 0x37c6ff, toneMapped: false }); [-.2, .2].forEach(x => place(mesh(new THREE.SphereGeometry(.09, 10, 8), em), x, 2.0, .37, g));
  const lg = label('MEGA', .78, .28, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.05, .44, g);
  place(cyl(.03, .03, .4, C.ink, 8), 0, 2.45, 0, g); place(mesh(new THREE.SphereGeometry(.08, 10, 8), em), 0, 2.67, 0, g);
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); place(a, s * .65, 1.35, 0, g); place(box(.16, .8, .16, C.grey, .05), 0, -.35, 0, a); return a; });
  [-.3, .3].forEach(x => place(box(.24, .45, .3, C.ink, .06), x, .22, 0, g));
  g.userData = { em, arms, bad: k => em.color.set(k ? 0xff3b30 : 0x37c6ff) }; return g;
}

// ---------- 2D overlays
function stamp2d(g, t, a, txt, y = 760, col = RED, fs = 130) {
  const p = prog(t, a, a + .22); if (p <= 0) return; const s = lerp(2.2, 1, eo(p)); g.save(); g.translate(540, y); g.rotate(-.12); g.scale(s, s); g.globalAlpha = Math.min(1, p * 2);
  g.font = `${fs}px "Archivo Black"`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(txt).width + 80;
  g.fillStyle = 'rgba(251,247,238,.92)'; g.beginPath(); g.roundRect(-w / 2, -fs * .73, w, fs * 1.46, 26); g.fill(); g.lineWidth = 14; g.strokeStyle = col; g.stroke(); g.fillStyle = col; g.fillText(txt, 0, 8); g.restore();
}
function sticky(g, t, a, lines, y = 700, small = null) {
  const p = prog(t, a, a + .2); if (p <= 0) return; const s = lerp(1.9, 1, eo(p)); const S = 600;
  g.save(); g.translate(540, y); g.rotate(.05); g.scale(s, s); g.globalAlpha = Math.min(1, p * 2.5);
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 36; g.shadowOffsetY = 16; g.fillStyle = NOTE; g.fillRect(-S / 2, -S / 2, S, S); g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(-S / 2, S / 2 - 60, S, 60);
  g.save(); g.rotate(-.06); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-120, -S / 2 - 28, 240, 62); g.restore();
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 92; g.font = `${fs}px "Archivo Black"`; while (Math.max(...lines.map(l => g.measureText(l).width)) > S - 90) { fs *= .95; g.font = `${fs}px "Archivo Black"`; }
  lines.forEach((l, i) => g.fillText(l, 0, (i - (lines.length - 1) / 2) * fs * 1.15 - (small ? 40 : 0)));
  if (small) { g.font = '40px "Archivo Black"'; g.fillStyle = '#c7512b'; g.fillText(small, 0, S / 2 - 100); }
  g.restore();
}
const twinkle = (t, s = 0) => i => .72 + .28 * Math.sin(t * 6 + i * 1.7 + s);

// ================= SCENES
// Marlo with one hopeless knot, 6 PM to 10 PM
F.A = () => {
  const w = street(DUSK); doorLight(w); const m = MS(); place(m, 0, 0, 1.0, w.scene);
  const kb = knotBall(1.05, 3); hold(m, kb, 2.05, 1.05);
  const ck = label('6 PM', 1.8, .7, { bg: CREAM }); place(ck, -1.15, 5.7, 0, w.scene);
  const hr = label('4 HOURS', 2.6, .75, { bg: RED, fg: '#fff' }); place(hr, 1.0, 4.9, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); popIn(ck, t, .04); ck.userData.set((6 + Math.min(4, Math.floor(prog(t, .2, d * .5) * 5))) + ' PM'); const b = d * .5; stampIn(hr, t, b);
    kb.rotation.set(Math.sin(t * 5) * .2, t * .8, Math.cos(t * 4) * .15);
    m.pose({ mood: t > b ? 'sad' : 'stare', armL: [1.35 + Math.sin(t * 11) * .18, .1], armR: [1.35 - Math.sin(t * 11) * .18, .1], head: [0, .25, 0], look: [0, -.6], blink: blinkAt(t) });
    camTo(w, [0, 3.7, 15], [0, 3.5, 13.6], [0, 2.9, 0], [0, 2.8, 0], eio(t / d)); } };
};

F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const n = 420, r = rand(6);
  const km = new THREE.InstancedMesh(BULBG, bulbMat(), n); km.frustumCulled = false; w.scene.add(km); const col = new THREE.Color();
  for (let i = 0; i < n; i++) { const a = r() * 6.28, q = Math.sqrt(r()), ra = q * 8, y = (1 - q) * 3.4 + r() * .3; setI(km, i, Math.cos(a) * ra, y + .2, Math.sin(a) * ra - 1, .34); km.setColorAt(i, col.set(BULB[i % 5])); }
  km.instanceMatrix.needsUpdate = true; km.instanceColor.needsUpdate = true;
  [[-3.5, 1.4, 1, 1.4], [3.8, 1.2, .5, 1.5], [-1.5, 2.6, -2.5, 1.2], [2, 2.4, -3, 1.3]].forEach(([x, y, z, s], i) => { const k = knotBall(s, 10 + i, { lit: 1 }); place(k, x, y, z, w.scene); k.rotation.set(i, i * 2, 0); });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// close-up: pull, twist, worse
F.B = () => {
  const w = street(DUSK); doorLight(w); const m = MS(); place(m, 0, 0, 1.0, w.scene);
  const kb = knotBall(1, 4); hold(m, kb, 2.05, 1.05);
  const l1 = label('PULL', 1.5, .6, { bg: GOLD }), l2 = label('TWIST', 1.7, .6, { bg: PINK }); place(l1, -1.7, 4.2, 1.6, w.scene); place(l2, 1.7, 3.7, 1.6, w.scene);
  return { w, update(t, d) { const a = d * .05, b = d * .35, c = d * .68; stampIn(l1, t, a); stampIn(l2, t, b);
    const ph = t < b ? 0 : 1; kb.scale.setScalar(1 + prog(t, c, c + .4) * .45 + Math.sin(t * 20) * .02); kb.rotation.set(t * (ph ? 3 : .5), ph ? t * 2.5 : Math.sin(t * 9) * .3, 0);
    const pull = t < b ? Math.sin(t * 14) * .3 : 0;
    m.pose({ mood: t > c ? 'shock' : 'stare', armL: [1.35 + pull, .25 + Math.abs(pull)], armR: [1.35 - pull, .25 + Math.abs(pull)], head: [0, .2, 0], look: [0, -.5], lift: t > c ? Math.exp(-(t - c) * 6) * .2 : 0, blink: blinkAt(t) });
    camTo(w, [0, 3.0, 7.6], [0, 2.9, 6.8], [0, 2.5, 0], [0, 2.45, 0], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .7, 'WORSE', 1520, RED, 140); } };
};

// plugged in: only half lights up
F.C = () => {
  const w = street(DUSK); doorLight(w); const pts = []; for (let j = 0; j <= 12; j++) pts.push([Math.sin(j * 1.1) * 1.5 + .3, .2 + (j % 2) * .06, 1.6 + j * .22]);
  const st = strand(pts, 20, { lit: 0, r: .13 }); w.scene.add(st);
  const m = MS(); place(m, -1.5, 0, .6, w.scene); m.rotation.y = .35; const plug = box(.22, .14, .3, C.ink, .03); hold(m, plug, 1.95, .9);
  return { w, update(t, d) { tickGutter(w, t * .3); const b = d * .3; st.userData.set(i => (t > b && i < 10) ? 1 : 0);
    m.pose({ mood: t > b + .25 ? 'sad' : 'happy', armR: [1.3, .1], armL: [.3, .2], head: [.3, .3, 0], look: [.4, -.6], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 13.5], [0, 4.2, 12.6], [0, 1.9, 1.5], [0, 1.9, 1.5], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'HALF', 420, RED, 120); } };
};

// the shop: new lights, $30
F.D = () => {
  const w = world(0xd9c7a8, { floor: 0x8a6a4c, env: .8, sun: 2.0, sh: 12 }); place(box(40, 16, .3, 0x9fc0a8, .02, .9), 0, 8, -3.4, w.scene);
  const sg = label('LIGHTS', 2.4, .8, { bg: RED, fg: '#fff' }); place(sg, -.6, 5.6, -3.2, w.scene);
  [-3.6, -2.2, -.8].forEach((x, i) => [0, 1].forEach(r => { const b = box(1.2, .8, .7, [0x2fa36b, 0xe4572e, 0x2e86ff][(i + r) % 3], .05); place(b, x, 3.0 + r * 1.0, -3.0, w.scene); }));
  place(box(3.8, .16, 1.8, 0x8a5a35, .04, .6), 1.4, 1.75, -1.4, w.scene); place(box(3.6, 1.6, 1.6, 0x6f4326, .05), 1.4, .85, -1.4, w.scene);
  const bs = townsperson(6, { top: 0x2fa36b, style: 'short', hair: 0xb7b7bf }); place(bs, 1.4, 0, -2.6, w.scene);
  const bx = box(1.3, .8, .8, 0xc49a6c, .05); place(bx, 1.0, 2.25, -1.2, w.scene); const bl = label('NEW\nLIGHTS', 1.0, .6, { bg: CREAM, rad: 8 }); place(bl, 1.0, 2.3, -.79, w.scene);
  const price = label('$30', 1.2, .7, { bg: GOLD }); place(price, 1.6, 3.9, -.9, w.scene);
  const m = MS(); place(m, -1.6, 0, -.4, w.scene); m.rotation.y = .5;
  return { w, update(t, d) { const b = d * .55, on = t > b; popIn(sg, t, .02); stampIn(price, t, d * .45);
    bs.pose({ mood: 'happy', armL: [1.6, .1], armR: [1.6, .1], head: [-.2, 0, 0] });
    m.pose({ mood: on ? 'shock' : 'sad', armL: on ? [2.5, .4] : [.3, .2], armR: on ? [2.5, .4] : [.3, .2], lift: on ? Math.exp(-(t - b) * 6) * .25 : 0, head: [.3, .05, 0], look: [.6, 0] });
    camTo(w, [.2, 3.7, 13.6], [.2, 3.6, 12.6], [.2, 2.9, -1.5], [.2, 2.8, -1.5], t / d, on && t < b + .3 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .58, '-$30', 1520, RED, 150); } };
};

// a neighbour fighting a knot next to a ladder
const fight = (p, t, ph = 0, mood = 'sad') => p.pose({ mood, armL: [1.4 + Math.sin(t * 12 + ph) * .25, .2], armR: [1.4 - Math.sin(t * 12 + ph) * .25, .2], head: [0, .25, 0] });
function neighbour(w, i, k, o = {}) {
  const x = HX(i); const ld = ladder(HH[i] - .6); place(ld, x + 2.0, 0, -3.5, w.scene); ld.rotation.x = -.1;
  const p = townsperson(k + 3); place(p, x + .4, 0, -1.2, w.scene); p.rotation.y = o.ry ?? 0; const kb = knotBall(.75, 20 + k); hold(p, kb, 1.75, .85);
  const l = label('TANGLED', 2.4, .7, { bg: RED, fg: '#fff' }); place(l, x + .4, 4.4, -1.0, w.scene); return { p, kb, l };
}
F.E = () => {
  const w = street(DUSK); doorLight(w, HX(4)); const nb = neighbour(w, 4, 1);
  const m = MS(); place(m, HX(4) - 3.0, 0, 2.6, w.scene); m.rotation.y = .8;
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(nb.l, t, d * .45); fight(nb.p, t); nb.kb.rotation.y = t * 1.5;
    m.pose({ mood: 'stare', head: [.3, 0, 0], look: [.6, 0], blink: blinkAt(t), ...crossed });
    camTo(w, [HX(4) - 1.2, 3.9, 18], [HX(4) - 1.1, 3.8, 16.8], [HX(4) - 1.1, 2.8, -.5], [HX(4) - 1.1, 2.8, -.5], t / d); } };
};

F.E2 = () => {
  const w = street({ ...DUSK, sh: 30 }); [[-4.4, 2], [2.0, 3], [4.6, 3]].forEach(([x, i]) => { const ld = ladder(HH[i] - .6); place(ld, x, 0, -3.5, w.scene); ld.rotation.x = -.1; });
  const P = [[-2.3, .8], [2.3, .8], [-1.4, -1.6], [1.4, -1.6], [0, -2.6]], LY = [3.75, 3.75, 5.0, 5.0, 6.2], LX = [-1.9, 1.9, -1.3, 1.3, 0];
  const ns = P.map(([x, z], i) => { const p = townsperson(i + 3); place(p, x, 0, z, w.scene); const kb = knotBall(.75, 20 + i); hold(p, kb, 1.75, .85); const l = label('TANGLED', 1.7, .52, { bg: RED, fg: '#fff' }); place(l, LX[i], LY[i], z + .2, w.scene); return { p, kb, l }; });
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); ns.forEach((n, i) => { const a = .05 + [2, 1, 0, 3, 4][i] * d * .12; stampIn(n.l, t, a); fight(n.p, t, i); n.kb.rotation.y = t * 1.5 + i; });
    m.pose({ mood: 'shock', head: [Math.sin(t * 2.4) * .45, -.1, 0], armL: [.2, .25], armR: [.2, .25] });
    camTo(w, [0, 4.2, 16], [0, 5.4, 21], [0, 3.0, 0], [0, 3.4, -.5], eio(t / d)); } };
};

function marbleScene(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? SHOP : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    if (second) [2, 3, 4].forEach(i => { const e = eave(i); w.scene.add(e); });
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6;
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f = clamp(T / .6); x = lerp(0, 2.3, f); y = lerp(4.2, 1.8, f * f) + Math.sin(f * Math.PI) * 2.1; z = lerp(-.8, -.6, f); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [1, 3.4, 14.2], [1, 3.6, 12.6], [1, 3.2, -1], [1, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marbleScene(false, .5); F.L = marbleScene(true, .64);

// nobody wants to untangle, everyone wants them up
F.G = () => {
  const w = street(DUSK); const nb = neighbour(w, 3, 4); nb.l.visible = false; nb.p.position.set(1.4, 0, 1.6);
  [2, 4].forEach(i => w.scene.add(eave(i)));
  const m = MS(); place(m, -1.5, 0, 3.0, w.scene); m.rotation.y = .6;
  const a = label('NOBODY WANTS TO', 3.8, .72, { bg: RED, fg: '#fff' }), b = label('EVERYONE WANTS THEM UP', 4.3, .7, { bg: GOLD }); place(a, 0, 6.5, 1.2, w.scene); place(b, 0, 5.65, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); nb.l.visible = false; stampIn(a, t, d * .08); stampIn(b, t, d * .58); fight(nb.p, t, 0, t > d * .58 ? 'sad' : 'stare'); nb.kb.rotation.y = t * 1.5;
    m.pose({ mood: t > d * .6 ? 'idea' : 'stare', armR: t > d * .6 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [.3, -.1, 0], look: [.6, .2], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 20], [0, 4.4, 18.8], [0, 3.7, 1.0], [0, 3.8, 1.0], eio(t / d)); } };
};

F.H = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w); const sg = w.houses[3].userData.sign; const m = MS(); place(m, -1.6, 0, -.6, w.scene); m.rotation.y = .4;
  const sp = spool(.75); hold(m, sp, 2.0, 1.0);
  const es = [3, 2, 4].map(i => { const e = eave(i, { lit: 0 }); w.scene.add(e); return e; }); const df = doorFrame(3, { lit: 0 }); w.scene.add(df);
  const pr = label('$10 / HOUSE', 3.2, .8, { bg: GOLD }); place(pr, 1.8, 3.2, -.6, w.scene); pr.rotation.z = -.06;
  const tag = label('UNTANGLE + TEST + HANG', 5.0, .8, { bg: PINK }); place(tag, .3, 6.0, -1.0, w.scene);
  return { w, update(t, d) {
    tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .3); stampIn(pr, t, d * .8);
    es.forEach((e, k) => { const a = d * (.4 + k * .1); e.userData.set(i => prog(t, a + i * .012, a + i * .012 + .05)); }); df.userData.set(i => prog(t, d * .45 + i * .015, d * .45 + i * .015 + .05));
    sp.rotation.y = t * 2;
    m.pose({ mood: 'happy', ...carry, head: t < d * .1 ? [0, -.28, 0] : [.25, 0, 0], look: t < d * .1 ? [0, 1] : [.5, 0], blink: blinkAt(t) });
    camTo(w, [.4, 4.3, 17.5], [.4, 4.6, 18.5], [.4, 4.2, -.5], [.4, 4.4, -.5], eio(t / d));
  } };
};

// 200 houses lighting up, seen from above
F.I = () => {
  const w = world(0x1d2b4f, { floor: 0x2a3a5e, env: .5, sun: 1.2, sh: 30, far: 140 }); const cols = 20, rows = 10, n = cols * rows;
  const body = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, .9, 1.1), M(0xffffff, .5), n), roof = new THREE.InstancedMesh(new THREE.ConeGeometry(1.0, .6, 4), M(0x34476b, .7), n), lt = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, .14, .14), bulbMat(), n);
  [body, roof, lt].forEach(x => { x.castShadow = x !== lt; x.frustumCulled = false; w.scene.add(x); }); const col = new THREE.Color(); const pos = []; const HC = [0xf2a9a0, 0xf7e2a0, 0x7fd6b5, 0x5aa9e6, 0xfbf7ee, 0xc8643b];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const x = -19 + c * 2, z = -16 + r * 1.9; pos.push([x, z]); const i = pos.length - 1; setI(body, i, x, .45, z); body.setColorAt(i, col.set(HC[(i * 7) % 6])); setI(lt, i, x, .92, z + .56); lt.setColorAt(i, OFF); }
  const rq = new THREE.Object3D(); for (let i = 0; i < n; i++) { rq.position.set(pos[i][0], 1.2, pos[i][1]); rq.rotation.set(0, Math.PI / 4, 0); rq.scale.set(1.05, 1, .8); rq.updateMatrix(); roof.setMatrixAt(i, rq.matrix); }
  body.instanceColor.needsUpdate = lt.instanceColor.needsUpdate = true; doneI(body); doneI(roof); doneI(lt);
  const cnt = label('0 HOUSES', 3.6, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene); const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const on = t > a; if (on) k++; lt.setColorAt(i, on ? col.set(BULB[i % 5]) : OFF); }); lt.instanceColor.needsUpdate = true;
    cnt.userData.set(k + ' HOUSES'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// storm night: the lights whip in the wind
function storm(w, n = 420, o = {}) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .5, .03), new THREE.MeshBasicMaterial({ color: 0xbcd0f0, transparent: true, opacity: .55, toneMapped: false }), n); m.frustumCulled = false; w.scene.add(m);
  const r = rand(o.seed || 7), D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 36 + (o.cx || 0), r() * 13, (r() - .5) * 12 + 3, .8 + r() * .6]);
  return t => { D.forEach((p, i) => { const y = (((p[1] - t * p[3] * 12) % 13) + 13) % 13; setI(m, i, p[0] - (13 - y) * .5, y, p[2], 1, 0, .45); }); doneI(m); };
}
F.J = () => {
  const w = street({ ...NIGHT, signs: SHOP }); lift(w); doorLight(w); const es = [2, 3, 4].map(i => { const e = eave(i); w.scene.add(e); return e; });
  const m = MS(); place(m, 0, 0, 1.0, w.scene); const rn = storm(w);
  return { w, update(t, d) { tickGutter(w, t * .2); rn(t); const b = d * .3, on = t > b;
    es.forEach((e, k) => { e.rotation.x = Math.sin(t * 9 + k) * (on ? .12 : .03); e.position.y = Math.sin(t * 13 + k) * (on ? .25 : .05); e.userData.set(i => (on && Math.sin(t * 31 + i * 2.1 + k) > .3) ? 0 : 1); });
    m.pose({ mood: on ? 'shock' : 'stare', armL: on ? [2.6, .4] : [.3, .2], armR: on ? [2.6, .4] : [.3, .2], head: [0, -.1, 0], lift: on ? Math.exp(-(t - b) * 6) * .3 : 0, tilt: on ? Math.sin(t * 7) * .05 : 0 });
    camTo(w, [0, 4.4, 18], [0, 4.2, 16.6], [0, 3.6, -.5], [0, 3.5, -.5], t / d, on ? .03 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .35, 'STORM', 1520, BLUE, 140); } };
};

F.J2 = () => {
  const w = street({ ...NIGHT, signs: SHOP }); lift(w); doorLight(w);
  const kb = knotBall(2.0, 8, { n: 90, lit: .3 }); w.scene.add(kb);
  [[-5, 0, 2.5, .6], [5.2, 0, 3, -.8]].forEach(([x, y, z, r]) => { const l = ladder(4); l.rotation.set(-Math.PI / 2, 0, r); place(l, x, .12, z, w.scene); });
  const m = MS(); place(m, -1.8, 0, 3.4, w.scene); m.rotation.y = .7; const rn = storm(w, 300);
  return { w, update(t, d) { rn(t); const q = eo(prog(t, 0, d * .4)); kb.position.set(lerp(11, 1.15, q), 2.0, 1.6); kb.rotation.set(t * .3, 0, -lerp(11, 1.15, q) / 2.0);
    kb.userData.lit(Math.sin(t * 25) > .6 ? .5 : .2);
    m.pose({ mood: t > d * .3 ? 'shock' : 'stare', armL: t > d * .3 ? [2.5, .4] : [.3, .2], armR: t > d * .3 ? [2.5, .4] : [.3, .2], head: [.4, -.15, 0], look: [.7, .3], lift: t > d * .3 ? Math.abs(Math.sin(t * 8)) * .05 : 0 });
    camTo(w, [-.4, 4.4, 17.5], [-.4, 4.6, 16.5], [-.4, 3.0, 1.5], [-.4, 3.0, 1.5], t / d, t > d * .38 && t < d * .5 ? .05 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, 'ONE GIANT KNOT', 1530, RED, 78); } };
};

// all night: wind every string onto a spool, house by house
F.K = () => {
  const w = street({ ...NIGHT, signs: SHOP }); lift(w); const m = MS(); w.scene.add(m); const sp = spool(.7); hold(m, sp, 2.0, 1.0);
  const hs = [2, 3, 4, 5]; const es = hs.map(i => { const e = eave(i, { lit: 0 }); w.scene.add(e); return e; });
  const ss = hs.map((i, k) => { const s = spool(.6, { tag: String(k + 5) }); place(s, HX(i) + 1.4, .45, -2.6, w.scene); return s; });
  [-1, 4, 9].forEach(x => { const p = new THREE.PointLight(0xffc47a, 10, 10); place(p, x, 4.4, 1, w.scene); });
  const ck = label('3 AM', 1.6, .6, { bg: CREAM }); w.scene.add(ck); const x0 = -8.5, x1 = 12;
  return { w, update(t, d) { tickGutter(w, t * .4); const x = lerp(x0, x1, t / d); m.position.set(x, 0, 1.2); m.rotation.y = 1.3; sp.rotation.y = t * 6;
    hs.forEach((h, k) => { const a = (HX(h) + .5 - x0) / (x1 - x0) * d; es[k].userData.set(i => prog(t, a + i * .01, a + i * .01 + .05)); popIn(ss[k], t, a - .1, .6); });
    m.pose({ walk: t * 10, mood: 'happy', ...carry, lean: .05, head: [-.35, 0, 0], blink: blinkAt(t) });
    ck.position.set(x - 1.6, 6.6, 1.2); popIn(ck, t, .05);
    camTo(w, [x - 1, 4.4, 18.5], [x - .9, 4.4, 18], [x - .5, 3.6, -.5], [x - .4, 3.6, -.5], t / d); } };
};

F.K2 = () => {
  const w = street({ ...DAWN, signs: SHOP }); lift(w); const es = [1, 2, 3, 4, 5].map(i => { const e = eave(i); w.scene.add(e); return e; }); const df = doorFrame(3); w.scene.add(df);
  const m = MS(); place(m, 0, 0, .6, w.scene); const ok = label('ALL LIT', 2.4, .75, { bg: GREEN, fg: '#fff' }); place(ok, 0, 6.1, -.5, w.scene);
  return { w, update(t, d) { tickGutter(w, t); es.forEach((e, k) => e.userData.set(twinkle(t, k))); df.userData.set(twinkle(t, 9)); stampIn(ok, t, d * .4);
    m.pose({ mood: t > d * .4 ? 'happy' : 'smug', armL: t > d * .4 ? [2.4, .5] : [.3, .2], armR: t > d * .4 ? [2.4, .5] : [.3, .2], head: [0, -.05, 0], lift: t > d * .4 ? Math.abs(Math.sin(t * 7)) * .12 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 19], [0, 4.8, 21], [0, 3.8, -.5], [0, 4.0, -.5], t / d); } };
};

// Never Tangle: a rack of numbered spools, ready for next year
F.M = () => {
  const w = street({ ...DAWN, signs: SHOP }); lift(w); const cx = 2.6, zr = -2.3;
  [-2.1, 2.1].forEach(x => place(box(.14, 4.0, .9, 0x8a5a35, .03), cx + x, 2.0, zr, w.scene)); [.9, 2.2, 3.5].forEach(y => place(box(4.4, .12, .95, 0x8a5a35, .03), cx, y, zr, w.scene));
  const ss = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { const s = spool(.62, { tag: String(r * 4 + c + 1) }); place(s, cx - 1.5 + c * 1.0, 1.32 + r * 1.3, zr + .05, w.scene); ss.push(s); }
  const m = MS(); w.scene.add(m); const sp = spool(.7); hold(m, sp, 2.0, 1.0);
  const tl = label('NEVER TANGLE', 3.6, .8, { bg: GOLD }), ny = label('READY FOR NEXT YEAR', 4.2, .7, { bg: PINK }); place(tl, 1.2, 6.3, -1, w.scene); place(ny, 1.2, 5.35, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .6); ss.forEach((s, i) => popIn(s, t, .05 + i * d * .035, .62));
    const x = lerp(-3.2, -.6, eio(prog(t, 0, d * .7))); m.position.set(x, 0, -.4); m.rotation.y = 1.2;
    m.pose({ walk: t < d * .7 ? t * 11 : undefined, mood: 'happy', ...carry, head: [-.2, 0, 0], blink: blinkAt(t) });
    stampIn(tl, t, .08); popIn(ny, t, d * .55);
    camTo(w, [1.0, 4.0, 15.5], [1.0, 3.9, 14.3], [1.0, 3.3, -1.2], [1.0, 3.3, -1.2], t / d); } };
};

F.M2 = () => {
  const w = street({ signs: SHOP, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$10', 2.2, 1.1, { bg: CREAM }), b = label('$15', 2.6, 1.3, { bg: GOLD }), fr = label('A YEAR', 3.2, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = spool(.5); hold(p, s, 1.75, .85); p.pose({ mood: 'happy', ...carry }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => s.rotation.x = Math.sin(t * 3 + i) * .2); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot light hanger zooms up a house
F.N = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); const X = HX(4); const rb = robot(); w.scene.add(rb); const ld = ladder(HH[4] - .4); place(ld, X - 1.6, 0, -3.55, w.scene);
  const e = eave(4, { lit: 0 }); w.scene.add(e);
  const m = MS(); place(m, X - 3.4, 0, 2.2, w.scene); m.rotation.y = .9; const pr = label('ROBOT LIGHT HANGER', 4.4, .8, { bg: RED, fg: '#fff' }); place(pr, X - 1.6, 9.0, -1.5, w.scene);
  const ph = label('UP IN\nSECONDS', 2.0, 1.1, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - 3.0, 5.0, 2.2, w.scene);
  return { w, update(t, d) { tickGutter(w, t); const q = eo(prog(t, d * .15, d * .5)); rb.position.set(X - 1.6, lerp(0, HH[4] - 2.3, q), -2.9); rb.userData.arms.forEach((a, i) => a.rotation.x = -1.2 - Math.sin(t * 20 + i * 3) * .5 * (q < 1 ? 1 : .2));
    e.userData.set(i => prog(t, d * .52 + i * .008, d * .52 + i * .008 + .04)); stampIn(pr, t, d * .05); popIn(ph, t, d * .6);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.25, 0], look: [.6, .6], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - 1.8, 5.2, 21], [X - 1.8, 5.2, 19.8], [X - 1.8, 4.8, -1], [X - 1.8, 4.8, -1], t / d); } };
};

F.N2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w); const hs = [2, 3, 4];
  const rs = hs.map(i => { const r = robot(); place(r, HX(i) + 1.2, HH[i] - 2.3, -2.9, w.scene); return r; });
  const ks = rs.map((r, i) => { const k = knotBall(.9, 30 + i, { lit: .5 }); place(k, 0, 1.4, .5, r); return k; });
  const ps = [0, 1].map(i => { const p = townsperson(i + 5); place(p, [-3.6, 3.2][i], 0, 1.0, w.scene); return p; });
  return { w, update(t, d) { tickGutter(w, t); const b = d * .25, off = t > b;
    rs.forEach((r, i) => { r.userData.bad(off); const kk = prog(t, b + i * .08, b + i * .08 + .3); ks[i].visible = kk > 0; ks[i].scale.setScalar(Math.max(.001, .9 * back(kk))); ks[i].rotation.y = t * 3;
      const fT = t - b - .55 - i * .1, y0 = HH[hs[i]] - 2.3; const y = fT > 0 ? Math.max(0, y0 - 9.8 * fT * fT) : y0; r.position.y = y; r.rotation.z = y <= 0 ? .9 * (i % 2 ? 1 : -1) : (off ? Math.sin(t * 30 + i) * .1 : 0);
      r.userData.arms.forEach((a, j) => a.rotation.x = off ? -2.4 + Math.sin(t * 25 + j) * .4 : -1.2); });
    ps.forEach((p, i) => p.pose({ mood: off ? 'shock' : 'neutral', armL: off ? [2.5, .4] : [.2, .1], armR: off ? [2.5, .4] : [1.4, .05], lift: off ? Math.abs(Math.sin(t * 8 + i)) * .08 : 0 }));
    const fall = t > b + .9 && t < b + 1.3;
    camTo(w, [0, 5.2, 27], [0, 5.6, 30], [0, 4.4, -1.5], [0, 4.5, -1.5], t / d, fall ? .06 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'TANGLED', 1520, RED, 130); } };
};

F.O = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w); [2, 3].forEach(i => w.scene.add(eave(i))); const m = MS(); place(m, -.9, 0, -2.6, w.scene); m.rotation.y = .6;
  const ws = [0, 1, 2, 3, 4, 5].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.75, .56, p); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t); const q = eio(prog(t, 0, d * .65));
    ws.forEach((p, i) => { p.position.set(lerp(9 + i * 1.6, .9 + i * 1.45, q), 0, -2.2); p.rotation.y = -1.57; p.pose({ walk: q < .98 ? t * 9 + i : undefined, mood: 'sad', armL: [.2, .1], armR: [.2, .1], head: [0, .1, 0] }); });
    lb.position.set(ws[1].position.x, 4.3, -2.0); popIn(lb, t, .15);
    m.pose({ mood: 'smug', ...crossed, head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [1.4, 4.2, 16.5], [1.3, 4, 15.2], [1.4, 3.0, -1.8], [1.3, 3.0, -1.8], t / d); } };
};

F.Q = () => {
  const w = street({ ...DUSK, signs: ALL, sh: 40, far: 150 }); lift(w); const es = [0, 1, 2, 3, 4, 5, 6].map(i => { const e = eave(i); w.scene.add(e); return e; });
  [0, 6.5, 13, 19.5].forEach(x => { const p = new THREE.PointLight(0xffc47a, 14, 12); place(p, x, 4.4, 1, w.scene); });
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 16; for (let i = 0; i < n; i++) { const p = townsperson(i + 2); place(p, 2 + i * 1.55, 0, -.9, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', ...carry, head: [0, 0, 0] }); }
  const wl = label('WAITING LIST', 4.2, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); es.forEach((e, k) => e.userData.set(twinkle(t, k))); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// this year: Marlo's own lights come out of the box on a spool (R), one pull and the house glows (S + S2)
function home(final) {
  return () => {
    const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w);
    const e = eave(3, { lit: 0 }), df = doorFrame(3, { lit: 0 }); w.scene.add(e); w.scene.add(df);
    const bx = box(1.5, .9, 1.0, 0xc49a6c, .05); place(bx, 1.7, .45, 1.0, w.scene); const bl = label('LIGHTS', 1.1, .4, { bg: CREAM, rad: 8 }); place(bl, 1.7, .5, 1.51, w.scene);
    const sp = spool(.8); w.scene.add(sp);
    const m = MS(); place(m, -.6, 0, 1.4, w.scene); m.rotation.y = .3; const dt = label('DEC 1', 1.8, .65, { bg: CREAM }); place(dt, -1.5, 5.7, 0, w.scene);
    let sw = 1;
    return { w, update(t, d, P) { tickGutter(w, t * .4);
      if (!final) { popIn(dt, t, .05); const q = eo(prog(t, d * .25, d * .7)); sp.position.set(lerp(1.7, 1.2, q), lerp(.5, 2.4, q), lerp(1.0, 1.8, q)); sp.rotation.y = q * 3;
        m.pose({ mood: t > d * .5 ? 'smug' : 'neutral', armL: [.3, .2], armR: [1.2, .2], head: [.4, .1, 0], look: [.6, -.2], blink: blinkAt(t) }); }
      else { dt.visible = false; sw = P ? P('S2', 0) : d * .33; if (sp.parent !== m) hold(m, sp, 2.0, 1.0); sp.rotation.y = t > sw ? t * 12 : 0;
        const on = prog(t, sw, sw + .35); e.userData.set(() => on); df.userData.set(() => on);
        m.pose({ mood: 'happy', ...carry, armR: t < sw ? carry.armR : [1.9, .3], head: [.1, t < sw ? -.1 : -.2, 0], look: [.2, .4], lift: t > sw ? Math.exp(-(t - sw) * 6) * .2 : 0, blink: blinkAt(t) }); }
      camTo(w, [.2, 3.9, 16.5], [.2, 3.8, 15.2], [.2, 3.0, 0], [.2, 3.0, 0], eio(t / d)); },
      overlay(g, t, d) { if (final) sticky(g, t, sw + .45, ['1 PULL', '0 KNOTS', '0 MINUTES'], 680, 'NO UNTANGLING'); } };
  };
}
F.R = home(false); F.S = home(true);

F.Z = recap(['4 HOURS ON ONE KNOT', 'UNTANGLE + HANG, $10', '$1,000,000'], ALL);
