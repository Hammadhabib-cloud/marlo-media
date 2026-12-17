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

// ================= EP23: the burnt toast
// ---------- props: bread slices, toasters, the gold Marble Toaster, smoke, smoke alarms, grills, knives, laser robots
const WHITEB = new THREE.Color(0xf3e3c0), GOLDB = new THREE.Color(0xd9973a), BURNT = new THREE.Color(0x2a1a10);
const CRUST0 = new THREE.Color(0xc98a4a), CRUST1 = new THREE.Color(0xa8662a), CRUST2 = new THREE.Color(0x1a0f08);
const TAG23 = ['', '', '', 'GOLDEN TOAST', '', '', ''];
const ALL5 = ['ODD PAIRS', 'NO SQUEAK', 'DRY FEET', 'GOLDEN TOAST', 'DRIP STOP', 'ZIP FIX', 'FLAT FIX'];
const MORN = { bg: 0xf9d7a0, env: .82, sun: 2.3 };
const toastCol = (o, k, a, b, c) => { if (k < .5) o.lerpColors(a, b, k * 2); else o.lerpColors(b, c, (k - .5) * 2); };
// a slice of bread; origin at its centre. userData.toast(k): 0 white, .5 golden, 1 burnt
export function bread(k = 0, s = 1) {
  const g = new THREE.Group(); const fm = new THREE.MeshStandardMaterial({ color: 0xf3e3c0, roughness: .85 }), cm = new THREE.MeshStandardMaterial({ color: 0xc98a4a, roughness: .8 });
  place(box(.84, .8, .1, cm, .1), 0, -.03, 0, g); place(box(.72, .68, .13, fm, .08), 0, -.05, 0, g);
  [-.21, .21].forEach(x => { const l = sph(.26, cm); l.scale.set(1, .62, .19); place(l, x, .36, 0, g); const f = sph(.2, fm); f.scale.set(1, .6, .32); place(f, x, .33, 0, g); });
  g.userData.toast = q => { toastCol(fm.color, q, WHITEB, GOLDB, BURNT); toastCol(cm.color, q, CRUST0, CRUST1, CRUST2); };
  g.userData.toast(k); g.scale.setScalar(s); return g;
}
// a toaster; origin at its base. pop(q) raises the slices, lever(q) pushes the lever down, heat(k) glows the slots
export function toaster(o = {}) {
  const g = new THREE.Group(), gold = !!o.gold, gm = gold ? goldMat() : null, bm = gold ? gm : M(o.c ?? 0xc9ced8, .22, .6);
  place(box(1.6, 1.05, .95, bm, .24), 0, .55, 0, g);
  const slotM = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, emissive: 0xff6a1a, emissiveIntensity: 0 });
  [-.18, .18].forEach(z => place(mesh(new THREE.BoxGeometry(1.05, .04, .17), slotM, false), 0, 1.08, z, g));
  const lever = box(.18, .12, .32, C.ink, .04); place(lever, .87, .85, 0, g); place(box(.04, .7, .08, M(0x3a3a48, .4), .01), .81, .62, 0, g);
  [-.6, .6].forEach(x => [-.32, .32].forEach(z => place(cyl(.07, .07, .06, C.ink, 10), x, .03, z, g)));
  if (!gold) { const dial = cyl(.1, .1, .05, C.ink, 14); dial.rotation.x = Math.PI / 2; place(dial, -.45, .45, .49, g); }
  const slices = [-.18, .18].map(z => { const b = bread(o.k ?? 0); place(b, 0, .72, z, g); return b; });
  let mb = null;
  if (gold) { // the marble track on the back: a marble rolls down and pops the toast
    const rm = M(0xc98a00, .3, .5); const rail = box(1.2, .05, .12, rm, .02); rail.rotation.z = -.28; place(rail, -.05, 1.38, -.4, g);
    place(box(.08, .5, .08, rm, .02), -.62, 1.3, -.4, g); const cup = cyl(.14, .1, .14, rm, 16); place(cup, .62, 1.18, -.4, g);
    mb = sph(.11, M(C.gold, .12, .6)); place(mb, -.6, 1.62, -.4, g);
    const lb = label('MARBLE', .9, .26, { bg: INK, fg: GOLD, rad: 10 }); place(lb, 0, .5, .48, g);
  }
  g.userData = { slices, slotM, lever, mb,
    pop: q => slices.forEach(s => { s.position.y = lerp(.72, 1.28, q); }),
    toast: k => slices.forEach(s => s.userData.toast(k)),
    heat: k => { slotM.emissiveIntensity = k * 1.8; },
    press: q => { lever.position.y = lerp(.85, .4, q); },
    roll: q => { if (mb) { const x = lerp(-.6, .62, q); mb.position.set(x, lerp(1.62, 1.29, q) - (x > .55 ? .05 : 0), -.4); mb.rotation.z = -q * 9; } },
    glow: k => { if (gm) gm.emissiveIntensity = k * 1.4; } };
  if (o.s) g.scale.setScalar(o.s); return g;
}
// grey smoke puffs rising from points (like steam, darker)
function smokeFx(w, n, seed = 5, col = 0x5a5560) {
  const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 8, 6), new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: .62, roughness: 1 }), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([r(), r() * 6.28, r()]);
  return (t, src, sc = 1) => { D.forEach((p, i) => { const s = src[i % src.length]; if (!s) { setI(m, i, 0, -9, 0, .001); return; } const q = (t * .8 + p[0]) % 1; setI(m, i, s[0] + Math.sin(p[1] + t * 2) * .3 * sc + q * .4 * sc, s[1] + q * 2.6 * sc, s[2], (.5 + q * 1.6) * sc * (1 - q * .5)); }); doneI(m); };
}
// a smoke alarm on a wall; userData.blink(on)
function alarm(s = 1) {
  const g = new THREE.Group(); const d = cyl(.42, .42, .14, M(0xfbf7ee, .4), 28); d.rotation.x = Math.PI / 2; g.add(d);
  const rm = new THREE.MeshBasicMaterial({ color: 0x661111, toneMapped: false }); place(mesh(new THREE.SphereGeometry(.08, 12, 8), rm, false), .2, .14, .08, g);
  for (let i = 0; i < 3; i++) { const r = mesh(new THREE.TorusGeometry(.12 + i * .08, .012, 4, 24), M(0xc9ced8, .5), false); place(r, 0, 0, .08, g); }
  g.userData.blink = on => rm.color.set(on ? 0xff2a1a : 0x661111); g.scale.setScalar(s); return g;
}
// a kettle barbecue grill; origin on the floor, grate at y 1.34. userData.fire(k)
export function grill(o = {}) {
  const g = new THREE.Group(), bc = o.c ?? 0x23252e, dk = M(C.ink, .45);
  const bowl = mesh(new THREE.SphereGeometry(.78, 26, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M(bc, .35, .2)); bowl.material.side = THREE.DoubleSide; place(bowl, 0, 1.32, 0, g);
  [0, 2.09, 4.19].forEach(a => rod([Math.cos(a) * .45, .9, Math.sin(a) * .45], [Math.cos(a) * .75, 0, Math.sin(a) * .75], .04, dk, g));
  const em = new THREE.MeshStandardMaterial({ color: 0x3a1a0a, emissive: 0xff5a10, emissiveIntensity: 0 }); place(cyl(.66, .66, .04, em, 24), 0, 1.18, 0, g);
  const gr = mesh(new THREE.TorusGeometry(.76, .025, 6, 32), M(0x9aa2b2, .3, .6)); gr.rotation.x = Math.PI / 2; place(gr, 0, 1.33, 0, g);
  for (let i = -3; i <= 3; i++) { const b = cyl(.015, .015, Math.sqrt(Math.max(.01, .58 - (i * .2) ** 2)) * 2 * .98, M(0x9aa2b2, .3, .6), 6); b.rotation.z = Math.PI / 2; place(b, 0, 1.33, i * .2, g); }
  const hd = cyl(.04, .04, .4, M(C.ink, .5), 8); hd.rotation.z = Math.PI / 2; place(hd, .95, 1.25, 0, g);
  const fl = new THREE.PointLight(0xff8a3a, 0, 6); place(fl, 0, 1.8, .4, g);
  g.userData = { fire: k => { em.emissiveIntensity = k * 2.2; fl.intensity = k * 9; } }; if (o.s) g.scale.setScalar(o.s); return g;
}
function knife() { const g = new THREE.Group(); place(box(.1, .62, .025, M(0xd8dce5, .2, .7), .02), 0, .32, 0, g); place(box(.13, .36, .08, C.ink, .03), 0, -.16, 0, g); return g; }
// hold a slice in a hand; keep() after every pose keeps it upright and facing the camera
function toastIn(p, k = 0, side = 'R', s = .7) {
  const A = p.userData.R['arm' + side]; const b = bread(k, s); place(b, 0, -.3, .12, A.userData.hand);
  b.userData.keep = () => { b.rotation.set(-A.rotation.x, 0, -A.rotation.z, 'ZYX'); }; b.userData.keep(); return b;
}
function laserBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -1.0; }); return r; }
// the kitchen: room with a counter and the fridge; counter top at y 1.57
function kitchen(o = {}) {
  const r = room({ night: false, tv: '', winX: o.winX ?? -4.3 }); r.couch.visible = r.tv.visible = r.lamp.visible = false; const w = r.w;
  const ct = ctable({ w: o.cw ?? 3.6, d: 1.3, h: 1.5, c: 0xfbf7ee, leg: 0x8d99ae }); place(ct, o.cx ?? .6, 0, o.cz ?? -1.2, w.scene);
  const fr = fridge(); place(fr, 4.4, 0, -2.3, w.scene);
  return { w, ct, top: 1.57 };
}
const press = (m, t, q, mood = 'stare') => m.pose({ mood, armL: [.4, .15], armR: [lerp(.6, 1.05, q), -.15], head: [-.15, .3, 0], look: [.3, -1], blink: blinkAt(t) });
const cough = (m, t, mood = 'sad') => m.pose({ mood, armL: [1.9, -.35], armR: [.5, .25], lean: .12 + Math.abs(Math.sin(t * 9)) * .06, head: [0, .25 + Math.abs(Math.sin(t * 9)) * .08, 0], blink: blinkAt(t) });

function marble5(second, hitF = .44) {
  return () => {
    const w = street({ ...MORN, signs: second ? TAG23 : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? toaster({ gold: true, k: .5, s: .95 }) : bread(1, 1.3); place(pr, -1.55, second ? .9 : 1.7, .3, w.scene); if (second) pr.userData.pop(1);
    const sm = smokeFx(w, 10, 5);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = second ? t * 1.6 : .4 + Math.sin(t * 2) * .2; if (second) pr.userData.glow(.4 + .3 * Math.sin(t * 6));
      sm(t, second ? [] : [[pr.position.x, pr.position.y + .4, pr.position.z]], .6);
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}

// ================= EP24: the icy sidewalk
// ---------- props: ice patches, gold sand, coffee grounds, snow banks, the gold Marble Grips, salt robots
const TAG24 = ['', '', '', 'GRIP STREET', '', '', ''];
const ALL6 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'GRIP STREET', 'DRIP STOP', 'ZIP FIX', 'FLAT FIX'];
const WINT = { bg: 0xcfe3f0, env: .85, sun: 2.0 };
const SNOWC = 0xf7fbff, ICEC = new THREE.Color(0xcfefff), SANDC = new THREE.Color(0xe0b04a), COFC = new THREE.Color(0x5a3a22);
// an ice patch; origin on the ground. userData.tint(c, k) blends it toward a colour (sand, coffee)
export function ice(sx = 1.6, sz = 1) {
  const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0xcfefff, roughness: .04, metalness: .15, transparent: true, opacity: .88 });
  const a = mesh(new THREE.CylinderGeometry(1, 1, .04, 40), mat, false); a.scale.set(sx, 1, sz); place(a, 0, .12, 0, g);
  const gm = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: .8 });
  [[-.3, -.2, .5], [.25, .15, .35]].forEach(([x, z, l]) => { const s = mesh(new THREE.BoxGeometry(l * sx, .01, .05), gm, false); s.rotation.y = .5; place(s, x * sx, .15, z * sz, g); });
  g.userData.tint = (c, k) => { mat.color.lerpColors(ICEC, c, k); mat.roughness = lerp(.04, .9, k); mat.opacity = lerp(.88, 1, k); gm.opacity = .8 * (1 - k); };
  return g;
}
// a winter Marble Street: snow banks, a snow strip by the houses, falling snow
function winter(o = {}) {
  const w = street({ ...WINT, ...o }); lift(w);
  place(box(70, .06, .8, SNOWC, .02, .9), 0, .11, -3.55, w.scene);
  const r = rand(17); for (let x = -26; x < 27; x += 2.4) { const b = sph(1, M(SNOWC, .9)); b.scale.set(1.3 + r() * .5, .35 + r() * .15, .55); place(b, x + r() * .8, 0, 1.75, w.scene); }
  if (o.flakes !== false) w.snow = snow(w, 110, 4);
  return w;
}
const tickW = (w, t) => { tickGutter(w, t * .4); if (w.snow) w.snow(t); };
// the gold Marble Grip: a sole frame with studs and two straps; origin at the sole centre
export function mgrip(s = 1) {
  const g = new THREE.Group(), mat = goldMat();
  const sole = mesh(new THREE.CapsuleGeometry(.32, .7, 6, 16), mat); sole.rotation.x = Math.PI / 2; sole.scale.z = .22; g.add(sole);
  const dk = M(C.ink, .3, .5); for (let i = 0; i < 4; i++) [-1, 1].forEach(k => place(sph(.065, dk), k * .15, -.07, -.45 + i * .3, g));
  [-.15, .3].forEach(z => place(mesh(new THREE.TorusGeometry(.3, .045, 8, 20, Math.PI), mat), 0, 0, z, g));
  place(sph(.11, M(C.gold, .12, .6)), 0, .1, .52, g);
  g.userData.glow = k => { mat.emissiveIntensity = k * 1.4; }; g.scale.setScalar(s); return g;
}
// falling grains (sand, coffee, salt) thrown from source points
function grains(w, n, col, seed = 3, r = .05) {
  const R = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 6, 4), M(col, .6), n); m.frustumCulled = false; m.castShadow = true; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([R(), (R() - .5) * 1.6, (R() - .2) * 1.4, R() * 1.5]);
  return (t, src, sp = 1) => { D.forEach((p, i) => { const s = src && src[i % src.length]; if (!s) { setI(m, i, 0, -9, 0, .001); return; } const T = ((t * 1.4 + p[0]) % 1) * .7;
    const y = Math.max(.14, s[1] + p[3] * T - 6 * T * T); setI(m, i, s[0] + p[1] * T * sp + (s[3] || 0) * T, y, s[2] + p[2] * T * sp, 1); }); doneI(m); };
}
// slipping: windmill arms, then fall flat on the back (k 0..1)
const wobble = (m, t, mood = 'shock') => m.pose({ mood, armL: [2.0 + Math.sin(t * 18) * .8, .95], armR: [2.0 - Math.sin(t * 18) * .8, .95], tilt: Math.sin(t * 12) * .12, lean: -.12, head: [0, -.1, Math.sin(t * 12) * .1], blink: 1 });
function fall(m, k, t, y0 = 0, mood = 'shock') {
  const q = clamp(k); m.rotation.x = -1.42 * q; m.position.y = y0 + Math.sin(q * Math.PI) * .8 + q * .42;
  m.pose({ mood, armL: [2.5 + Math.sin(t * 20) * .3 * (1 - q), .75], armR: [2.5 - Math.sin(t * 20) * .3 * (1 - q), .75], legL: -.9 * q, legR: -.35 * q, head: [0, -.35 * q, 0], blink: 1 });
}
const rub = (m, t, mood = 'sad') => m.pose({ mood, armL: [.3, .15], armR: [-.6, -.45], lean: .08, head: [0, .15, .08], blink: blinkAt(t) });
function iceChunk(s = 1) { const c = mesh(new THREE.BoxGeometry(1, .8, .9), new THREE.MeshStandardMaterial({ color: 0xcfefff, roughness: .05, metalness: .1, transparent: true, opacity: .75 })); c.scale.setScalar(s); return c; }
function sandBag(s = 1, txt = 'SAND', c = KRAFT) { const b = bag({ c, s }); const l = label(txt, .8, .3, { bg: txt === 'COFFEE' ? CREAM : GOLD, rad: 10 }); place(l, 0, .6, .32, b); return b; }
function saltBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -.8; }); place(box(1.0, .8, .7, 0xfbf7ee, .1), 0, 1.6, -.75, r); const l = label('SALT', .8, .3, { bg: CREAM, rad: 10 }); l.rotation.y = Math.PI; place(l, 0, 1.6, -1.11, r); return r; }
function drum(c = RED) { const g = new THREE.Group(); place(cyl(.4, .4, .5, c, 24, .5), 0, 0, 0, g); place(cyl(.41, .41, .04, CREAM === '#fbf7ee' ? 0xfbf7ee : 0xffffff, 24), 0, .26, 0, g); return g; }
function crowd6(w, n = 5, z = -1.0, x0 = -4.4, dx = 2.2) { return [...Array(n)].map((_, i) => { const p = townsperson(i + 1, { top: COATS[i % 8] }); place(p, x0 + i * dx, 0, z - (i % 2) * .5, w.scene); return p; }); }

function marble6(second, hitF = .44) {
  return () => {
    const w = winter({ signs: second ? TAG24 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? mgrip(1.1) : iceChunk(.9); place(pr, -1.55, second ? 1.9 : 1.7, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickW(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = t * 1.6; pr.rotation.x = second ? .5 : .3; if (second) pr.userData.glow(.4 + .3 * Math.sin(t * 6));
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}

// ================= EP25: the balloon that flew away
// ---------- props: balloons, strings, wind, a tree, gold Balloon Leash clips, gold Marble Weights, sand socks, balloon drones
const TAG25 = ['', '', '', 'BALLOON LEASH', '', '', ''];
const ALL7 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'BALLOON LEASH', 'GRIP STREET', 'DRIP STOP', 'ZIP FIX'];
const BCOL = [0xe4572e, 0x2e86ff, 0xf5b700, 0x2fa36b, 0x7b5fc7, 0xf2a9a0, 0x1f6f78];
const SUNNY = { bg: 0xbfe6ea, env: .8, sun: 2.4 };
const STORM = { bg: 0x6f7f9c, env: .62, sun: 1.2 };
const balG = new THREE.SphereGeometry(.5, 28, 20);
// a balloon; origin at the knot, body above it
export function balloon(c = 0xe4572e, s = 1) {
  const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: c, roughness: .22, metalness: .05 });
  const b = mesh(balG, mat); b.scale.set(1, 1.18, 1); place(b, 0, .62, 0, g);
  place(mesh(new THREE.ConeGeometry(.08, .14, 10), mat), 0, .04, 0, g);
  const hl = mesh(new THREE.SphereGeometry(.09, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55 }), false); hl.scale.set(1, 1.6, .5); place(hl, -.2, .86, .4, g);
  g.userData = { mat, body: b }; g.scale.setScalar(s); return g;
}
const strG = new THREE.CylinderGeometry(.02, .02, 1, 5);
// a string between two world points: s.userData.set(a, b)
function str(p, c = 0xfbf7ee) { const s = mesh(strG, M(c, .6), false); p.add(s);
  s.userData.set = (a, b) => { TV.set(b.x - a.x, b.y - a.y, b.z - a.z); const L = Math.max(.001, TV.length()); s.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); s.scale.set(1, L, 1); s.quaternion.setFromUnitVectors(UP, TV.normalize()); }; return s; }
const HW = new THREE.Vector3(), TV2 = new THREE.Vector3();
const handAt = (p, side = 'R') => { p.updateMatrixWorld(true); return p.userData.R['arm' + side].userData.hand.getWorldPosition(HW); };
// a balloon held by a person's hand; upd(t, wind) leans it with the wind
function held(w, p, c, o = {}) { const L = o.L ?? 2.2, side = o.side ?? 'R'; const b = balloon(c, o.s ?? 1); w.scene.add(b); const st = str(w.scene); const H = new THREE.Vector3();
  return { b, st, upd(t, wind = 0) { H.copy(handAt(p, side)); const a = wind * 1.05 + Math.sin(t * 3.3 + (o.ph ?? 0)) * .08 + wind * Math.sin(t * 11) * .1; b.position.set(H.x + Math.sin(a) * L, H.y + Math.cos(a) * L, H.z); b.rotation.z = -a * .8; st.userData.set(H, b.position); } }; }
// a loose balloon floating away, string dangling; T = time since it got loose
function loose(b, st, T, p0, vx = 1.2, L = 1.9, up = 2.2) { const T2 = Math.max(0, T); b.position.set(p0[0] + vx * T2 + Math.sin(T2 * 3) * .25, p0[1] + up * T2 + .9 * T2 * T2, p0[2]); b.rotation.z = Math.sin(T2 * 3) * .2 - vx * .1;
  TV2.set(b.position.x - Math.sin(T2 * 4) * .35 - vx * .25, b.position.y - L, b.position.z); st.userData.set(b.position, TV2); }
// wind streaks across the frame; k = strength (0 hides them)
function windFx(w, n = 40, seed = 6, z0 = 0, y0 = .8, yh = 8) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, .035, .035), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 }), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([r() * 34, y0 + r() * yh, z0 + (r() - .5) * 6, 12 + r() * 8]);
  return (t, k = 1, cx = 0) => { D.forEach((p, i) => { if (k <= .02) { setI(m, i, 0, -9, 0, .001); return; } const x = cx + ((p[0] + t * p[3]) % 34) - 17; setI(m, i, x, p[1] + Math.sin(t * 3 + i) * .15, p[2], k); }); doneI(m); }; }
function tree(s = 1) { const g = new THREE.Group(); place(cyl(.22, .32, 3.2, 0x8a5a35, 12, .8), 0, 1.6, 0, g);
  const br = cyl(.07, .1, 1.6, 0x8a5a35, 8, .8); br.rotation.z = -.9; place(br, .75, 3.4, 0, g); const tip = mesh(new THREE.ConeGeometry(.06, .3, 6), M(0x6b4226, .8)); tip.rotation.z = -.9 - Math.PI; place(tip, 1.42, 3.88, 0, g);
  [[0, 4.4, 0, 1.4], [-.9, 3.9, .1, 1.0], [.6, 4.9, -.2, 1.0], [-.3, 5.2, .2, .9]].forEach(([x, y, z, r]) => place(sph(r, M(0x3fae5a, .8)), x, y, z, g));
  g.userData.tip = new THREE.Vector3(1.55, 3.95, 0); g.scale.setScalar(s); return g; }
// the gold Balloon Leash: a wrist band with a clip on top
export function bclip(s = 1) { const g = new THREE.Group(), mat = goldMat(); const r = mesh(new THREE.TorusGeometry(.3, .07, 10, 28), mat); r.rotation.x = Math.PI / 2; g.add(r);
  place(box(.16, .26, .14, mat, .04), 0, .02, .34, g); const lp = mesh(new THREE.TorusGeometry(.09, .03, 8, 16), M(0xc98a00, .3, .5)); place(lp, 0, .2, .36, g);
  g.userData.glow = k => { mat.emissiveIntensity = k * 1.4; }; g.scale.setScalar(s); return g; }
// the gold Marble Weight: a heavy gold marble with a loop; origin at the ball centre
export function mweight(s = 1) { const g = new THREE.Group(), mat = goldMat(); place(mesh(new THREE.SphereGeometry(.42, 28, 20), mat), 0, 0, 0, g);
  const lp = mesh(new THREE.TorusGeometry(.14, .045, 8, 18), M(0xc98a00, .3, .5)); place(lp, 0, .52, 0, g); place(box(.16, .1, .16, M(0xc98a00, .3, .5), .03), 0, .4, 0, g);
  g.userData.glow = k => { mat.emissiveIntensity = k * 1.4; }; g.scale.setScalar(s); return g; }
// a robot balloon drone: a MegaSock robot with a rotor on its head
function droneBot() { const r = robot(); const rot = new THREE.Group(); place(rot, 0, 2.95, 0, r); place(cyl(.06, .06, .3, C.ink, 8), 0, -.12, 0, rot);
  [0, 1].forEach(i => { const b = box(1.8, .05, .18, C.ink, .02); b.rotation.y = i * Math.PI / 2; rot.add(b); }); r.userData.rot = rot; return r; }
const reach = (m, t, mood = 'shock') => m.pose({ mood, armL: [2.9, .2], armR: [2.9, -.2], lift: Math.abs(Math.sin(t * 9)) * .25, head: [0, -.45, 0], look: [0, 1], blink: 1 });
const holdUp = (p, t, mood = 'happy', o = {}) => p.pose({ mood, armL: [.2, .15], armR: [1.0, -.15], head: [0, -.12, 0], blink: blinkAt(t), ...o });
const sunny = (o = {}) => street({ ...SUNNY, ...o });
const sunlift = (o = {}) => { const w = sunny(o); lift(w); return w; };

function marble7(second, hitF = .44) {
  return () => {
    const w = sunlift({ signs: second ? TAG25 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? mweight(1.1) : balloon(0xe4572e, 1.1); place(pr, -1.55, second ? 2.2 : 1.4, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t * .4); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = t * 1.6; if (second) { pr.rotation.x = .3; pr.userData.glow(.4 + .3 * Math.sin(t * 6)); } else pr.rotation.z = Math.sin(t * 3) * .15;
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}

// ================= EP26: the cold coffee
// ---------- props: mugs, knitted Warm Hug cozies, the gold Marble Mug, phones, a microwave, paper cups, cocoa pots, a boiler, blankets, heater robots
const TAG26 = ['', '', '', 'WARM HUG', '', '', ''];
const ALL8 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'WARM HUG', 'BALLOON LEASH', 'GRIP STREET', 'DRIP STOP'];
const MUGC = [0xfbf7ee, 0xe4572e, 0x2e86ff, 0x2fa36b, 0xf5b700, 0x7b5fc7, 0xf2a9a0];
const HOTC = new THREE.Color(0x4a2812), COLDC = new THREE.Color(0x8c7d74);
const HIDE = [[0, -60, 0]];
// a knitted sleeve (the Warm Hug cozy); origin at its bottom
function knit(r = .36, h = .5, pat = 'zig') {
  const g = new THREE.Group(); const mt = PAT[pat]().clone(); mt.roughness = .95;
  place(mesh(new THREE.CylinderGeometry(r, r * .96, h, 32), mt), 0, h / 2, 0, g);
  [0, h].forEach(y => { const rb = mesh(new THREE.TorusGeometry(r * 1.0, .045, 8, 32), M(0xfbf7ee, .9)); rb.rotation.x = Math.PI / 2; place(rb, 0, y, 0, g); });
  return g;
}
// a mug; origin at the bottom. userData.cold(k) cools the coffee and frosts the rim, userData.lid can drop on
export function mug(o = {}) {
  const g = new THREE.Group(), gold = !!o.gold, gm = gold ? goldMat() : null, r = o.r ?? .34, h = o.h ?? .78;
  const bm = gold ? gm : M(o.c ?? 0xfbf7ee, .35);
  place(cyl(r, r * .92, h, bm, 32), 0, h / 2, 0, g);
  const rim = mesh(new THREE.TorusGeometry(r * .97, .035, 8, 32), gold ? M(0xc98a00, .3, .5) : bm); rim.rotation.x = Math.PI / 2; place(rim, 0, h, 0, g);
  const cm = new THREE.MeshStandardMaterial({ color: 0x4a2812, roughness: .15 }); const cf = mesh(new THREE.CylinderGeometry(r * .88, r * .88, .02, 30), cm, false); place(cf, 0, h + .005, 0, g);
  const hd = mesh(new THREE.TorusGeometry(r * .5, .055, 8, 18, Math.PI), gold ? gm : bm); hd.rotation.z = -Math.PI / 2; place(hd, r * .98, h * .5, 0, g);
  const fm = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, roughness: .1, transparent: true, opacity: 0 });
  const fr = mesh(new THREE.TorusGeometry(r * 1.0, .07, 8, 32), fm, false); fr.rotation.x = Math.PI / 2; place(fr, 0, h + .02, 0, g);
  const fc = mesh(new THREE.CylinderGeometry(r * .9, r * .9, .03, 30), fm, false); place(fc, 0, h + .02, 0, g);
  let sl = null; if (o.cozy) { sl = knit(r * 1.08, h * .62, o.cozy); place(sl, 0, h * .12, 0, g); }
  let lid = null;
  if (o.lid || gold) { lid = new THREE.Group(); place(lid, 0, h + .02, 0, g); const lm = gold ? gm : PAT[o.cozy ?? 'zig']().clone();
    place(cyl(r * 1.08, r * 1.08, .1, lm, 32), 0, .05, 0, lid); place(sph(.11, gold ? M(C.gold, .12, .6) : M(0xfbf7ee, .95)), 0, .17, 0, lid); }
  g.userData = { h, lid, sl, cold: k => { cm.color.lerpColors(HOTC, COLDC, k); fm.opacity = .85 * k; }, glow: k => { if (gm) gm.emissiveIntensity = k * 1.4; } };
  if (o.cold) g.userData.cold(o.cold); if (o.s) g.scale.setScalar(o.s); return g;
}
// a paper coffee cup with a sleeve and lid; origin at the bottom
function pcup(s = 1) { const g = new THREE.Group(); place(cyl(.3, .22, .9, 0xfbf7ee, 28), 0, .45, 0, g); place(cyl(.285, .25, .32, KRAFT, 28), 0, .45, 0, g); place(cyl(.32, .32, .08, M(C.ink, .4), 28), 0, .93, 0, g); place(cyl(.24, .3, .06, M(C.ink, .4), 28), 0, .99, 0, g);
  const fm = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, roughness: .1, transparent: true, opacity: 0 }); const fr = mesh(new THREE.TorusGeometry(.3, .07, 8, 28), fm, false); fr.rotation.x = Math.PI / 2; place(fr, 0, .94, 0, g);
  g.userData = { h: 1.0, cold: k => { fm.opacity = .85 * k; } }; g.scale.setScalar(s); return g; }
// hold a mug/cup in a hand; keep() after every pose keeps it upright
function inHand(p, c, side = 'R', y = -.32, z = .1) { const A = p.userData.R['arm' + side]; place(c, 0, y, z, A.userData.hand); c.userData.keep = () => { c.rotation.set(-A.rotation.x, 0, -A.rotation.z, 'ZYX'); }; c.userData.keep(); return c; }
// a phone; userData.ring(on, t)
function phone(s = 1) { const g = new THREE.Group(); place(box(.4, .78, .08, C.ink, .06), 0, 0, 0, g); const sc = label('RING', .32, .6, { bg: '#2e86ff', fg: '#fff', rad: 6 }); place(sc, 0, 0, .045, g); sc.material.toneMapped = false;
  g.userData.ring = (on, t) => { g.rotation.z = on ? Math.sin(t * 60) * .12 : 0; sc.visible = on; }; g.scale.setScalar(s); return g; }
function microwave() { const g = new THREE.Group(); place(box(1.5, .9, .9, 0xfbf7ee, .08, .4), 0, .45, 0, g);
  const wm = new THREE.MeshStandardMaterial({ color: 0x23252e, emissive: 0xffc46b, emissiveIntensity: 0 }); place(mesh(new THREE.BoxGeometry(.95, .62, .02), wm, false), -.2, .45, .46, g);
  place(box(.3, .7, .03, M(0x8d99ae, .4), .02), .5, .45, .46, g); const tm = label('0:30', .26, .14, { bg: INK, fg: '#fff', rad: 4 }); place(tm, .5, .68, .48, g);
  g.userData = { heat: k => { wm.emissiveIntensity = k * 1.2; }, tm }; return g; }
// a big cocoa pot; origin at the bottom
function cpot(s = 1, c = 0xe4572e) { const g = new THREE.Group(); place(cyl(.7, .62, 1.0, M(c, .35, .2), 32), 0, .5, 0, g); place(cyl(.62, .62, .02, M(0x6b3a1e, .2), 30), 0, .98, 0, g);
  [-1, 1].forEach(k => { const hd = mesh(new THREE.TorusGeometry(.16, .045, 8, 14, Math.PI), M(C.ink, .5)); hd.rotation.z = k * -Math.PI / 2; place(hd, k * .72, .75, 0, g); });
  const fm = new THREE.MeshStandardMaterial({ color: 0xe8f6ff, roughness: .1, transparent: true, opacity: 0 }); const fr = mesh(new THREE.TorusGeometry(.66, .08, 8, 32), fm, false); fr.rotation.x = Math.PI / 2; place(fr, 0, 1.0, 0, g);
  const wrap = knit(.74, .7, 'zig'); place(wrap, 0, .1, 0, g); wrap.visible = false;
  g.userData = { wrap, cold: k => { fm.opacity = .85 * k; } }; g.scale.setScalar(s); return g; }
function boiler() { const g = new THREE.Group(); place(cyl(.9, .9, 2.6, M(0x8d99ae, .3, .6), 28), 0, 1.3, 0, g); place(sph(.9, M(0x8d99ae, .3, .6)), 0, 2.6, 0, g);
  place(cyl(.16, .16, 1.4, C.ink, 10), .3, 3.6, 0, g); const gg = cyl(.3, .3, .06, M(0xfbf7ee, .3), 20); gg.rotation.x = Math.PI / 2; place(gg, 0, 1.9, .9, g);
  const nd = box(.04, .26, .03, RED, .01); place(nd, 0, 1.95, .95, g); const lb = label('COCOA', 1.4, .4, { bg: '#7a4a2a', fg: '#fff', rad: 10 }); place(lb, 0, 1.2, .92, g);
  g.userData = { nd, top: [.3, 4.3, 0] }; return g; }
function blanket(c = 0xe4572e, s = 1) { const g = new THREE.Group(); [0, 1, 2].forEach(i => place(box(1.0, .16, .7, M([c, 0xfbf7ee, c][i], .95), .06), 0, .08 + i * .17, 0, g)); g.scale.setScalar(s); return g; }
function heatBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -1.1; }); const bm = new THREE.MeshBasicMaterial({ color: 0xff5a1a, toneMapped: false, transparent: true, opacity: .8 });
  const beam = mesh(new THREE.CylinderGeometry(.05, .05, 1, 8), bm, false); r.add(beam); r.userData.beam = beam; return r; }
const sip = (m, t, mood = 'happy') => m.pose({ mood, armL: [.3, .12], armR: [1.75, -.42], head: [0, .05, 0], blink: blinkAt(t) });
const onPhone = (m, t, mood = 'happy', o = {}) => m.pose({ mood, armL: [2.45, -.35], armR: [1.0, -.15], head: [0, .05, -.12], blink: blinkAt(t), ...o });
const topOf = c => wpos(c, 0, c.userData.h + .1, 0);
const frosty = (g, a) => { if (a <= 0) return; g.fillStyle = `rgba(150,205,255,${a})`; g.fillRect(0, 0, W, H); };
const cozyW = (o = {}) => { const w = winter({ ...o }); return w; };

function marble8(second, hitF = .44) {
  return () => {
    const w = sunlift({ signs: second ? TAG26 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? mug({ gold: true, s: 1.0 }) : mug({ c: 0x2e86ff, s: 1.0, cold: 1 }); place(pr, -1.25, 2.75, .6, w.scene); const sm = steam(w, 8, 3);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t * .4); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = t * 1.6 + .5; pr.rotation.x = .2; if (second) pr.userData.glow(.4 + .3 * Math.sin(t * 6));
      sm(t, second ? [[-1.25, 3.7, .6]] : HIDE, .5);
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}

// ================= EP27: the bald Christmas tree
// ---------- props: Christmas trees that go bald, tree stands, the gold Marble Stand (a floating marble), needles, a vacuum, brooms, watering cans, frozen pipes, waterer robots
const TAG27 = ['', '', '', 'TREE DRINK', '', '', ''];
const ALL9 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'TREE DRINK', 'WARM HUG', 'BALLOON LEASH', 'GRIP STREET'];
const PINE = new THREE.Color(0x2f8a4a), DRYC = new THREE.Color(0xa8823e), NEEDLEC = 0x3f8a3a;
const ORN = [0xe4572e, 0xf5b700, 0x2e86ff, 0xfbf7ee, 0x7b5fc7];
const WATERC = 0x5ab4ee;
// a tree stand; origin on the floor, rim at y .5. userData.level(k) fills it (0 dry .. 1 full); gold = the Marble Stand with a floating marble in a glass tube
export function tstand(o = {}) {
  const g = new THREE.Group(), gold = !!o.gold, gm = gold ? goldMat() : null; const bm = gold ? gm : M(o.c ?? 0xe4572e, .4, .1);
  place(cyl(.62, .74, .5, bm, 32), 0, .25, 0, g);
  const rim = mesh(new THREE.TorusGeometry(.62, .05, 8, 32), gold ? M(0xc98a00, .3, .5) : M(C.ink, .5)); rim.rotation.x = Math.PI / 2; place(rim, 0, .5, 0, g);
  place(cyl(.56, .56, .02, M(0x6b4a2a, .9), 30), 0, .1, 0, g);
  const wm = M(WATERC, .05, .1, { transparent: true, opacity: .9 }); const wt = cyl(.57, .57, .03, wm, 30); wt.castShadow = false; place(wt, 0, .45, 0, g);
  [0, 2.09, 4.19].forEach(a => { const f = box(.16, .12, .5, bm, .04); f.rotation.y = a; place(f, Math.sin(a) * .7, .06, Math.cos(a) * .7, g); });
  let mb = null, tube = null;
  if (gold) {
    tube = cyl(.13, .13, .9, M(0xe8f6ff, .05, 0, { transparent: true, opacity: .4 }), 18); tube.castShadow = false; place(tube, 0, .62, .72, g);
    place(cyl(.15, .15, .06, M(0xc98a00, .3, .5), 18), 0, .18, .72, g); place(cyl(.15, .15, .06, M(0xc98a00, .3, .5), 18), 0, 1.07, .72, g);
    mb = sph(.11, M(C.gold, .12, .6)); place(mb, 0, .95, .72, g);
  }
  g.userData = { mb, level: k => { wt.visible = k > .02; wt.position.y = lerp(.12, .45, k); if (mb) mb.position.y = lerp(.3, .95, k); }, glow: k => { if (gm) gm.emissiveIntensity = k * 1.4; } };
  g.userData.level(o.level ?? 1); if (o.s) g.scale.setScalar(o.s); return g;
}
// a Christmas tree in a stand; origin on the floor. userData.bald(k): 0 full and green .. 1 brown, thin, see-through
export function xtree(o = {}) {
  const g = new THREE.Group(); const st = tstand({ gold: o.gold, level: o.level ?? (o.bald ? 0 : 1) }); g.add(st);
  place(cyl(.12, .16, 1.1, M(0x6b4226, .8), 10), 0, .85, 0, g);
  const nm = new THREE.MeshStandardMaterial({ color: 0x2f8a4a, roughness: .85, transparent: true, opacity: 1 });
  const TI = [[1.25, 1.5, 1.65], [1.02, 1.35, 2.4], [.76, 1.2, 3.1], [.46, .95, 3.72]];
  const tiers = TI.map(([r, h, y]) => { const c = mesh(new THREE.ConeGeometry(r, h, 16), nm); place(c, 0, y, 0, g); return c; });
  const bmat = M(0x6b4226, .8), br = new THREE.Group(); g.add(br); place(cyl(.05, .1, 3.3, bmat, 8), 0, 2.6, 0, br);
  for (let i = 0; i < 16; i++) { const y = 1.15 + i * .19, L = Math.max(.25, 1.2 * (1 - (y - 1.05) / 3.4)); const p = new THREE.Group(); p.rotation.y = i * 2.4; place(p, 0, y, 0, br); const b = cyl(.02, .035, L, bmat, 6); b.rotation.z = -(Math.PI / 2 + .3); place(b, L / 2 * .96, -L * .15, 0, p); }
  const R = rand(o.seed ?? 3), orn = [], lit = [];
  if (o.orn !== false) for (let i = 0; i < 12; i++) { const ti = i % 3, [r, h, y] = TI[ti], a = i * 2.1 + ti, q = .2 + R() * .55, rr = r * (1 - q) + .06, yy = y - h / 2 + h * q * .9; const s = sph(.11, M(ORN[i % 5], .2, .3)); place(s, Math.sin(a) * rr, yy, Math.cos(a) * rr, g); orn.push(s); }
  const lm = new THREE.MeshBasicMaterial({ color: 0xffe08a, toneMapped: false });
  if (o.lights) for (let i = 0; i < 18; i++) { const ti = i % 4, [r, h, y] = TI[ti], a = i * 1.7, q = .15 + R() * .7, rr = r * (1 - q) + .05, yy = y - h / 2 + h * q * .9; const s = mesh(new THREE.SphereGeometry(.07, 8, 6), lm, false); place(s, Math.sin(a) * rr, yy, Math.cos(a) * rr, g); lit.push(s); }
  const star = mesh(new THREE.OctahedronGeometry(.22, 0), new THREE.MeshStandardMaterial({ color: 0xf5b700, emissive: 0xffb000, emissiveIntensity: .6, roughness: .3 }), false); star.scale.y = 1.4; place(star, 0, 4.32, 0, g); star.visible = o.star !== false;
  g.userData = { st, tiers, orn, lit, lm,
    bald: k => { nm.color.lerpColors(PINE, DRYC, k); nm.opacity = 1 - .72 * clamp(k); tiers.forEach(c => c.scale.set(1 - .3 * k, 1, 1 - .3 * k)); orn.forEach(s => s.visible = k < .8); },
    light: k => { lm.color.setRGB(lerp(.35, 1, k), lerp(.3, .88, k), lerp(.2, .54, k)); lit.forEach(s => s.visible = true); } };
  g.userData.bald(o.bald ?? 0); if (o.lights) g.userData.light(o.on ?? 1); if (o.s) g.scale.setScalar(o.s); return g;
}
// pine needles that fall off a tree and stay on the floor; upd(t, cx, cz, span, s) - needle i drops at time p0 * span
function needles(w, n = 160, seed = 7, s = 1) {
  const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .26, .03), M(NEEDLEC, .7), n); m.frustumCulled = false; m.castShadow = true; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) { const y0 = 1.2 + r() * 2.8, a = r() * 6.283; D.push([r(), y0, a, (1.2 - (y0 - 1.1) / 3.4 * 1.0) * (.6 + r() * .5), .4 + r() * 1.5, r() * 6, r() * 3]); }
  const E = new THREE.Object3D();
  return (t, cx, cz, span, k = 1, y0f = 0) => { D.forEach((p, i) => { const ts = p[0] * span; if (i / n > k || t < ts) { setI(m, i, 0, -9, 0, .001); return; } const T = t - ts, rr = p[3] * s, x0 = cx + Math.sin(p[2]) * rr, z0 = cz + Math.cos(p[2]) * rr, yb = p[1] * s;
    const y = Math.max(y0f + .03, yb - 7 * T * T), ld = y <= y0f + .031, out = ld ? p[4] * s : rr * .2;
    E.position.set(x0 + Math.sin(p[2]) * out * (ld ? 1 : T), y, z0 + Math.cos(p[2]) * out * (ld ? 1 : T)); E.rotation.set(ld ? Math.PI / 2 : p[5] + T * 6, p[5], ld ? 0 : p[6]); E.scale.setScalar(1); E.updateMatrix(); m.setMatrixAt(i, E.matrix); }); doneI(m); };
}
// a static scatter of needles on a surface (a sock, a bed, a bowl)
function strew(p, n, x, y, z, sx = .4, sz = .3, seed = 2) { const r = rand(seed); for (let i = 0; i < n; i++) { const b = box(.025, .22, .025, M(NEEDLEC, .7), .005); b.rotation.set(Math.PI / 2, r() * 6, r() * .8); place(b, x + (r() - .5) * sx, y, z + (r() - .5) * sz, p); } }
export function vacuum(s = 1) {
  const g = new THREE.Group(); const bd = new THREE.Group(); g.add(bd);
  place(box(.9, .7, .6, 0x7b5fc7, .2, .4), 0, .45, 0, bd); place(box(.5, .3, .62, M(0xe8f6ff, .1, 0, { transparent: true, opacity: .6 }), .1), .1, .55, .02, bd);
  [-.32, .32].forEach(x => { const wh = cyl(.14, .14, .1, C.ink, 14); wh.rotation.x = Math.PI / 2; place(wh, x, .14, .32, bd); });
  const hose = mesh(new THREE.TorusGeometry(.55, .06, 8, 20, Math.PI), M(0x3a3a48, .6)); hose.rotation.z = Math.PI / 2; place(hose, .45, .95, 0, g);
  const wand = cyl(.05, .05, 1.8, M(0xc9ced8, .3, .6), 10); wand.rotation.z = .55; place(wand, 1.0, .8, 0, g);
  const noz = box(.7, .1, .28, C.ink, .04); place(noz, 1.55, .08, 0, g);
  g.userData = { bd }; g.scale.setScalar(s); return g;
}
function broom(s = 1) { const g = new THREE.Group(); place(cyl(.04, .04, 2.2, M(0xc98f55, .7), 8), 0, 1.1, 0, g); place(box(.7, .3, .16, 0xe0b04a, .05, .9), 0, .1, 0, g); place(box(.72, .08, .18, RED === '#e4572e' ? 0xe4572e : 0xe4572e, .03), 0, .3, 0, g); g.scale.setScalar(s); return g; }
// a watering can; origin at its base. userData.tip is the end of the spout
function wcan(s = 1, c = 0x2fa36b) { const g = new THREE.Group(); place(cyl(.3, .34, .6, M(c, .4, .2), 22), 0, .3, 0, g);
  const sp = cyl(.04, .07, .8, M(c, .4, .2), 10); sp.rotation.z = -1.0; place(sp, .55, .48, 0, g); const hd = mesh(new THREE.TorusGeometry(.24, .04, 8, 16, Math.PI), M(C.ink, .5)); place(hd, -.05, .6, 0, g);
  g.userData.tip = new THREE.Vector3(.9, .7, 0); g.scale.setScalar(s); return g; }
// a water stream between two world points
function stream(p) { const s = mesh(new THREE.CylinderGeometry(.05, .035, 1, 8), M(WATERC, .05, .1, { transparent: true, opacity: .85 }), false); p.add(s);
  s.userData.set = (a, b) => { TV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = Math.max(.001, TV.length()); s.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); s.scale.set(1, L, 1); s.quaternion.setFromUnitVectors(UP, TV.normalize()); }; return s; }
// a pipe with a tap that freezes; userData.freeze(k)
function pipeTap() { const g = new THREE.Group(), pm = M(0x8d99ae, .3, .6);
  place(cyl(.16, .16, 2.4, pm, 14), 0, 1.2, 0, g); const arm = cyl(.13, .13, .8, pm, 12); arm.rotation.z = Math.PI / 2; place(arm, .4, 2.2, 0, g); const sp = cyl(.11, .09, .35, pm, 12); place(sp, .78, 2.0, 0, g);
  const hd = cyl(.22, .22, .06, M(RED === '#e4572e' ? 0xe4572e : 0xe4572e, .4), 14); place(hd, .4, 2.42, 0, g);
  const im = new THREE.MeshStandardMaterial({ color: 0xcfefff, roughness: .05, metalness: .1, transparent: true, opacity: .8 });
  const icb = mesh(new THREE.SphereGeometry(.5, 16, 12), im); icb.scale.set(1.3, .9, .9); place(icb, .4, 2.15, 0, g);
  const icl = [.6, .75, .9].map((x, i) => { const c = mesh(new THREE.ConeGeometry(.07, .5 + i * .15, 8), im); c.rotation.x = Math.PI; place(c, x, 1.75 - i * .07, .05, g); return c; });
  const lab = label('WATER', .9, .3, { bg: CREAM, rad: 10 }); place(lab, 0, 1.2, .17, g);
  g.userData.freeze = k => { icb.visible = k > .02; icb.scale.set(1.3 * k, .9 * k, .9 * k); icl.forEach((c, i) => { c.visible = k > .3; c.scale.set(1, clamp(k * 1.4 - i * .15), 1); }); };
  g.userData.freeze(0); return g; }
// a waterer robot: a MegaSock robot with a hose arm
function waterBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -1.0; }); place(cyl(.35, .35, .9, M(WATERC, .2, .1), 16), 0, 1.6, -.7, r); return r; }
const ornHang = (m, t, mood = 'happy') => m.pose({ mood, armL: [.3, .15], armR: [2.5 + Math.sin(t * 4) * .1, -.2], head: [-.4, -.15, 0], look: [.6, .4], blink: blinkAt(t) });
const sweep = (p, t, o = 0) => p.pose({ mood: 'sad', armL: [.9, -.25], armR: [.9, .25], lean: .12, tilt: Math.sin(t * 8 + o) * .06, head: [0, .25, 0], look: [0, -1], blink: blinkAt(t + o) });
const pourP = (m, t, mood = 'happy') => m.pose({ mood, armL: [.3, .15], armR: [1.2, -.1], lean: .08, head: [-.3, .25, 0], look: [.5, -.8], blink: blinkAt(t) });
const xmas = (o = {}) => { const w = winter({ ...o }); return w; };
// living room with a tree (no TV), returns room parts + the tree
function treeRoom(o = {}) { const r = room({ night: o.night ?? true, tv: '', winX: o.winX ?? -4.3, cx: o.cx ?? -1.6 }); r.tv.visible = false; if (o.couch === false) r.couch.visible = false; if (o.lamp === false) r.lamp.visible = false;
  const tr = xtree({ s: o.s ?? .78, bald: o.bald ?? 0, lights: true, gold: o.gold, seed: o.seed ?? 3 }); place(tr, o.tx ?? 1.5, 0, o.tz ?? -1.6, r.w.scene); return { ...r, tr }; }

function marble9(second, hitF = .44) {
  return () => {
    const w = xmas({ signs: second ? TAG27 : [], flakes: false }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = xtree({ s: .42, bald: second ? 0 : .85, gold: second, lights: second, orn: second }); place(pr, -1.7, 1.0, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t * .4); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = t * 1.6; pr.rotation.z = .15; if (second) pr.userData.st.userData.glow(.4 + .3 * Math.sin(t * 6));
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble9(false, .5); F.L = marble9(true, .6);


// ================= EP28: the untied shoelace
// ---------- props: laces on anyone's shoes, a loose sneaker, Lace Lock clips, gold Marble Laces, egg splats, a drain, a megaphone, shoe-tier robots
const TAG28 = ['', '', '', 'LACE LOCK', '', '', ''];
const ALL10 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'LACE LOCK', 'TREE DRINK', 'WARM HUG', 'BALLOON LEASH'];
const LACEC = 0x14213d, YOLK = 0xffc21a, CLIPC = 0xe4572e;
const laceG = new THREE.CylinderGeometry(.024, .024, 1, 6);
// laces on a person's shoe (leg side 'L'/'R'); userData.tie(0 tied / 1 loose), flap(t), clip(on), glow(k)
function laces(p, side = 'R', o = {}) {
  const L = p.userData.R['leg' + side], g = new THREE.Group(); place(g, 0, -.765, .27, L);
  const gold = !!o.gold, gm = gold ? goldMat() : null, lm = gold ? gm : M(o.c ?? LACEC, .6);
  [0, 1, 2].forEach(i => { const x = box(.26, .025, .03, lm, .01); x.rotation.y = i % 2 ? .45 : -.45; place(x, 0, -.012, -.07 - i * .085, g); });
  place(sph(.04, lm), 0, .005, 0, g);
  const bow = new THREE.Group(); g.add(bow);
  [-1, 1].forEach(s => { const lp = mesh(new THREE.TorusGeometry(.075, .019, 6, 14), lm, false); lp.rotation.set(-.3, s * .75, s * .5); place(lp, s * .085, .045, 0, bow);
    const tl = mesh(laceG, lm, false); tl.scale.y = .17; tl.rotation.set(.4, 0, s * .35); place(tl, s * .04, -.06, .04, bow); });
  const loose = [-1, 1].map(s => { const pv = new THREE.Group(); g.add(pv); const st = mesh(laceG, lm, false); st.scale.set(o.lw ?? 1, .42, o.lw ?? 1); place(st, 0, -.21, 0, pv);
    if (gold) place(sph(.065, M(C.gold, .12, .6)), 0, -.42, 0, pv); return pv; });
  const mb = gold ? sph(.08, M(C.gold, .12, .6)) : null; if (mb) place(mb, 0, .07, .03, g);
  const cl = new THREE.Group(); place(cl, 0, .03, .02, g); place(box(.22, .1, .13, CLIPC, .03), 0, 0, 0, cl); place(sph(.03, M(C.gold, .12, .6)), 0, 0, .07, cl); cl.visible = !!o.clip;
  g.userData = {
    tie: k => { bow.visible = k < .5; loose.forEach(v => v.visible = k >= .5); if (mb) mb.visible = k < .5; },
    flap: (t, a = 1) => loose.forEach((v, i) => { const s = i ? 1 : -1; v.rotation.set(.25 + Math.sin(t * 11 + i) * .25 * a, 0, s * (.5 + .3 * Math.sin(t * 13 + i * 2) * a)); }),
    clip: on => { cl.visible = on; }, glow: k => { if (gm) gm.emissiveIntensity = k * 1.4; }, g };
  g.userData.tie(o.loose ? 1 : 0); g.userData.flap(0, 0); return g;
}
const lacesBoth = (p, o = {}) => ['L', 'R'].map(s => laces(p, s, o));
// a loose sneaker; origin on the floor, toe toward +z. userData.lc is its laces
export function sneaker(o = {}) {
  const g = new THREE.Group(); const leg = new THREE.Group(); place(leg, 0, 1.15, -.12, g);
  const sh = mesh(new THREE.CapsuleGeometry(.2, .62, 6, 16), M(o.c ?? 0xfbf7ee, .4)); sh.rotation.x = Math.PI / 2; sh.scale.z = .85; place(sh, 0, -.98, .2, leg);
  const so = cyl(.21, .21, .06, o.sole ?? 0xf5b700, 18, .4); so.scale.z = 2.5; place(so, 0, -1.115, .2, leg); const tc = sph(.2, M(o.sole ?? 0xf5b700, .4)); tc.scale.set(1.02, .45, .6); place(tc, 0, -1.03, .62, leg);
  const cu = cyl(.19, .2, .16, M(o.c ?? 0xfbf7ee, .4), 18); cu.scale.z = 1.25; place(cu, 0, -.74, -.1, leg); const op = cyl(.14, .14, .02, M(0x2a2030, .8), 16); op.scale.z = 1.3; place(op, 0, -.655, -.1, leg);
  const lc = laces({ userData: { R: { legR: leg } } }, 'R', { ...o, c: o.lc }); g.userData = { lc, leg }; if (o.s) g.scale.setScalar(o.s); return g;
}
// the Lace Lock clip, alone
export function llock(s = 1) { const g = new THREE.Group(); place(box(.22, .1, .13, CLIPC, .03), 0, 0, 0, g); place(sph(.03, M(C.gold, .12, .6)), 0, 0, .07, g); g.scale.setScalar(s); return g; }
export function splat(s = 1) { const g = new THREE.Group(); const a = cyl(.36, .36, .02, 0xfbf1dc, 20, .2); a.scale.set(1, 1, .75); place(a, 0, .015, 0, g); place(cyl(.13, .13, .045, YOLK, 18, .2), .04, .03, 0, g);
  [[.3, .15], [-.28, -.1], [.1, -.3]].forEach(([x, z]) => { const p = box(.12, .05, .08, 0xfbf1dc, .02); p.rotation.y = x * 5; place(p, x, .03, z, g); }); g.scale.setScalar(s); return g; }
// tripping forward (k 0..1): needs rotation order YXZ so it falls the way the person faces
function trip(m, k, t, y0 = 0, mood = 'shock') {
  const q = clamp(k); m.rotation.order = 'YXZ'; m.rotation.x = 1.42 * eio(q); m.position.y = y0 + Math.sin(q * Math.PI) * .5 + q * .42;
  m.pose({ mood, armL: [2.6 + Math.sin(t * 20) * .3 * (1 - q), .6], armR: [2.6 - Math.sin(t * 20) * .3 * (1 - q), .6], legL: .4 * q, legR: .9 * q, head: [0, -.5 * q, 0], blink: 1 });
}
function drainG() { const g = new THREE.Group(); place(box(1.3, .05, .7, 0x2a2030, .02), 0, 0, 0, g); for (let i = 0; i < 6; i++) place(box(.08, .07, .6, 0x8d99ae, .01, .4), -.5 + i * .2, .02, 0, g); return g; }
function lcrate(s = 1) { const g = new THREE.Group(); place(box(1.1, .6, .7, KRAFT, .04, .8), 0, .3, 0, g); const l = label('LACE LOCK', .9, .3, { bg: GOLD, rad: 10 }); place(l, 0, .32, .36, g);
  const r = rand(5); for (let i = 0; i < 10; i++) { const c = llock(.9); c.rotation.y = r() * 3; place(c, (r() - .5) * .8, .62, (r() - .5) * .45, g); } g.scale.setScalar(s); return g; }
function megaphone() { const g = new THREE.Group(); const c = cyl(.3, .09, .65, M(0xe4572e, .4), 24); c.rotation.x = Math.PI / 2; place(c, 0, 0, .3, g); place(cyl(.05, .05, .3, C.ink, 8), 0, -.18, .05, g); return g; }
function tierBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -.9; }); const l = label('TIE', .7, .28, { bg: CREAM, rad: 10 }); place(l, 0, 1.6, .38, r); return r; }
// a thin cord between two world points
function cord(p, c = LACEC) { const s = mesh(laceG, M(c, .6), false); p.add(s);
  s.userData.set = (a, b) => { TV.set(b.x - a.x, b.y - a.y, b.z - a.z); const L = Math.max(.001, TV.length()); s.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); s.scale.set(1.2, L, 1.2); s.quaternion.setFromUnitVectors(UP, TV.normalize()); }; return s; }
const footAt = (p, side) => { p.updateMatrixWorld(true); return p.userData.R['leg' + side].userData.sock.getWorldPosition(new THREE.Vector3()).setY(.12); };
const tieDown = (m, t, mood = 'stare') => m.pose({ mood, legR: -1.15, armL: [1.25, .05], armR: [1.25, -.05], lean: .22, head: [0, .45, 0], look: [0, -1], blink: blinkAt(t) });
const sun28 = (o = {}) => sunlift({ signs: TAG28, ...o });

function marble10(second, hitF = .44) {
  return () => {
    const w = sunlift({ signs: second ? TAG28 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = sneaker({ s: 1.6, gold: second, loose: !second }); place(pr, -1.7, 1.6, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t * .4); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = t * 1.6; pr.rotation.z = .2; pr.userData.lc.userData.flap(t); if (second) pr.userData.lc.userData.glow(.4 + .3 * Math.sin(t * 6));
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble10(false, .5); F.L = marble10(true, .6);

// ================= SCENES (EP28)
// carrying eggs home; the lace is untied; one step, he trips
F.A = () => {
  const w = sunlift({}); const m = MS(); w.scene.add(m); const lr = laces(m, 'R', { loose: true }); laces(m, 'L');
  const bg = bag({ fill: 'eggs', s: .8 }); hold(m, bg, .95, 1.0);
  const es = [0, 1, 2, 3, 4, 5].map(() => { const e = egg(1); w.scene.add(e); return e; }); const ss = es.map(() => { const s = splat(.8); w.scene.add(s); s.visible = false; return s; });
  const ul = label('UNTIED', 1.7, .55, { bg: RED, fg: '#fff', rad: 18 }); w.scene.add(ul);
  return { w, update(t, d) { tickGutter(w, t * .4); const tr = d * .64, sp = 1.7, X0 = -4.2; const x = X0 + Math.min(t, tr) * sp;
    m.position.set(x, 0, -.7); m.rotation.y = 1.25; lr.userData.flap(t);
    if (t < tr) { m.rotation.x = 0; m.position.y = 0; m.pose({ walk: t * 10, mood: 'happy', armL: [1.35, .1], armR: [1.35, .1], blink: blinkAt(t) }); } else trip(m, prog(t, tr, tr + .32), t);
    bg.userData.fill.visible = t < tr + .12;
    const p0 = [x + .9, 1.6, -.4]; es.forEach((e, i) => { const r = fly(e, t - tr - .12 - i * .03, p0, [2.2 + (i % 3) * .9, 3 + (i % 2) * 1.5, (i - 2.5) * .45]); e.visible = t > tr + .1 && !r.landed;
      ss[i].visible = !!r.landed; if (r.landed) { ss[i].position.set(r.x, .09, r.z); ss[i].scale.setScalar(.8 * back(clamp(r.after / .15))); ss[i].rotation.y = i; } });
    ul.position.set(x + .5, 1.25, .1); popIn(ul, t, d * .22, .9); if (t > tr) ul.visible = false;
    const cx = X0 + Math.min(t, tr + .3) * sp; camTo(w, [cx + .6, 3.4, 13.2], [cx + .6, 3.4, 13.2], [cx + .6, 1.9, -.6], [cx + .6, 1.9, -.6], 0, t > tr + .25 && t < tr + .5 ? .05 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .64 + .2, 'TRIP!', 1560, RED, 160); } };
};

// coin rain: sneakers, clips and gold laces
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const c = sneaker({ s: 1.8, gold: i % 2 === 1, c: [0xfbf7ee, 0x2e86ff, 0xe4572e, 0x2fa36b][i] }); if (i % 2) c.userData.lc.userData.glow(.4); c.rotation.y = i - 1.5; place(c, x, .05, z, w.scene); });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 2 ? llock(2.6) : sneaker({ s: 1.2, gold: true }); if (!(i % 2)) q.userData.lc.userData.glow(.5); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene); lacesBoth(m, { gold: true });
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.7, 4.2 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .3, t * 1.5, Math.cos(t * 2 + i) * .3); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// twelve eggs, all over Marble Street
F.B = () => {
  const w = sunlift({}); const m = MS(); place(m, -2.0, 0, -.9, w.scene); m.rotation.y = Math.PI / 2; const lr = laces(m, 'R', { loose: true });
  const bg = bag({ s: .8 }); bg.rotation.z = -1.3; place(bg, 2.6, .4, -.3, w.scene);
  const P12 = [[2.8, .5], [3.6, -.6], [4.2, .3], [1.6, .6], [3.1, -1.6], [4.8, -1.0], [2.2, -1.9], [5.1, .7], [3.9, 1.2], [1.2, -1.6], [4.5, -2.1], [5.6, -.3]];
  const es = P12.map(() => { const e = egg(1); w.scene.add(e); return e; }); const ss = P12.map(() => { const s = splat(.8); w.scene.add(s); return s; });
  const cnt = label('0 EGGS', 2.4, .7, { bg: CREAM }); place(cnt, 2.6, 3.4, .4, w.scene); cnt.rotation.x = -.5;
  return { w, update(t, d) { tickGutter(w, t * .4); lr.userData.flap(t, .3); trip(m, 1, t, 0, t > d * .6 ? 'sad' : 'shock'); m.userData.R.head.rotation.x = t > d * .6 ? -.6 : -.3;
    let n = 0; P12.forEach(([x, z], i) => { const r = fly(es[i], t - i * d * .045, [x, 4.5, z], [0, 0, 0]); es[i].visible = !r.landed; ss[i].visible = !!r.landed; if (r.landed) { n++; ss[i].position.set(x, .09, z); ss[i].scale.setScalar(.8 * back(clamp(r.after / .15))); ss[i].rotation.y = i; } });
    cnt.userData.set('EGGS: ' + n); popIn(cnt, t, .05, .9);
    camTo(w, [2.2, 9.6, 12.8], [2.2, 9.0, 11.8], [2.4, .4, -.6], [2.4, .4, -.6], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'SPLAT!', 1560, RED, 160); } };
};

// he tied it again; ten steps later, untied
F.C = () => {
  const w = sunlift({}); const m = MS(); w.scene.add(m); const lr = laces(m, 'R'); laces(m, 'L');
  const stp = box(1.0, .62, .9, 0xe6dbc1, .05); place(stp, .95, .31, -.6, w.scene);
  const cnt = label('STEP 1', 2.0, .6, { bg: INK, fg: '#fff', rad: 20 }); w.scene.add(cnt);
  return { w, update(t, d) { tickGutter(w, t * .4); const a = d * .42, un = d * .86, x0 = 0;
    if (t < a) { m.position.set(x0, 0, -.6); m.rotation.y = Math.PI / 2; tieDown(m, t); lr.userData.tie(t < a * .55 ? 1 : 0); lr.userData.flap(t); cnt.visible = false; }
    else { const q = t - a, x = x0 + q * 2.6; m.position.set(x, 0, -.6); m.rotation.y = Math.PI / 2; m.pose({ walk: q * 13, mood: t > un ? 'shock' : 'happy', head: t > un ? [0, .4, 0] : [0, 0, 0], look: t > un ? [0, -1] : [0, 0], blink: blinkAt(t) });
      lr.userData.tie(t > un ? 1 : 0); lr.userData.flap(t); cnt.position.set(x + .3, 4.9, -.6); cnt.visible = true; cnt.userData.set('STEP ' + Math.min(10, 1 + Math.floor(q / ((un - a) / 9.5)))); }
    const cx = t < a ? x0 : x0 + (t - a) * 2.6; camTo(w, [cx + .7, 3.2, 12.6], [cx + .7, 3.2, 12.6], [cx + .7, 2.0, -.6], [cx + .7, 2.0, -.6], 0); },
    overlay(g, t, d) { stamp2d(g, t, d * .23, 'TIED!', 1560, GREEN, 140); if (t > d * .4) stamp2d(g, t, d * .86, 'UNTIED!', 1560, RED, 150); } };
};

// new shoes, $80; same floppy laces
F.D = () => {
  const w = sunlift({ signs: ['', '', '', '', 'SHOES', '', ''] }); const tb = ctable({ w: 2.4, d: 1.4, h: 1.2 }); place(tb, 1.4, 0, -1.2, w.scene);
  const sn = sneaker({ s: 2.3, c: 0x2e86ff, sole: 0xfbf7ee }); sn.rotation.y = -1.25; place(sn, 1.5, 1.27, -1.1, w.scene); const lc = sn.userData.lc;
  const m = MS(); place(m, -1.2, 0, -.8, w.scene); m.rotation.y = .5;
  const bill = label('NEW SHOES $80', 3.4, .7, { bg: CREAM }); place(bill, 1.4, 4.0, -1.0, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); const a = d * .45; popIn(bill, t, .05, .9);
    lc.userData.tie(t < a ? 0 : 1); lc.userData.flap(t, .4); sn.rotation.z = t > a && t < a + .3 ? Math.sin(t * 40) * .04 : 0;
    if (t < a) m.pose({ mood: 'happy', armL: [.3, .15], armR: [1.4, -.3], head: [-.4, -.05, 0], look: [.6, -.2], blink: blinkAt(t) }); else m.pose({ mood: 'sad', armL: [.3, .15], armR: [.3, .15], head: [-.4, .25, 0], look: [.6, -.6], blink: blinkAt(t) });
    camTo(w, [.5, 3.6, 11.5], [.5, 3.4, 10.4], [.6, 2.0, -1.0], [.7, 1.9, -1.0], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .6) stamp2d(g, t, d * .12, '-$80', 1520, RED, 150); stamp2d(g, t, d * .62, 'SAME LACES!', 1560, RED, 120); } };
};

// then he looked around: untied laces everywhere
F.E = () => {
  const w = sunlift({ far: 160 }); const m = MS(); place(m, 0, 0, -.2, w.scene); laces(m, 'R', { loose: true }).userData.flap(0);
  const X = [-3.7, -2.4, -1.2, 1.2, 2.4, 3.7]; const ps = X.map((x, i) => { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, x, 0, -2.5 - (i % 2) * .4, w.scene); p.userData.lc = laces(p, i % 2 ? 'L' : 'R', { loose: true }); return p; });
  const tags = X.map((x, i) => { const l = label('UNTIED', 1.2, .4, { bg: RED, fg: '#fff', rad: 16 }); place(l, x, 4.5 + (i % 2) * .5, -2.0, w.scene); return l; });
  return { w, update(t, d) { tickGutter(w, t * .4); tags.forEach((l, i) => popIn(l, t, d * .15 + i * .08, .9));
    ps.forEach((p, i) => { p.pose({ mood: 'stare', armL: [.2, .15], armR: [.2, .15], head: [0, .1, 0], blink: blinkAt(t + i) }); p.userData.lc.userData.flap(t + i); });
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', head: [Math.sin(t * 3.4) * .7, -.05, 0], look: [Math.sin(t * 3.4), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [0, 3.4, 11.5], [0, 5.5, 21.5], [0, 2.6, -1], [0, 2.4, -2], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .66, 'EVERYWHERE!', 1560, RED, 110); } };
};

// the whole street was tripping over them
F.E2 = () => {
  const w = sunlift({ sh: 30 }); const X = [-3.4, 0, 3.4];
  const ps = X.map((x, i) => { const p = townsperson([5, 3, 1][i], { top: COATS[i + 2] }); w.scene.add(p); p.userData.lc = laces(p, 'R', { loose: true }); return p; });
  return { w, update(t, d) { tickGutter(w, t * .4);
    ps.forEach((p, i) => { const a = d * (.12 + i * .2); p.rotation.y = .9; const x = X[i] - 1.2 + Math.min(t, a) * 1.6; p.position.set(x, 0, -1.0 - (i % 2) * .5); p.userData.lc.userData.flap(t + i);
      if (t < a) { p.rotation.x = 0; p.pose({ walk: t * 11 + i, mood: 'happy', blink: blinkAt(t) }); } else trip(p, prog(t, a, a + .3), t); });
    camTo(w, [0, 5.2, 16.5], [0, 5.4, 17.6], [0, 1.6, -.8], [0, 1.6, -.8], eio(t / d), (t > d * .12 + .25 && t < d * .12 + .4) || (t > d * .52 + .25 && t < d * .52 + .4) ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'THUD THUD', 1560, INK, 120); } };
};

// laces don't come undone because you tie them wrong: every step wiggles the knot
F.G = () => {
  const w = sunlift({}); const sn = sneaker({ s: 2.5 }); place(sn, .5, 0, -.4, w.scene); sn.rotation.y = 1.2; const lc = sn.userData.lc;
  const m = MS(); place(m, -1.8, 0, -1.6, w.scene); m.rotation.y = .5;
  const a = label('TIED WRONG? NO', 3.4, .7, { bg: RED, fg: '#fff' }), b = label('EVERY STEP WIGGLES', 3.7, .66, { bg: GOLD }); place(a, .1, 5.2, -.6, w.scene); place(b, .1, 4.4, -.5, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .5);
    const st = t > d * .45, ph = t * 7; sn.position.y = st ? Math.max(0, Math.sin(ph)) * .45 : 0; sn.rotation.x = st ? -Math.max(0, Math.sin(ph)) * .2 : 0;
    const k = prog(t, d * .55, d * .9); lc.userData.tie(k >= 1 ? 1 : 0); lc.rotation.z = st && k < 1 ? Math.sin(t * 30) * .25 * (.3 + k) : 0; lc.userData.flap(t);
    m.pose({ mood: t > d * .5 ? 'idea' : 'stare', armL: [.3, .2], armR: t > d * .5 ? [1.3, -.5] : [.3, .2], head: [-.3, t > d * .5 ? .25 : 0, 0], look: [.6, t > d * .5 ? -.7 : 0], blink: blinkAt(t) });
    camTo(w, [0, 3.6, 14.2], [.1, 3.1, 13.0], [0, 2.8, -.8], [.1, 2.2, -.8], eio(t / d)); } };
};

// the Lace Lock: a tiny clip that holds your knot, $2
F.H = () => {
  const w = sun28({ flakes: false }); const sg = w.houses[3].userData.sign;
  const m = MS(); place(m, -.9, 0, -1.2, w.scene); m.rotation.y = .7; const ck = llock(3.0); w.scene.add(ck);
  const cu = townsperson(4, { top: 0x2fa36b, style: 'bun', hair: 0x8b5a2b }); place(cu, 1.6, 0, -1.0, w.scene); cu.rotation.y = -.5; const lc = laces(cu, 'L', { loose: true });
  const pr = label('$2 / CLIP', 2.8, .8, { bg: GOLD }); place(pr, .4, 6.0, -1.4, w.scene); pr.rotation.z = -.04;
  const hp = new THREE.Vector3();
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(sg, t, d * .04); const a = d * .22, b = d * .48;
    m.pose({ mood: t > b ? 'happy' : 'smug', armL: [.3, .15], armR: t < a ? [1.2, -.2] : [lerp(1.2, .6, prog(t, a, b)), -.2], lean: t > a && t < b ? .1 : 0, head: [-.3, .1, 0], look: [.5, -.4], blink: blinkAt(t) });
    m.updateMatrixWorld(true); m.userData.R.armR.userData.hand.getWorldPosition(hp); const ft = footAt(cu, 'L'); const q = eio(prog(t, a, b));
    ck.visible = t < b; ck.position.set(lerp(hp.x, ft.x, q), lerp(hp.y + .1, .5, q), lerp(hp.z + .2, ft.z + .35, q)); ck.scale.setScalar(lerp(3.0, 1.2, q)); ck.rotation.y = t * 3;
    lc.userData.tie(t < b ? 1 : 0); lc.userData.clip(t > b); lc.userData.flap(t);
    cu.pose({ mood: t > b ? 'happy' : 'stare', armL: [.3, .15], armR: [.3, .15], head: [.2, .2, 0], look: [0, -.6], lift: t > b ? Math.abs(Math.sin(t * 7)) * .12 : 0, blink: blinkAt(t) });
    stampIn(pr, t, d * .7);
    camTo(w, [.4, 3.6, 13.0], [.4, 3.4, 12.0], [.4, 2.6, -1.2], [.4, 2.4, -1.2], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'CLICK!', 1560, RED, 150); } };
};

// 50,000 clips sold
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xefe6d2, env: .85, sun: 2.2, sh: 30, far: 140 }); const cols = 40, rows = 40, n = cols * rows;
  const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(.7, .32, .42), new THREE.MeshStandardMaterial({ roughness: .4 }), n); bm.castShadow = true; bm.frustumCulled = false; w.scene.add(bm);
  const dm = new THREE.InstancedMesh(new THREE.SphereGeometry(.1, 10, 8), M(C.gold, .12, .6), n); dm.frustumCulled = false; w.scene.add(dm);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24 + c * 1.2, -58 + r * 1.5]);
  const KC = [0xe4572e, 0x2e86ff, 0x2fa36b, 0x7b5fc7]; const col = new THREE.Color(); for (let i = 0; i < n; i++) { col.setHex(KC[i % 4]); bm.setColorAt(i, col); }
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 CLIPS', 4.6, 1, { bg: CREAM }); place(cnt, 0, 7.8, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene); lacesBoth(m, { clip: true });
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(bm, i, x, .16 * s, z, s); setI(dm, i, x, .2 * s, z + .2 * s, s); }); doneI(bm); doneI(dm);
    cnt.userData.set((Math.round(Math.min(50000, k * 50000 / n) / 10) * 10).toLocaleString('en-US') + ' CLIPS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the Marble Street fun run
function fest10(w, txt = 'FUN RUN') { bunting(w, -7, 7, 8.6, .3); const bn = label(txt, 4.6, 1.0, { bg: BLUE, fg: '#fff' }); place(bn, 0, 7.4, -.6, w.scene); return bn; }
function runners(w, X, z = -2.0, loose = true) { return X.map((x, i) => { const p = townsperson(i + 3, { top: COATS[(i + 1) % 8] }); place(p, x, 0, z - (i % 2) * .4, w.scene); const n = label(String(10 + i * 7), .6, .4, { bg: CREAM, rad: 8 }); place(n, 0, 1.75, .56, p.children[0]); p.userData.lc = lacesBoth(p, { loose }); return p; }); }
F.J = () => {
  const w = sun28({}); const bn = fest10(w); const rs = runners(w, [-4.4, -2.2, 0, 2.2, 4.4], -1.6, false);
  const m = MS(); place(m, 0, 0, 1.9, w.scene); lacesBoth(m, { clip: true });
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(bn, t, .05);
    rs.forEach((p, i) => p.pose({ walk: t * 14 + i, mood: 'happy', armL: [.9, .2], armR: [.9, .2], head: [0, -.05, 0] }));
    cheer(m, t); camTo(w, [0, 5.0, 19], [0, 5.0, 17.8], [0, 3.8, 0], [0, 3.8, 0], t / d); } };
};

// an hour before the start the clips fall down the drain; 500 runners, laces flapping
F.J2 = () => {
  const w = sun28({ sh: 30 }); fest10(w); const rs = runners(w, [-3.2, -1.0, 3.0, 5.2], -2.4, true);
  const m = MS(); place(m, .3, 0, .1, w.scene); m.rotation.y = .5; const cr = lcrate(.8); hold(m, cr, .95, 1.05);
  const dr = drainG(); place(dr, 1.9, .1, 1.05, w.scene);
  const N = 40, R = rand(4), cm = new THREE.InstancedMesh(new THREE.BoxGeometry(.2, .09, .12), M(CLIPC, .4), N); cm.frustumCulled = false; w.scene.add(cm); const Dd = []; for (let i = 0; i < N; i++) Dd.push([R() * .9, (R() - .5) * .4, (R() - .5) * .3, R() * 6]);
  const cd = label('START 1:00:00', 3.6, .85, { bg: INK, fg: '#fff' }); place(cd, .4, 6.1, -.6, w.scene);
  const lb = label('500 RUNNERS', 3.2, .7, { bg: RED, fg: '#fff' }); place(lb, 1.8, 5.2, -.2, w.scene);
  const mo = new THREE.Vector3();
  return { w, update(t, d) { tickGutter(w, t * .4); const sec = Math.max(0, 3600 - Math.floor(t * 9)); cd.userData.set('START ' + Math.floor(sec / 3600) + ':' + String(Math.floor(sec / 60) % 60).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'));
    const st = d * .16, k = eo(prog(t, st, st + .25)); cr.rotation.z = -1.3 * k; cr.position.x = .35 * k;
    m.updateMatrixWorld(true); cr.getWorldPosition(mo);
    Dd.forEach((p, i) => { const T = t - st - .15 - p[0]; if (T < 0 || T > .62) { setI(cm, i, 0, -9, 0, .001); return; } const x = mo.x + .3 + p[1] + 1.5 * T, y = mo.y - 9 * T * T, z = mo.z + p[2] + (1.05 - mo.z) * T / .62;
      if (y < .12) { setI(cm, i, 0, -9, 0, .001); return; } setI(cm, i, x, y, z, 1, p[3] + T * 9, p[3]); }); doneI(cm);
    rs.forEach((p, i) => { p.pose({ mood: t > d * .55 ? 'sad' : 'stare', armL: [.3, .15], armR: [.3, .15], head: [0, .25, 0], look: [0, -.8], blink: blinkAt(t + i) }); p.userData.lc.forEach((l, s) => l.userData.flap(t + i + s)); });
    wig(lb, t, d * .62, .9);
    m.pose({ mood: t > st ? 'shock' : 'stare', armL: t > st + .3 ? [1.2, .9] : [1.35, .1], armR: t > st + .3 ? [1.2, .9] : [1.35, .1], head: [.3, t > st ? .3 : 0, 0], look: [.6, -.6], blink: blinkAt(t) });
    camTo(w, [1.0, 4.4, 14.0], [.6, 4.9, 16.5], [1.0, 2.2, -.4], [.6, 2.8, -1.0], eio(t / d), t > st + .2 && t < st + .45 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .3, 'DOWN THE DRAIN!', 1560, RED, 100); } };
};

// Marlo grabs a megaphone and teaches one trick: the double knot
F.K = () => {
  const w = sun28({}); fest10(w); const m = MS(); place(m, 0, .6, -1.4, w.scene); const bx = box(1.6, .6, 1.1, KRAFT, .05, .8); place(bx, 0, .3, -1.4, w.scene);
  const mp = megaphone(); inHand(m, mp, 'R', -.1, .05);
  const rs = [-3.2, -1.1, 1.1, 3.2].map((x, i) => { const p = townsperson(i + 3, { top: COATS[(i + 1) % 8] }); place(p, x, 0, 1.6 + (i % 2) * .5, w.scene); p.rotation.y = Math.PI + (x > 0 ? .3 : -.3); return p; });
  const ls = label('LISTEN UP!', 2.8, .7, { bg: RED, fg: '#fff' }); place(ls, 1.6, 5.6, -1.2, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); wig(ls, t, d * .08, .9); if (t > d * .5) ls.visible = false;
    m.pose({ mood: 'idea', armL: t > d * .5 ? [2.6, .3] : [.3, .15], armR: [1.75, -.25], head: [0, -.05, 0], lift: t > d * .5 ? Math.abs(Math.sin(t * 6)) * .1 : 0, blink: blinkAt(t) }); mp.userData.keep();
    rs.forEach((p, i) => p.pose({ mood: 'stare', armL: [.3, .15], armR: [.3, .15], head: [0, -.15, 0], blink: blinkAt(t + i) }));
    camTo(w, [.4, 4.4, 15.0], [.4, 4.2, 13.6], [0, 3.2, -1.0], [0, 3.2, -1.0], eio(t / d)); },
    overlay(g, t, d) { sticky(g, t, d * .5, ['DOUBLE', 'KNOT'], 720, '1 TRICK'); } };
};

// knot by knot, shoe by shoe: tied, just in time
F.K2 = () => {
  const w = sun28({}); fest10(w); const X = [-4.2, -1.4, 1.4, 4.2]; const rs = runners(w, X, -2.0, true); const m = MS(); w.scene.add(m); lacesBoth(m, { clip: true });
  const cd = label('START 0:00:05', 3.6, .8, { bg: INK, fg: '#fff' }); place(cd, 0, 6.2, -.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); const T0 = d * .58, seg = T0 / X.length; const idx = Math.min(X.length - 1, Math.floor(t / seg));
    if (t < T0) { m.position.set(X[idx] - 1.0, 0, -1.0); m.rotation.y = .9; m.rotation.x = 0; m.pose({ mood: 'stare', armL: [1.0, .05], armR: [1.0, -.05], lean: .2, head: [-.3, .4, 0], look: [.4, -1], lift: -.15 + Math.abs(Math.sin(t * 20)) * .03, blink: blinkAt(t) }); }
    else { m.position.set(X[3] - 1.0, 0, -.2); m.rotation.y = 0; cheer(m, t); }
    rs.forEach((p, i) => { const on = (i + .6) * seg; p.userData.lc.forEach((l, s) => { l.userData.tie(t > on ? 0 : 1); l.userData.flap(t + i + s); });
      const go = t > d * .66; p.rotation.y = go ? 1.3 : 0; p.position.x = X[i] + (go ? (t - d * .66) * 7 : 0); p.pose(go ? { walk: t * 16 + i, mood: 'happy', armL: [.9, .2], armR: [.9, .2] } : { mood: t > on ? 'happy' : 'stare', armL: [.3, .15], armR: [.3, .15], head: [0, .2, 0], blink: blinkAt(t + i) }); });
    cd.userData.set(t > d * .62 ? 'GO!' : 'START 0:00:0' + Math.max(1, 5 - Math.floor(t / (d * .62) * 5)));
    camTo(w, [.4, 4.4, 16.0], [.4, 4.6, 15.0], [.4, 2.6, -.8], [.4, 2.8, -.8], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .66, 'JUST IN TIME', 1560, GREEN, 110); } };
};

// Marble Laces: a gold marble on the end, pull once and they lock
F.M = () => {
  const w = sun28({}); const tb = ctable({ w: 2.6, d: 1.6, h: 1.0 }); place(tb, .5, 0, -.6, w.scene);
  const sn = sneaker({ s: 2.6, gold: true, loose: true }); sn.rotation.y = -1.25; place(sn, .6, 1.07, -.5, w.scene); const lc = sn.userData.lc;
  const shine = new THREE.PointLight(0xffc23a, 10, 8); place(shine, .5, 2.4, 1.4, w.scene);
  const m = MS(); place(m, -1.5, 0, .2, w.scene); m.rotation.y = .6; lacesBoth(m, { clip: true });
  const tl = label('MARBLE LACES', 3.8, .8, { bg: GOLD }); place(tl, .3, 4.4, 0, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(tl, t, .08); const pl = d * .55; lc.userData.glow(t > pl ? .6 + .3 * Math.sin(t * 6) : .25); lc.userData.tie(t > pl ? 0 : 1); lc.userData.flap(t, .5);
    sn.rotation.z = t > pl && t < pl + .25 ? Math.sin(t * 50) * .05 : 0; shine.intensity = t > pl ? 30 * Math.exp(-(t - pl) * 2) + 10 : 10;
    m.pose({ mood: t > pl ? 'happy' : 'smug', armL: [.3, .15], armR: t < pl ? [lerp(.4, 1.3, prog(t, d * .25, pl - .1)), -.35] : [.9, -.2], lean: t > d * .25 && t < pl ? .1 : 0, head: [-.4, .2, 0], look: [.6, -.5], blink: blinkAt(t) });
    camTo(w, [-.3, 3.3, 13.0], [-.2, 3.0, 12.0], [-.2, 2.1, -.6], [-.1, 2.0, -.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .38, 'PULL!', 1560, INK, 150); if (t > d * .55) stamp2d(g, t, d * .55, 'LOCKED!', 1560, GOLD, 150); } };
};

F.M2 = () => {
  const w = sun28({ sh: 26 }); const m = MS(); place(m, -1.2, 0, -.8, w.scene); lacesBoth(m, { gold: true });
  const a = label('$2', 2.2, 1.1, { bg: CREAM }), b = label('$10', 2.8, 1.3, { bg: GOLD }), fr = label('MARBLE LACES', 3.6, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.4, -.8, w.scene); place(b, 1.6, 6.4, -.7, w.scene); place(fr, 1.6, 5.25, -.7, w.scene);
  const gs = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: COATS[i] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [1.2, -.25], armR: [1.2, -.25] }); const q = sneaker({ s: 1.3, gold: true }); q.rotation.y = Math.PI / 2; place(q, 0, .9, .95, p); return q.userData.lc; });
  return { w, update(t, d) { tickGutter(w, t * .4); gs.forEach((q, i) => q.userData.glow(.4 + .4 * Math.sin(t * 6 + i))); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot shoe tiers (N) tie everyone's shoes together (N2)
function tieScene(bad) {
  return () => {
    const w = sunlift({}); const RX = [-2.6, 0, 2.6];
    const ps = RX.map((x, i) => { const p = townsperson(i + 4, { top: COATS[(i + 3) % 8] }); place(p, x, 0, -1.6, w.scene); p.userData.lc = lacesBoth(p, { loose: !bad }); return p; });
    const rs = RX.map(x => { const r = tierBot(); r.scale.setScalar(.8); place(r, x + 1.15, 0, -.5, w.scene); r.rotation.y = -.7; return r; });
    const cs = bad ? [0, 1].map(() => cord(w.scene, LACEC)) : []; let m = null, pr = null, ph = null, pops = [];
    if (bad) pops = RX.map((x, i) => { const l = label('THUD!', 1.6, .6, { bg: RED, fg: '#fff', rad: 20 }); place(l, x, 2.2 + (i % 2) * .4, 1.2, w.scene); return l; });
    else { m = MS(); place(m, -5.0, 0, .4, w.scene); m.rotation.y = .9; pr = label('ROBOT SHOE TIERS', 4.6, .8, { bg: RED, fg: '#fff' }); place(pr, 0, 5.8, -1.0, w.scene); ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, 0, 4.9, -.9, w.scene); }
    return { w, update(t, d) { tickGutter(w, t * .4);
      rs.forEach((r, i) => { r.userData.bad(bad && t > d * .15); r.userData.arms.forEach((a, k) => { a.rotation.x = -.9 + Math.sin(t * 9 + i + k) * .2; }); });
      ps.forEach((p, i) => { const f = d * (.3 + i * .17);
        if (bad && t > f) trip(p, prog(t, f, f + .28), t); else { p.rotation.x = 0; p.position.y = 0; p.pose({ mood: bad ? (t > d * .15 ? 'shock' : 'happy') : 'happy', armL: [.3, .15], armR: [.3, .15], head: [0, .2, 0], look: [0, -.6], blink: blinkAt(t + i) }); }
        p.userData.lc.forEach((l, s) => l.userData.flap(t + i + s));
        if (bad) { pops[i].visible = t > f + .2; if (pops[i].visible) { pops[i].scale.setScalar(1 + .1 * Math.sin(t * 20 + i)); pops[i].rotation.z = Math.sin(t * 30 + i) * .06; } } });
      if (bad) cs.forEach((c, i) => { c.visible = t > d * .12; if (c.visible) c.userData.set(footAt(ps[i], 'L'), footAt(ps[i + 1], 'R')); });
      else { stampIn(pr, t, d * .05); popIn(ph, t, d * .4); m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.5, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); }
      const sh = bad && [.3, .47, .64].some(f => t > d * f + .22 && t < d * f + .4);
      camTo(w, [0, 4.2, 14.5], [0, 4.2, 13.5], [0, 2.2, -.6], [0, 2.2, -.6], t / d, sh ? .05 : 0, t); },
      overlay(g, t, d) { if (bad) stamp2d(g, t, d * .8, 'TIED TOGETHER!', 1560, RED, 100); } };
  };
}
F.N = tieScene(false);
F.N2 = tieScene(true);

// MegaSock's own workers line up for Marlo's laces
F.O = () => {
  const w = sun28({ ...DUSK }); doorLight(w); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6; lacesBoth(m, { gold: true });
  const gp = sneaker({ s: 1.4, gold: true }); gp.rotation.y = 1.3; hold(m, gp, .85, .95);
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]); p.userData.lc = laces(p, 'R', { loose: true }); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t * .4); gp.userData.lc.userData.glow(.5); const q = eio(prog(t, 0, d * .7));
    ws.forEach((p, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2; p.userData.lc.userData.flap(t + i);
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', head: [0, .1, 0] }); else p.pose({ mood: 'sad', armL: [.3, .05], armR: [.3, .05], head: [0, .15, 0] }); });
    lb.position.set(ws[1].position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [1.2, -.25], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'LACES PLEASE', 1560, INK, 100); } };
};

F.Q = () => {
  const w = sunlift({ signs: ALL10, sh: 40, far: 150 });
  const m = MS(); place(m, 0, 0, -2.6, w.scene); lacesBoth(m, { gold: true }); const n = 14;
  for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [1.2, -.25], armR: [1.2, -.25] }); const q = i % 2 ? llock(2.4) : sneaker({ s: 1.1, gold: true }); if (!(i % 2)) { q.userData.lc.userData.glow(.4); q.rotation.y = Math.PI / 2; } place(q, 0, i % 2 ? 1.0 : .85, .95, p); }
  const wl = label('WAITING LIST: 20,000 FEET', 8.4, .9, { bg: GOLD }); place(wl, 13, 6.4, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// this morning, Marlo carried eggs home again (R); not one trip (S); not one egg broken (S2)
F.R = () => {
  const w = sunlift({ ...DAWN, signs: TAG28 }); const m = MS(); w.scene.add(m); lacesBoth(m, { gold: true }).forEach(l => l.userData.glow(.4));
  const bg = bag({ fill: 'eggs', s: .8 }); hold(m, bg, .95, 1.0);
  const dt = label('THIS MORNING', 2.8, .65, { bg: CREAM }); place(dt, -.4, 5.6, -1.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); popIn(dt, t, .05); const x = -2.6 + t * 1.5; m.position.set(x, 0, -.7); m.rotation.y = 1.3;
    m.pose({ walk: t * 10, mood: 'happy', armL: [1.35, .1], armR: [1.35, .1], blink: blinkAt(t) });
    camTo(w, [-.6, 3.6, 12.5], [.2, 3.4, 11.5], [-.4, 2.4, -.8], [.2, 2.3, -.8], eio(t / d)); } };
};
F.S = () => {
  const w = sunlift({ ...DAWN, signs: TAG28 }); const m = MS(); w.scene.add(m); const ll = lacesBoth(m, { gold: true });
  const bg = bag({ fill: 'eggs', s: .8 }); hold(m, bg, .95, 1.0);
  const sk = [0, 1, 2, 3].map(() => { const s = sparkle(.4); w.scene.add(s); return s; });
  let sw = 1;
  return { w, update(t, d, P) { tickGutter(w, t * .4); sw = P ? P('S2', 0) : d * .45; ll.forEach(l => l.userData.glow(.5 + .3 * Math.sin(t * 7)));
    const x = .8 + Math.min(t, sw) * 1.5; m.position.set(x, 0, -.7);
    if (t < sw) { m.rotation.y = 1.3; m.pose({ walk: t * 10, mood: 'happy', armL: [1.35, .1], armR: [1.35, .1], blink: blinkAt(t) }); }
    else { m.rotation.y = .2; m.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1], lift: Math.abs(Math.sin(t * 7)) * .15, head: [0, -.05, 0], blink: blinkAt(t) }); }
    sk.forEach((s, i) => { s.rotation.y = t * 7; if (t < sw) { s.position.set(x + (i - 1.5) * .4, .5 + (i % 2) * .3, -.1); s.visible = true; } else { s.position.set(x + (i - 1.5) * .6, 2.3 + (i % 2) * .5, .6); wig(s, t, sw + i * .05, .7); } });
    if (t < sw) camTo(w, [x + .4, 1.0, 5.2], [x + .4, 1.0, 5.2], [x + .2, .5, -.7], [x + .2, .5, -.7], 0);
    else camTo(w, [x, 1.6, 6.5], [x, 3.4, 9.5], [x, 1.2, -.7], [x, 2.2, -.7], eio(prog(t, sw, d))); },
    overlay(g, t, d) { if (t > sw - .05) stamp2d(g, t, sw + .03, 'EGGS SAFE!', 1560, GREEN, 140); else stamp2d(g, t, .1, 'NO TRIPS!', 1560, GOLD, 140); } };
};

F.Z = recap(['UNTIED LACE', 'LACE LOCK, $2', '$1,000,000'], ALL10);
