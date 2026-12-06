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
const lift = (w, y = 4.8) => w.houses.forEach(h => { if (h.userData.sign) h.userData.sign.position.y = y; });
const crossed = { armL: [1.25, -.32], armR: [1.25, -.32] };
const DUSK = { bg: 0x34477d, sun: 1.25, env: .62 };
const DAWN = { bg: 0xf9c98a, sun: 2.0, env: .8 };
const SUN = { bg: 0xbfe6ea };
const doorLight = (w, x = 0, i = 22) => { const l = new THREE.PointLight(0xffc47a, i, 14); place(l, x + 1.2, 4.6, -1.2, w.scene); return l; };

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

const GROCER = { top: 0x2f5a57, pant: 0x23232b, skin: 0xd8a077, hair: 0x1b1b1f, style: 'short', shoe: 0x14213d, sockL: 0x14213d, sockR: 0x14213d };
function apron(p, c = 0xfbf7ee) { const a = box(.86, 1.0, .06, M(c, .6), .05); place(a, 0, 1.45, .56, p.children[0]); return a; }
function grocer() { const p = person(GROCER); apron(p, 0x3fae5a); return p; }
function bunting(w, x0, x1, y, z) { const n = Math.round((x1 - x0) / .6); const cs = [0xe4572e, 0xf5b700, 0x2e86ff, 0x2fa36b, 0x7b5fc7]; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.22, .45, 3), M(cs[i % 5], .6)); t.rotation.x = Math.PI; place(t, x0 + i * .6, y - Math.sin(i / (n - 1) * Math.PI) * .5, z, w.scene); } }

// ---------- shared props kept from the series (also used by thumb.html)
const KRAFT = 0xc9a06b, EGG = 0xfbf1dc, ORANGE = 0xf59a23, MILK = 0xfbf7ee;
const WOOD = 0xc98f55, LEG = 0x8a5a35;
export function ctable(o = {}) {
  const g = new THREE.Group(), tl = new THREE.Group(); g.add(tl); const w = o.w ?? 2.2, dd = o.d ?? 1.4, h = o.h ?? 1.45;
  place(box(w, .14, dd, o.c ?? WOOD, .04), 0, h, 0, tl);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => place(box(.12, h, .12, o.leg ?? LEG, .03), sx * (w / 2 - .15), h / 2, sz * (dd / 2 - .15), tl));
  g.userData = { tl, h }; if (o.s) g.scale.setScalar(o.s); return g;
}
const eggG = new THREE.SphereGeometry(.16, 18, 12);
export function egg(s = 1) { const e = mesh(eggG, M(EGG, .45)); e.scale.set(s, s * 1.3, s); return e; }
export function orange(s = 1) { const g = new THREE.Group(); place(sph(.24, ORANGE, .6), 0, 0, 0, g); place(sph(.05, 0x3fae5a, .6), 0, .23, 0, g); g.scale.setScalar(s); return g; }
function milk(s = 1) { const g = new THREE.Group(); place(box(.36, .62, .36, MILK, .03, .5), 0, 0, 0, g); const r = box(.36, .16, .3, MILK, .02); r.rotation.x = .5; place(r, 0, .36, 0, g); const b = box(.37, .2, .37, 0x2e86ff, .02); place(b, 0, -.05, 0, g); g.scale.setScalar(s); return g; }
export function bag(o = {}) {
  const g = new THREE.Group(); const c = o.c ?? KRAFT, w = o.w ?? 1.0, h = o.h ?? 1.15, d = o.d ?? .62;
  const body = box(w, h, d, c, .05, .85); place(body, 0, h / 2, 0, g);
  place(box(w * .9, .03, d * .84, o.in ?? 0x6e5030, .01), 0, h - .01, 0, g);
  [-1, 1].forEach(s => place(mesh(new THREE.TorusGeometry(w * .26, .035, 8, 20, Math.PI), M(o.hc ?? c, .7)), 0, h, s * d * .3, g));
  const fill = new THREE.Group(); g.add(fill); const f = o.fill;
  if (f === 'eggs') [[-.22, 0], [0, .1], [.22, -.05], [.1, -.15]].forEach(([x, z]) => place(egg(.9), x * w, h + .02, z, fill));
  if (f === 'oranges') [[-.2, 0], [.18, .05], [0, -.1]].forEach(([x, z]) => place(orange(.85), x * w, h + .05, z, fill));
  if (f === 'milk') { place(milk(.9), -.15 * w, h - .05, 0, fill); place(sph(.13, 0xf5d34a), .25 * w, h, .05, fill); }
  g.userData = { body, fill, h }; if (o.s) g.scale.setScalar(o.s); return g;
}

// ---------- props: jars, pickles, glass, buckets, grips
const GLASS = M(0xd8f3ea, .06, 0, { transparent: true, opacity: .45 });
const PICK = 0x5f8f2e, BRINE = 0xc9d86a, JAM = 0xb8243a, PB = 0xa8743a, FROST = 0xdff3ff;
const KIND = { pickle: { c: BRINE, lid: 0x2fa36b, tag: 'PICKLES' }, jam: { c: JAM, lid: 0xf5b700, tag: 'JAM' }, pb: { c: PB, lid: 0x2e86ff, tag: 'PEANUT' }, honey: { c: 0xf5a623, lid: 0x14213d, tag: 'HONEY' } };
const pickG = new THREE.CapsuleGeometry(.075, .3, 4, 10);
export function pickle(s = 1) { const p = mesh(pickG, M(PICK, .55)); p.scale.setScalar(s); return p; }
// a glass jar; origin at the bottom. userData.lid can spin and pop off
export function pjar(o = {}) {
  const g = new THREE.Group(); const r = o.r ?? .34, h = o.h ?? .8, kn = o.kind ?? 'pickle', k = KIND[kn];
  const gl = cyl(r, r, h, GLASS, 28); gl.castShadow = false; place(gl, 0, h / 2, 0, g);
  [h * .02, h * .94].forEach(y => { const rr = mesh(new THREE.TorusGeometry(r * 1.0, .025, 6, 28), M(0xffffff, .2, 0, { transparent: true, opacity: .8 })); rr.rotation.x = Math.PI / 2; place(rr, 0, y, 0, g); });
  const fill = new THREE.Group(); g.add(fill);
  if (kn === 'pickle' && !o.frozen) { place(cyl(r * .9, r * .9, h * .82, M(BRINE, .3, 0, { transparent: true, opacity: .55 }), 24), 0, h * .43, 0, fill);
    [[-.12, -.05], [.1, -.08], [0, .1], [-.05, .02], [.13, .08]].forEach(([x, z], i) => { const p = pickle(.95); p.rotation.z = (i - 2) * .12; place(p, x * r / .34, h * .42, z * r / .34, fill); }); }
  else place(cyl(r * .92, r * .92, h * .84, M(o.frozen ? 0xbfe6ff : k.c, .5), 24), 0, h * .44, 0, fill);
  const lid = new THREE.Group(); place(lid, 0, h + .05, 0, g); const lm = M(o.frozen ? FROST : (o.lid ?? k.lid), .35, .2);
  place(cyl(r * 1.06, r * 1.06, .14, lm, 28), 0, 0, 0, lid);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; place(box(.04, .12, .04, lm, .01), Math.cos(a) * r * 1.07, 0, Math.sin(a) * r * 1.07, lid); }
  if (o.frozen) place(cyl(r * 1.1, r * 1.12, .07, M(0xffffff, .2, 0, { transparent: true, opacity: .8 }), 20), 0, .08, 0, lid);
  if (o.tag !== null) { const lb = label(o.tag ?? k.tag, r * 1.5, h * .36, { bg: CREAM, rad: 10 }); place(lb, 0, h * .5, r + .012, g); }
  g.userData = { lid, fill, h, r }; if (o.s) g.scale.setScalar(o.s); return g;
}
function shards(w, n, seed = 2) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.16, .03, .1), M(0xe2fbf2, .05, 0, { transparent: true, opacity: .7 }), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 2, r() * 2.4 + .6, (r() - .5) * 2, r() * 6]); return { m, D }; }
function puddle(s = 1, c = BRINE) { const a = cyl(.6, .6, .02, M(c, .15, 0, { transparent: true, opacity: .8 }), 24); a.scale.set(1.4 * s, 1, s); return a; }
function towel() { const g = new THREE.Group(); place(box(.9, .05, .6, PINK, .02, .9), 0, 0, 0, g); [-.38, .38].forEach(x => place(box(.08, .06, .62, 0xfbf7ee, .01), x, .01, 0, g)); return g; }
function spoon(s = 1) { const g = new THREE.Group(); place(cyl(.035, .035, .9, 0xc9ced8, 8, .2), 0, 0, 0, g); const b = sph(.13, M(0xc9ced8, .2, .6)); b.scale.set(1, .4, 1.4); place(b, 0, .5, 0, g); g.scale.setScalar(s); return g; }
function kettle(s = 1) { const g = new THREE.Group(); place(cyl(.32, .4, .5, 0xe4572e, 24, .35), 0, .25, 0, g); place(cyl(.12, .16, .1, C.ink, 16), 0, .55, 0, g); const sp = cyl(.04, .07, .4, 0xe4572e, 10); sp.rotation.z = -1.0; place(sp, .45, .38, 0, g);
  const hd = mesh(new THREE.TorusGeometry(.22, .04, 8, 18, Math.PI), M(C.ink, .5)); place(hd, 0, .55, 0, g); g.scale.setScalar(s); return g; }
function bucket(s = 1) { const g = new THREE.Group(); place(cyl(.62, .5, .9, M(0x8d99ae, .35, .4), 28), 0, .45, 0, g); place(cyl(.58, .58, .04, M(0x6fc3f0, .1), 28), 0, .84, 0, g);
  const hd = mesh(new THREE.TorusGeometry(.6, .025, 6, 24, Math.PI), M(C.ink, .5)); place(hd, 0, .9, 0, g); g.scale.setScalar(s); return g; }
function steam(w, n, seed = 5) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.16, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .5, roughness: 1 }), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([r(), r() * 6.28, r()]); return (t, src, sc = 1) => { D.forEach((p, i) => { const s = src[i % src.length], q = (t * .7 + p[0]) % 1; setI(m, i, s[0] + Math.sin(p[1] + t * 2) * .2 * sc, s[1] + q * 2.2 * sc, s[2], (.4 + q * 1.2) * sc * (1 - q * .6)); }); doneI(m); }; }
export function grip(s = 1) { const g = new THREE.Group(); const d = cyl(.42, .42, .06, M(C.gold, .18, .55), 32); d.rotation.x = Math.PI / 2; g.add(d);
  const rim = mesh(new THREE.TorusGeometry(.42, .05, 10, 36), M(0xc98a00, .3, .5)); g.add(rim);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; place(box(.05, .05, .1, M(0xc98a00, .3, .5), .01), Math.cos(a) * .3, Math.sin(a) * .3, .04, g); }
  place(sph(.08, M(C.gold, .1, .7)), 0, 0, .06, g); g.scale.setScalar(s); return g; }
function crate(s = 1, frozen = true) { const g = new THREE.Group(); place(box(2.0, .5, 1.2, WOOD, .04, .8), 0, .25, 0, g);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { const j = pjar({ kind: ['pickle', 'jam', 'pb', 'honey'][(i + k) % 4], s: .55, frozen, tag: null }); place(j, -.72 + i * .48, .3, -.26 + k * .52, g); }
  g.scale.setScalar(s); return g; }
// ballistic flight: returns the landing state; g is strong so it reads fast
function fly(o, T, p0, v, fy = .1, G = 16) {
  if (T <= 0) { o.position.set(p0[0], p0[1], p0[2]); return { landed: false }; }
  const tl = (v[1] + Math.sqrt(v[1] * v[1] + 2 * G * (p0[1] - fy))) / G; const tt = Math.min(T, tl);
  o.position.set(p0[0] + v[0] * tt, p0[1] + v[1] * tt - .5 * G * tt * tt, p0[2] + v[2] * tt); return { landed: T >= tl, x: o.position.x, z: o.position.z, after: T - tl };
}
function snow(w, n = 120, seed = 4) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 22, r() * 10, (r() - .5) * 8 + 2, .8 + r() * .8]); return t => { D.forEach((p, i) => setI(m, i, p[0] + Math.sin(t + i) * .3, ((p[1] - t * p[3]) % 10 + 10) % 10, p[2])); doneI(m); }; }
// struggle: twisting a lid that will not move
const strain = (m, t, k = 1) => m.pose({ mood: Math.sin(t * 2) > 0 ? 'stare' : 'sad', armL: [1.35 + Math.sin(t * 16) * .06 * k, .12], armR: [1.45 - Math.sin(t * 16) * .08 * k, .12], tilt: Math.sin(t * 16) * .04 * k, lift: Math.abs(Math.sin(t * 8)) * .03 * k, head: [0, .25, 0], look: [0, -1], blink: blinkAt(t) });

const V = new THREE.Vector3();

// ---------- props: bikes, scooters, strollers, pumps, nails, patches, valve caps
const TIRE = 0x23252e, RIMC = 0xc9ced8, BIKEC = [0x2e86ff, 0xe4572e, 0x2fa36b, 0x7b5fc7, 0xf5b700, 0x1f6f78];
const UP = new THREE.Vector3(0, 1, 0), TV = new THREE.Vector3();
function rod(a, b, r, mat, p) { TV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = TV.length(); const c = cyl(r, r, L, mat, 10); c.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); c.quaternion.setFromUnitVectors(UP, TV.normalize()); p.add(c); return c; }
const tireG = new THREE.TorusGeometry(.5, .085, 12, 40), rimG = new THREE.TorusGeometry(.41, .025, 6, 36), spokeG = new THREE.CylinderGeometry(.012, .012, .82, 5);
export function wheel() {
  const g = new THREE.Group(), sp = new THREE.Group(); g.add(sp);
  const t = mesh(tireG, M(TIRE, .85)); g.add(t); sp.add(mesh(rimG, M(RIMC, .3, .6)));
  for (let i = 0; i < 6; i++) { const s = mesh(spokeG, M(RIMC, .3, .6), false); s.rotation.z = i / 6 * Math.PI; sp.add(s); }
  const hub = cyl(.07, .07, .14, M(RIMC, .3, .6), 12); hub.rotation.x = Math.PI / 2; sp.add(hub);
  const valve = cyl(.022, .022, .1, M(C.ink, .4), 6); place(valve, 0, -.37, 0, sp);
  g.userData = { t, sp, valve }; return g;
}
const WR = .585;
function flatW(wh, k, y0 = WR) { wh.scale.set(1 + .06 * k, 1 - .17 * k, 1); wh.position.y = y0 - y0 * .17 * k; wh.userData.t.scale.z = 1 + .5 * k; }
export function bike(o = {}) {
  const g = new THREE.Group(), R = WR, fm = M(o.c ?? 0x2e86ff, .4, .2), dk = M(C.ink, .45);
  const back = wheel(), front = wheel(); place(back, -.85, R, 0, g); place(front, .85, R, 0, g);
  const rh = [-.85, R, 0], fh = [.85, R, 0], bb = [-.05, .55, 0], st = [-.3, 1.3, 0], ht = [.62, 1.32, 0];
  rod(rh, bb, .04, fm, g); rod(bb, st, .05, fm, g); rod(st, ht, .05, fm, g); rod(bb, ht, .055, fm, g); rod(rh, st, .035, fm, g); rod(fh, ht, .045, fm, g);
  rod(ht, [.56, 1.6, 0], .04, dk, g); rod([.56, 1.6, -.38], [.56, 1.6, .38], .04, dk, g);
  [-.38, .38].forEach(z => { const h = cyl(.06, .06, .16, dk, 10); h.rotation.x = Math.PI / 2; place(h, .56, 1.6, z, g); });
  rod(st, [-.34, 1.48, 0], .035, dk, g); place(box(.5, .1, .22, C.ink, .04), -.37, 1.52, 0, g);
  const ck = cyl(.13, .13, .05, M(RIMC, .3, .6), 16); ck.rotation.x = Math.PI / 2; place(ck, -.05, .55, .07, g);
  g.userData = { back, front, R };
  g.userData.flat = (k, both) => { flatW(back, k); if (both) flatW(front, k); };
  g.userData.roll = x => { back.userData.sp.rotation.z = front.userData.sp.rotation.z = -x / R; };
  if (o.flat) g.userData.flat(o.flat, o.both); if (o.s) g.scale.setScalar(o.s); return g;
}
function scooter(o = {}) {
  const g = new THREE.Group(), fm = M(o.c ?? 0x2fa36b, .4, .2), dk = M(C.ink, .45);
  const a = wheel(), b = wheel(); [a, b].forEach((w, i) => { w.scale.setScalar(.42); place(w, i ? .6 : -.6, .25, 0, g); });
  place(box(1.25, .1, .36, o.c ?? 0x2fa36b, .04), 0, .32, 0, g); rod([.6, .3, 0], [.52, 1.55, 0], .045, fm, g); rod([.52, 1.55, -.34], [.52, 1.55, .34], .04, dk, g);
  g.userData = { flat: k => { a.scale.set(.42 * (1 + .06 * k), .42 * (1 - .2 * k), .42); a.position.y = .25 - .05 * k; } }; if (o.flat) g.userData.flat(o.flat); return g;
}
function stroller(o = {}) {
  const g = new THREE.Group(), c = o.c ?? 0xf2a9a0, dk = M(C.ink, .45);
  const ws = [[-.42, -.28], [.42, -.28], [-.42, .28], [.42, .28]].map(([x, z]) => { const w = wheel(); w.scale.setScalar(.34); place(w, x, .2, z, g); return w; });
  place(box(1.0, .55, .66, c, .12), 0, .78, 0, g); const hd = sph(.5, M(c, .6)); hd.scale.set(.9, .8, .7); place(hd, -.3, 1.08, 0, g);
  rod([-.45, .55, -.3], [-.85, 1.45, -.3], .035, dk, g); rod([-.45, .55, .3], [-.85, 1.45, .3], .035, dk, g); rod([-.85, 1.45, -.32], [-.85, 1.45, .32], .045, dk, g);
  g.userData = { flat: k => { const w = ws[3]; w.scale.set(.34 * (1 + .06 * k), .34 * (1 - .2 * k), .34); w.position.y = .2 - .04 * k; } }; if (o.flat) g.userData.flat(o.flat); return g;
}
// floor pump: userData.pump(q) moves the handle, q 0 (down) .. 1 (up)
function fpump(s = 1) {
  const g = new THREE.Group(); place(box(.6, .06, .26, C.ink, .02), 0, .03, 0, g); place(cyl(.1, .1, 1.0, M(0xe4572e, .35, .2), 16), 0, .55, 0, g);
  const gauge = cyl(.11, .11, .05, M(CREAM === '#fbf7ee' ? 0xfbf7ee : 0xffffff, .3), 16); gauge.rotation.x = Math.PI / 2; place(gauge, 0, .35, .12, g);
  const h = new THREE.Group(); place(h, 0, 1.05, 0, g); place(cyl(.025, .025, .55, M(RIMC, .3, .6), 8), 0, .1, 0, h); place(box(.6, .08, .08, C.ink, .03), 0, .38, 0, h);
  const hose = mesh(new THREE.TorusGeometry(.32, .025, 6, 18, Math.PI), M(C.ink, .5)); hose.rotation.z = -Math.PI / 2; place(hose, .1, .45, 0, g);
  g.userData = { pump: q => { h.position.y = 1.05 + q * .38; } }; g.scale.setScalar(s); return g;
}
function minipump() { const g = new THREE.Group(); const a = cyl(.06, .06, .3, M(0xf5b700, .35), 12), b = cyl(.06, .06, .3, M(0xf5b700, .35), 12); place(a, 0, -.15, 0, g); place(b, 0, .15, 0, g); place(cyl(.03, .03, .1, C.ink, 8), 0, .34, 0, b); g.userData = { a, b }; return g; }
export function vcap(s = 1) {
  const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: .2, metalness: .55, emissive: 0xffb000, emissiveIntensity: 0 });
  place(mesh(new THREE.CylinderGeometry(.12, .12, .26, 18), mat), 0, 0, 0, g); place(mesh(new THREE.SphereGeometry(.13, 16, 12), mat), 0, .14, 0, g);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; place(mesh(new THREE.BoxGeometry(.03, .22, .03), mat), Math.cos(a) * .125, 0, Math.sin(a) * .125, g); }
  g.userData.mat = mat; g.scale.setScalar(s); return g;
}
function nails(w, n) { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .02, .34, 6), M(0x9aa2b2, .3, .7), n); m.frustumCulled = false; m.castShadow = true; w.scene.add(m); for (let i = 0; i < n; i++) setI(m, i, 0, -5, 0, .001); doneI(m); return m; }
function bits(w, n, seed = 3, c = TIRE) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.2, .05, .12), M(c, .8), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 2, r() * 2.4 + .6, (r() - .5) * 2, r() * 6]); return { m, D }; }
function truck() {
  const g = new THREE.Group(); place(box(1.7, 1.7, 1.9, 0xe4572e, .15), 1.7, 1.25, 0, g); place(box(.1, .7, 1.5, 0x9fd8f0, .03, .2), 2.56, 1.55, 0, g);
  place(box(3.3, .25, 2.0, 0x8d99ae, .05), -.75, .6, 0, g); [-1, 1].forEach(s => place(box(3.3, .6, .08, 0x8d99ae, .03), -.75, 1.0, s * .98, g)); place(box(.08, .6, 2.0, 0x8d99ae, .03), -2.38, 1.0, 0, g);
  const cr = box(1.1, .6, 1.0, WOOD, .04, .8); place(cr, -.6, 1.05, 0, g); const nl = label('NAILS', 1.0, .4, { bg: CREAM, rad: 10 }); place(nl, -.6, 1.05, .51, g);
  [[1.7, 1], [1.7, -1], [-1.5, 1], [-1.5, -1]].forEach(([x, s]) => { const w = wheel(); w.scale.setScalar(.75); place(w, x, .44, s * 1.0, g); });
  return g;
}
const MILES = w => { place(cyl(.06, .06, 3.8, C.ink, 10), -2.7, 1.9, -2.6, w.scene); const s = label('HOME  2 MILES', 2.6, .62, { bg: '#1f6f78', fg: '#fff' }); place(s, -2.7, 3.6, -2.55, w.scene); return s; };
function road(o = {}) {
  const w = world(o.bg ?? 0xbfe6ea, { floor: 0x9fcf7a, env: o.env ?? .8, sun: o.sun ?? 2.4, sh: 20, far: 90 }); const sc = w.scene;
  place(box(90, .1, 5, 0x5b6a82, .02, .9), 0, .05, 1.4, sc); for (let x = -40; x < 42; x += 4.5) place(box(2.2, .03, .2, C.cream, .01), x, .11, 1.6, sc);
  const r = rand(9); for (let i = 0; i < 16; i++) { const x = -30 + i * 4 + r() * 2, z = -3.5 - r() * 5; place(cyl(.15, .15, 1.2, 0x8a5a35, 8), x, .6, z, sc); place(mesh(new THREE.ConeGeometry(1.1, 2.6, 10), M(0x2fa36b, .8)), x, 2.4, z, sc); }
  return w;
}
const pushPose = (m, t, mood = 'sad', k = 8) => m.pose({ walk: t * k, mood, armL: [1.15, .05], armR: [1.15, -.05], lean: .1, head: [0, .12, 0], blink: blinkAt(t) });

const SHOP = ['', '', '', 'FLAT FIX', '', '', ''];
const STORE = ['', '', 'BIKE SHOP', '', '', '', ''];
const ALL = ['ODD PAIRS', 'SPOT STOP', 'PLANT HOTEL', 'FLAT FIX', 'POP SHOP', 'NO WOBBLE', 'UNTANGLED'];

function marbleScene(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? SHOP : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    if (second) { const b = bike({ c: BIKEC[2] }); place(b, -3.4, 0, -1.2, w.scene); b.rotation.y = .25; const p = fpump(); place(p, -1.7, 0, -.4, w.scene); }
    else { const b = bike({ flat: 1 }); place(b, -3.3, 0, -.9, w.scene); b.rotation.y = .3; }
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6;
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f = clamp(T / .6); x = lerp(0, 2.3, f); y = lerp(4.2, 1.8, f * f) + Math.sin(f * Math.PI) * 2.1; z = lerp(-.8, -.6, f); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marbleScene(false, .5); F.L = marbleScene(true, .64);

// ================= SCENES
// flat tire, two miles from home
F.A = () => {
  const w = road(); const sg = MILES(w);
  const b = bike(); place(b, -1.4, 0, .9, w.scene); b.rotation.y = .12;
  const m = MS(); place(m, .8, 0, .2, w.scene); m.rotation.y = -.35;
  return { w, update(t, d) { const k = eo(prog(t, d * .1, d * .45)); b.userData.flat(k); popIn(sg, t, .02, 1);
    const s = t > d * .4; m.pose({ mood: s ? 'shock' : 'neutral', head: [-.45, .3, 0], look: [-.7, -1], armL: s ? [.9, .5] : [0, .12], armR: s ? [.9, .5] : [0, .12], lift: s && t < d * .4 + .25 ? .1 : 0, blink: blinkAt(t) });
    camTo(w, [-.3, 3.6, 17.5], [-.3, 3.5, 16.5], [-.3, 2.5, 0], [-.3, 2.4, 0], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'FLAT!', 1560, RED, 150); } };
};

// coin rain: bikes, wheels, pumps, gold caps
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.8, 1.0], [3.9, .4], [-1.8, -2.6], [2.4, -2.8], [-4.8, -1.6], [5, -1.8]].forEach(([x, z], i) => { const b = bike({ c: BIKEC[i % 6], s: 1.3 }); place(b, x, 0, z, w.scene); b.rotation.y = (i - 2.5) * .35; });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 3 === 0 ? (() => { const x = wheel(); x.scale.setScalar(1.5); return x; })() : i % 3 === 1 ? vcap(2.2) : fpump(1.1); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.7, 5.6 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(t * 2 + i, t * 1.5, i); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// pushing the bike home: forty minutes
F.B = () => {
  const w = road(); MILES(w); const m = MS(); w.scene.add(m); const b = bike({ flat: 1 }); w.scene.add(b);
  const ck = label('40 MIN', 1.7, .62, { bg: CREAM }); w.scene.add(ck);
  return { w, update(t, d) { const x = lerp(-3.5, 1.5, t / d); m.position.set(x, 0, -.2); m.rotation.y = 1.45; b.position.set(x + .45, 0, .75); b.userData.roll(x); b.userData.flat(1);
    pushPose(m, t, 'sad', 9); ck.position.set(x + .2, 4.7, -.2); stampIn(ck, t, d * .3, .9);
    camTo(w, [x + .3, 3.6, 16.5], [x + .3, 3.6, 16.5], [x + .3, 2.5, 0], [x + .3, 2.5, 0], 0); },
    overlay(g, t, d) { stamp2d(g, t, d * .65, 'PUSH...', 1560, RED, 120); } };
};

// his tiny pump snaps in half
F.C = () => {
  const w = road(); const b = bike({ flat: 1 }); place(b, -1.5, 0, .7, w.scene);
  const m = MS(); place(m, .7, 0, -.1, w.scene); m.rotation.y = -.3;
  const mp = minipump(); w.scene.add(mp); const { a, b: bb } = mp.userData;
  return { w, update(t, d) { const sn = d * .45, s = t > sn; const pq = Math.abs(Math.sin(t * 13));
    mp.position.set(.35, 1.45 + (s ? 0 : pq * .12), 1.0); mp.rotation.set(0, 0, .5);
    if (s) { const T = t - sn; a.position.set(-.15 - T * 1.8, -.15 + T * 1.2 - 4 * T * T, 0); a.rotation.z = T * 9; bb.position.set(.15 + T * 1.6, .15 + T * 2.0 - 4 * T * T, 0); bb.rotation.z = -T * 8; }
    else { a.position.set(0, -.15, 0); bb.position.set(0, .15 + pq * .05, 0); a.rotation.z = bb.rotation.z = 0; }
    m.pose({ mood: s ? 'shock' : 'stare', armL: [1.25 - (s ? 0 : pq * .15), .05], armR: [1.35 + (s ? .4 : pq * .15), -.05], head: [-.1, .2, 0], look: [0, -.6], lift: s && t < sn + .25 ? .12 : 0, blink: blinkAt(t) });
    camTo(w, [-.3, 3.6, 16.5], [-.3, 3.5, 15.5], [-.3, 2.5, 0], [-.3, 2.5, 0], t / d, s && t < sn + .3 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .45 + .05, 'SNAP!', 1560, RED, 150); } };
};

// the bike shop charges $20
F.D = () => {
  const w = street({ ...DUSK, signs: STORE }); lift(w); doorLight(w, HX(2)); const X = HX(2);
  const gr = person({ ...GROCER, top: 0x3d5a80 }); apron(gr, 0x8d99ae); place(gr, X + 1.7, 0, -.9, w.scene); gr.rotation.y = -.45; const bill = label('FIX $20', 1.7, .9, { bg: CREAM, rad: 10 }); hold(gr, bill, 1.6, 1.0);
  const m = MS(); place(m, X - .5, 0, .6, w.scene); m.rotation.y = .4; const b = bike({ flat: 1 }); place(b, X - 2.5, 0, 1.3, w.scene); b.rotation.y = .15;
  return { w, update(t, d) { tickGutter(w, t * .3); gr.pose({ mood: 'smug', armL: [.3, .1], armR: [1.4, .1], head: [-.3, 0, 0] });
    m.pose({ mood: 'sad', armL: [.2, .15], armR: [.2, .15], head: [.3, .2, 0], look: [.5, 0], blink: blinkAt(t) });
    camTo(w, [X - .8, 4.0, 18.0], [X - .8, 3.8, 17.0], [X - .8, 2.5, .2], [X - .8, 2.5, .2], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, '-$20', 1520, RED, 150); } };
};

// next day: the neighbour, a flat tire, late for work
F.E = () => {
  const w = street({ ...SUN }); lift(w); const X = HX(4);
  const p = townsperson(5, { top: 0xc9c4ee }); place(p, X + .6, 0, -.2, w.scene); p.rotation.y = -.25; const b = bike({ c: BIKEC[3], flat: 1 }); place(b, X - .6, 0, .9, w.scene);
  const m = MS(); place(m, X - 2.9, 0, .6, w.scene); m.rotation.y = .7;
  const ck = label('8:59 AM', 1.9, .62, { bg: CREAM }), lt = label('LATE!', 1.5, .6, { bg: RED, fg: '#fff' }); place(ck, X + .6, 5.0, -.2, w.scene); place(lt, X + .6, 4.25, -.1, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); popIn(ck, t, .05, .9); stampIn(lt, t, d * .6, .9);
    p.pose({ mood: t > d * .6 ? 'shock' : 'sad', armL: [1.5, .2], armR: [.2, .1], head: [Math.sin(t * 3) * .2, .2, 0], look: [-.4, -.8], lift: Math.abs(Math.sin(t * 9)) * .05, blink: blinkAt(t) });
    m.pose({ mood: 'stare', head: [.3, 0, 0], look: [.6, 0], blink: blinkAt(t), ...crossed });
    camTo(w, [X - .9, 4.0, 18.5], [X - .7, 3.9, 17.5], [X - .9, 2.6, .4], [X - .7, 2.6, .4], t / d); } };
};

// the whole street: bikes, scooters, strollers
F.E2 = () => {
  const w = street({ ...SUN, sh: 30 });
  const P = [[-3.0, .2], [0, .2], [3.0, .2], [-1.5, -2.2], [1.5, -2.2]];
  const mk = [() => bike({ c: BIKEC[1], flat: 1 }), () => scooter({ flat: 1 }), () => stroller({ flat: 1 }), () => bike({ c: BIKEC[4], flat: 1 }), () => scooter({ c: 0x7b5fc7, flat: 1 })];
  const ns = P.map(([x, z], i) => { const p = townsperson(i + 3); place(p, x + .4, 0, z, w.scene); const o = mk[i](); place(o, x - .2, 0, z + 1.0, w.scene); return p; });
  const TX = ['BIKES', 'SCOOTERS', 'STROLLERS'], ls = TX.map((s, i) => { const l = label(s, 2.3, .55, { bg: RED, fg: '#fff' }); place(l, [-2.5, 0, 2.5][i], 4.6, P[i][1] + 1.2, w.scene); return l; });
  return { w, update(t, d) { tickGutter(w, t * .5);
    ls.forEach((l, i) => stampIn(l, t, d * (.32 + i * .19), .9));
    ns.forEach((p, i) => p.pose({ mood: 'sad', armL: [.3, .2], armR: [.3, .2], head: [Math.sin(t * 2 + i) * .2, .25, 0], look: [0, -1], blink: blinkAt(t + i) }));
    camTo(w, [0, 4.8, 22.5], [0, 5.6, 25.5], [0, 2.7, 0], [0, 3.1, -.5], eio(t / d)); } };
};

// every street has flat tires, nobody has a pump
F.G = () => {
  const w = street(SUN);
  const ps = [0, 1, 2, 3].map(i => { const x = [-4.4, -2.0, 2.0, 4.4][i], z = [.2, -1.2, -1.2, .2][i]; const p = townsperson(i + 6); place(p, x, 0, z, w.scene); const b = bike({ c: BIKEC[(i + 1) % 6], flat: 1, s: .9 }); place(b, x, 0, z + .9, w.scene); b.rotation.y = i < 2 ? .2 : -.2; return p; });
  const m = MS(); place(m, 0, 0, 2.4, w.scene);
  const a = label('FLAT TIRES', 3.4, .72, { bg: GOLD }), b = label('NOBODY HAS A PUMP', 4.4, .72, { bg: RED, fg: '#fff' }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .5);
    ps.forEach((p, i) => p.pose({ mood: 'sad', armL: [.25, .2], armR: [.25, .2], head: [Math.sin(t * 2 + i) * .25, .25, 0], look: [0, -1] }));
    m.pose({ mood: t > d * .65 ? 'idea' : 'stare', armR: t > d * .65 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19.5], [0, 4.4, 18.3], [0, 3.6, 0], [0, 3.7, 0], eio(t / d)); } };
};

// Flat Fix opens: he comes to you, pumps it up, $2
F.H = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const sg = w.houses[3].userData.sign;
  const b = bike({ c: BIKEC[3] }); place(b, .3, 0, 1.0, w.scene); const pm = fpump(); place(pm, -1.55, 0, 1.25, w.scene);
  rod([-1.35, .45, 1.25], [-.55, .25, 1.05], .025, M(C.ink, .5), w.scene);
  const m = MS(); place(m, -1.6, 0, .25, w.scene); m.rotation.y = .1;
  const p = townsperson(2); place(p, 2.5, 0, .5, w.scene); p.rotation.y = -.5;
  const pr = label('$2 / TIRE', 3.0, .8, { bg: GOLD }); place(pr, .3, 1.0, 2.0, w.scene); pr.rotation.z = -.04;
  const tag = label('WE COME TO YOU', 3.6, .8, { bg: PINK }); place(tag, .4, 6.0, -1.0, w.scene);
  return { w, update(t, d) {
    tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .22); stampIn(pr, t, d * .82);
    const pp = d * .58, pq = t < pp ? Math.abs(Math.sin(t * 7)) : 1; pm.userData.pump(t < d * .2 ? 1 : pq); b.userData.flat(1 - eo(prog(t, d * .2, pp)));
    p.pose({ mood: t > pp ? 'happy' : 'stare', armL: t > pp ? [2.3, .4] : [.3, .1], armR: [.3, .1], head: [0, .1, 0] });
    m.pose({ mood: t > pp ? 'happy' : 'stare', armL: [.7 + pq * .35, .05], armR: [.7 + pq * .35, -.05], lean: .1, head: [0, .15, 0], look: [.3, -.6], blink: blinkAt(t) });
    camTo(w, [.4, 4.3, 16.5], [.4, 4.5, 17.5], [.4, 3.2, -.3], [.4, 3.4, -.3], eio(t / d));
  }, overlay(g, t, d) { stamp2d(g, t, d * .6, 'FIXED!', 900, GREEN, 140); } };
};

// 10,000 tires, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 58, rows = 62, n = cols * rows;
  const td = new THREE.InstancedMesh(new THREE.TorusGeometry(.36, .13, 8, 18), new THREE.MeshStandardMaterial({ roughness: .8, color: TIRE }), n); td.castShadow = true; td.frustumCulled = false; w.scene.add(td);
  const rm = new THREE.InstancedMesh(new THREE.TorusGeometry(.24, .05, 6, 16), new THREE.MeshStandardMaterial({ roughness: .35, color: 0xffffff }), n); rm.frustumCulled = false; w.scene.add(rm);
  const RC = [0x2e86ff, 0xe4572e, 0x2fa36b, 0xf5b700, 0x7b5fc7, 0xfbf7ee], col = new THREE.Color();
  for (let i = 0; i < n; i++) rm.setColorAt(i, col.set(RC[i % 6])); rm.instanceColor.needsUpdate = true;
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-28.5 + c, -56 + r * .95]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 TIRES', 3.6, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(td, i, x, .13 * s, z, s, Math.PI / 2); setI(rm, i, x, .2 * s, z, s, Math.PI / 2); }); doneI(td); doneI(rm);
    cnt.userData.set((Math.round(Math.min(10000, k * 10000 / n) / 10) * 10).toLocaleString('en-US') + ' TIRES'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the bike race
F.J = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); bunting(w, -7, 7, 6.6, .3);
  const bn = label('BIKE RACE', 4.4, .9, { bg: BLUE, fg: '#fff' }); place(bn, 0, 7.0, .8, w.scene);
  place(box(9, .03, .5, 0xfbf7ee, .01), 0, .1, 3.4, w.scene);
  const bs = [0, 1, 2, 3].map(i => { const b = bike({ c: BIKEC[i + 1] }); place(b, -4.5 + i * 3, 0, 3.0, w.scene); const p = townsperson(i + 1, { top: [0xe4572e, 0x2fa36b, 0x7b5fc7, 0xf5b700][i] }); place(p, -4.9 + i * 3, 0, 2.1, w.scene); return p; });
  const m = MS(); place(m, 0, 0, .2, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(bn, t, d * .1, .9);
    bs.forEach((p, i) => p.pose({ mood: 'happy', armL: [2.3, .4], armR: [.3, .1], head: [0, .05, 0], lift: Math.abs(Math.sin(t * 6 + i)) * .06 }));
    m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 6)) * .08, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 19], [0, 4.6, 17.8], [0, 3.2, 0], [0, 3.2, 0], t / d); } };
};

// that morning: a truck spills nails, 200 flat tires
F.J2 = () => {
  const w = street({ ...DAWN, bg: 0xf3d9b0, signs: SHOP, sh: 30 }); lift(w);
  const tk = truck(); w.scene.add(tk); const N = 70, nl = nails(w, N); const r = rand(8); const ND = []; for (let i = 0; i < N; i++) ND.push([(r() - .5) * 14, 3.6 + (r() - .5) * 2.4, r() * 3, r() * 6]);
  const bs = [-3.2, 0, 3.2].map((x, i) => { const b = bike({ c: BIKEC[i + 1] }); place(b, x, 0, 2.2, w.scene); return b; });
  const m = MS(); place(m, -.3, 0, -.4, w.scene);
  const cn = label('200 FLATS', 3.2, .8, { bg: CREAM }); place(cn, 0, 5.4, -.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const tx = lerp(-17, 17, t / (d * .55)); tk.position.set(tx, 0, 6.8);
    ND.forEach((p, i) => { const rel = (p[0] + 17) / 34 * d * .55, T = t - rel; if (T < 0) { setI(nl, i, 0, -5, 0, .001); return; } const q = clamp(T / .3); setI(nl, i, p[0], lerp(1.5, .14, q * q), lerp(6.8, p[1], q), 1, Math.PI / 2, p[3] + q * 4); }); doneI(nl);
    const fk = eo(prog(t, d * .45, d * .62)); bs.forEach(b => b.userData.flat(fk, true)); stampIn(cn, t, d * .62, .9);
    const s = t > d * .45; m.pose({ mood: s ? 'shock' : 'happy', armL: s ? [2.4, .5] : [.3, .2], armR: s ? [2.4, .5] : [.3, .2], head: [0, .05, 0], lift: s && t < d * .45 + .3 ? .12 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.4, 17.5], [0, 4.6, 18.5], [0, 2.6, 1], [0, 2.8, 1], t / d, s && t < d * .45 + .4 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .3, 'NAILS!', 1560, RED, 140); } };
};

// patch kits: the whole street fixes tires together
F.K = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w);
  const BX = [-4.6, -1.5, 1.6, 4.7]; const bs = BX.map((x, i) => { const b = bike({ c: BIKEC[i + 1], flat: 1 }); place(b, x, 0, 1.4, w.scene); return b; });
  const pt = BX.map(x => { const l = label('PATCH', .5, .28, { bg: '#f59a23', fg: '#fff', rad: 8 }); place(l, x - .85, .42, 1.52, w.scene); return l; });
  const ks = BX.map((x, i) => { const p = townsperson(i + 1); w.scene.add(p); return { p, sx: [-14, -12, 12, 14][i], ex: x - .3 }; });
  const m = MS(); place(m, 0, 0, -1.2, w.scene); const kit = box(1.0, .6, .6, 0xe4572e, .08); hold(m, kit, 1.2, 1.0);
  const tl = label('PATCH KITS', 3.2, .8, { bg: GOLD }); place(tl, 0, 6.3, -1.2, w.scene);
  const it = label('WHOLE STREET', 3.2, .7, { bg: CREAM }); place(it, 0, 5.4, -1.0, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(tl, t, d * .05); stampIn(it, t, d * .55, .9);
    ks.forEach((k, i) => { const q = eio(prog(t, d * .08 + i * d * .04, d * .42 + i * d * .04)); k.p.position.set(lerp(k.sx, k.ex, q), 0, .35); k.p.rotation.y = q < 1 ? (k.sx < 0 ? 1.4 : -1.4) : 0;
      const wk = q >= 1 ? Math.max(0, Math.sin((t - d * .5) * 10 + i)) : 0;
      k.p.pose({ walk: q < 1 ? t * 12 + i : undefined, mood: 'happy', armL: q < 1 ? undefined : [.9 + wk * .3, .1], armR: q < 1 ? undefined : [.9 - wk * .3, .1], lean: q >= 1 ? .3 : 0 });
      popIn(pt[i], t, d * .58 + i * .1, 1); bs[i].userData.flat(1 - eo(prog(t, d * .72 + i * .06, d * .92 + i * .02))); });
    m.pose({ mood: 'idea', armL: [1.3, .1], armR: [1.3, .1], head: [Math.sin(t * 2) * .3, -.05, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.2, 20.5], [0, 4.2, 19], [0, 2.6, -.3], [0, 2.6, -.3], eio(t / d)); } };
};

// by noon: every bike rolling
F.K2 = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w);
  const pr = [0, 1, 2, 3].map(i => { const p = townsperson(i + 2); const b = bike({ c: BIKEC[(i + 2) % 6] }); w.scene.add(p); w.scene.add(b); return { p, b, x0: -9 - i * 3.3, z: i % 2 ? .4 : 2.4 }; });
  const m = MS(); place(m, 0, 0, -1.4, w.scene); const ok = label('ALL ROLLING', 3.4, .75, { bg: GREEN, fg: '#fff' }); place(ok, 0, 6.2, -1, w.scene);
  const ck = label('NOON', 2.0, .6, { bg: CREAM }); place(ck, 0, 7.0, -1.2, w.scene);
  return { w, update(t, d) { tickGutter(w, t); popIn(ck, t, .03);
    pr.forEach((o, i) => { const x = o.x0 + t * 9; o.p.position.set(x, 0, o.z - 1.0); o.p.rotation.y = 1.45; o.b.position.set(x + .45, 0, o.z); o.b.userData.roll(x); pushPose(o.p, t + i, 'happy', 12); });
    stampIn(ok, t, d * .45);
    m.pose({ mood: 'happy', armL: [2.4, .5], armR: [2.4, .5], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 7)) * .12, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 17.5], [0, 4.8, 18.5], [0, 3.0, -.5], [0, 3.2, -.5], t / d); } };
};

// Marble Caps: gold valve caps that glow when a tire gets low
F.M = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); w.houses[3].userData.sign.visible = false;
  const S = 2.4, wh = wheel(); wh.scale.setScalar(S); place(wh, .6, WR * S, .4, w.scene); wh.userData.sp.rotation.z = Math.PI;
  const m = MS(); place(m, -1.7, 0, .2, w.scene); m.rotation.y = .35;
  const cp = vcap(1.5); w.scene.add(cp); const vy = WR * S + .37 * S + .05 * S + .2;
  const shine = new THREE.PointLight(0xffc23a, 0, 7); place(shine, .6, vy + .3, 1.6, w.scene);
  const tl = label('MARBLE CAPS', 3.4, .8, { bg: GOLD }); place(tl, -.2, 5.9, -.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .6); stampIn(tl, t, .08); const sw = d * .32, pp = d * .62;
    const q = eo(prog(t, sw - .35, sw)); cp.position.set(lerp(2.8, .6, q), lerp(6.0, vy, q), lerp(2.4, .4, q)); cp.rotation.set(0, t * (t < sw ? 6 : 0), (1 - q) * 2);
    const lo = eo(prog(t, pp - .3, pp)); wh.userData.t.scale.set(1 + .04 * lo, 1 - .06 * lo, 1 + .4 * lo);
    const gl = t > pp ? .6 + .4 * Math.sin((t - pp) * 14) : 0; cp.userData.mat.emissiveIntensity = gl * 2.2; shine.intensity = gl * 30;
    m.pose({ mood: t > pp ? 'idea' : 'smug', armL: [.3, .15], armR: t > sw ? [1.9, .1] : [.3, .15], head: [-.25, -.05, 0], look: [.5, .2], blink: blinkAt(t) });
    camTo(w, [-.5, 4.0, 17.0], [-.5, 4.0, 16.2], [-.5, 2.9, .3], [-.5, 2.9, .3], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .66, 'LOW? IT GLOWS!', 1560, GOLD, 100); } };
};

F.M2 = () => {
  const w = street({ signs: SHOP, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$2', 2.2, 1.1, { bg: CREAM }), b = label('$5', 2.6, 1.3, { bg: GOLD }), fr = label('EACH', 3.0, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = vcap(1.3); hold(p, s, 1.5, 1.0); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => { s.rotation.y = t * 3 + i; s.userData.mat.emissiveIntensity = .5 + .5 * Math.sin(t * 6 + i); }); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot pumps
F.N = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); const X = HX(4);
  const rbs = [0, 1].map(i => { const rb = robot(); place(rb, X - 1.7 + i * 3.4, 0, -1.0, w.scene); rb.scale.setScalar(1.3); const b = bike({ c: BIKEC[i + 4] }); place(b, X - 1.7 + i * 3.4, 0, .6, w.scene);
    rod([X - 1.7 + i * 3.4 + .8, 1.2, -.6], [X - 1.7 + i * 3.4 - .85, .25, .55], .04, M(C.ink, .5), w.scene); return rb; });
  const m = MS(); place(m, X - 4.2, 0, 2.0, w.scene); m.rotation.y = .9; const pr = label('ROBOT PUMPS', 3.8, .8, { bg: RED, fg: '#fff' }); place(pr, X - .4, 6.9, -1.0, w.scene);
  const ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - .3, 5.9, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t); rbs.forEach((rb, k) => rb.userData.arms.forEach((a, i) => a.rotation.x = -1.0 - Math.sin(t * 16 + i * 3 + k) * .4));
    stampIn(pr, t, d * .05); popIn(ph, t, d * .4);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.1, 0], look: [.6, .3], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - 1.0, 4.4, 18.5], [X - 1.0, 4.4, 17.3], [X - 1.0, 3.0, -.5], [X - 1.0, 3.0, -.5], t / d); } };
};

// day one: robots pump every tire until it pops
F.N2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w);
  const RX = [-3.4, 0, 3.4];
  const rs = RX.map((x, i) => { const rb = robot(); place(rb, x, 0, -1.2, w.scene); rb.scale.setScalar(1.15); const b = bike({ c: BIKEC[i + 1] }); place(b, x, 0, .9, w.scene); rod([x + .7, 1.1, -.8], [x - .85, .25, .85], .04, M(C.ink, .5), w.scene); return { rb, b }; });
  const bt = bits(w, 36, 7);
  return { w, update(t, d) { tickGutter(w, t); const b0 = d * .12, bang = d * .55;
    rs.forEach((o, i) => { const on = t > b0; o.rb.userData.bad(t > bang); o.rb.userData.arms.forEach((a, k) => a.rotation.x = on ? -1.2 - Math.abs(Math.sin(t * 22 + k + i)) * .6 : -1.2); o.rb.rotation.z = on ? Math.sin(t * 30 + i) * .03 : 0;
      const sw = 1 + .45 * eio(prog(t, b0, bang)); [o.b.userData.back, o.b.userData.front].forEach(wh => { wh.userData.t.visible = t < bang; wh.userData.t.scale.set(sw, sw, sw * 1.6); }); });
    const lt = t - bang; bt.D.forEach((p, i) => { const q = lt > 0 ? clamp(lt / .6) : 0; const cx = RX[i % 3] + (i % 2 ? .85 : -.85); setI(bt.m, i, cx + p[0] * q * 1.8, lt > 0 ? .3 + Math.max(0, Math.sin(q * Math.PI) * p[1]) * 1.2 + .3 * (1 - q) : -5, .9 + p[2] * q * 1.4, 1, p[3] + t * 4 * (1 - q), p[3]); }); doneI(bt.m);
    camTo(w, [0, 4.2, 16.5], [0, 4.4, 17.5], [0, 2.6, .3], [0, 2.6, .3], t / d, t > bang && t < bang + .5 ? .06 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .55, 'BANG!', 1560, RED, 150); } };
};

// MegaSock's own workers push flat bikes to Marlo's door
F.O = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.75, .56, p); const b = bike({ c: 0x8d99ae, flat: 1 }); b.rotation.y = Math.PI; w.scene.add(b); return { p, b }; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t); const q = eio(prog(t, 0, d * .7));
    ws.forEach(({ p, b }, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.6, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.45; b.position.set(x - .45, 0, -.65); b.userData.roll(-x);
      if (q < .98) pushPose(p, t + i, 'sad', 9); else p.pose({ mood: 'sad', armL: [1.0, .05], armR: [1.0, -.05], head: [0, .15, 0] }); });
    lb.position.set(ws[1].p.position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', ...crossed, head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); } };
};

F.Q = () => {
  const w = street({ signs: ALL, sh: 40, far: 150 }); lift(w);
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14; for (let i = 0; i < n; i++) { const p = townsperson(i + 2); place(p, 2.2 + i * 2.6, 0, -1.4, w.scene); p.rotation.y = -1.57; const b = bike({ c: BIKEC[i % 6], flat: i % 2 ? 1 : 0 }); b.rotation.y = Math.PI; place(b, 2.2 + i * 2.6 - .4, 0, -.4, w.scene); p.pose({ mood: 'happy', armL: [1.0, .05], armR: [1.0, -.05], head: [0, 0, 0] }); }
  const wl = label('WAITING LIST: 10,000 BIKES', 7.0, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// last week: the same old bike (R); same road, same flat (S); ten seconds, fixed (S2)
function home(final) {
  return () => {
    const w = road(); MILES(w);
    const m = MS(); w.scene.add(m); const b = bike(); w.scene.add(b);
    const dt = label('LAST WEEK', 2.4, .65, { bg: CREAM }); place(dt, -.2, 4.8, -1, w.scene);
    const pm = fpump(.9); w.scene.add(pm); pm.visible = false; const cp = vcap(.9); w.scene.add(cp);
    let sw = 1;
    return { w, update(t, d, P) {
      if (!final) { popIn(dt, t, .05); const q = eio(prog(t, 0, d * .75)), x = lerp(-6, .3, q); m.position.set(x, 0, -.2); m.rotation.y = 1.45; b.position.set(x + .45, 0, .75); b.userData.roll(x); cp.visible = false;
        if (q < 1) pushPose(m, t, 'happy', 9); else m.pose({ mood: 'happy', armL: [1.15, .05], armR: [1.15, -.05], head: [.3, 0, 0], look: [.6, 0], blink: blinkAt(t) });
        camTo(w, [-.6, 3.6, 17.2], [.3, 3.6, 16.6], [-.6, 2.5, 0], [.3, 2.5, 0], eio(t / d)); }
      else { dt.visible = false; sw = P ? P('S2', 0) + .15 : d * .55; m.position.set(1.0, 0, -.1); m.rotation.y = -.3; b.position.set(-1.2, 0, .8); b.rotation.y = .1;
        const fk = eo(prog(t, .5, .9)), fix = eo(prog(t, sw + .1, sw + .7)); b.userData.flat(fk * (1 - fix));
        pm.visible = t > sw; if (t > sw) { pm.position.set(.1, 0, 1.25); pm.scale.setScalar(.9 * back(clamp((t - sw) / .25))); pm.userData.pump(t < sw + .8 ? Math.abs(Math.sin((t - sw) * 14)) : 1); }
        const done = t > sw + .7; cp.position.set(-2.05, .42, 1.0); cp.visible = done; cp.userData.mat.emissiveIntensity = done ? 1.2 : 0;
        m.pose({ mood: done ? 'happy' : (t > .8 ? 'smug' : 'stare'), armL: t > sw && !done ? [.9, .05] : [.3, .15], armR: done ? [2.3, .4] : (t > sw ? [.9, -.05] : [.3, .15]), head: [-.3, done ? -.1 : .2, 0], look: done ? [0, .4] : [-.7, -.8], blink: blinkAt(t), lift: done ? Math.abs(Math.sin((t - sw) * 6)) * .1 : 0 });
        camTo(w, [-.1, 3.6, 17.0], [-.1, 3.6, 16.0], [-.1, 2.5, 0], [-.1, 2.6, 0], eio(t / d)); } },
      overlay(g, t, d) { if (final) { if (t < sw - .3) { stamp2d(g, t, .05, 'SAME ROAD', 420, INK, 90); stamp2d(g, t, Math.min(sw - .7, .7), 'SAME FLAT', 600, RED, 90); } sticky(g, t, sw + .75, ['TEN SECONDS', 'FIXED!'], 700, 'FLAT FIX'); } } };
  };
}
F.R = home(false); F.S = home(true);

F.Z = recap(['FLAT BIKE TIRE', 'TIRE FIXING, $2', '$1,000,000'], ALL);
