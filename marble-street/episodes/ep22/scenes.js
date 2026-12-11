import * as THREE from 'three';
import { recap } from './recap.js';
import { C, M, W, H, world, box, cyl, sph, mesh, place, prog, eio, eo, back, lerp, clamp, camTo, label, setI, doneI, rand } from './world.js';
import { marlo, person } from './marlo.js';
import { jar, marble, street, tickGutter, townsperson, PAT, sock, washer, sockCloud, setS } from './sets.js';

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

// ---------- props: gates, fences, doors, mailboxes, a dog, oil cans, oil pens, chairs, a piano
const PICKET = 0xfbf7ee, TEAL = 0x1f6f78, OILC = 0xd99a1e;
const NIGHT = { bg: 0x16204a, sun: .5, env: .26 };
const pushPose = (m, t, mood = 'sad', k = 8) => m.pose({ walk: t * k, mood, armL: [1.15, .05], armR: [1.15, -.05], lean: .1, head: [0, .12, 0], blink: blinkAt(t) });
const walkPose = (m, t, mood = 'happy', k = 9) => m.pose({ walk: t * k, mood, head: [0, .05, 0], blink: blinkAt(t) });
// a gate panel; the pivot (hinges) is at x = 0 and it extends to +x
export function gateP(o = {}) {
  const g = new THREE.Group(), L = o.L ?? 1.4, c = o.c ?? PICKET, n = 4;
  for (let i = 0; i < n; i++) { const x = .2 + i * (L - .4) / (n - 1); place(box(.2, 1.25, .07, c, .03), x, .72, 0, g); const tip = mesh(new THREE.ConeGeometry(.14, .24, 4), M(c, .55)); tip.rotation.y = Math.PI / 4; place(tip, x, 1.46, 0, g); }
  [.4, 1.05].forEach(y => place(box(L - .08, .12, .06, c, .02), L / 2, y, -.06, g));
  const hm = M(0x3a3a48, .4, .5);
  const hinges = [.4, 1.05].map(y => { const h = new THREE.Group(); place(cyl(.065, .065, .26, hm, 10), 0, 0, 0, h); place(box(.36, .1, .03, hm, .01), .18, 0, .05, h); place(h, .02, y, 0, g); return h; });
  g.userData.hinges = hinges; if (o.s) g.scale.setScalar(o.s); return g;
}
// a short picket fence with a gate in the middle (x -0.7 .. 0.7); userData.gate.rotation.y > 0 opens it inward
export function fence(o = {}) {
  const g = new THREE.Group(), c = o.c ?? PICKET, Wd = o.w ?? 2.6;
  const post = x => { place(box(.22, 1.7, .22, c, .04), x, .85, 0, g); place(sph(.13, M(C.gold, .25, .4)), x, 1.78, 0, g); };
  post(-.8); post(.8); if (Wd > 1) { post(-Wd); post(Wd); }
  if (Wd > 1) [-1, 1].forEach(s => { const a = .8 * s, b = Wd * s, L = Math.abs(b - a), x0 = Math.min(a, b);
    for (let i = 0; i < 4; i++) place(box(.18, 1.15, .06, c, .03), x0 + .3 + i * (L - .6) / 3, .65, 0, g);
    [.35, .95].forEach(y => place(box(L, .1, .05, c, .02), (a + b) / 2, y, -.05, g)); });
  const piv = new THREE.Group(); place(piv, -.68, 0, 0, g); const gp = gateP({ L: 1.36, c: o.gc ?? c }); piv.add(gp);
  g.userData = { gate: piv, panel: gp }; if (o.s) g.scale.setScalar(o.s); return g;
}
// a free-standing door in a white frame; userData.door.rotation.y < 0 swings it toward the camera
function doorP(c = 0x2e86ff) {
  const g = new THREE.Group(), fr = M(0xfbf7ee, .5);
  place(box(.16, 2.7, .3, fr, .03), -.75, 1.35, 0, g); place(box(.16, 2.7, .3, fr, .03), .75, 1.35, 0, g); place(box(1.66, .16, .3, fr, .03), 0, 2.72, 0, g);
  const piv = new THREE.Group(); place(piv, -.66, 0, .02, g); place(box(1.3, 2.55, .1, c, .05, .45), .65, 1.3, 0, piv); place(sph(.08, C.gold, .25), 1.15, 1.3, .1, piv);
  [.5, 2.1].forEach(y => place(cyl(.05, .05, .24, M(0x3a3a48, .4, .5), 8), 0, y, .02, piv));
  g.userData.door = piv; return g;
}
// the neighbour's own house door, hinged so it can swing out
function houseDoor(w, i, c = C.ink) { const piv = new THREE.Group(); place(piv, (i - 3) * 6.55 - .63, 0, -3.94, w.scene); place(box(1.26, 2.5, .1, c, .05, .45), .63, 1.3, 0, piv); place(sph(.08, C.gold, .25), 1.03, 1.3, .1, piv); return piv; }
function mailbox(c = 0x2e86ff) {
  const g = new THREE.Group(); place(cyl(.06, .06, 1.2, C.ink, 8), 0, .6, 0, g); place(box(.55, .5, .85, c, .1), 0, 1.45, 0, g);
  const lid = new THREE.Group(); place(lid, 0, 1.22, .44, g); place(box(.5, .46, .05, M(0xfbf7ee, .5), .02), 0, .23, 0, lid);
  const fl = box(.06, .36, .06, RED, .02); place(fl, .3, 1.75, .2, g); g.userData = { lid }; return g;
}
export function dog(c = 0xc98f55) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
  place(box(1.1, .5, .5, c, .2), 0, .7, 0, b);
  const legs = [[-.38, -.16], [-.38, .16], [.38, -.16], [.38, .16]].map(([x, z]) => { const l = cyl(.08, .08, .5, c, 10); place(l, x, .3, z, b); return l; });
  const hd = new THREE.Group(); place(hd, .5, .95, 0, b);
  place(box(.5, .45, .45, c, .18), .15, .1, 0, hd); place(box(.3, .2, .3, M(0xe8c9a0, .6), .08), .42, .02, 0, hd); place(sph(.06, C.ink), .58, .08, 0, hd);
  [-1, 1].forEach(s => { const e = box(.12, .3, .16, 0x6b4226, .05); e.rotation.x = s * .3; place(e, .02, .3, s * .22, hd); });
  const eyes = [-1, 1].map(s => { const e = sph(.055, C.ink); place(e, .41, .2, s * .12, hd); return e; });
  const tail = new THREE.Group(); place(tail, -.55, .85, 0, b); const tl = cyl(.05, .04, .4, c, 8); tl.rotation.z = .9; place(tl, -.15, .1, 0, tail);
  g.userData = { b, hd, tail };
  g.userData.howl = k => { hd.rotation.z = .95 * k; };
  g.userData.sleep = k => { b.position.y = -.4 * k; legs.forEach(l => l.visible = k < .5); hd.rotation.z = -.2 * k; eyes.forEach(e => e.scale.y = Math.max(.15, 1 - k)); };
  return g;
}
export function oilcan(s = 1) {
  const g = new THREE.Group(), bm = M(0xe4572e, .35, .3);
  place(cyl(.34, .38, .42, bm, 24), 0, .21, 0, g); place(mesh(new THREE.ConeGeometry(.34, .32, 24), bm), 0, .58, 0, g);
  place(cyl(.36, .36, .05, M(C.gold, .3, .5), 24), 0, .4, 0, g);
  const tube = cyl(.03, .05, 1.0, M(0xc9ced8, .3, .6), 10); tube.rotation.z = -1.05; place(tube, .43, .95, 0, g);
  const hd = mesh(new THREE.TorusGeometry(.2, .04, 8, 18, Math.PI), M(C.ink, .5)); hd.rotation.z = Math.PI / 2; place(hd, -.36, .3, 0, g);
  g.userData.tip = new THREE.Vector3(.86, 1.2, 0); g.scale.setScalar(s); return g;
}
export function oilpen(s = 1) {
  const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: .2, metalness: .55, emissive: 0xffb000, emissiveIntensity: 0 });
  place(mesh(new THREE.CylinderGeometry(.1, .1, .9, 18), mat), 0, 0, 0, g);
  const tp = mesh(new THREE.ConeGeometry(.1, .25, 18), M(C.ink, .4)); tp.rotation.x = Math.PI; place(tp, 0, -.57, 0, g);
  place(sph(.15, M(C.gold, .14, .55)), 0, .55, 0, g); place(box(.04, .42, .07, M(C.ink, .4), .01), .11, .12, 0, g);
  g.userData.mat = mat; g.scale.setScalar(s); return g;
}
const dropG = new THREE.SphereGeometry(.07, 12, 8);
const drop = () => { const d = mesh(dropG, M(OILC, .1, .3)); d.scale.set(1, 1.4, 1); return d; };
function soap(c = 0xbfe6ff) { return box(.42, .18, .28, c, .07, .3); }
// rows of chairs (instanced); returns set(i, x, z, wobble) and done()
function chairs(w, n, c = 0xc0392b) {
  const mk = (geo, mat, k) => { const m = new THREE.InstancedMesh(geo, mat, k); m.castShadow = true; m.frustumCulled = false; w.scene.add(m); return m; };
  const seat = mk(new THREE.BoxGeometry(.62, .1, .6), M(c, .6), n), bk = mk(new THREE.BoxGeometry(.62, .6, .08), M(c, .6), n), lg = mk(new THREE.BoxGeometry(.07, .55, .07), M(C.ink, .5), n * 4);
  const set = (i, x, z, wob = 0, face = 1) => { setI(seat, i, x, .55, z, 1, 0, wob); setI(bk, i, x + wob * .3, .9, z - .27 * face, 1, 0, wob);
    [[-.26, -.24], [.26, -.24], [-.26, .24], [.26, .24]].forEach(([dx, dz], k) => setI(lg, i * 4 + k, x + dx, .27, z + dz, 1, 0, wob)); };
  return { set, done: () => { doneI(seat); doneI(bk); doneI(lg); } };
}
function piano() {
  const g = new THREE.Group(), bk = M(0x14161f, .2, .2);
  place(box(2.4, .55, 1.5, bk, .1), 0, 1.25, 0, g); const lid = box(2.3, .05, 1.4, bk, .02); lid.rotation.x = -.55; place(lid, 0, 1.85, -.4, g);
  place(box(2.3, .08, .35, M(0xfbf7ee, .4), .02), 0, 1.08, .85, g); for (let i = 0; i < 12; i++) place(box(.08, .06, .2, bk, .01), -1.0 + i * .18, 1.13, .8, g);
  [[-1, -.5], [1, -.5], [0, .55]].forEach(([x, z]) => place(cyl(.08, .06, 1.0, bk, 10), x, .5, z, g));
  place(box(.9, .5, .45, bk, .05), 0, .25, 1.6, g);
  return g;
}
const sit = (p, o = {}) => p.pose({ legL: -1.45, legR: -1.45, ...o });
// small squeak tag that pops near a hinge
const sqTag = (s = 1) => label('SQUEAK!', 1.5 * s, .5 * s, { bg: RED, fg: '#fff', rad: 20 });
const wig = (o, t, a, s = 1) => { stampIn(o, t, a, s); if (o.visible) o.rotation.z = Math.sin(t * 30) * .06; };
// lit windows (when the street wakes up)
const HH = [6.4, 7.6, 6, 6.6, 7.8, 6.2, 7];
const winM = new THREE.MeshBasicMaterial({ color: 0xffd36b, toneMapped: false });
function lights(w, idx) { return idx.map(i => { const x = (i - 3) * 6.55, g = new THREE.Group(); [[-1.95, 2, 1.15, 1.25], [1.95, 2, 1.15, 1.25], [-1.95, HH[i] - 1.4, 1.0, .95], [0, HH[i] - 1.4, 1.0, .95], [1.95, HH[i] - 1.4, 1.0, .95]].forEach(([lx, y, a, b]) => place(mesh(new THREE.PlaneGeometry(a, b), winM, false), x + lx, y, -3.96, g)); g.visible = false; w.scene.add(g); return g; }); }
function moon(w, x = 3, y = 12, z = -20) { const m = mesh(new THREE.SphereGeometry(1.2, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff3c4, fog: false, toneMapped: false }), false); place(m, x, y, z, w.scene); return m; }
function stars(w, n = 40, seed = 12) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), n); m.frustumCulled = false; for (let i = 0; i < n; i++) setI(m, i, (r() - .5) * 40, 8 + r() * 14, -22 - r() * 4); doneI(m); w.scene.add(m); return m; }
function nightStreet(o = {}) { const w = street({ ...NIGHT, ...o }); lift(w); w.moon = moon(w, o.mx ?? 3, o.my ?? 12); stars(w); w.sun.color.set(0xa8b8ff); return w; }
const ZZ = () => label('Zzz', 1.1, .5, { bg: '#14213d', fg: '#fff', rad: 24 });
const tint = (g, a = .4) => { if (a <= 0) return; g.fillStyle = `rgba(8,16,58,${a})`; g.fillRect(0, 0, W, H); };

// ================= EP19: the lost TV remote
// ---------- props: remotes, gold clap tags, couches, a TV, a fridge, a lamp, popcorn, the dock, robot dogs
const REMC = 0x23252e, WALL = 0xe9d8b8, WOODF = 0xb98455, COUCH = 0x2f6f8f, CUSH = [0x3d86ad, 0x2f6f8f, 0x3d86ad];
export function remote(s = 1, tagged = false) {
  const g = new THREE.Group(); place(box(.34, 1.05, .14, REMC, .06, .45), 0, 0, 0, g);
  place(sph(.065, M(RED, .4)), 0, .38, .08, g);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) place(box(.07, .05, .04, M([0xfbf7ee, 0x8d99ae, 0x8d99ae, 0x2e86ff][r], .5), .01), -.09 + c * .09, .16 - r * .12, .08, g);
  const pad = cyl(.08, .08, .03, M(0x8d99ae, .4), 16); pad.rotation.x = Math.PI / 2; place(pad, 0, -.38, .08, g);
  if (tagged) { const tg = ctag(.55); place(tg, .17, -.46, .07, g); g.userData.tag = tg; }
  g.scale.setScalar(s); return g;
}
// a small gold tag; userData.glow(k) lights it
export function ctag(s = 1) {
  const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: .2, metalness: .55, emissive: 0xffb000, emissiveIntensity: 0 });
  const d = mesh(new THREE.CylinderGeometry(.26, .26, .08, 28), mat); d.rotation.x = Math.PI / 2; g.add(d);
  const rim = mesh(new THREE.TorusGeometry(.26, .03, 8, 28), M(0xc98a00, .3, .5)); g.add(rim);
  place(sph(.07, M(C.ink, .4)), 0, 0, .05, g); const ring = mesh(new THREE.TorusGeometry(.08, .02, 6, 14), M(0xc9ced8, .3, .6)); place(ring, 0, .3, 0, g);
  g.userData = { mat, glow: k => { mat.emissiveIntensity = k * 2.2; } }; g.scale.setScalar(s); return g;
}
export function couch(o = {}) {
  const g = new THREE.Group(), w = o.w ?? 4.2, c = o.c ?? COUCH;
  place(box(w, .55, 1.3, c, .1, .8), 0, .4, 0, g);
  place(box(w, 1.25, .38, c, .12, .8), 0, 1.15, -.5, g);
  [-1, 1].forEach(s => place(box(.38, .95, 1.35, c, .12, .8), s * (w / 2 - .1), .78, .02, g));
  const cs = [0, 1, 2].map(i => { const q = new THREE.Group(); place(q, (i - 1) * (w - .8) / 3, .8, .08, g); place(box((w - .8) / 3 - .06, .3, 1.15, o.cu ? o.cu[i % o.cu.length] : CUSH[i], .12, .85), 0, 0, 0, q); return q; });
  [-1, 1].forEach(s => place(cyl(.06, .04, .2, C.ink, 8), s * (w / 2 - .2), .1, .5, g));
  g.userData = { cs, seat: .95, w }; if (o.s) g.scale.setScalar(o.s); return g;
}
function tv(txt = 'MARBLE CUP', o = {}) {
  const g = new THREE.Group(), w = o.w ?? 3.2, h = o.h ?? 1.9;
  place(box(w + .2, h + .2, .16, 0x14161f, .05, .3), 0, 0, 0, g);
  const sc = label(txt, w, h, { bg: o.bg ?? '#1f4f8f', fg: '#ffffff', rad: 6 }); place(sc, 0, 0, .09, g); sc.material.toneMapped = false;
  if (!o.wall) { place(cyl(.05, .05, .9, C.ink, 8), 0, -h / 2 - .45, -.05, g); place(box(1.2, .08, .5, C.ink, .03), 0, -h / 2 - .9, 0, g); }
  g.userData.sc = sc; return g;
}
function fridge() {
  const g = new THREE.Group(); place(box(1.6, 3.6, 1.2, 0xf2f2ee, .12, .35), 0, 1.8, 0, g);
  place(box(1.4, 3.3, .05, 0xdfe9ee, .02), 0, 1.8, .55, g);
  [.9, 1.8, 2.6].forEach(y => place(box(1.4, .04, .9, M(0xffffff, .2, 0, { transparent: true, opacity: .7 }), .01), 0, y, .1, g));
  const fl = new THREE.PointLight(0xeaf6ff, 0, 5); place(fl, 0, 2.6, .5, g);
  const piv = new THREE.Group(); place(piv, -.8, 0, .62, g); place(box(1.6, 3.6, .14, 0xf7f7f2, .1, .35), .8, 1.8, 0, piv); place(box(.08, 1.2, .1, 0xc9ced8, .03), 1.42, 2.2, .1, piv);
  g.userData = { door: piv, fl }; return g;
}
function lamp() { const g = new THREE.Group(); place(cyl(.35, .4, .08, C.ink, 20), 0, .04, 0, g); place(cyl(.04, .04, 3.0, C.ink, 8), 0, 1.5, 0, g); const sh = cyl(.35, .6, .6, M(0xfff1c9, .6), 24); place(sh, 0, 3.1, 0, g); const l = new THREE.PointLight(0xffd59a, 10, 7); place(l, 0, 2.8, .3, g); g.userData.light = l; return g; }
function popcorn(s = 1) {
  const g = new THREE.Group(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const p = box(.14, .8, .05, i % 2 ? RED : 0xfbf7ee, .01, .6); p.rotation.y = -a; p.rotation.x = -.08 * Math.cos(0); place(p, Math.sin(a) * .36, .4, Math.cos(a) * .36, g); }
  place(cyl(.4, .32, .8, M(0xfbf7ee, .6), 20), 0, .4, 0, g);
  const r = rand(8); for (let i = 0; i < 22; i++) place(sph(.09, M(0xfff3c4, .8)), (r() - .5) * .6, .8 + r() * .18, (r() - .5) * .6, g);
  g.scale.setScalar(s); return g;
}
export function dock(s = 1) {
  const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: .2, metalness: .55, emissive: 0xffb000, emissiveIntensity: 0 });
  place(mesh(new THREE.BoxGeometry(.62, .12, 1.3), mat), 0, 0, 0, g); place(box(.5, .06, 1.15, M(C.ink, .4), .02), 0, .07, 0, g);
  const mb = sph(.12, M(C.gold, .14, .55)); place(mb, 0, .12, -.68, g);
  g.userData.mat = mat; g.scale.setScalar(s); return g;
}
function rdog() {
  const d = dog(0xc9ced8); const lg = label('MEGA', .7, .26, { bg: RED, fg: '#fff', rad: 12 }); place(lg, 0, .72, .26, d.userData.b);
  const em = new THREE.MeshBasicMaterial({ color: 0x37c6ff, toneMapped: false }); [-1, 1].forEach(s => place(mesh(new THREE.SphereGeometry(.07, 10, 8), em), .42, .22, s * .12, d.userData.hd));
  place(cyl(.02, .02, .35, C.ink, 6), -.2, 1.05, 0, d.userData.b); place(mesh(new THREE.SphereGeometry(.07, 10, 8), em), -.2, 1.25, 0, d.userData.b);
  d.userData.bad = k => em.color.set(k ? 0xff3b30 : 0x37c6ff); return d;
}
// living room set; returns { w, couch, tv, lamp }
function room(o = {}) {
  const night = o.night !== false; const w = world(night ? 0x1d2850 : 0xe9d8b8, { floor: WOODF, env: night ? .45 : .8, sun: night ? .7 : 2.0, sh: 14, far: 80 });
  place(box(30, 10, .3, WALL, .02, .9), 0, 5, -3.2, w.scene);
  place(box(30, .3, .35, 0xfbf7ee, .02), 0, .15, -3.0, w.scene);
  const rug = cyl(3.2, 3.2, .03, M(0xe4572e, .9), 40); rug.scale.z = .55; place(rug, 0, .02, -.3, w.scene);
  const win = label('', 2.4, 2.0, { bg: night ? '#16204a' : '#bfe6ea', rad: 8 }); place(win, o.winX ?? -4.3, 5.0, -3.03, w.scene);
  place(box(2.6, .14, .2, 0xfbf7ee, .03), o.winX ?? -4.3, 3.95, -2.95, w.scene); place(box(.1, 2.0, .06, 0xfbf7ee, .01), o.winX ?? -4.3, 5.0, -3.0, w.scene);
  if (night) { const mn = sph(.32, new THREE.MeshBasicMaterial({ color: 0xfff3c4, toneMapped: false }), .3); place(mn, (o.winX ?? -4.3) + .5, 5.4, -3.0, w.scene); }
  const cc = couch(); place(cc, o.cx ?? 0, 0, -1.9, w.scene);
  const t = tv(o.tv ?? 'MARBLE CUP', { wall: true, w: 2.6, h: 1.5 }); place(t, o.tvX ?? 2.9, 4.9, -3.0, w.scene);
  const lp = lamp(); place(lp, o.lx ?? -2.9, 0, -2.2, w.scene); if (!night) lp.userData.light.intensity = 0;
  if (night) { const fill = new THREE.PointLight(0xffd8a8, 40, 18); place(fill, 0, 6, 6, w.scene); }
  return { w, couch: cc, tv: t, lamp: lp };
}

// ================= EP20: the stuck zipper
// ---------- props: backpacks, zipper pulls, pencils, coat zippers, boots, suitcases, lunch, frost
const TEETH = 0x9aa2b2, BPC = 0x2e86ff, BPD = 0x1d5fb8;
const goldMat = () => new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: .2, metalness: .55, emissive: 0xffb000, emissiveIntensity: 0 });
// a zipper pull (slider + tab); gold = the Marble Pull with a marble at the end
export function zpull(s = 1, gold = false) {
  const g = new THREE.Group(); const mat = gold ? goldMat() : M(0xc9ced8, .3, .6);
  place(box(.26, .16, .12, mat, .04), 0, 0, 0, g);
  const tab = box(.13, .4, .05, mat, .03); place(tab, 0, -.27, .05, g);
  if (gold) place(sph(.1, M(C.gold, .14, .55)), 0, -.5, .06, g);
  g.userData = { mat: gold ? mat : null, tab, glow: k => { if (gold) mat.emissiveIntensity = k * 2.2; } }; g.scale.setScalar(s); return g;
}
// a backpack; origin at the bottom. userData.zip(k) slides the pull, userData.lid opens (rotation.x < 0)
export function backpack(o = {}) {
  const g = new THREE.Group(), c = o.c ?? BPC, c2 = o.c2 ?? BPD;
  place(box(1.3, 1.5, .7, c, .22, .8), 0, .75, 0, g);
  place(box(1.0, .62, .22, c2, .1, .8), 0, .5, .38, g);
  place(box(.84, .04, .04, M(TEETH, .4, .5), .01), 0, .8, .5, g);
  const lid = new THREE.Group(); place(lid, 0, 1.46, -.35, g); place(box(1.3, .3, .72, c, .13, .8), 0, .02, .36, lid);
  place(box(1.14, .06, .05, M(TEETH, .4, .5), .01), 0, 1.4, .36, g);
  const pull = zpull(.75, o.gold); place(pull, -.42, 1.4, .44, g);
  const hd = mesh(new THREE.TorusGeometry(.22, .05, 8, 18, Math.PI), M(c2, .7)); place(hd, 0, 1.62, -.1, g);
  [-1, 1].forEach(s => { const st = box(.18, 1.2, .1, c2, .05, .8); place(st, s * .38, .8, -.42, g); });
  g.userData = { lid, pull, zip: k => { pull.position.x = lerp(-.42, .42, k); } }; if (o.s) g.scale.setScalar(o.s); return g;
}
export function pencil(s = 1) {
  const g = new THREE.Group(); place(cyl(.06, .06, 1.0, M(0xf5b700, .4), 6), 0, 0, 0, g);
  place(cyl(.065, .065, .1, M(0xc9ced8, .3, .6), 12), 0, .55, 0, g); place(cyl(.06, .06, .14, M(PINK, .7), 12), 0, .66, 0, g);
  const wd = mesh(new THREE.ConeGeometry(.06, .2, 12), M(0xe8c9a0, .6)); wd.rotation.x = Math.PI; place(wd, 0, -.6, 0, g);
  const lead = mesh(new THREE.ConeGeometry(.025, .08, 8), M(0x2a2030, .4)); lead.rotation.x = Math.PI; place(lead, 0, -.69, 0, g);
  g.scale.setScalar(s); return g;
}
// a zipper down the front of a person's coat; set(k): 0 = open at the bottom, 1 = zipped to the chin
function coatZip(p, o = {}) {
  const b = p.children[0]; place(box(.08, .78, .04, M(TEETH, .4, .5), .01), 0, 1.6, .545, b);
  const pull = zpull(.62, o.gold); place(pull, 0, 1.25, .6, b);
  const fr = sph(.22, M(0xe8f6ff, .1, 0, { transparent: true, opacity: .75 })); fr.scale.set(1, 1.2, .8); place(fr, 0, -.12, 0, pull); fr.visible = !!o.frozen;
  return { pull, fr, set: k => { pull.position.y = lerp(1.25, 1.95, k); } };
}
function suitcase(c = 0x7b5fc7) { const g = new THREE.Group(); place(box(1.3, 1.6, .55, c, .14, .6), 0, .8, 0, g); place(box(1.36, .05, .6, M(TEETH, .4, .5), .01), 0, .8, 0, g);
  const hd = mesh(new THREE.TorusGeometry(.2, .05, 8, 18, Math.PI), M(C.ink, .5)); place(hd, 0, 1.6, 0, g); const pl = zpull(.7); place(pl, .4, .8, .32, g); [-.45, .45].forEach(x => place(cyl(.08, .08, .08, C.ink, 12), x, .04, 0, g)); return g; }
function boot(c = 0x8a5a35) { const g = new THREE.Group(); place(box(.6, 1.3, .6, c, .12, .7), 0, .65, 0, g); place(box(.6, .4, 1.0, c, .15, .7), 0, .2, .25, g); place(box(.62, .08, 1.05, C.ink, .03), 0, .04, .25, g);
  place(box(.04, 1.0, .05, M(TEETH, .4, .5), .01), .31, .8, 0, g); const pl = zpull(.55); pl.rotation.y = Math.PI / 2; place(pl, .36, 1.2, 0, g); return g; }
function sandwich() { const g = new THREE.Group(); place(box(.7, .1, .7, 0xe8c48a, .04), 0, 0, 0, g); place(box(.74, .06, .74, 0x3fae5a, .02), 0, .08, 0, g); place(box(.7, .06, .7, 0xe4572e, .02), 0, .14, 0, g); place(box(.7, .1, .7, 0xe8c48a, .04), 0, .22, 0, g); return g; }
function apple() { const g = new THREE.Group(); place(sph(.24, M(0xd83a2e, .45)), 0, 0, 0, g); place(cyl(.02, .02, .14, M(0x6b4226, .6), 6), 0, .27, 0, g); return g; }
function juice() { const g = new THREE.Group(); place(box(.34, .55, .24, 0xf5b700, .04), 0, 0, 0, g); place(cyl(.02, .02, .25, M(0xfbf7ee, .4), 6), .08, .38, 0, g); return g; }
const QM = (s = 1) => label('?', .7 * s, .7 * s, { bg: GOLD, fg: INK, rad: 40 });
const TAGM = ['', '', '', 'ZIP FIX', '', '', ''];
const ALL2 = ['ODD PAIRS', 'NO SQUEAK', 'PLANT HOTEL', 'ZIP FIX', 'CLAP TAG', 'NO WOBBLE', 'FLAT FIX'];
const COATS = [0x2e86ff, 0xe4572e, 0x2fa36b, 0x7b5fc7, 0xf5b700, 0x1f6f78, 0xf2a9a0, 0x3d5a80];
const SNOWY = { bg: 0xcfe3f0, env: .85, sun: 2.0 };
const yank = (m, t, k = 1) => m.pose({ mood: 'shock', armL: [1.1, .1], armR: [1.1, -.1], lean: -.22 - Math.abs(Math.sin(t * 9)) * .08 * k, head: [0, -.2, 0], tilt: Math.sin(t * 18) * .04, blink: blinkAt(t) });
const sparkle = (s = 1) => { const o = mesh(new THREE.OctahedronGeometry(.28 * s, 0), new THREE.MeshBasicMaterial({ color: 0xffe066, toneMapped: false }), false); o.scale.y = 1.6; return o; };
// Marlo holds a backpack out in front of him
const holdBag = (m, bp, y = .72, z = 1.05) => { place(bp, 0, y, z, m); return bp; };

// ================= EP21: the puddle and the soggy socks
// ---------- props: puddles, splashes, drips, rain, wet socks, gold socks, radiators, a dryer, sock baskets, runners
const WATER = 0x4f9fd8, WETC = 0x6f80a8;
const TAG21 = ['', '', '', 'DRY FEET', '', '', ''];
const ALL3 = ['ODD PAIRS', 'NO SQUEAK', 'PLANT HOTEL', 'DRY FEET', 'CLAP TAG', 'ZIP FIX', 'FLAT FIX'];
const GREY = { bg: 0xa9bdd6, env: .72, sun: 1.7 };
const RAINY = { bg: 0x8ea3c2, env: .68, sun: 1.3 };
const SP = ['stripe', 'dots', 'zig', 'mint', 'plum'];
function pud(s = 1) { const a = cyl(.6, .6, .03, M(WATER, .06, .1, { transparent: true, opacity: .88 }), 36); a.castShadow = false; a.scale.set(1.5 * s, 1, s); return a; }
const wetMs = {};
export function wetSock(p = 'dots', s = 1) { const o = sock(p, s); o.material = wetMs[p] ??= (() => { const mm = o.material.clone(); mm.color.set(WETC); mm.roughness = .2; return mm; })(); return o; }
// a sock whose material can go from soaked to dry: userData.dry(k)
function dSock(p = 'dots', s = 1) { const o = sock(p, s); const mm = o.material.clone(); o.material = mm; o.userData.dry = k => { mm.color.setRGB(lerp(.44, 1, k), lerp(.5, 1, k), lerp(.66, 1, k)); mm.roughness = lerp(.2, .85, k); }; o.userData.dry(0); return o; }
export function goldSock(s = 1) { const o = sock('stripe', s); const mat = goldMat(); o.material = mat; o.userData.glow = k => { mat.emissiveIntensity = k * 1.4; }; return o; }
const dropG2 = new THREE.SphereGeometry(.06, 10, 8); dropG2.scale(1, 1.5, 1);
const dropM = () => M(0x9fd8ff, .05, 0, { transparent: true, opacity: .9 });
// splash: droplets burst out from (x, y, z); call with T = time since the splash
function splashFx(w, n = 28, seed = 9) {
  const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.1, 10, 8), dropM(), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, sp = 1.2 + r() * 2.6; D.push([Math.cos(a) * sp, 3.2 + r() * 3.8, Math.sin(a) * sp * .8, .7 + r() * .7]); }
  return (T, x, y, z, s = 1) => { D.forEach((p, i) => { const yy = y + (p[1] * T - 9 * T * T) * s; if (T < 0 || yy < y - .05) { setI(m, i, 0, -9, 0, .001); return; } setI(m, i, x + p[0] * T * s, yy, z + p[2] * T * s, p[3] * s); }); doneI(m); };
}
// drips falling from a list of points
function drips(w, n = 10, seed = 3) {
  const r = rand(seed); const m = new THREE.InstancedMesh(dropG2, dropM(), n); m.frustumCulled = false; w.scene.add(m); const D = []; for (let i = 0; i < n; i++) D.push([r(), (r() - .5) * .2, (r() - .5) * .2]);
  return (t, pts, fall = .5) => { D.forEach((p, i) => { const s = pts[i % pts.length]; if (!s) { setI(m, i, 0, -9, 0, .001); return; } const q = (t * 1.7 + p[0]) % 1; setI(m, i, s[0] + p[1], s[1] - q * q * fall, s[2] + p[2], 1 - q * .4); }); doneI(m); };
}
function rainFx(w, n = 170, seed = 4) {
  const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .6, .03), new THREE.MeshBasicMaterial({ color: 0xdcecff, transparent: true, opacity: .55 }), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 26, r() * 13, (r() - .5) * 9 + 2.5, 1 + r() * .4]);
  return (t, cx = 0) => { D.forEach((p, i) => setI(m, i, cx + p[0], ((p[1] - t * 15 * p[3]) % 13 + 13) % 13, p[2], 1, 0, .12)); doneI(m); };
}
// feet points of a person (for drips), in world space
const feet = (p, y = .3) => { const o = p.position; return [[o.x - .25, y, o.z + .2], [o.x + .25, y, o.z + .2]]; };
export function radiator(s = 1) {
  const g = new THREE.Group(); for (let i = 0; i < 7; i++) place(box(.22, 1.3, .4, 0xfbf7ee, .08, .4), -.75 + i * .25, .9, 0, g);
  place(box(1.9, .1, .3, 0xd8d4c8, .03), 0, .3, 0, g); [-.8, .8].forEach(x => place(box(.1, .3, .12, C.ink, .02), x, .13, 0, g));
  const v = cyl(.07, .07, .2, M(RED === '#e4572e' ? 0xe4572e : 0xe4572e, .4), 10); v.rotation.z = Math.PI / 2; place(v, 1.0, .5, 0, g);
  if (s !== 1) g.scale.setScalar(s); return g;
}
function basket(c = 0xc98f55, s = 1) { const g = new THREE.Group(); place(cyl(.62, .5, .55, M(c, .8), 20), 0, .28, 0, g); const rim = mesh(new THREE.TorusGeometry(.62, .05, 8, 24), M(0x8a5a35, .7)); rim.rotation.x = Math.PI / 2; place(rim, 0, .56, 0, g); g.scale.setScalar(s); return g; }
function bib(p, n = '21') { const l = label(n, .62, .5, { bg: CREAM, rad: 8 }); place(l, 0, 1.62, .56, p.children[0]); return l; }
function dryerBox() { const d = washer(); const l = label('DRYER', 1.8, .5, { bg: INK, fg: '#fff', rad: 14 }); place(l, 0, 4.25, 1.2, d); return d; }
const wetWalk = (m, t, k = 9) => m.pose({ walk: t * k, mood: 'sad', head: [0, .2, 0], look: [0, -1], blink: blinkAt(t) });
const cheer = (m, t, o = 0) => m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 6 + o)) * .1, blink: blinkAt(t + o) });
// a robot with arms that point at the feet and blow hot air
function blower() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -.55; }); return r; }

// ================= EP22: the dripping ice cream
// ---------- props: cones, scoops, drip cups, gold Marble Cones, an ice cream cart, ice buckets, a fish stall, frost robots
const CONEC = 0xd9a25a, CONED = 0xb07a3a, FLV = { van: 0xfbf1dc, straw: 0xf2a9a0, mint: 0x9be0c0, choc: 0x7a4a2a, frost: 0xdff3ff };
const FLS = ['straw', 'mint', 'van', 'choc'];
const TAG22 = ['', '', '', 'DRIP STOP', '', '', ''];
const ALL4 = ['ODD PAIRS', 'NO SQUEAK', 'DRY FEET', 'DRIP STOP', 'CLAP TAG', 'ZIP FIX', 'FLAT FIX'];
const HOT = { bg: 0xffd9a0, env: .85, sun: 2.7 };
const coneG = new THREE.ConeGeometry(.3, 1.0, 22); coneG.rotateX(Math.PI); coneG.translate(0, .5, 0); // tip at y = 0, mouth at y = 1
const streakG = new THREE.CapsuleGeometry(.045, .3, 4, 8);
// an ice cream cone; origin at the tip. userData.melt(k) slumps the scoop and runs drips down the cone
export function icecream(o = {}) {
  const g = new THREE.Group(), gold = !!o.gold, fz = !!o.frozen, gm = gold ? goldMat() : null;
  const cm = gold ? gm : M(CONEC, .75); place(mesh(coneG, cm), 0, 0, 0, g);
  if (!gold) for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(.08 + i * .08, .012, 4, 18), M(CONED, .8), false); r.rotation.x = Math.PI / 2; place(r, 0, .27 + i * .27, 0, g); }
  const rim = mesh(new THREE.TorusGeometry(.3, .05, 8, 24), gold ? gm : M(CONED, .7)); rim.rotation.x = Math.PI / 2; place(rim, 0, 1.0, 0, g);
  const fc = FLV[fz ? 'frost' : (o.f ?? 'straw')];
  const scoop = new THREE.Group(); place(scoop, 0, 1.16, 0, g); const sb = sph(.36, M(fc, fz ? .15 : .55, fz ? .1 : 0)); scoop.add(sb);
  [0, 1, 2, 3, 4, 5].forEach(i => { const a = i / 6 * 6.283; const b = sph(.12, M(fc, .55)); b.scale.set(1, .7, 1); place(b, Math.cos(a) * .3, -.14, Math.sin(a) * .3, scoop); });
  if (fz) { const sh = sph(.42, M(0xffffff, .05, 0, { transparent: true, opacity: .35 })); scoop.add(sh); }
  const streaks = [-.5, .1, .7].map((a, i) => { const s = mesh(streakG, M(fc, .45), false); s.rotation.z = a * .1; const pv = new THREE.Group(); pv.rotation.y = a; place(pv, 0, 0, 0, g); place(s, 0, .78 - i * .08, .27 - i * .02, pv); s.rotation.x = .28; return s; });
  let cup = null;
  if (o.cup || gold) {
    cup = new THREE.Group(); place(cup, 0, .48, 0, g); const um = gold ? gm : M(0xe4572e, .55);
    const c = mesh(new THREE.CylinderGeometry(.5, .3, .34, 26, 1, true), um); c.material.side = THREE.DoubleSide; cup.add(c);
    place(cyl(.3, .3, .03, um, 20), 0, -.16, 0, cup);
    const band = mesh(new THREE.TorusGeometry(.5, .035, 6, 26), gold ? M(0xc98a00, .3, .5) : M(0xfbf7ee, .5)); band.rotation.x = Math.PI / 2; place(band, 0, .17, 0, cup);
    if (gold) place(sph(.1, M(C.gold, .12, .6)), 0, 0, .44, cup);
  }
  g.userData = { scoop, streaks, cup, melt: k => { scoop.scale.set(1 + .18 * k, 1 - .38 * k, 1 + .18 * k); scoop.position.y = 1.16 - .14 * k; streaks.forEach((s, i) => { const q = clamp(k * 1.6 - i * .2); s.visible = q > .03; s.scale.set(1, Math.max(.01, q), 1); }); },
    glow: k => { if (gm) gm.emissiveIntensity = k * 1.4; } };
  g.userData.melt(o.melt ?? 0); if (o.s) g.scale.setScalar(o.s); return g;
}
// hold a cone in a hand; call keep() after every pose so it stays upright
function coneIn(p, o = {}, side = 'R') {
  const A = p.userData.R['arm' + side]; const c = icecream(o); c.scale.setScalar(o.s ?? .55); place(c, 0, -.12, .06, A.userData.hand);
  c.userData.keep = () => { c.rotation.set(-A.rotation.x, 0, -A.rotation.z, 'ZYX'); }; c.userData.keep(); return c;
}
const WP = new THREE.Vector3();
const wpos = (o, x, y, z) => { o.updateWorldMatrix(true, false); WP.set(x, y, z); o.localToWorld(WP); return [WP.x, WP.y, WP.z]; };
// a cone's tip in world space (where drips leave it)
const tipOf = c => wpos(c, 0, .05, .06);
// cream drips falling from a list of points
function cdrips(w, n = 10, seed = 3, col = 0xf2a9a0) {
  const r = rand(seed); const m = new THREE.InstancedMesh(dropG2, M(col, .3), n); m.frustumCulled = false; m.castShadow = true; w.scene.add(m); const D = []; for (let i = 0; i < n; i++) D.push([r(), (r() - .5) * .12, (r() - .5) * .12]);
  return (t, pts, fall = 1.2) => { D.forEach((p, i) => { const s = pts[i % pts.length]; if (!s) { setI(m, i, 0, -9, 0, .001); return; } const q = (t * 1.5 + p[0]) % 1; setI(m, i, s[0] + p[1], s[1] - q * q * fall, s[2] + p[2], 1.3 - q * .3); }); doneI(m); };
}
function goo(s = 1, c = 0xf2a9a0) { const a = cyl(.6, .6, .03, M(c, .3), 30); a.castShadow = false; a.scale.set(1.3 * s, 1, s); return a; }
// burst of pieces from a point (scoop splat, frozen crack); call with T = time since
function burst(w, n = 20, seed = 9, mat = M(0xf2a9a0, .5), geo = new THREE.SphereGeometry(.09, 10, 8)) {
  const r = rand(seed); const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) { const a = r() * 6.283, sp = 1.2 + r() * 2.4; D.push([Math.cos(a) * sp, 2.4 + r() * 3.2, Math.sin(a) * sp * .8, .7 + r() * .8, r() * 6]); }
  return (T, x, y, z, s = 1) => { D.forEach((p, i) => { const yy = y + (p[1] * T - 9 * T * T) * s; if (T < 0 || yy < .05) { setI(m, i, 0, -9, 0, .001); return; } setI(m, i, x + p[0] * T * s, yy, z + p[2] * T * s, p[3] * s, p[4] + T * 8, p[4]); }); doneI(m); };
}
function sun(w, x = -5, y = 15, z = -24) { const s = mesh(new THREE.SphereGeometry(2.0, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe066, fog: false, toneMapped: false }), false); place(s, x, y, z, w.scene); return s; }
// the ice cream cart; userData.lid opens
export function cart(o = {}) {
  const g = new THREE.Group(); place(box(2.6, 1.3, 1.3, 0xfbf7ee, .12, .4), 0, 1.05, 0, g);
  place(box(2.62, .3, 1.32, 0x5aa9e6, .08), 0, .55, 0, g);
  [-.95, .95].forEach(x => { const wh = cyl(.36, .36, .14, C.ink, 20); wh.rotation.x = Math.PI / 2; place(wh, x, .36, .66, g); });
  const lid = new THREE.Group(); place(lid, 0, 1.72, -.6, g); place(box(2.5, .12, 1.22, 0x5aa9e6, .05), 0, 0, .6, lid);
  const sg = label(o.sign ?? 'ICE CREAM', 2.2, .5, { bg: '#f2a9a0', fg: '#14213d', rad: 14 }); place(sg, 0, 1.15, .66, g);
  if (o.umb !== false) { place(cyl(.04, .04, 2.8, C.ink, 8), .9, 2.4, 0, g); const um = mesh(new THREE.ConeGeometry(1.5, .7, 8), M(0xf2a9a0, .6)); place(um, .9, 3.9, 0, g); }
  g.userData = { lid }; if (o.s) g.scale.setScalar(o.s); return g;
}
function icebucket(s = 1) { const g = bucket(1); const im = M(0xdff3ff, .1, 0, { transparent: true, opacity: .85 }); const r = rand(5); for (let i = 0; i < 9; i++) { const c = box(.22, .22, .22, im, .04); c.rotation.set(r() * 3, r() * 3, 0); place(c, (r() - .5) * .7, .92 + r() * .12, (r() - .5) * .7, g); } g.scale.setScalar(s); return g; }
function fishStall() {
  const g = new THREE.Group(); const tb = ctable({ w: 3.4, d: 1.3, h: 1.4, c: 0x5aa9e6 }); g.add(tb);
  const sg = label('FISH SHOP', 3.2, .7, { bg: '#1f6f78', fg: '#fff' }); place(sg, 0, 3.6, -.3, g); [-1.5, 1.5].forEach(x => place(cyl(.05, .05, 2.4, C.ink, 8), x, 2.4, -.55, g));
  const bs = [-1, 0, 1].map(i => { const b = icebucket(.55); place(b, i * 1.05, 1.45, 0, g); return b; });
  const fm = M(0x8d99ae, .3, .4); [-1.2, 1.2].forEach(x => { const f = sph(.25, fm); f.scale.set(1.8, .6, .7); place(f, x * .5, 1.62, .45, g); });
  g.userData = { bs }; return g;
}
// cold mist (white puffs) - reuse steam
const frostBot = () => { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -1.2; }); return r; };
const lick = (m, t, k = 1, mood = 'happy') => m.pose({ mood, armL: [.3, .12], armR: [1.75 + Math.sin(t * 9 * k) * .08, -.42], head: [0, .18 + Math.sin(t * 9 * k) * .08, 0], blink: blinkAt(t) });
const holdOut = (m, t, mood = 'stare') => m.pose({ mood, armL: [.3, .12], armR: [1.35, -.2], head: [0, .25, 0], look: [.2, -.6], blink: blinkAt(t) });

function marble4(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xffd9a0, env: .75, signs: second ? TAG22 : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? icecream({ gold: true, f: 'straw', s: 1.25 }) : icecream({ f: 'straw', s: 1.25, melt: .7 }); place(pr, -1.45, 1.5, .3, w.scene); const dr = cdrips(w, 6, 5);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = second ? t * 1.6 : .4 + Math.sin(t * 2) * .15; if (second) pr.userData.glow(.4 + .3 * Math.sin(t * 6));
      dr(t, second ? [] : [tipOf(pr)], 1.2);
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble4(false, .5); F.L = marble4(true, .6);

// ================= SCENES
// Marlo buys an ice cream; two licks in, it starts dripping
F.A = () => {
  const w = street({ ...HOT }); lift(w); sun(w); const ct = cart(); place(ct, -3.6, 0, -1.2, w.scene); ct.rotation.y = .3;
  const m = MS(); place(m, .6, 0, -.2, w.scene); m.rotation.y = -.25; const c = coneIn(m, { f: 'straw' }); const dr = cdrips(w, 6, 3);
  const pr = label('ICE CREAM', 2.4, .6, { bg: CREAM }); place(pr, 1.2, 5.0, -.8, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); popIn(pr, t, .05, .9); const st = d * .45; const k = clamp((t - st) / (d - st)) * .55; c.userData.melt(k);
    if (t < st) lick(m, t); else holdOut(m, t, t > st + .3 ? 'shock' : 'stare'); c.userData.keep();
    dr(t, t > st + .1 ? [tipOf(c)] : [], 1.9);
    camTo(w, [-.4, 3.4, 11.5], [.3, 3.0, 9.6], [-.2, 2.6, -.2], [.4, 2.4, -.2], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .58, 'DRIP!', 1560, RED, 150); } };
};

// coin rain: cones, gold cones, scoops
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const c = icecream({ f: FLS[i], s: 1.5 }); place(c, x, .6, z, w.scene); c.rotation.z = (i - 1.5) * .2; });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 2 ? icecream({ gold: true, f: FLS[i % 4], s: 1.1 }) : icecream({ f: FLS[i % 4], s: 1.1 }); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.7, 4.9 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .5, t * 1.5, Math.cos(t * 2 + i) * .4); q.userData.glow(.5); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// down his hand, down his sleeve, all over his sneakers
F.B = () => {
  const w = street({ ...HOT }); lift(w); const m = MS(); place(m, 0, 0, -.2, w.scene); const c = coneIn(m, { f: 'straw', melt: .7 }); const dr = cdrips(w, 10, 7); const gp = goo(.5); place(gp, .45, .12, .5, w.scene);
  const st = [0, 1].map(i => { const s = mesh(streakG, M(0xf2a9a0, .45), false); s.scale.set(1.2, 1.6, 1.2); w.scene.add(s); return s; });
  return { w, update(t, d) { tickGutter(w, t * .5); holdOut(m, t, 'sad'); c.userData.keep(); c.userData.melt(.7 + .3 * t / d);
    const h = wpos(m.userData.R.armR, 0, -.7, .2); st[0].position.set(h[0], h[1], h[2] + .05); st[0].visible = t > d * .25; const s2 = wpos(m.userData.R.armR, 0, -.35, .2); st[1].position.set(s2[0], s2[1], s2[2] + .05); st[1].visible = t > d * .45;
    dr(t, [tipOf(c), [h[0], h[1] - .3, h[2]]], 1.6); gp.scale.set(1.3 * .5 * lerp(.3, 1.6, t / d), 1, .5 * lerp(.3, 1.6, t / d));
    const p = eio(t / d); camTo(w, [-.6, 3.3, 7.4], [-.6, 1.4, 7.2], [.1, 2.6, -.2], [.1, .9, -.2], p); },
    overlay(g, t, d) { const at = [.03, .3, .6].map(f => f * d), TX = ['HAND', 'SLEEVE', 'SNEAKERS']; let k = -1; at.forEach((a, i) => { if (t >= a) k = i; }); if (k >= 0) stamp2d(g, t, at[k], TX[k], 1560, k === 2 ? RED : BLUE, 130); } };
};

// he licks faster: the scoop falls off, splat
F.C = () => {
  const w = street({ ...HOT }); lift(w); const m = MS(); place(m, 0, 0, -.2, w.scene); const c = coneIn(m, { f: 'straw', melt: .5 }); const sc = c.userData.scoop;
  const fs = sph(.36, M(0xf2a9a0, .55)); fs.scale.setScalar(.55); fs.visible = false; w.scene.add(fs); const bs = burst(w, 18, 11); const gp = goo(.7); gp.visible = false; w.scene.add(gp);
  let p0 = null;
  return { w, update(t, d) { tickGutter(w, t * .5); const fall = d * .5;
    if (t < fall) { lick(m, t, 2.2, 'stare'); sc.visible = true; fs.visible = false; } else { m.pose({ mood: 'shock', armL: [1.1, .8], armR: [1.35, -.2], head: [0, .35, 0], look: [0, -1], blink: blinkAt(t) }); sc.visible = false; }
    c.userData.keep();
    if (t >= fall) { if (!p0) { p0 = wpos(c, 0, 1.16, 0); } const r = fly(fs, t - fall, p0, [.3, 1.5, .8], .18, 16); fs.visible = !r.landed; if (r.landed) { gp.visible = true; gp.position.set(r.x, .12, r.z); const k = eo(clamp(r.after / .2)); gp.scale.set(1.3 * .8 * k, 1, .8 * k); bs(r.after, r.x, .2, r.z, .6); } else { gp.visible = false; bs(-1, 0, 0, 0); } } else { p0 = null; bs(-1, 0, 0, 0); }
    camTo(w, [-.5, 3.2, 9.5], [-.3, 2.6, 9.0], [.1, 2.2, -.2], [.2, 1.6, -.2], eio(t / d), t > fall + .35 && t < fall + .6 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .5 + .4, 'SPLAT!', 1560, RED, 150); } };
};

// a new cone, $4 ... same thing
F.D = () => {
  const w = street({ ...HOT }); lift(w); sun(w);
  const ct = cart(); place(ct, 2.4, 0, -1.4, w.scene); ct.rotation.y = -.35; const sk = grocer(); place(sk, 2.6, 0, -2.6, w.scene); sk.rotation.y = -.35;
  const bill = label('CONE $4', 2.2, .7, { bg: CREAM, rad: 10 }); place(bill, .9, 5.7, -1.2, w.scene);
  const m = MS(); place(m, -.6, 0, -.2, w.scene); m.rotation.y = .35; const c = coneIn(m, { f: 'mint' }); const dr = cdrips(w, 6, 13, FLV.mint);
  return { w, update(t, d) { tickGutter(w, t * .5); popIn(bill, t, .05, .9); const fz = d * .5; c.userData.melt(clamp((t - fz) / (d - fz)) * .7);
    if (t < fz) lick(m, t); else holdOut(m, t, 'sad'); c.userData.keep(); dr(t, t > fz + .1 ? [tipOf(c)] : [], 1.9);
    sk.pose({ mood: 'smug', armL: [.3, .1], armR: [1.3, .1], head: [.3, 0, 0] });
    camTo(w, [.6, 3.8, 14.5], [.0, 3.2, 11.8], [.6, 2.6, -1], [-.2, 2.3, -.6], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .15, '-$4', 1520, RED, 150); if (t > d * .62) stamp2d(g, t, d * .62, 'AGAIN?!', 1560, RED, 140); } };
};

// then he noticed: the kid next door was dripping too
F.E = () => {
  const w = street({ ...HOT }); lift(w); const X = HX(4);
  const p = townsperson(2, { top: 0x2fa36b, style: 'cap', hair: 0xe4572e }); p.scale.setScalar(.72); place(p, X + 1.0, 0, -1.0, w.scene); p.rotation.y = -.5; const kc = coneIn(p, { f: 'choc', melt: .8, s: .6 }); const dr = cdrips(w, 8, 4, FLV.choc);
  const gp = goo(.45, FLV.choc); place(gp, X + 1.2, .12, -.4, w.scene);
  const m = MS(); place(m, X - 1.7, 0, .4, w.scene); m.rotation.y = .6;
  const too = label('TOO?!', 1.6, .62, { bg: GOLD }); place(too, X - 1.5, 5.0, .4, w.scene); const kid = label('KID NEXT DOOR', 3.0, .55, { bg: CREAM }); place(kid, X + 1.2, 3.1, -.8, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(too, t, d * .6, .9); popIn(kid, t, d * .12, .9);
    p.pose({ mood: 'sad', armL: [.3, .2], armR: [1.35, -.2], head: [0, .3, 0], look: [0, -1], lift: Math.abs(Math.sin(t * 7)) * .03, blink: blinkAt(t + 2) }); kc.userData.keep(); dr(t, [tipOf(kc)], 1.4);
    m.pose({ mood: t > d * .58 ? 'idea' : 'stare', head: [.3, 0, 0], look: [.6, .2], blink: blinkAt(t), ...(t > d * .58 ? { armR: [2.5, .1], armL: [.3, .15] } : crossed) });
    camTo(w, [X - .2, 3.6, 14.5], [X - .2, 3.5, 13.5], [X - .2, 2.4, -.6], [X - .2, 2.4, -.6], t / d); } };
};

// moms, grandpas, the mail lady: sticky hands everywhere
F.E2 = () => {
  const w = street({ ...HOT, sh: 30 }); const dr = cdrips(w, 15, 8);
  const ps = [[-3.0, -1.0, 1], [0, -1.4, 1], [3.0, -1.0, 1]].map(([x, z, s], i) => { const p = townsperson([5, 3, 1][i], { top: [0x7b5fc7, 0x3d5a80, 0x2e86ff][i], style: ['bun', 'short', 'bun'][i], hair: [0x4a3322, 0xb7b7bf, 0x1b1b1f][i] }); place(p, x, 0, z, w.scene); const c = coneIn(p, { f: FLS[i], melt: .85 }); const gp = goo(.45, FLV[FLS[i]]); place(gp, x + .4, .12, z + .7, w.scene); return { p, c }; });
  const mb = bag({ s: .5, c: 0x14213d }); place(mb, -.75, .45, 0, ps[2].p);
  const TX = ['MOMS', 'GRANDPAS', 'MAIL LADY'], at0 = [.05, .22, .4], ls = TX.map((s, i) => { const l = label(s, 2.6, .62, { bg: CREAM }); place(l, [-2.8, 0, 2.8][i], [4.3, 5.4, 4.9][i], .5, w.scene); return l; });
  return { w, update(t, d) { tickGutter(w, t * .5); ls.forEach((l, i) => stampIn(l, t, d * at0[i] + .05, .9));
    ps.forEach(({ p, c }, i) => { p.pose({ mood: 'sad', armL: [.3 + Math.sin(t * 8 + i) * .1, .3], armR: [1.35, -.2], head: [0, .35, 0], look: [0, -1], lift: Math.abs(Math.sin(t * 6 + i)) * .04, blink: blinkAt(t + i) }); c.userData.keep(); });
    dr(t, ps.map(({ c }) => tipOf(c)), 1.7);
    camTo(w, [0, 4.0, 18.5], [0, 4.3, 20.5], [0, 2.4, 0], [0, 2.6, -.5], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .7, 'STICKY HANDS', 1560, RED, 110); } };
};

// nobody needs less ice cream: they need a drip catcher
F.G = () => {
  const w = street({ ...HOT }); const dr = cdrips(w, 8, 6);
  const ps = [0, 1, 2, 3].map(i => { const x = [-3.6, -1.4, 1.4, 3.6][i], z = [.2, -1.2, -1.2, .2][i]; const p = townsperson(i + 6); place(p, x, 0, z - .4, w.scene); const c = coneIn(p, { f: FLS[i], melt: .6 }); return { p, c }; });
  const m = MS(); place(m, 0, 0, 2.4, w.scene);
  const a = label('LESS ICE CREAM? NO', 5.4, .72, { bg: RED, fg: '#fff' }), b = label('A DRIP CATCHER', 4.8, .72, { bg: GOLD }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .5);
    ps.forEach(({ p, c }, i) => { p.pose({ mood: t > d * .5 ? 'stare' : 'sad', armL: [.3, .15], armR: [1.35, -.2], head: [Math.sin(t * 2 + i) * .3, .2, 0] }); c.userData.keep(); });
    dr(t, ps.map(({ c }) => tipOf(c)), 1.6);
    m.pose({ mood: t > d * .55 ? 'idea' : 'stare', armR: t > d * .55 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19.5], [0, 4.4, 18.3], [0, 3.6, 0], [0, 3.7, 0], eio(t / d)); } };
};

// Drip Stop: a cup under every cone, $1
F.H = () => {
  const w = street({ ...SUN, signs: TAG22 }); lift(w); const sg = w.houses[3].userData.sign;
  const tb = ctable({ w: 3.0, d: 1.3, h: 1.45 }); place(tb, .4, 0, -.6, w.scene);
  for (let i = 0; i < 5; i++) { const cp = icecream({ cup: true }); cp.userData.scoop.visible = false; cp.children.forEach(ch => { if (ch !== cp.userData.cup) ch.visible = false; }); place(cp, -.4 + (i % 3) * .5, 1.2 + Math.floor(i / 3) * .18, -.6 + Math.floor(i / 3) * .1, w.scene); cp.scale.setScalar(.7); }
  const cu = townsperson(4); place(cu, 2.3, 0, .6, w.scene); cu.rotation.y = -1.0; const cc = coneIn(cu, { f: 'straw', melt: .5 }); const dr = cdrips(w, 6, 3);
  const cup = new THREE.Group(); const cm = icecream({ cup: true }); cm.children.forEach(ch => { if (ch !== cm.userData.cup) ch.visible = false; }); cm.userData.scoop.visible = false; place(cm, 0, -.48, 0, cup); w.scene.add(cup);
  const m = MS(); place(m, -1.4, 0, .3, w.scene); m.rotation.y = .55;
  const pr = label('$1 / CUP', 2.6, .8, { bg: GOLD }); place(pr, .2, .9, 1.6, w.scene); pr.rotation.z = -.04;
  return { w, update(t, d) { tickGutter(w, t); stampIn(sg, t, d * .04); const a = d * .25, b = d * .55;
    cu.pose({ mood: t > b ? 'happy' : 'sad', armL: [.3, .1], armR: [1.35, -.2], head: [0, .15, 0], blink: blinkAt(t) }); cc.userData.keep();
    const ct = wpos(cc, 0, .48, 0); const s0 = [-.4, 1.4, -.6]; const q = eio(prog(t, a, b)); cup.position.set(lerp(s0[0], ct[0], q), lerp(s0[1], ct[1], q) + Math.sin(q * Math.PI) * 1.0, lerp(s0[2], ct[2], q)); cup.scale.setScalar(.55 * cu.scale.x * (q >= 1 ? 1 : 1.2)); cup.rotation.y = q * 6.283;
    if (t > b) { cup.position.set(...ct); cup.quaternion.copy(cc.getWorldQuaternion(new THREE.Quaternion())); cup.scale.setScalar(.55); }
    dr(t, t < b ? [tipOf(cc)] : [], 1.5);
    m.pose({ mood: t > b ? 'happy' : 'smug', armL: [.3, .15], armR: t > a && t < b ? [1.5, -.3] : [2.2, .1], head: [-.3, .1, 0], look: [.6, -.3], blink: blinkAt(t) });
    stampIn(pr, t, d * .78);
    camTo(w, [.4, 4.0, 15.5], [.4, 4.1, 16.3], [.4, 2.9, -.4], [.4, 3.0, -.4], eio(t / d));
  }, overlay(g, t, d) { stamp2d(g, t, d * .58, 'NO DRIPS!', 1560, GREEN, 140); } };
};

// 50,000 cones saved, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 40, rows = 40, n = cols * rows;
  const cg = coneG.clone(); cg.scale(.8, .8, .8); const sg = new THREE.SphereGeometry(.3, 14, 10); const cupG = new THREE.CylinderGeometry(.4, .24, .27, 16);
  const cm = new THREE.InstancedMesh(cg, M(CONEC, .75), n), sm = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ roughness: .55, color: 0xffffff }), n), um = new THREE.InstancedMesh(cupG, M(0xe4572e, .55), n);
  [cm, sm, um].forEach(x => { x.castShadow = true; x.frustumCulled = false; w.scene.add(x); }); const col = new THREE.Color(); for (let i = 0; i < n; i++) sm.setColorAt(i, col.set(FLV[FLS[i % 4]])); sm.instanceColor.needsUpdate = true;
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-29 + c * 1.5, -58 + r * 1.5]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 CONES', 4.2, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(cm, i, x, 0, z, s); setI(sm, i, x, .93 * s, z, s); setI(um, i, x, .38 * s, z, s); }); doneI(cm); doneI(sm); doneI(um);
    cnt.userData.set((Math.round(Math.min(50000, k * 50000 / n) / 10) * 10).toLocaleString('en-US') + ' CONES'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the ice cream parade
function crowd(w, n = 5, z = -1.0) { return [...Array(n)].map((_, i) => { const p = townsperson(i + 1, { top: COATS[i % 8] }); place(p, -4.4 + i * 2.2, 0, z - (i % 2) * .5, w.scene); return p; }); }
F.J = () => {
  const w = street({ ...HOT, signs: TAG22 }); lift(w); sun(w); bunting(w, -7, 7, 8.6, .3);
  const bn = label('ICE CREAM PARADE', 5.2, 1.0, { bg: RED, fg: '#fff' }); place(bn, 0, 7.4, -.6, w.scene);
  const ct = cart({ s: 1.1 }); place(ct, -2.6, 0, -2.6, w.scene); const ct2 = cart({ s: 1.1 }); place(ct2, 2.6, 0, -2.6, w.scene);
  const rs = crowd(w, 5, 0); const m = MS(); place(m, 0, 0, 1.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(bn, t, .05);
    rs.forEach((p, i) => p.pose({ walk: t * 12 + i, mood: 'happy', armL: [2.2, .4], armR: [2.2, .4], head: [0, -.05, 0] }));
    cheer(m, t); camTo(w, [0, 5.0, 19], [0, 5.0, 17.8], [0, 3.6, 0], [0, 3.6, 0], t / d); } };
};

// an hour before the start, the freezer breaks: 500 cones melting
F.J2 = () => {
  const w = street({ ...HOT, bg: 0xffc078, sun: 3.0, signs: TAG22, sh: 30 }); lift(w); sun(w, -3, 13);
  const cd = label('START 1:00:00', 3.6, .9, { bg: INK, fg: '#fff' }); place(cd, 0, 7.4, -.6, w.scene);
  const fr = cart({ sign: 'FREEZER', umb: false, s: 1.4 }); place(fr, 0, 0, -1.8, w.scene); const sm = steam(w, 14, 9);
  const tb = ctable({ w: 6.4, d: 1.2, h: 1.3 }); place(tb, 0, 0, .3, w.scene);
  const cs = []; for (let i = 0; i < 9; i++) { const c = icecream({ f: FLS[i % 4], s: .7 }); place(c, -2.8 + i * .7, 1.4, .3 + (i % 2) * .15, w.scene); cs.push(c); }
  const dr = cdrips(w, 18, 12); const m = MS(); place(m, 1.6, 0, 2.2, w.scene); m.rotation.y = -.3;
  const bk = label('BROKEN', 2.4, .7, { bg: RED, fg: '#fff' }); place(bk, -.3, 3.6, -.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const sec = Math.max(0, 3600 - Math.floor(t * 7)); cd.userData.set('START ' + Math.floor(sec / 3600) + ':' + String(Math.floor(sec / 60) % 60).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'));
    const br = d * .18; fr.rotation.z = t > br ? Math.sin(t * 40) * .02 : 0; fr.userData.lid.rotation.x = t > br ? -.5 : 0; sm(t, t > br ? [[-.6, 2.8, -1.5], [.6, 2.8, -1.5]] : [[0, -20, 0]], 1.2); wig(bk, t, br + .1, .9);
    const k = clamp((t - br) / (d - br)); cs.forEach((c, i) => c.userData.melt(clamp(k * 1.3 - (i % 3) * .1)));
    dr(t, t > br + .3 ? cs.map(c => tipOf(c)) : [], 1.0);
    const s = t > br; m.pose({ mood: s ? 'shock' : 'stare', armL: s ? [1.2, .9] : [.6, .3], armR: s ? [1.2, .9] : [.6, .3], head: [Math.sin(t * 5) * (s ? .4 : 0), .1, 0], look: [0, -.3], blink: blinkAt(t) });
    camTo(w, [0, 4.8, 16.5], [0, 5.0, 17.5], [0, 3.0, .3], [0, 3.2, .3], t / d, t > br && t < br + .3 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .22, 'CLUNK!', 1560, RED, 150); } };
};

// Marlo runs to the fish shop for every bucket of ice
F.K = () => {
  const w = street({ ...HOT, sh: 30 }); lift(w); const fs = fishStall(); place(fs, HX(5), 0, -1.6, w.scene); const fm = grocer(); place(fm, HX(5), 0, -2.8, w.scene);
  const m = MS(); w.scene.add(m); const carry = [0, 1, 2].map(i => { const b = icebucket(.42); b.visible = false; place(b, 0, 1.25 + i * .42, .85, m); return b; });
  const ice = label('ICE!', 1.6, .62, { bg: '#bfe6ff' }); w.scene.add(ice); const X0 = HX(1), X1 = HX(5) - .2;
  return { w, update(t, d) { tickGutter(w, t * .4); const grab = d * .55, q = eio(prog(t, 0, grab)), x = t < grab ? lerp(X0, X1, q) : lerp(X1, X1 - 5, eio(prog(t, grab + .15, d)));
    m.position.set(x, 0, -.4); const back2 = t >= grab; m.rotation.y = back2 ? -1.45 : 1.45;
    fs.userData.bs.forEach((b, i) => { b.visible = !(back2 && t > grab + i * .05); }); carry.forEach((b, i) => { b.visible = back2 && t > grab + i * .05; });
    if (!back2) m.pose({ walk: t * 16, mood: 'idea', lean: .15, head: [0, -.05, 0], blink: blinkAt(t) }); else m.pose({ walk: t * 13, mood: 'happy', armL: [1.25, -.2], armR: [1.25, -.2], head: [0, -.1, 0], blink: blinkAt(t) });
    fm.pose({ mood: back2 ? 'shock' : 'neutral', armL: [.3, .1], armR: back2 ? [1.6, .3] : [.3, .1] });
    ice.position.set(x, 5.4, -.2); stampIn(ice, t, grab + .05, .9);
    camTo(w, [x - 1.0, 4.0, 13.5], [x - 1.0, 4.0, 13.5], [x, 2.8, -.6], [x, 2.8, -.6], 0); } };
};

// cones on ice: cold and perfect, just in time
F.K2 = () => {
  const w = street({ ...HOT, signs: TAG22 }); lift(w); bunting(w, -7, 7, 8.6, .3);
  const bs = [-3.3, -1.1, 1.1, 3.3].map((x, i) => { const b = icebucket(1.0); place(b, x, 0, .4, w.scene); const cs = [0, 1].map(k => { const c = icecream({ f: FLS[(i + k) % 4], s: .7, melt: .7 }); c.rotation.z = (k - .5) * .3; place(c, x - .25 + k * .5, 1.0, .4, w.scene); return c; }); return { b, cs }; });
  const st = steam(w, 16, 7); const rs = [0, 1, 2].map(i => { const p = townsperson(i + 3, { top: COATS[i + 3] }); place(p, (i - 1) * 3.2 + 1.1, 0, -2.0, w.scene); return p; });
  const m = MS(); place(m, 4.6, 0, 1.6, w.scene); m.rotation.y = -.6; const cd = label('START 0:00:03', 3.4, .8, { bg: INK, fg: '#fff' }); place(cd, 0, 6.2, -.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); const k = eio(prog(t, d * .1, d * .6)); bs.forEach(({ cs }) => cs.forEach(c => c.userData.melt(.7 * (1 - k))));
    st(t, [-3.3, -1.1, 1.1, 3.3].map(x => [x, .9, .4]), .5); cd.userData.set(t > d * .7 ? 'GO!' : 'START 0:00:03');
    rs.forEach((p, i) => { const ok = t > d * (.5 + i * .08); p.pose({ mood: ok ? 'happy' : 'stare', armL: ok ? [2.3, .45] : [.3, .2], armR: ok ? [2.3, .45] : [.3, .2], lift: ok ? Math.abs(Math.sin(t * 7 + i)) * .1 : 0, head: [0, -.05, 0] }); });
    cheer(m, t); camTo(w, [.6, 4.0, 15.5], [.6, 4.2, 14.5], [.6, 2.4, -.3], [.6, 2.6, -.3], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .68, 'JUST IN TIME', 1560, GREEN, 110); } };
};

// Marble Cones: gold, cup built in, zero drips
F.M = () => {
  const w = street({ ...SUN, signs: TAG22 }); lift(w);
  const tb = ctable({ w: 2.6, d: 1.3, h: 1.45 }); place(tb, 0, 0, -.4, w.scene);
  const big = icecream({ gold: true, f: 'straw', s: 1.5, melt: .5 }); place(big, .2, 1.55, -.4, w.scene); const shine = new THREE.PointLight(0xffc23a, 0, 8); place(shine, 0, 3.4, 1.2, w.scene);
  const dr = cdrips(w, 8, 21); const m = MS(); place(m, -1.75, 0, .6, w.scene); m.rotation.y = .5;
  const tl = label('MARBLE CONES', 3.6, .8, { bg: GOLD }); place(tl, -.2, 6.3, -.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t); stampIn(tl, t, .08); big.rotation.y = Math.sin(t * 1.5) * .6; big.userData.glow(.35 + .3 * Math.sin(t * 5)); shine.intensity = 14;
    const rn = d * .45; const c = wpos(big, .25, 1.05, .25); dr(t, t > rn ? [c] : [], .55);
    m.pose({ mood: t > rn ? 'happy' : 'smug', ...(t > rn ? { armL: [.3, .15], armR: [2.4, .1] } : crossed), head: [-.35, .05, 0], look: [.6, -.2], blink: blinkAt(t) });
    camTo(w, [-.3, 4.0, 15], [-.3, 3.8, 14], [-.3, 3.2, -1], [-.3, 3.0, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, 'ZERO DRIPS', 1560, GOLD, 110); } };
};

F.M2 = () => {
  const w = street({ signs: TAG22, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$1', 2.2, 1.1, { bg: CREAM }), b = label('$3', 2.6, 1.3, { bg: GOLD }), fr = label('EACH', 3.0, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .1], armR: [1.35, -.2] }); const c = coneIn(p, { gold: true, f: FLS[i % 4] }); return c; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((c, i) => { c.userData.glow(.4 + .4 * Math.sin(t * 6 + i)); }); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robots that freeze ice cream solid
F.N = () => {
  const w = street({ ...DUSK, signs: TAG22 }); lift(w); const X = HX(4); const st = steam(w, 12, 4);
  const rs = [0, 1, 2].map(i => { const px = X + (i - 1) * 3.0; const r = frostBot(); r.scale.setScalar(1.1); place(r, px + .9, 0, -.9, w.scene); r.rotation.y = -1.2; const p = townsperson(i + 1, { top: COATS[i + 4] }); place(p, px - .5, 0, -.3, w.scene); p.rotation.y = .3; const c = coneIn(p, { frozen: true }); return { r, p, c }; });
  const m = MS(); place(m, X - 4.0, 0, 2.4, w.scene); m.rotation.y = .9; const pr = label('ROBOT FREEZERS', 3.8, .8, { bg: RED, fg: '#fff' }); place(pr, X - .4, 6.0, -1.0, w.scene);
  const ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - .4, 5.1, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t); rs.forEach(({ r, p, c }, i) => { r.userData.arms.forEach((a, k) => { a.rotation.x = -1.2 + Math.sin(t * 4 + i + k) * .08; }); p.pose({ mood: 'stare', armL: [.2, .3], armR: [1.35, -.2], head: [0, .3, 0], look: [0, -1] }); c.userData.keep(); });
    st(t, rs.map(({ c }) => wpos(c, 0, 1.2, 0)), .45);
    stampIn(pr, t, d * .05); popIn(ph, t, d * .4);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.1, 0], look: [.6, .3], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - .5, 3.8, 18.5], [X - .5, 3.8, 17.6], [X - .5, 2.8, -.5], [X - .5, 2.8, -.5], t / d); } };
};

// day one: the cones are frozen so hard nobody can bite them. crack
F.N2 = () => {
  const w = street({ ...DUSK, signs: TAG22, sh: 30 }); lift(w);
  const RX = [-3.0, 0, 3.0]; const shm = M(0xe8f6ff, .05, 0, { transparent: true, opacity: .8 });
  const rs = RX.map((x, i) => { const r = frostBot(); r.scale.setScalar(1.0); place(r, x + 1.3, 0, -1.4, w.scene); r.rotation.y = -1.0; const p = townsperson(i + 2, { top: COATS[i + 1] }); place(p, x - .3, 0, -.1, w.scene); p.rotation.y = .15; const c = coneIn(p, { frozen: true });
    const bs = burst(w, 14, 30 + i, shm, new THREE.BoxGeometry(.14, .04, .1)); const sk = [0, 1].map(k => { const s = sparkle(.8); w.scene.add(s); return s; }); return { r, p, c, bs, sk }; });
  return { w, update(t, d) { tickGutter(w, t); const bite = d * .3, cr = d * .42;
    rs.forEach(({ r, p, c, bs, sk }, i) => { const b = t > bite && t < cr; const z = t > cr; r.userData.bad(z); r.rotation.z = z ? Math.sin(t * 40 + i) * .05 : 0;
      p.pose({ mood: z ? 'shock' : (b ? 'stare' : 'happy'), armL: z ? [2.4, .5] : [.3, .1], armR: [1.75 + (b ? Math.sin(t * 20) * .05 : 0), -.42], head: [0, b ? .25 : .1, 0], lift: z && t < cr + .25 ? .1 : 0 }); c.userData.keep();
      c.userData.scoop.visible = !z; const s = wpos(c, 0, 1.16, 0); bs(t - cr, s[0], s[1], s[2], .7);
      sk.forEach((q, k) => { const fl = z && Math.sin(t * 25 + k * 2 + i) > .2; q.visible = fl; q.position.set(r.position.x + (k - .5) * .9, 1.8 + k * .8, -1.0); q.rotation.y = t * 9; }); });
    camTo(w, [0, 3.8, 15.5], [0, 3.6, 14.0], [0, 2.6, .3], [0, 2.5, .3], t / d, t > cr && t < cr + .35 ? .05 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .42, 'CRACK!', 1560, RED, 160); } };
};

// MegaSock's own workers line up at Marlo's door, holding dripping cones
F.O = () => {
  const w = street({ ...DUSK, signs: TAG22 }); lift(w); doorLight(w); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6; const dr = cdrips(w, 8, 14);
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]);
    const c = coneIn(p, { f: FLS[i], melt: .7 }); return { p, c }; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t); const q = eio(prog(t, 0, d * .7));
    ws.forEach(({ p, c }, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2;
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', armL: [.3, .05], armR: [1.35, -.2], head: [0, .1, 0] }); else p.pose({ mood: 'sad', armL: [.3, .05], armR: [1.35, -.2], head: [0, .15, 0] }); c.userData.keep(); });
    dr(t, ws.map(({ c }) => tipOf(c)), 1.5);
    lb.position.set(ws[1].p.position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', ...crossed, head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'DRIP STOP PLEASE', 1560, INK, 90); } };
};

F.Q = () => {
  const w = street({ signs: ALL4, sh: 40, far: 150 }); lift(w);
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14; for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .05], armR: [1.35, -.2], head: [0, 0, 0] }); coneIn(p, i % 3 === 1 ? { f: FLS[i % 4], cup: true } : { gold: true, f: FLS[i % 4] }); }
  const wl = label('WAITING LIST: 10,000 CONES', 7.6, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// this morning, the hottest day of the year: Marlo gets a cone (R); eats it slowly (S); not one drop (S2)
F.R = () => {
  const w = street({ ...HOT, bg: 0xffc078, sun: 3.0, signs: TAG22 }); lift(w); const sn = sun(w, -3, 13); const ct = cart({ sign: 'MARBLE CONES' }); place(ct, 2.4, 0, -1.2, w.scene); ct.rotation.y = -.3;
  const m = MS(); w.scene.add(m); const dt = label('THIS MORNING', 2.8, .65, { bg: CREAM }); place(dt, .4, 5.8, -.4, w.scene);
  const c = coneIn(m, { gold: true, f: 'straw' }); c.visible = false;
  return { w, update(t, d) { tickGutter(w, t); popIn(dt, t, .05); sn.scale.setScalar(1 + .08 * Math.sin(t * 6)); const q = eio(prog(t, 0, d * .5));
    m.position.set(lerp(-5, .7, q), 0, -.3); m.rotation.y = q < 1 ? 1.45 : lerp(1.45, .2, eo(prog(t, d * .62, d * .85))); c.visible = t > d * .6;
    if (q < 1) walkPose(m, t, 'happy'); else m.pose({ mood: 'happy', armL: [.3, .15], armR: t > d * .6 ? [1.35, -.2] : [1.2, .1], head: [0, .1, 0], look: [.3, -.3], blink: blinkAt(t) }); c.userData.keep(); c.userData.glow(.4);
    camTo(w, [-.7, 3.8, 15.5], [-.2, 3.4, 13.0], [-.7, 2.6, -.6], [-.2, 2.4, -.6], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .3, 'HOTTEST DAY', 1560, RED, 120); } };
};
F.S = () => {
  const w = street({ ...HOT, bg: 0xffc078, sun: 3.0, signs: TAG22 }); lift(w); sun(w, -3, 13); const m = MS(); place(m, 0, 0, -.3, w.scene);
  const c = coneIn(m, { gold: true, f: 'straw' }); const sk = [0, 1, 2].map(i => { const s = sparkle(.5); w.scene.add(s); return s; });
  let sw = 1;
  return { w, update(t, d, P) { tickGutter(w, t); sw = P ? P('S2', 0) : d * .7; c.userData.glow(.3);
    const k = clamp(t / d); c.userData.scoop.scale.setScalar(Math.max(.05, 1 - .9 * k)); c.userData.scoop.position.y = 1.16 - .3 * k;
    if (t < sw) m.pose({ mood: 'happy', armL: [.3, .12], armR: [1.75 + Math.sin(t * 3) * .05, -.42], head: [0, .18 + Math.sin(t * 3) * .06, 0], blink: blinkAt(t) });
    else m.pose({ mood: 'smug', armL: [.3, .12], armR: [1.55, -.25], head: [0, .12, 0], look: [.2, -.5], blink: blinkAt(t) }); c.userData.keep();
    const h = wpos(c, 0, .5, .3); sk.forEach((s, i) => { s.position.set(h[0] + (i - 1) * .4, h[1] + (i % 2) * .3 - .2, h[2] + .2); if (t > sw - .05) wig(s, t, sw + i * .07, .7); else s.visible = false; });
    camTo(w, [-.2, 3.2, 8.8], [-.1, 3.0, 7.6], [.1, 2.5, -.3], [.2, 2.4, -.3], eio(t / d)); },
    overlay(g, t, d) { if (t > sw - .05) stamp2d(g, t, sw + .05, 'NOT ONE DROP', 1560, GREEN, 115); else stamp2d(g, t, .15, 'SLOWLY...', 1560, BLUE, 120); } };
};

F.Z = recap(['MELTING ICE CREAM', 'DRIP STOP, $1', '$1,000,000'], ALL4);
