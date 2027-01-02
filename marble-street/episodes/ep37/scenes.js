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


// ================= EP29: the soggy cereal
// ---------- props: cereal bowls that go soggy, the Crunch Cup (a bowl with a wall), the gold Marble Bowl, cereal boxes, milk pours, paper cups, bins, kids, milk-pourer robots
const TAG29 = ['', '', '', 'CRUNCH CUP', '', '', ''];
const ALL11 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'CRUNCH CUP', 'LACE LOCK', 'TREE DRINK', 'WARM HUG'];
const MILKC = 0xfbf7ee, CRISPC = new THREE.Color(0xe8a23a), SOGC = new THREE.Color(0xc9b493);
const BOWLC = [0x2e86ff, 0xe4572e, 0x2fa36b, 0x7b5fc7, 0xf5b700, 0xf2a9a0, 0x1f6f78, 0x3d5a80];
const oG = new THREE.TorusGeometry(.075, .038, 6, 12);
const oM = () => M(0xe8a23a, .7);
// a cereal bowl; origin at the bottom. userData.soggy(k): 0 crunchy .. 1 mush; milk(k) fills it.
// o.wall = the Crunch Cup (milk on +x, cereal on -x, a wall between); o.gold = the Marble Bowl (gold, with a marble button)
export function cbowl(o = {}) {
  const g = new THREE.Group(), gold = !!o.gold, wl = !!(o.wall || gold), r = .62, h = .5;
  const bm = gold ? goldMat() : new THREE.MeshStandardMaterial({ color: o.c ?? 0x2e86ff, roughness: .35 }); bm.side = THREE.DoubleSide;
  place(mesh(new THREE.CylinderGeometry(r, r * .6, h, 36, 1, true), bm), 0, h / 2, 0, g);
  place(mesh(new THREE.CylinderGeometry(r * .6, r * .6, .04, 30), bm), 0, .02, 0, g);
  const rim = mesh(new THREE.TorusGeometry(r, .04, 8, 36), gold ? M(0xc98a00, .3, .5) : M(0xfbf7ee, .4)); rim.rotation.x = Math.PI / 2; place(rim, 0, h, 0, g);
  const mk = mesh(wl ? new THREE.CylinderGeometry(r * .9, r * .9, .02, 30, 1, false, 0, Math.PI) : new THREE.CylinderGeometry(r * .9, r * .9, .02, 30), M(MILKC, .25), false); place(mk, 0, h * .78, 0, g); mk.visible = o.milk !== false;
  const cm = new THREE.MeshStandardMaterial({ color: 0xe8a23a, roughness: .7 });
  const R = rand(o.seed ?? 4), ps = [], n = wl ? 14 : 22;
  for (let i = 0; i < n; i++) { const a = R() * 6.283, rr = Math.sqrt(R()) * r * .76; let x = Math.sin(a) * rr; const z = Math.cos(a) * rr * (wl ? .9 : 1); if (wl) x = -Math.abs(x) * .9 - .08;
    const p = mesh(oG, cm, false); p.rotation.set(Math.PI / 2 + (R() - .5) * 1.1, 0, R() * 3); const y0 = h * .8 + R() * .07 + (wl ? .05 : 0); place(p, x, y0, z, g); p.userData.y0 = y0; ps.push(p); }
  let mb = null;
  if (wl) place(box(.05, h * .9, r * 1.5, gold ? bm : M(0xfbf7ee, .35), .02), 0, h * .52, 0, g);
  if (gold) { mb = sph(.13, M(C.gold, .12, .6)); place(mb, r * .72, h + .12, -r * .3, g); place(cyl(.1, .12, .1, M(0xc98a00, .3, .5), 16), r * .72, h + .02, -r * .3, g); }
  g.userData = { mk, ps, mb, h,
    soggy: k => { cm.color.lerpColors(CRISPC, SOGC, k); ps.forEach(p => { p.position.y = p.userData.y0 - .08 * k; p.scale.set(1 + .3 * k, 1 + .3 * k, Math.max(.3, 1 - .6 * k)); }); },
    milk: k => { mk.visible = k > .02; mk.position.y = lerp(.06, h * .78, k); },
    glow: k => { if (gold) bm.emissiveIntensity = k * 1.4; } };
  g.userData.soggy(o.soggy ?? 0); if (o.s) g.scale.setScalar(o.s); return g;
}
// a cereal box; origin at the bottom
function cbox(txt = 'CRUNCHY\nO\'S', c = 0xe4572e, s = 1) { const g = new THREE.Group(); place(box(1.0, 1.45, .42, c, .05, .6), 0, .725, 0, g);
  const l = label(txt, .84, .9, { bg: '#f5b700', fg: '#14213d', rad: 18 }); place(l, 0, .78, .215, g);
  const R = rand(2); for (let i = 0; i < 4; i++) { const p = mesh(oG, oM(), false); place(p, -.3 + i * .2, .2, .22, g); p.scale.setScalar(.9 + R() * .3); }
  g.userData.top = [0, 1.45, 0]; g.scale.setScalar(s); return g; }
// a milk stream between two world points (arrays)
function mstream(p) { const s = mesh(new THREE.CylinderGeometry(.045, .035, 1, 8), M(MILKC, .25), false); p.add(s);
  s.userData.set = (a, b) => { TV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = Math.max(.001, TV.length()); s.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); s.scale.set(1, L, 1); s.quaternion.setFromUnitVectors(UP, TV.normalize()); }; return s; }
// falling cereal pieces from a point into a point (pour from a box)
function opour(w, n = 18, seed = 5) { const r = rand(seed); const m = new THREE.InstancedMesh(oG, oM(), n); m.frustumCulled = false; w.scene.add(m); const D = []; for (let i = 0; i < n; i++) D.push([r(), (r() - .5) * .2, (r() - .5) * .2, r() * 6]);
  return (t, a, b, on = true) => { D.forEach((p, i) => { if (!on || !a) { setI(m, i, 0, -9, 0, .001); return; } const q = (t * 2.2 + p[0]) % 1; setI(m, i, lerp(a[0], b[0], q) + p[1], lerp(a[1], b[1], q * q), lerp(a[2], b[2], q) + p[2], 1, p[3] + t * 5, p[3]); }); doneI(m); }; }
// an open paper cup holding cereal or milk; origin at the bottom
function papcup(fill = 'cereal', s = 1) { const g = new THREE.Group(); place(cyl(.3, .22, .62, 0xfbf7ee, 24), 0, .31, 0, g); place(cyl(.302, .272, .14, 0xe4572e, 24), 0, .44, 0, g);
  if (fill === 'milk') place(cyl(.27, .27, .02, M(MILKC, .25), 20), 0, .56, 0, g);
  else if (fill === 'cereal') { const R = rand(3); for (let i = 0; i < 7; i++) { const p = mesh(oG, oM(), false); p.rotation.set(Math.PI / 2 + (R() - .5), 0, R() * 3); place(p, (R() - .5) * .3, .6 + R() * .06, (R() - .5) * .3, g); } }
  g.scale.setScalar(s); return g; }
function bin(s = 1) { const g = new THREE.Group(); place(cyl(.55, .45, 1.3, M(0x8d99ae, .4, .3), 24), 0, .65, 0, g); const rm = mesh(new THREE.TorusGeometry(.55, .05, 8, 24), M(0x5b6a82, .4)); rm.rotation.x = Math.PI / 2; place(rm, 0, 1.3, 0, g);
  place(cyl(.5, .5, .02, M(0xc9b493, .8), 20), 0, 1.18, 0, g); g.scale.setScalar(s); return g; }
const kid = (i, o = {}) => { const p = townsperson(i, { top: COATS[i % 8], ...o }); p.scale.setScalar(.7); return p; };
function milkBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -1.2; }); const c = milk(1.1); c.rotation.z = 0; place(c, 0, 1.45, .95, r); r.userData.carton = c; return r; }
function cupCrate(s = 1) { const g = new THREE.Group(); place(box(1.6, .5, 1.0, KRAFT, .04, .8), 0, .25, 0, g); const l = label('CRUNCH CUP', 1.3, .32, { bg: GOLD, rad: 10 }); place(l, 0, .27, .51, g);
  [-.5, 0, .5].forEach((x, i) => { const b = cbowl({ wall: true, milk: false, c: BOWLC[i + 1], s: .45, seed: i }); place(b, x, .5, 0, g); }); g.scale.setScalar(s); return g; }
const eatP = (m, t, mood = 'happy', o = {}) => m.pose({ mood, armL: [.9, .15], armR: [2.35, -.6], head: [0, .05, 0], blink: blinkAt(t), ...o });
const sun29 = (o = {}) => sunlift({ signs: TAG29, ...o });
function crumbs(w, n = 14, seed = 4) { return burst(w, n, seed, new THREE.MeshStandardMaterial({ color: 0xe0bf86, roughness: .9 }), new THREE.SphereGeometry(.06, 6, 4)); }

function marble11(second, hitF = .44) {
  return () => {
    const w = sunlift({ signs: second ? TAG29 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = cbowl({ s: 1.35, soggy: second ? 0 : 1, gold: second, c: 0x2e86ff }); place(pr, -1.7, 2.0, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t * .4); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = t * 1.6; pr.rotation.x = .45; if (second) pr.userData.glow(.4 + .3 * Math.sin(t * 6));
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble11(false, .5); F.L = marble11(true, .6);

// ================= EP30: the tiny zap
// ---------- props: lightning bolts, static charges, Zap Tap keys, the gold Marble Tap, coins, a coin jar, rubber gloves, spray cans, door-opener robots
const TAG30 = ['', '', '', 'ZAP TAP', '', '', ''];
const ALL12 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'ZAP TAP', 'CRUNCH CUP', 'LACE LOCK', 'WARM HUG'];
const ZAPC = 0xbfefff, KNOB = [.4, 1.3, -3.86], MX = -.55, MZ = -3.15, MR = 1.25;
const TX = -1.4, TZ = -2.6, CTA = [2.4, 3.7, 8.4], CTB = [2.1, 3.5, 7.4], LTA = [-.55, 2.6, -3.2], LTB = [-.55, 2.5, -3.2];
const CAMA = [3.4, 3.6, 7.6], CAMB = [3.0, 3.4, 6.6], LOOKA = [-.1, 2.5, -3.3], LOOKB = [-.1, 2.4, -3.3];
// the tap continues the line of the arm (tip away from the shoulder)
function holdTap(m, tp) { place(tp, 0, -.05, 0, m.userData.R.armR.userData.hand); tp.rotation.set(Math.PI, 0, 0); tp.userData.keep = () => {}; return tp; }
// find the arm pose that puts the hand (or a held tap's tip) on a target
function aimArm(m, target, tip = null, side = 'R') { let best = null, bd = 1e9; const T = new THREE.Vector3(...target);
  for (let a = 0; a <= 2.2; a += .05) for (let c = -.9; c <= .9; c += .05) { const o = { armL: [.3, .12], armR: [.3, .12] }; o['arm' + side] = [a, c]; m.pose(o); m.updateMatrixWorld(true);
    const p = tip ? new THREE.Vector3(...wpos(tip, 0, tip.userData.tip[1], 0)) : handAt(m, side).clone(); const dd = p.distanceTo(T); if (dd < bd) { bd = dd; best = [a, c]; } }
  return best; }
const boltM = () => new THREE.MeshBasicMaterial({ color: 0x2f9bff, toneMapped: false, transparent: true, opacity: .9 });
const segG = new THREE.CylinderGeometry(1, 1, 1, 6);
// a jagged electric bolt between two world points; set(a, b, t, on, s)
function bolt(w, n = 7, seed = 3) {
  const r = rand(seed), mat = boltM(), core = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  const segs = [...Array(n)].map(() => { const s = mesh(segG, mat, false); w.scene.add(s); return s; });
  const cores = [...Array(n)].map(() => { const s = mesh(segG, core, false); w.scene.add(s); return s; });
  const lt = new THREE.PointLight(0x9fdcff, 0, 7); w.scene.add(lt); const P = [];
  const put = (o, a, b, rad) => { TV.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = Math.max(.001, TV.length()); o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); o.scale.set(rad, L, rad); o.quaternion.setFromUnitVectors(UP, TV.normalize()); };
  return { set(a, b, t, on = true, s = 1) {
    segs.forEach(o => o.visible = on); cores.forEach(o => o.visible = on); lt.intensity = on ? 40 * s : 0; if (!on) return;
    const k = Math.floor(t * 30), rr = rand(seed + k); P.length = 0;
    for (let i = 0; i <= n; i++) { const f = i / n, j = (i === 0 || i === n) ? 0 : .22 * s; P.push([lerp(a[0], b[0], f) + (rr() - .5) * j, lerp(a[1], b[1], f) + (rr() - .5) * j, lerp(a[2], b[2], f) + (rr() - .5) * j]); }
    for (let i = 0; i < n; i++) { put(segs[i], P[i], P[i + 1], .085 * s); put(cores[i], P[i], P[i + 1], .035 * s); }
    lt.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .2, (a[2] + b[2]) / 2 + .4); } };
}
// a flat lightning-bolt icon (extruded); origin at its centre
export function zapIcon(s = 1, gold = false) {
  const sh = new THREE.Shape(); [[.1, 1], [-.5, -.05], [-.05, -.05], [-.2, -1], [.5, .15], [.05, .15], [.35, 1]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: .18, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 2 }); g.translate(0, 0, -.09);
  const mat = gold ? goldMat() : new THREE.MeshStandardMaterial({ color: 0xffe14a, roughness: .3, emissive: 0xffc400, emissiveIntensity: .35 });
  const o = mesh(g, mat); o.scale.setScalar(s); o.userData.glow = k => { mat.emissiveIntensity = (gold ? 1.4 : .35) * k + (gold ? 0 : .2); }; return o;
}
// the Zap Tap: a little metal key with a red grip; origin at the grip, tip along +y. gold = the Marble Tap (gold, marble at the end that lights up)
export function ztap(s = 1, gold = false) {
  const g = new THREE.Group(); const met = gold ? goldMat() : M(0xc9ced8, .25, .7);
  place(cyl(.05, .035, .62, met, 12), 0, .36, 0, g); place(sph(.055, met), 0, .68, 0, g);
  place(box(.2, .34, .12, gold ? 0x14213d : 0xe4572e, .05, .5), 0, 0, 0, g);
  const rg = mesh(new THREE.TorusGeometry(.12, .025, 8, 20), M(0xc9ced8, .3, .6)); place(rg, 0, -.26, 0, g);
  let mm = null; if (gold) { mm = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: .12, metalness: .6, emissive: 0xffc400, emissiveIntensity: 0 }); place(mesh(new THREE.SphereGeometry(.13, 18, 14), mm), 0, .76, 0, g); }
  g.userData = { tip: [0, gold ? .82 : .72, 0], glow: k => { if (gold) { met.emissiveIntensity = k * .8; mm.emissiveIntensity = k * 2.2; } } };
  g.scale.setScalar(s); return g;
}
export function coin(s = 1) { const c = cyl(.22, .22, .05, M(C.gold, .18, .6), 24); c.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(c); place(cyl(.16, .16, .055, M(0xc98a00, .3, .5), 20), 0, 0, 0, g).rotation.x = Math.PI / 2; g.scale.setScalar(s); return g; }
function coinJar(s = 1) { const g = new THREE.Group(); const gl = cyl(.55, .55, 1.2, GLASS, 28); gl.castShadow = false; place(gl, 0, .6, 0, g);
  const r = rand(8); for (let i = 0; i < 26; i++) { const c = cyl(.16, .16, .04, M(C.gold, .2, .6), 16); c.rotation.set((r() - .5) * 1.2, 0, (r() - .5) * 1.2); place(c, (r() - .5) * .7, .1 + (i / 26) * .8, (r() - .5) * .7, g); }
  place(cyl(.58, .58, .12, M(0x2e86ff, .35), 28), 0, 1.24, 0, g); const l = label('COINS', .8, .3, { bg: CREAM, rad: 10 }); place(l, 0, .7, .56, g); g.scale.setScalar(s); return g; }
function sprayCan(s = 1) { const g = new THREE.Group(); place(cyl(.22, .22, .8, M(0x7b5fc7, .35, .3), 20), 0, .4, 0, g); place(cyl(.16, .2, .14, M(0xc9ced8, .3, .6), 16), 0, .86, 0, g); place(box(.12, .1, .12, C.ink, .02), 0, .97, 0, g);
  const l = label('NO\nSTATIC', .36, .4, { bg: CREAM, rad: 8 }); place(l, 0, .42, .225, g); g.scale.setScalar(s); return g; }
function glove(p, side) { const h = p.userData.R['arm' + side].userData.hand; const g = sph(.26, M(0xf5d34a, .25)); g.scale.set(1, 1.15, .8); place(g, 0, -.1, 0, h);
  const cuff = cyl(.2, .24, .3, M(0xf5d34a, .25), 16); place(cuff, 0, .18, 0, h); return g; }
// static charges: little blue sparks circling a person; set(t, k) with k 0..1 how charged
function charges(w, n = 24, seed = 6) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.09, 0), new THREE.MeshBasicMaterial({ color: 0x7fd4ff, toneMapped: false }), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([r() * 6.28, .6 + r() * 2.6, .7 + r() * .5, 1 + r() * 2]);
  return (t, c, k) => { D.forEach((p, i) => { if (i / n >= k) { setI(m, i, 0, -9, 0, .001); return; } const a = p[0] + t * p[3]; setI(m, i, c[0] + Math.cos(a) * p[2], c[1] + p[1] + Math.sin(t * 6 + i) * .08, c[2] + Math.sin(a) * p[2] * .8, .7 + .5 * Math.abs(Math.sin(t * 9 + i)), t * 4 + i, t * 3); }); doneI(m); }; }
function doorBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -1.3; }); return r; }
function tapCrate(s = 1) { const g = new THREE.Group(); place(box(1.6, .6, 1.0, KRAFT, .04, .8), 0, .3, 0, g); const l = label('ZAP TAP', 1.3, .34, { bg: GOLD, rad: 10 }); place(l, 0, .32, .51, g);
  [-.5, -.17, .17, .5].forEach((x, i) => { const k = ztap(.7); k.rotation.z = (i - 1.5) * .15; place(k, x, .78, 0, g); }); g.scale.setScalar(s); return g; }
const zapJump = (m, t, t0, mood = 'shock') => { const T = t - t0; const k = Math.max(0, Math.sin(clamp(T / .35) * Math.PI));
  m.pose({ mood, armL: [2.4 + Math.sin(t * 40) * .15, .9], armR: [2.4 - Math.sin(t * 40) * .15, .9], lift: k * .55, tilt: Math.sin(t * 50) * .05 * Math.exp(-T * 3), head: [0, -.15, 0], blink: 1 }); };
const flash = (g, t, t0, c = '200,235,255', a = .55) => { const f = 1 - prog(t, t0, t0 + .16); if (t > t0 && f > 0) { g.fillStyle = `rgba(${c},${f * a})`; g.fillRect(0, 0, W, H); } };
const win30 = (o = {}) => winter({ signs: [], ...o });
const AR = [.8, -.05], AT = [.55, -.05];
const reachDoor = (m, t, k, mood = 'neutral', ar0 = AR) => { const ar = m.userData.ar || ar0; return rd0(m, t, k, mood, ar); };
const rd0 = (m, t, k, mood, ar) => m.pose({ mood, armL: [.3, .12], armR: [lerp(.3, ar[0], k), lerp(.12, ar[1], k)], head: [.1, .15, 0], look: [.3, -.3], blink: blinkAt(t) });

function marble12(second, hitF = .44) {
  return () => {
    const w = winter({ signs: second ? TAG30 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? ztap(1.6, true) : zapIcon(.8); place(pr, -1.7, second ? 1.6 : 2.0, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickW(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = t * 1.6; pr.rotation.x = second ? .4 : .1; pr.userData.glow(second ? .4 + .3 * Math.sin(t * 6) : 1);
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble12(false, .5); F.L = marble12(true, .6);

// ================= SCENES (EP30)
// at his own front door: Marlo reaches for the handle, ZAP (A); used again for the spray (D) and the ending (R, S)
function doorShot(o = {}) {
  return () => {
    const w = win30({ signs: o.signs ?? [], flakes: true }); const m = MS(); place(m, o.tap ? TX : MX, 0, o.tap ? TZ : MZ, w.scene); m.rotation.y = MR;
    const b = bolt(w, 6, o.seed ?? 3); const tap = o.tap ? ztap(1.0, o.tap === 'gold') : null; if (tap) holdTap(m, tap); m.userData.ar = aimArm(m, tap ? KNOB : [KNOB[0] - .28, KNOB[1] + .06, KNOB[2] + .2], tap);
    const can = o.spray ? sprayCan(.8) : null; if (can) inHand(m, can, 'L', -.25, .12); const mist = o.spray ? smokeFx(w, 14, 3, 0xe6defa) : null;
    const lb = o.label ? label(o.label[0], o.label[1], .65, { bg: o.label[2] ?? CREAM }) : null; if (lb) place(lb, o.tap ? -.4 : .05, 4.3, -2.6, w.scene);
    const sk = [0, 1, 2].map(() => { const s = sparkle(.35); w.scene.add(s); s.visible = false; return s; });
    return { w, update(t, d, P) { tickW(w, t); if (lb) popIn(lb, t, .05, .9);
      const r0 = (o.reach ?? .3) * d, r1 = r0 + .35, z0 = (o.zap ?? .48) * d; const k = eio(prog(t, r0, r1));
      if (o.spray && t < r0) { m.pose({ mood: 'smug', armL: [2.2, .2], armR: [.3, .12], head: [0, -.05, 0], blink: blinkAt(t) }); }
      else if (o.zap !== null && t > z0) { if (o.tap) m.pose({ mood: 'happy', armL: [.3, .12], armR: m.userData.ar || AT, head: [.1, .15, 0], look: [.3, -.3], lift: Math.abs(Math.sin((t - z0) * 7)) * .06, blink: blinkAt(t) }); else if (t < z0 + .2) reachDoor(m, t, 1, 'shock'); else zapJump(m, t, z0 + .2); }
      else reachDoor(m, t, k, o.tap ? 'smug' : 'neutral', o.tap ? AT : AR);
      if (tap) { tap.userData.keep(); tap.userData.glow(t > z0 ? .8 : 0); }
      if (can) { can.userData.keep(); can.visible = t < r0 + .1; } if (mist) mist(t, t < r0 ? [wpos(m, -.5, 3.3, .6)] : HIDE, .3);
      const hp = tap ? wpos(tap, 0, tap.userData.tip[1], 0) : handAt(m, 'R').toArray(); const on = o.zap !== null && t > z0 && t < z0 + (o.tap ? .25 : .3);
      b.set(hp, KNOB, t, on, o.tap ? .6 : 1.2);
      sk.forEach((s, i) => { s.rotation.y = t * 7; s.position.set(KNOB[0] + (i - 1) * .5, KNOB[1] + .9 + (i % 2) * .3, KNOB[2] + .6); if (o.happy) wig(s, t, z0 + .15 + i * .06, .6); });
      const sh = !o.tap && o.zap !== null && t > z0 && t < z0 + .3 ? .04 : 0;
      camTo(w, o.cam?.[0] ?? (o.tap ? CTA : CAMA), o.cam?.[1] ?? (o.tap ? CTB : CAMB), o.tap ? LTA : LOOKA, o.tap ? LTB : LOOKB, eio(t / d), sh, t); },
      overlay(g, t, d) { const z0 = (o.zap ?? .48) * d; if (o.zap !== null && !o.tap) flash(g, t, z0); if (o.stamps) o.stamps(g, t, d); } };
  };
}
F.A = doorShot({ stamps: (g, t, d) => stamp2d(g, t, d * .5, 'ZAP!', 1560, BLUE, 170) });

// coin rain: Zap Taps and gold Marble Taps
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const c = ztap(2.2, i % 2 === 1); if (i % 2) c.userData.glow(.5); c.rotation.set(0, i - 1.5, (i - 1.5) * .25); place(c, x, .9, z, w.scene); });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 2 ? zapIcon(.55) : ztap(1.5, true); q.userData.glow(.6); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.7, 4.2 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .3, t * 1.5, Math.cos(t * 2 + i) * .3); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// every winter, everything zapped him: the mailbox, the gate, a handshake
F.B = () => {
  const w = win30({}); const m = MS(); place(m, 0, 0, -1.0, w.scene);
  const mb = mailbox(0x2e86ff); place(mb, -2.6, 0, -1.0, w.scene); const fc = fence({ w: .9 }); place(fc, 3.0, 0, -1.5, w.scene);
  const nb = townsperson(3, { top: 0x2fa36b }); place(nb, 1.4, 0, .2, w.scene); nb.rotation.y = -1.2;
  const bs = [0, 1, 2].map(i => bolt(w, 6, 5 + i));
  return { w, update(t, d) { tickW(w, t); const T = [d * .12, d * .42, d * .7], cur = T.filter(x => t > x).length - 1;
    const tg = [[-2.35, 1.5, -.6], [2.3, 1.75, -1.5], handAt(nb, 'L').toArray()];
    if (cur < 0) m.pose({ walk: t * 9, mood: 'happy', blink: blinkAt(t) });
    else zapJump(m, t, T[cur], cur === 2 ? 'sad' : 'shock');
    m.rotation.y = [-1.1, 1.0, .9][Math.max(0, cur)];
    nb.pose({ mood: t > T[2] ? 'shock' : 'happy', armL: [1.3, .1], armR: [.3, .12], lift: t > T[2] && t < T[2] + .3 ? .3 : 0, blink: blinkAt(t) });
    bs.forEach((b, i) => b.set(handAt(m, i === 0 ? 'L' : 'R').toArray(), tg[i], t, t > T[i] && t < T[i] + .28, 1.1));
    camTo(w, [0, 3.4, 11.5], [0, 3.2, 10.5], [0, 2.0, -.8], [0, 2.0, -.8], t / d, T.some(x => t > x && t < x + .25) ? .04 : 0, t); },
    overlay(g, t, d) { [.12, .42, .7].forEach((f, i) => { flash(g, t, d * f, '200,235,255', .4); }); stamp2d(g, t, d * .72, 'ZAP ZAP ZAP!', 1560, BLUE, 110); } };
};

// rubber gloves: can't open a thing
F.C = () => {
  const w = win30({}); const m = MS(); place(m, MX, 0, MZ, w.scene); m.rotation.y = MR; glove(m, 'L'); glove(m, 'R'); const ar = aimArm(m, KNOB);
  const lb = label('RUBBER GLOVES', 2.6, .6, { bg: '#f5d34a' }); place(lb, .05, 4.3, -2.6, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(lb, t, .05, .9); const f = t > d * .45;
    m.pose({ mood: f ? 'sad' : 'stare', armL: [.6 + Math.sin(t * 11) * .12, .1], armR: [ar[0] - Math.sin(t * 11) * .1, ar[1] + Math.cos(t * 11) * .08], lean: .05, tilt: Math.sin(t * 11) * .04, head: [.1, .2, 0], look: [.3, -.4], blink: blinkAt(t) });
    camTo(w, CAMA, CAMB, LOOKA, LOOKB, eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, "WON'T OPEN!", 1560, '#c7512b', 120); } };
};

// anti static spray, $8: zap anyway
F.D = doorShot({ spray: true, reach: .42, zap: .66, seed: 9, label: ['NO STATIC SPRAY $8', 3.0, CREAM],
  stamps: (g, t, d) => { if (t < d * .6) stamp2d(g, t, d * .14, '-$8', 1520, RED, 150); stamp2d(g, t, d * .68, 'ZAP ANYWAY!', 1560, RED, 120); } });

// the whole street getting zapped at their doors
F.E = () => {
  const w = win30({ far: 160 }); const m = MS(); place(m, 0, 0, 1.0, w.scene);
  const D = [-1, 1, -2, 2]; const ps = D.map((k, i) => { const p = townsperson(i + 2, { top: COATS[(i + 2) % 8] }); place(p, k * 6.55 + .9, 0, -3.1, w.scene); p.rotation.y = -2.3; return p; });
  const bs = D.map((k, i) => bolt(w, 6, 11 + i)); const tags = D.map((k, i) => { const l = label('ZAP!', 1.3, .5, { bg: BLUE, fg: '#fff', rad: 18 }); place(l, k * 6.55, 4.4 + (i % 2) * .4, -2.6, w.scene); return l; });
  return { w, update(t, d) { tickW(w, t);
    ps.forEach((p, i) => { const tz = d * (.3 + i * .14); if (t > tz) zapJump(p, t, tz); else p.pose({ mood: 'neutral', armR: [1.3, -.3], armL: [.3, .12], head: [-.2, .1, 0], blink: blinkAt(t + i) });
      bs[i].set(handAt(p, 'R').toArray(), [D[i] * 6.55 + .4, 1.3, -3.86], t, t > tz && t < tz + .28, 1.1); wig(tags[i], t, tz + .05, .9); });
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', head: [Math.sin(t * 3.4) * .7, -.05, 0], look: [Math.sin(t * 3.4), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [0, 4.0, 13.5], [0, 5.5, 21.5], [0, 2.6, -1.5], [0, 2.6, -2], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .72, 'WHOLE STREET!', 1560, BLUE, 110); } };
};

// people opened doors with their elbows
F.E2 = () => {
  const w = win30({ sh: 30 }); const X = [-3.0, 0, 3.0];
  const ds = X.map((x, i) => { const dp = doorP([0x2e86ff, 0xe4572e, 0x2fa36b][i]); place(dp, x, 0, -2.4, w.scene); const p = townsperson([5, 3, 1][i], { top: COATS[i + 4] }); place(p, x + .9, 0, -1.6, w.scene); p.rotation.y = -1.9; return { dp, p }; });
  return { w, update(t, d) { tickW(w, t);
    ds.forEach(({ dp, p }, i) => { const a = d * (.1 + i * .18), k = eo(prog(t, a, a + .4)); dp.userData.door.rotation.y = lerp(0, 1.1, k);
      p.pose({ mood: 'stare', armL: [.3, .12], armR: [lerp(.3, -.4, k), 1.2], lean: -.05, tilt: lerp(0, .25, k), head: [-.3, .15, 0], blink: blinkAt(t + i) }); p.position.x = X[i] + .9 - .5 * k; });
    camTo(w, [0, 4.2, 15.5], [0, 4.0, 14.5], [0, 2.0, -1.6], [0, 2.0, -1.6], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'ELBOWS!', 1560, INK, 140); } };
};

// the zap isn't in the door: it builds up in you, then jumps out your finger
F.G = () => {
  const w = win30({}); const m = MS(); place(m, MX, 0, MZ, w.scene); m.rotation.y = MR; const ch = charges(w, 30); const b = bolt(w, 6, 21); const ar = aimArm(m, [KNOB[0] - .28, KNOB[1] + .06, KNOB[2] + .2]);
  const a = label('NOT THE DOOR', 2.6, .62, { bg: RED, fg: '#fff' }), c = label('IT BUILDS UP IN YOU', 3.1, .6, { bg: GOLD }); place(a, .05, 4.9, -2.6, w.scene); place(c, .05, 4.15, -2.5, w.scene);
  const xx = label('X', .7, .7, { bg: RED, fg: '#fff', rad: 40 }); place(xx, KNOB[0], 2.1, -3.7, w.scene);
  return { w, update(t, d, P) { tickW(w, t); const s1 = d * .36, z0 = d * .82; stampIn(a, t, d * .04); popIn(xx, t, d * .06, .9); if (t > s1) xx.visible = false; stampIn(c, t, s1 + .05);
    const k = prog(t, s1, z0); ch(t, [MX, 0, MZ], t > z0 ? 0 : k);
    if (t < s1) m.pose({ mood: 'stare', armL: [.3, .15], armR: [.3, .15], head: [.2, 0, 0], look: [.6, 0], blink: blinkAt(t) });
    else if (t < z0) m.pose({ walk: t * 12, mood: 'idea', armL: [.4, .2], armR: [lerp(.4, ar[0], prog(t, z0 - .5, z0)), lerp(.2, ar[1], prog(t, z0 - .5, z0))], head: [0, .3, 0], look: [0, -1], blink: blinkAt(t) });
    else if (t < z0 + .2) m.pose({ mood: 'shock', armL: [.4, .2], armR: ar, head: [0, .2, 0], blink: 1 }); else zapJump(m, t, z0 + .2, 'idea');
    b.set(handAt(m, 'R').toArray(), KNOB, t, t > z0 && t < z0 + .3, 1.2);
    camTo(w, CAMA, CAMB, LOOKA, LOOKB, eio(t / d)); },
    overlay(g, t, d) { flash(g, t, d * .82); } };
};

// the Zap Tap: touch the metal with it first, $3
F.H = () => {
  const w = winter({ signs: TAG30 }); const sg = w.houses[3].userData.sign; const m = MS(); place(m, TX, 0, TZ, w.scene); m.rotation.y = MR;
  const tp = ztap(1.0); holdTap(m, tp); m.userData.ar = aimArm(m, KNOB, tp); const b = bolt(w, 5, 31);
  const pr = label('$3 / TAP', 2.4, .8, { bg: GOLD }); place(pr, -.4, 4.0, -2.4, w.scene); pr.rotation.z = -.04;
  const zt = label('ZAP TAP', 2.0, .55, { bg: INK, fg: '#fff', rad: 20 }); w.scene.add(zt); const sk = sparkle(.35); w.scene.add(sk);
  return { w, update(t, d) { tickW(w, t); const a = d * .32, z0 = d * .52; stampIn(sg, t, d * .02);
    if (t < a) m.pose({ mood: 'smug', armL: [.3, .12], armR: [2.3, -.1], head: [0, -.1, 0], blink: blinkAt(t) }); else if (t < z0) reachDoor(m, t, eio(prog(t, a, z0 - .05)), 'smug', AT); else m.pose({ mood: 'happy', armL: [.3, .12], armR: m.userData.ar || AT, head: [.1, .15, 0], look: [.3, -.3], blink: blinkAt(t) });
    tp.userData.keep(); const tip = wpos(tp, 0, tp.userData.tip[1], 0); zt.position.set(tip[0] + .2, tip[1] + .7, tip[2] + .3); zt.visible = t > .1 && t < a + .2;
    b.set(tip, KNOB, t, t > z0 && t < z0 + .22, .55); sk.position.set(tip[0], tip[1] + .4, tip[2] + .4); sk.rotation.y = t * 7; sk.visible = t > z0 + .1;
    stampIn(pr, t, d * .78);
    camTo(w, CTA, CTB, LTA, LTB, eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .56, 'NO OUCH!', 1560, GREEN, 140); } };
};

// 80,000 taps in one month
F.I = () => {
  const w = world(0xcfe3f0, { floor: 0xefe6d2, env: .85, sun: 2.2, sh: 30, far: 140 }); const cols = 36, rows = 34, n = cols * rows;
  const kg = new THREE.CylinderGeometry(.06, .05, .8, 8); kg.translate(0, .55, 0); const gg = new THREE.BoxGeometry(.3, .4, .18); gg.translate(0, .2, 0);
  const km = new THREE.InstancedMesh(kg, M(0xc9ced8, .25, .7), n); km.frustumCulled = false; w.scene.add(km);
  const gm = new THREE.InstancedMesh(gg, new THREE.MeshStandardMaterial({ roughness: .5 }), n); gm.castShadow = true; gm.frustumCulled = false; w.scene.add(gm);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24 + c * 1.35, -58 + r * 1.65]);
  const col = new THREE.Color(), GC = [0xe4572e, 0x2e86ff, 0x2fa36b, 0xf5b700, 0x7b5fc7, 0x14213d]; for (let i = 0; i < n; i++) { col.setHex(GC[i % 6]); gm.setColorAt(i, col); }
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 TAPS', 4.6, 1, { bg: CREAM }); place(cnt, 0, 7.8, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(km, i, x, 0, z, s * 1.4); setI(gm, i, x, 0, z, s * 1.4); }); doneI(km); doneI(gm);
    cnt.userData.set((Math.round(Math.min(80000, k * 80000 / n) / 10) * 10).toLocaleString('en-US') + ' TAPS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the Marble Street winter dance
function fest11(w, txt = 'SCHOOL BREAKFAST') { bunting(w, -7, 7, 8.6, .3); const bn = label(txt, 5.6, 1.0, { bg: BLUE, fg: '#fff' }); place(bn, 0, 7.4, -.6, w.scene); return bn; }
function hall30(w) { const dp = [-1.4, 1.4].map(x => { const d = doorP(0xe4572e); place(d, x, 0, -2.6, w.scene); return d; }); return dp; }
F.J = () => {
  const w = win30({ signs: TAG30 }); const bn = fest11(w, 'WINTER DANCE'); hall30(w);
  const ps = [-4.6, -3.3, 3.3, 4.6].map((x, i) => { const p = townsperson(i + 2, { top: COATS[(i + 1) % 8] }); place(p, x, 0, -1.2 - (i % 2) * .5, w.scene); return p; });
  const m = MS(); place(m, 0, 0, .3, w.scene);
  return { w, update(t, d) { tickW(w, t); stampIn(bn, t, .05);
    ps.forEach((p, i) => p.pose({ mood: 'happy', armL: [2.2, .4 + Math.sin(t * 8 + i) * .3], armR: [2.2, .4 - Math.sin(t * 8 + i) * .3], tilt: Math.sin(t * 6 + i) * .1, lift: Math.abs(Math.sin(t * 7 + i)) * .18, blink: blinkAt(t + i) }));
    cheer(m, t); camTo(w, [0, 5.0, 18], [0, 5.0, 16.8], [0, 3.8, 0], [0, 3.8, 0], t / d); } };
};

// ten minutes before the doors opened, the taps slid down the drain; 400 guests, no taps
F.J2 = () => {
  const w = win30({ sh: 30 }); fest11(w, 'WINTER DANCE'); hall30(w);
  const gs = [-4.6, -3.4, 3.4, 4.6].map((x, i) => { const p = townsperson(i + 4, { top: COATS[(i + 3) % 8] }); place(p, x, 0, -1.4 - (i % 2) * .4, w.scene); return p; });
  const m = MS(); place(m, -2.6, 0, .1, w.scene); m.rotation.y = 1.2; const cr = tapCrate(.7); w.scene.add(cr); const dr = drainG(); place(dr, 1.6, .1, 1.05, w.scene); dr.scale.setScalar(1.3);
  const cd = label('DOORS IN 10:00', 3.6, .85, { bg: INK, fg: '#fff' }); place(cd, 1.2, 4.1, -1.0, w.scene);
  const lb = label('400 GUESTS', 2.8, .7, { bg: RED, fg: '#fff' }); place(lb, -2.0, 3.6, -.6, w.scene);
  return { w, update(t, d) { tickW(w, t); const sec = Math.max(0, 600 - Math.floor(t * 4)); cd.userData.set('DOORS IN ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'));
    const sl = d * .14, gone = d * .34; const walkT = Math.min(t, sl); m.position.x = -2.6 + walkT * 1.4; const x = m.position.x;
    if (t < sl) m.pose({ walk: t * 10, mood: 'happy', armL: [1.35, .1], armR: [1.35, .1], blink: blinkAt(t) }); else if (t < sl + .5) wobble(m, t); else m.pose({ mood: 'shock', armL: [1.4, .2], armR: [1.4, .2], head: [-.6, .2, 0], look: [.8, -.5], lean: .1, blink: 1 });
    const q = prog(t, sl, gone); if (t < sl) { cr.position.set(x + .6, 1.4, .9); cr.rotation.set(0, 1.2, 0); }
    else { cr.position.set(lerp(x + .6, 1.6, eio(q)), q < .7 ? lerp(1.4, .3, eo(q / .7)) : lerp(.3, -1.6, (q - .7) / .3), lerp(.9, 1.05, q)); cr.rotation.set(0, 1.2 + q * 4, q * .5); }
    cr.visible = t < gone; gs.forEach((p, i) => p.pose({ mood: t > gone ? 'sad' : 'stare', armL: [.3, .15], armR: [.3, .15], head: [0, .2, 0], look: [0, -.6], blink: blinkAt(t + i) }));
    wig(lb, t, d * .66, .9);
    camTo(w, [0, 4.6, 13.0], [.4, 5.2, 15.0], [0, 2.0, -.4], [.2, 2.8, -1.0], eio(t / d), t > gone && t < gone + .25 ? .05 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .36, 'GONE!', 1560, RED, 160); } };
};

// Marlo grabs his coin jar: one coin for every guest
F.K = () => {
  const w = win30({}); fest11(w, 'WINTER DANCE'); hall30(w); const m = MS(); place(m, -.4, 0, -.6, w.scene); m.rotation.y = .5;
  const cj = coinJar(1.0); hold(m, cj, .55, 1.0); const cn = coin(1.0); w.scene.add(cn);
  const gs = [1.6, 2.9, 4.2].map((x, i) => { const p = townsperson(i + 5, { top: COATS[(i + 5) % 8] }); place(p, x, 0, -.4 - (i % 2) * .3, w.scene); p.rotation.y = -1.4; return p; });
  const lb = label('1 COIN EACH', 2.8, .7, { bg: GOLD }); place(lb, 1.4, 4.8, -1.0, w.scene);
  return { w, update(t, d) { tickW(w, t); const a = d * .4, b2 = d * .65; popIn(lb, t, d * .5, .9);
    m.pose({ mood: t < a ? 'idea' : 'happy', armL: [1.25, .1], armR: t < a ? [1.25, -.1] : [lerp(1.25, 1.6, prog(t, a, b2)), -.4], head: [.2, .05, 0], blink: blinkAt(t) });
    const hp = handAt(m, 'R').toArray(), gp = handAt(gs[0], 'R').toArray(); const q = eio(prog(t, a, b2)); cn.position.set(lerp(hp[0], gp[0], q), lerp(hp[1] + .2, gp[1] + .2, q) + Math.sin(q * Math.PI) * .6, lerp(hp[2], gp[2], q)); cn.rotation.y = t * 8; cn.visible = t > a - .2;
    gs.forEach((p, i) => p.pose({ mood: i === 0 && t > b2 ? 'happy' : 'stare', armR: i === 0 ? [1.2, .1] : [.3, .12], armL: [.3, .12], head: [0, .05, 0], blink: blinkAt(t + i) }));
    camTo(w, [.8, 3.8, 11.0], [.9, 3.6, 10.0], [1.0, 2.4, -.6], [1.0, 2.4, -.6], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .12, 'COIN JAR!', 1560, '#c7512b', 130); } };
};

// tap the coin on the handle: click, not zap
F.K2 = () => {
  const w = win30({}); fest11(w, 'WINTER DANCE'); const X = [-2.1, 1.9];
  const ds = X.map((x, i) => { const dp = doorP(0xe4572e); place(dp, x, 0, -2.6, w.scene); const p = townsperson(i + 2, { top: COATS[(i + 6) % 8] }); place(p, x - .75, 0, -1.85, w.scene); p.rotation.y = 1.25;
    const knob = [x + .49, 1.3, -2.46]; const ar = aimArm(p, [knob[0] - .2, knob[1] + .05, knob[2] + .15]); const c = coin(.8); inHand(p, c, 'R', -.12, .12); const b = bolt(w, 4, 40 + i); return { dp, p, c, b, x, knob, ar }; });
  const tags = X.map(() => { const l = label('CLICK!', 1.4, .5, { bg: GOLD, rad: 20 }); w.scene.add(l); return l; });
  return { w, update(t, d) { tickW(w, t);
    ds.forEach(({ dp, p, c, b, x, knob, ar }, i) => { const a = d * (.1 + i * .22), k = eio(prog(t, a, a + .3)); const op = eo(prog(t, a + .55, a + 1.0)); dp.userData.door.rotation.y = -1.1 * op;
      p.pose({ mood: t > a + .3 ? 'happy' : 'stare', armL: [.3, .12], armR: [lerp(.3, ar[0], k), lerp(.12, ar[1], k)], head: [.1, .1, 0], look: [.3, -.2], blink: blinkAt(t + i) }); c.userData.keep();
      b.set(wpos(c, 0, 0, 0), knob, t, t > a + .3 && t < a + .42, .4);
      tags[i].position.set(x + .5, 3.5, -2.2); tags[i].visible = t > a + .3; tags[i].rotation.z = Math.sin(t * 20 + i) * .06; });
    camTo(w, [-.4, 3.8, 15.5], [-.4, 3.6, 14.2], [-.4, 2.0, -1.6], [-.4, 2.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .68, 'NOT ONE OUCH!', 1560, GREEN, 110); } };
};

// the Marble Tap: touch anything, the gold marble eats the zap
F.M = () => {
  const w = winter({ signs: [] }); const m = MS(); place(m, TX, 0, TZ, w.scene); m.rotation.y = MR;
  const tp = ztap(1.0, true); holdTap(m, tp); m.userData.ar = aimArm(m, KNOB, tp); const b = bolt(w, 5, 51); const ch = charges(w, 16, 9);
  const shine = new THREE.PointLight(0xffc23a, 0, 8); w.scene.add(shine);
  const tl = label('MARBLE TAP', 3.4, .8, { bg: GOLD }); place(tl, -.4, 4.5, -2.6, w.scene);
  return { w, update(t, d) { tickW(w, t); stampIn(tl, t, .08); const z0 = d * .45;
    if (t < z0) reachDoor(m, t, eio(prog(t, d * .15, z0 - .05)), 'smug', AT); else m.pose({ mood: 'happy', armL: [.3, .12], armR: m.userData.ar || AT, head: [.1, .15, 0], look: [.3, -.3], blink: blinkAt(t) });
    tp.userData.keep(); const tip = wpos(tp, 0, tp.userData.tip[1], 0); const gl = t > z0 ? .6 + .4 * Math.sin(t * 8) : .1; tp.userData.glow(gl);
    b.set(KNOB, tip, t, t > z0 && t < z0 + .3, .6); ch(t, [TX, 0, TZ], t < z0 ? .8 : Math.max(0, .8 - (t - z0) * 2));
    shine.position.set(tip[0], tip[1] + .2, tip[2] + .6); shine.intensity = t > z0 ? 30 * Math.exp(-(t - z0) * 2) + 8 : 0;
    camTo(w, CTA, CTB, LTA, LTB, eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .36, 'TAP!', 1560, INK, 150); if (t > d * .6) stamp2d(g, t, d * .62, 'ZAP EATEN!', 1560, GOLD, 120); } };
};

F.M2 = () => {
  const w = winter({ signs: TAG30, sh: 26 }); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$3', 2.2, 1.1, { bg: CREAM }), b = label('$12', 2.8, 1.3, { bg: GOLD }), fr = label('MARBLE TAP', 3.6, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.4, -.8, w.scene); place(b, 1.6, 6.4, -.7, w.scene); place(fr, 1.6, 5.25, -.7, w.scene);
  const gs = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: COATS[i] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [1.2, -.25], armR: [1.2, -.25] }); const q = ztap(.9, true); place(q, 0, .95, 1.0, p); return q; });
  return { w, update(t, d) { tickW(w, t); gs.forEach((q, i) => q.userData.glow(.4 + .4 * Math.sin(t * 6 + i))); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot door openers (N); they fill up with zap and zap everyone (N2)
function botScene(bad) {
  return () => {
    const w = win30({}); const RX = [-3.4, 0, 3.4];
    const ds = RX.map((x, i) => { const dp = doorP([0x2e86ff, 0x7b5fc7, 0x1f6f78][i]); place(dp, x, 0, -2.8, w.scene); const r = doorBot(); r.scale.setScalar(.8); place(r, x + 1.0, 0, -1.9, w.scene); r.rotation.y = -1.9;
      const p = townsperson(i + 4, { top: COATS[(i + 3) % 8] }); place(p, x - .6, 0, -.9, w.scene); p.rotation.y = .6; return { dp, r, p, b: bolt(w, 6, 60 + i), ch: charges(w, 12, 20 + i) }; });
    let m = null, pr = null, ph = null;
    if (!bad) { m = MS(); place(m, -5.6, 0, .6, w.scene); m.rotation.y = .9; pr = label('ROBOT DOOR OPENERS', 5.0, .8, { bg: RED, fg: '#fff' }); place(pr, 0, 5.8, -1.0, w.scene); ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, 0, 4.9, -.9, w.scene); }
    return { w, update(t, d) { tickW(w, t);
      ds.forEach(({ dp, r, p, b, ch }, i) => { r.userData.bad(bad); r.userData.arms.forEach((a, k) => { a.rotation.x = -1.3 + Math.sin(t * 9 + i + k) * .12; });
        dp.userData.door.rotation.y = bad ? -.3 - .2 * Math.abs(Math.sin(t * 5 + i)) : -1.1 * eo(prog(t, .2 + i * .2, .8 + i * .2));
        ch(t, [r.position.x, .2, r.position.z], bad ? 1 : 0);
        const tz = d * (.15 + i * .18), on = bad && t > tz && t < tz + .3; b.set(wpos(r, 0, 2.0, .3), handAt(p, 'L').toArray(), t, on, 1.2);
        if (bad && t > tz) zapJump(p, t, tz); else p.pose({ mood: bad ? 'stare' : 'happy', armL: [.3, .15], armR: [.3, .15], head: [0, .05, 0], blink: blinkAt(t + i) }); });
      if (!bad) { stampIn(pr, t, d * .05); popIn(ph, t, d * .4); m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.5, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); }
      const sh = bad && [.15, .33, .51].some(f => t > d * f && t < d * f + .25);
      camTo(w, [0, 4.4, 14.5], [0, 4.4, 13.5], [0, 2.2, -.8], [0, 2.2, -.8], t / d, sh ? .05 : 0, t); },
      overlay(g, t, d) { if (bad) { [.15, .33, .51].forEach(f => flash(g, t, d * f, '200,235,255', .4)); stamp2d(g, t, d * .74, 'ZAPPED!', 1560, BLUE, 140); } } };
  };
}
F.N = botScene(false);
F.N2 = botScene(true);

// MegaSock's own workers line up for Marlo's taps
F.O = () => {
  const w = winter({ signs: TAG30, ...DUSK }); doorLight(w); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const gt = ztap(1.0, true); hold(m, gt, 1.2, 1.0);
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickW(w, t); gt.userData.glow(.6); const q = eio(prog(t, 0, d * .7));
    ws.forEach((p, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2;
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', head: [0, .1, 0] }); else p.pose({ mood: 'sad', armL: [.9, .1], armR: [.9, .1], head: [0, .15, 0] }); });
    lb.position.set(ws[1].position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [1.2, -.25], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'ONE TAP PLEASE', 1560, INK, 96); } };
};

F.Q = () => {
  const w = winter({ signs: ALL12, sh: 40, far: 150 });
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14;
  for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [1.2, -.25], armR: [1.2, -.25] }); const q = ztap(.8, i % 2 === 0); if (i % 2 === 0) q.userData.glow(.5); place(q, 0, .95, 1.0, p); }
  const wl = label('WAITING LIST: 40,000 TAPS', 8.4, .9, { bg: GOLD }); place(wl, 13, 6.4, -.9, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// this morning: Marlo reaches for his front door again, Marble Tap in hand (R); tap (S), no zap (S2)
F.R = doorShot({ tap: 'gold', zap: null, reach: .55, signs: [], label: ['THIS MORNING', 2.8, CREAM], cam: [[3.0, 3.9, 10.0], [2.4, 3.6, 8.2]] });
F.S = () => {
  const w = win30({ signs: [] }); const m = MS(); place(m, TX, 0, TZ, w.scene); m.rotation.y = MR;
  const tp = ztap(1.0, true); holdTap(m, tp); m.userData.ar = aimArm(m, KNOB, tp); const b = bolt(w, 5, 71);
  const sk = [0, 1, 2, 3].map(() => { const s = sparkle(.4); w.scene.add(s); return s; });
  let sw = 1;
  return { w, update(t, d, P) { tickW(w, t); sw = P ? P('S2', 0) : d * .45;
    if (t < sw) reachDoor(m, t, eio(prog(t, 0, sw * .6)), 'stare', AT);
    else m.pose({ mood: 'happy', armL: [2.3, .5], armR: [1.35, -.35], head: [-.1, -.05, 0], lift: Math.abs(Math.sin((t - sw) * 7)) * .08, blink: blinkAt(t) });
    tp.userData.keep(); const tip = wpos(tp, 0, tp.userData.tip[1], 0); tp.userData.glow(t > sw * .7 ? .9 : .2);
    b.set(KNOB, tip, t, t > sw * .7 && t < sw * .7 + .2, .5);
    sk.forEach((s, i) => { s.rotation.y = t * 7; s.position.set(KNOB[0] + (i - 1.5) * .45, KNOB[1] + 1.0 + (i % 2) * .4, KNOB[2] + .8); wig(s, t, sw + i * .05, .6); if (t < sw) s.visible = false; });
    if (t < sw) camTo(w, [1.8, 2.2, -1.2], [1.6, 2.1, -1.6], [.2, 1.6, -3.6], [.2, 1.6, -3.6], eio(t / sw));
    else camTo(w, CTA, CTB, LTA, LTB, eio(prog(t, sw, d))); },
    overlay(g, t, d) { if (t < sw) stamp2d(g, t, sw * .72, 'TAP.', 1560, INK, 150); else stamp2d(g, t, sw + .03, 'NO ZAP!', 1560, GREEN, 150); } };
};

F.Z = recap(['STATIC ZAPS', 'ZAP TAP, $3', '$1,000,000'], ALL12);

// ================= EP31: the snowplow
// ---------- props: a city snowplow, shovels, the gold Marble Shovel (gold blade on a wheel), sidewalk snow, snow spray, robot shovelers
const TAG31 = ['', '', '', 'PLOW PALS', '', '', ''];
const ALL13 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'PLOW PALS', 'ZAP TAP', 'CRUNCH CUP', 'LACE LOCK'];
const PLOWC = 0xf59a23, SNOWW = 0xf7fbff, PLZ = 4.3;
const DRIVER = { top: 0xf59a23, pant: 0x2f3a55, skin: 0x8a5a35, hair: 0x1b1b1f, style: 'cap', shoe: 0x14213d, sockL: 0x14213d, sockR: 0x14213d };
// a shovel; origin at the grip, the shaft runs down -y (held in a hand it continues the arm). gold = the Marble Shovel
export function shovel(s = 1, gold = false) {
  const g = new THREE.Group(); const met = gold ? goldMat() : M(0x2e86ff, .4, .2);
  place(cyl(.05, .05, 1.75, M(gold ? 0x14213d : 0xc98f55, .6), 8), 0, -.87, 0, g); place(box(.38, .1, .1, C.ink, .03), 0, 0, 0, g);
  const bl = box(.8, .07, .62, met, .03); bl.rotation.x = -1.1; place(bl, 0, -1.86, .16, g);
  let mm = null; if (gold) { const wh = mesh(new THREE.TorusGeometry(.17, .055, 8, 18), M(C.ink, .5)); wh.rotation.y = Math.PI / 2; place(wh, 0, -2.02, -.12, g);
    mm = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: .12, metalness: .6, emissive: 0xffc400, emissiveIntensity: 0 }); place(mesh(new THREE.SphereGeometry(.12, 16, 12), mm), 0, -2.02, -.12, g); }
  g.userData.glow = k => { if (gold) { met.emissiveIntensity = k * .8; mm.emissiveIntensity = k * 2.2; } };
  g.scale.setScalar(s); return g;
}
const holdSh = (p, sh, side = 'R') => { place(sh, 0, .02, 0, p.userData.R['arm' + side].userData.hand); return sh; };
// standing shovel beside a person (blade on the ground)
const sideSh = (p, gold = true, x = .75) => { const q = shovel(1, gold); place(q, x, 2.15, .25, p); if (gold) q.userData.glow(.5); return q; };
// the city snowplow; travels toward +x, angled blade pushes snow to -z (onto the sidewalk)
export function plow() {
  const g = new THREE.Group(); const oc = M(PLOWC, .45, .1);
  place(box(4.0, 1.4, 2.3, oc, .14), -.4, 1.35, 0, g); place(box(1.9, 1.55, 2.2, oc, .18), 1.45, 2.75, 0, g); place(box(4.4, .3, 2.4, C.ink, .06), 0, .62, 0, g);
  const gl = M(0x9fd8ff, .05, .2); place(box(.06, .95, 1.8, gl, .02), 2.42, 2.9, 0, g); place(box(1.3, .8, .06, gl, .02), 1.45, 2.9, 1.11, g);
  [-1.4, 1.4].forEach(x => [-1, 1].forEach(z => { const wh = cyl(.62, .62, .42, M(0x23252e, .8), 24); wh.rotation.x = Math.PI / 2; place(wh, x, .62, z * 1.08, g); place(cyl(.3, .3, .44, M(0xc9ced8, .3, .5), 16).rotateX(Math.PI / 2), x, .62, z * 1.08, g); }));
  const bl = box(.28, 1.35, 3.6, M(0xe4572e, .4, .3), .06); bl.rotation.y = .45; place(bl, 3.2, .78, 0, g); place(box(1.0, .22, .22, C.ink, .05), 2.6, .9, 0, g);
  const lm = new THREE.MeshBasicMaterial({ color: 0xffa31a, toneMapped: false }); place(mesh(new THREE.SphereGeometry(.2, 12, 8), lm, false), 1.45, 3.65, 0, g); place(box(.9, .12, .5, C.ink, .03), 1.45, 3.55, 0, g);
  const pl = new THREE.PointLight(0xffa31a, 0, 9); place(pl, 1.45, 4.0, .5, g);
  const lb = label('CITY PLOW', 2.2, .55, { bg: CREAM, rad: 14 }); place(lb, -.4, 1.45, 1.16, g);
  const dv = person(DRIVER); dv.scale.setScalar(.55); place(dv, 1.4, 1.75, 0, g); dv.rotation.y = 1.2;
  g.userData = { dv, blink: (t, on = true) => { const f = on && Math.sin(t * 14) > 0; lm.color.set(f ? 0xffa31a : 0x7a4a10); pl.intensity = f ? 22 : 0; } };
  return g;
}
const bladeAt = p => [p.position.x + 3.3, .9, p.position.z - .6];
// sidewalk snow in 1-unit columns; set(x, k) sets the height (0..1) of the columns over x (a 1.8 path)
function walkSnow(w, h = .42, x0 = -24, x1 = 24) {
  const mat = M(SNOWW, .9); const cols = []; for (let x = x0; x <= x1; x += 1) { const b = box(1.02, h, 5.0, mat, .08); place(b, x, h / 2, -1.45, w.scene); cols.push(b); }
  const put = (b, k) => { const q = Math.max(.03, k); b.scale.y = q; b.position.y = h * q / 2; };
  return { cols, set(x, k, half = .9) { cols.forEach(b => { if (Math.abs(b.position.x - x) <= half) put(b, k); }); }, setI(i, k) { put(cols[i], k); } };
}
// snow thrown from a source toward -z (dir) in a stream; f(t, src, on)
function spray(w, n = 80, seed = 5, rs = .16) {
  const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(rs, 8, 6), M(SNOWW, .9), n); m.frustumCulled = false; m.castShadow = true; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([r(), (r() - .5) * 1.4, 2.2 + r() * 3, 3 + r() * 4, .6 + r() * .9]);
  return (t, src, on = true, dir = -1, reach = 1) => { D.forEach((p, i) => { if (!on || !src) { setI(m, i, 0, -9, 0, .001); return; } const T = ((t * 1.7 + p[0]) % 1) * .85;
    const y = src[1] + p[2] * T - 7 * T * T; if (y < .12) { setI(m, i, 0, -9, 0, .001); return; } setI(m, i, src[0] + p[1] + (src[3] || 0) * T, y, src[2] + dir * p[3] * T * reach, p[4]); }); doneI(m); };
}
// digging: shovel scoops and tosses (k = speed)
const dig = (m, t, mood = 'stare', k = 1, o = 0) => { const s = Math.sin(t * 7 * k + o); m.pose({ mood, armL: [.55 + s * .35, .12], armR: [.55 + s * .35, -.12], lean: .2 + s * .08, head: [0, .3, 0], look: [0, -.8], blink: blinkAt(t + o) }); };
const pushSh = (m, t, mood = 'happy', k = 9) => m.pose({ walk: t * k, mood, armL: [.62, .1], armR: [.62, -.1], lean: .12, head: [0, .12, 0], blink: blinkAt(t) });
function snowBlock(s = 1) { return box(1.0 * s, 1.0 * s, .8 * s, M(SNOWW, .85), .1); }
function sblower() { const g = new THREE.Group(); place(box(1.4, .9, 1.0, M(0xe4572e, .4, .2), .14), 0, .65, 0, g); place(box(1.5, .7, .4, M(0x3a3a48, .5, .4), .1), 0, .45, .62, g);
  const ch = cyl(.16, .2, 1.1, M(0xe4572e, .4, .2), 14); ch.rotation.x = -.5; place(ch, .3, 1.5, .2, g); [-.55, .55].forEach(x => { const h = cyl(.05, .05, 1.6, M(C.ink, .4), 8); h.rotation.x = .9; place(h, x, 1.5, -.9, g); });
  [-.6, .6].forEach(x => { const wh = cyl(.3, .3, .2, M(0x23252e, .8), 16); wh.rotation.z = Math.PI / 2; place(wh, x, .3, -.2, g); });
  const ice = mesh(new THREE.BoxGeometry(1.7, 1.3, 1.5), new THREE.MeshStandardMaterial({ color: 0xcfefff, roughness: .05, metalness: .1, transparent: true, opacity: 0 }), false); place(ice, 0, .75, .1, g);
  const icic = [...Array(6)].map((_, i) => { const c = mesh(new THREE.ConeGeometry(.07, .4, 6), new THREE.MeshStandardMaterial({ color: 0xdff3ff, roughness: .05, transparent: true, opacity: .9 }), false); c.rotation.x = Math.PI; place(c, -.6 + i * .24, .0, .85, g); c.visible = false; return c; });
  g.userData.freeze = k => { ice.material.opacity = .55 * k; icic.forEach(c => { c.visible = k > .3; c.scale.setScalar(Math.max(.01, k)); }); }; return g; }
function shoveBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -.9; }); const sh = shovel(1.0); place(sh, 0, -.7, 0, r.userData.arms[1]); r.userData.sh = sh; return r; }
// a snow mound that grows over a buried person; k 0..1
function mound(s = 1) { const g = new THREE.Group(); const a = sph(1, M(SNOWW, .9)); a.scale.set(1.1, 1.3, .9); place(a, 0, 0, 0, g); const b = sph(.6, M(SNOWW, .9)); place(b, .5, .7, .2, g); g.scale.setScalar(.001); g.userData.set = k => { g.visible = k > .01; g.scale.setScalar(Math.max(.001, k * s)); }; return g; }
const w31 = (o = {}) => winter({ signs: [], ...o });
const tick31 = (w, t, sn) => { tickW(w, t); };

function marble13(second, hitF = .44) {
  return () => {
    const w = winter({ signs: second ? TAG31 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = shovel(1.15, second); place(pr, -1.8, second ? 3.4 : 3.3, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickW(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = t * 1.6; pr.rotation.z = .25; pr.userData.glow(second ? .4 + .3 * Math.sin(t * 6) : 0);
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble13(false, .5); F.L = marble13(true, .6);

// ================= SCENES (EP31)
// Marlo shovels his path, then the plow passes and buries it again (A, B); the snow wall (C)
function plowShot(o = {}) {
  return () => {
    const w = w31({ signs: o.signs ?? [] }); const ws = walkSnow(w); const m = MS(); place(m, .35, 0, o.mz ?? -.6, w.scene); m.rotation.y = o.mr ?? .5;
    const sh = shovel(1.0); holdSh(m, sh); const pl = plow(); place(pl, -30, 0, PLZ, w.scene); const sp = spray(w, 90, o.seed ?? 5); const mo = mound(.9); place(mo, .35, 0, (o.mz ?? -.6) + .1, w.scene);
    const lb = o.label ? label(o.label[0], o.label[1], .7, { bg: o.label[2] ?? CREAM }) : null; if (lb) { place(lb, o.lpos?.[0] ?? .2, o.lpos?.[1] ?? 5.0, o.lpos?.[2] ?? -2.4, w.scene); lb.rotation.y = o.lrot ?? 0; }
    const wall = o.wall ? [-1.6, -.55, .5, 1.55].map((x, i) => { const b = snowBlock(.95); place(b, x, .5, .9, w.scene); b.userData.p0 = [x, .5, .9]; return b; }) : null;
    const PX = o.px ?? [-15, 13];
    return { w, update(t, d) { tickW(w, t); if (lb) popIn(lb, t, .05, .9);
      const c0 = (o.clear ?? .42) * d, pa = (o.plow ?? .45) * d, pb = pa + (o.pdur ?? 1.1); const k = 1 - eio(prog(t, 0, c0));
      const px = lerp(PX[0], PX[1], prog(t, pa, pb)); pl.position.x = px; pl.userData.blink(t); const bx = px + 3.3; if (!o.wall) mo.userData.set(prog(bx, 0, 3) * .8);
      const refill = prog(bx, -1.2, 2.2); ws.set(0, Math.max(o.wall ? 0 : k, o.wall ? 0 : refill), .9); if (o.wall) ws.set(0, 0, .9);
      sp(t, [bx, 1.0, PLZ - .9, 1.5], bx > -6 && bx < 7, -1, o.wall ? .55 : 1);
      if (wall) wall.forEach((b, i) => { const hitT = pa + (b.userData.p0[0] - 3.3 - PX[0]) / (PX[1] - PX[0]) * (pb - pa); const q = clamp((t - hitT) / .7); const [x0, y0, z0] = b.userData.p0;
        if (t < c0) { b.scale.setScalar(Math.max(.001, eo(prog(t, i * .18, i * .18 + .3)))); b.position.set(x0, y0, z0); }
        else if (q <= 0) { b.scale.setScalar(1); b.position.set(x0, y0, z0); } else { b.position.set(x0 + q * 2.4, y0 + 3.2 * q - 5 * q * q, z0 - q * 3.4); b.rotation.set(q * 3, q * 2, 0); b.scale.setScalar(Math.max(.001, 1 - q * .6)); } });
      const hitM = bx > -1 && t > pa;
      if (t < c0) { if (o.wall) m.pose({ mood: 'smug', armL: [1.1 + Math.sin(t * 10) * .2, .1], armR: [.5, -.1], lean: .1, head: [0, .2, 0], blink: blinkAt(t) }); else dig(m, t, o.mood ?? 'stare', 1.1); }
      else if (!hitM) m.pose({ mood: 'smug', armL: [.3, .12], armR: [.45, -.1], head: [.4, -.05, 0], look: [.6, 0], blink: blinkAt(t) });
      else { const q = t - (pa + (-1 - 3.3 - PX[0]) / (PX[1] - PX[0]) * (pb - pa)); m.pose({ mood: 'shock', armL: [2.4 + Math.sin(t * 30) * .15, .9], armR: [1.6, .5], lean: -.1, lift: Math.max(0, Math.sin(clamp(q / .35) * Math.PI)) * .3, head: [.3, -.1, 0], blink: 1 }); }
      const sh0 = hitM && t < pa + (pb - pa) * .75 ? .035 : 0;
      camTo(w, o.cam?.[0] ?? [8.5, 6.6, 15.0], o.cam?.[1] ?? [7.6, 6.2, 13.8], o.look?.[0] ?? [.6, 1.5, -.2], o.look?.[1] ?? [.6, 1.5, -.2], eio(t / d), sh0, t); },
      overlay(g, t, d) { if (o.stamps) o.stamps(g, t, d); } };
  };
}
F.A = plowShot({ clear: .38, plow: .4, pdur: 1.6, px: [-24, 9], mr: 1.1, cam: [[19, 6.2, 3.4], [17, 5.8, 3.2]], look: [[0, 1.7, 1.2], [0, 1.7, 1.2]], label: ['1 HOUR', 2.0, CREAM], lpos: [0, 4.9, -1.4], lrot: 1.27, stamps: (g, t, d) => stamp2d(g, t, d * .74, 'BURIED!', 1560, BLUE, 160) });

// coin rain: shovels and gold Marble Shovels
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const c = shovel(1.3, i % 2 === 1); if (i % 2) c.userData.glow(.5); c.rotation.set(0, i - 1.5, (i - 1.5) * .25); place(c, x, 2.9, z, w.scene); });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = shovel(.8, i % 2 === 0); q.userData.glow(.6); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.9, 5.2 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .3, t * 1.5, Math.cos(t * 2 + i) * .3 + .4); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

F.B = plowShot({ clear: .22, plow: .26, pdur: 1.5, px: [-24, 16], seed: 8, mood: 'sad', mr: -1.1, cam: [[-19, 6.2, 3.4], [-17, 5.8, 3.2]], look: [[0, 1.7, 1.2], [0, 1.7, 1.2]], stamps: (g, t, d) => { stamp2d(g, t, d * .44, 'WHOOSH!', 1560, INK, 140); } });
F.C = plowShot({ wall: true, clear: .36, plow: .4, pdur: 1.3, px: [-11, 11], seed: 9, label: ['SNOW WALL', 2.6, CREAM], cam: [[1.0, 7.6, 17.5], [1.0, 7.2, 16.0]], look: [[.4, 1.4, .4], [.4, 1.4, .4]], stamps: (g, t, d) => stamp2d(g, t, d * .78, 'FLAT!', 1560, RED, 160) });

// a snow blower, $300: frozen in five minutes
F.D = () => {
  const w = w31({}); const ws = walkSnow(w); const m = MS(); place(m, 0, 0, -2.2, w.scene); const bw = sblower(); place(bw, 0, 0, -.6, w.scene);
  const lb = label('SNOW BLOWER $300', 3.4, .7, { bg: CREAM }); place(lb, 0, 4.9, -2.4, w.scene); const sp = spray(w, 40, 12, .12);
  const ck = label('5:00', 1.6, .7, { bg: INK, fg: '#fff' }); place(ck, 1.6, 4.3, -1.4, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(lb, t, .05, .9); const fz = d * .6, k = eo(prog(t, fz, fz + .4)); bw.userData.freeze(k);
    const mv = Math.min(t, fz) * .5; bw.position.z = -.6 + mv; m.position.z = -2.2 + mv; ws.set(0, 1 - prog(t, .1, fz) * .8, .9);
    const s = Math.max(0, 300 - Math.floor(t / fz * 300)); ck.userData.set('0:' + String(Math.floor(s / 60 * 0 + Math.min(59, Math.floor((fz - Math.min(t, fz)) * 20)))).padStart(2, '0')); popIn(ck, t, d * .2, .9);
    sp(t, [bw.position.x + .3, 2.0, bw.position.z + .4, -1.2], t < fz, 1, .6);
    if (t < fz) m.pose({ walk: t * 8, mood: 'happy', armL: [1.0, .05], armR: [1.0, -.05], lean: .08, head: [0, .1, 0], blink: blinkAt(t) });
    else m.pose({ mood: 'shock', armL: [1.0 + Math.sin(t * 20) * .1, .05], armR: [1.0 - Math.sin(t * 20) * .1, -.05], lean: -.05, tilt: Math.sin(t * 18) * .03, head: [0, .2, 0], look: [0, -.6], blink: 1 });
    camTo(w, [6.0, 5.2, 12.0], [5.2, 4.8, 10.8], [0, 1.5, -1.0], [0, 1.5, -.8], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .55) stamp2d(g, t, d * .14, '-$300', 1520, RED, 150); stamp2d(g, t, d * .64, 'FROZEN!', 1560, BLUE, 150); frosty(g, .18 * prog(t, d * .6, d * .8)); } };
};

// the whole street digging out, twice
F.E = () => {
  const w = w31({ far: 160 }); const ws = walkSnow(w); const D = [-4.4, -2.2, 2.2, 4.4];
  const ps = D.map((k, i) => { const p = townsperson(i + 2, { top: COATS[(i + 2) % 8] }); place(p, k + .3, 0, -.8 - (i % 2) * .5, w.scene); p.rotation.y = .3; holdSh(p, shovel(1)); return p; });
  const m = MS(); place(m, 0, 0, -.4, w.scene); const pl = plow(); place(pl, -30, 0, PLZ, w.scene); const sp = spray(w, 110, 21);
  const tw = label('TWICE!', 2.2, .7, { bg: RED, fg: '#fff' }); place(tw, 0, 5.4, -2.0, w.scene);
  return { w, update(t, d) { tickW(w, t); const c0 = d * .3, pa = d * .32, pb = d * .92; const px = lerp(-14, 12, prog(t, pa, pb)); pl.position.x = px; pl.userData.blink(t); const bx = px + 3.3;
    ps.forEach((p, i) => { const x = D[i]; const buried = bx > x - 1; ws.set(x, buried ? prog(bx, x - 1, x + 2) : 1 - eio(prog(t, 0, c0)), .6);
      if (!buried) dig(p, t, 'stare', 1.1, i); else p.pose({ mood: 'shock', armL: [2.4, .9], armR: [1.6, .5], lean: -.1, blink: 1 }); });
    ws.set(0, 0, .9); sp(t, [bx, 1.0, PLZ - .9, 1.5], true, -1, 1);
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', head: [Math.sin(t * 3.4) * .7, -.05, 0], look: [Math.sin(t * 3.4), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); stampIn(tw, t, d * .7);
    camTo(w, [0, 7.0, 21.0], [0, 8.0, 25.0], [0, 1.8, -1.0], [0, 2.0, -1.2], eio(t / d)); } };
};

// everyone late for work
F.E2 = () => {
  const w = w31({ sh: 30 }); const ws = walkSnow(w); const ck = label('9:47', 2.0, .9, { bg: INK, fg: '#fff' }); place(ck, 0, 5.2, -2.2, w.scene);
  const ps = [0, 1, 2, 3].map(i => { const p = townsperson(i + 3, { top: COATS[(i + 4) % 8] }); w.scene.add(p); const bc = box(.6, .45, .18, M(0x5a4a3a, .6), .05); inHand(p, bc, 'R', -.2, .05); p.userData.bc = bc; return p; });
  return { w, update(t, d) { tickW(w, t); stampIn(ck, t, .05); ck.userData.set('9:' + String(47 + Math.floor(t * 3)).padStart(2, '0'));
    ps.forEach((p, i) => { const x = lerp(-9 - i * 2.6, 9 - i * 2.6, t / d); p.position.set(x, .38, -.4 + (i % 2) * .7); p.rotation.y = 1.57; p.pose({ walk: t * 15 + i, mood: 'shock', lean: .2, head: [0, -.1, 0], blink: blinkAt(t + i) }); p.userData.bc.userData.keep(); });
    camTo(w, [0, 4.8, 17.0], [0, 4.6, 16.0], [0, 2.4, -.8], [0, 2.4, -.8], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'LATE!', 1560, RED, 160); } };
};

// the plow always comes at six: shovel after it, not before
F.G = () => {
  const w = w31({}); const ws = walkSnow(w); const m = MS(); place(m, -1.6, 0, -1.6, w.scene); m.rotation.y = .4; const sh = shovel(1.0); holdSh(m, sh);
  const pl = plow(); place(pl, -30, 0, PLZ, w.scene); const sp = spray(w, 90, 31);
  const a = label('PLOW: 6:00 AM', 3.2, .7, { bg: INK, fg: '#fff' }), b = label('BEFORE = BURIED', 3.4, .62, { bg: RED, fg: '#fff' }), c = label('AFTER = DONE', 3.0, .62, { bg: GREEN, fg: '#fff' });
  place(a, 0, 5.6, -2.4, w.scene); place(b, 0, 4.8, -2.3, w.scene); place(c, 0, 4.8, -2.2, w.scene);
  return { w, update(t, d) { tickW(w, t); const s1 = d * .36, pa = d * .2, pb = d * .55, s2 = d * .62; stampIn(a, t, .04); stampIn(b, t, s1 - .5); b.visible = b.visible && t < s2; stampIn(c, t, s2);
    const px = lerp(-11, 9, prog(t, pa, pb)); pl.position.x = px; pl.userData.blink(t); const bx = px + 3.3; sp(t, [bx, 1.0, PLZ - .9, 1.5], bx > -7 && bx < 9, -1, 1);
    const dk = t < s2 ? 1 : 1 - eio(prog(t, s2, d * .95)); ws.set(0, dk, .9);
    if (t < s2) m.pose({ mood: t < s1 ? 'stare' : 'idea', armL: [.3, .12], armR: [.45, -.1], head: [.5, 0, 0], look: [.6, 0], blink: blinkAt(t) }); else dig(m, t, 'happy', 1.4);
    camTo(w, [1.2, 6.4, 16.5], [1.0, 6.0, 15.2], [0, 2.0, -.6], [0, 2.0, -.6], eio(t / d)); } };
};

// Plow Pals: kids shovel right after the plow, $5 a door
F.H = () => {
  const w = winter({ signs: TAG31 }); const sg = w.houses[3].userData.sign; const ws = walkSnow(w); const X = [-6.55, 0, 6.55];
  const ks = X.map((x, i) => { const p = kid(i + 2); place(p, x + .9, 0, -2.0, w.scene); holdSh(p, shovel(1)); return p; });
  const m = MS(); place(m, -2.6, 0, -.2, w.scene); m.rotation.y = .6; const pl = plow(); place(pl, -30, 0, PLZ, w.scene); const sp = spray(w, 100, 41);
  const pr = label('$5 / DOOR', 2.6, .8, { bg: GOLD }); place(pr, 1.2, 3.7, -1.9, w.scene); pr.rotation.z = -.04;
  return { w, update(t, d) { tickW(w, t); stampIn(sg, t, d * .02); const pa = d * .06, pb = d * .5; const px = lerp(-12, 10, prog(t, pa, pb)); pl.position.x = px; pl.userData.blink(t); const bx = px + 3.3;
    sp(t, [bx, 1.0, PLZ - .9, 1.5], bx > -10 && bx < 10, -1, 1);
    ks.forEach((p, i) => { const x = X[i]; const hit = pa + (x + 12 - 3.3) / 22 * (pb - pa); const go = hit + .35; const k = t < hit ? 1 : (t < go ? prog(bx, x - 1, x + 2) : 1 - eio(prog(t, go, go + 1.3))); ws.set(x, k, .9);
      if (t < go) p.pose({ mood: 'stare', armL: [.3, .12], armR: [.45, -.1], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t + i) }); else dig(p, t, 'happy', 1.6, i); });
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [1.2, -.25], head: [.3, -.05, 0], blink: blinkAt(t) }); stampIn(pr, t, d * .74);
    camTo(w, [0, 6.2, 17.5], [0, 5.8, 16.0], [0, 2.0, -.8], [0, 2.0, -.8], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'RIGHT AFTER!', 1560, GREEN, 120); } };
};

// 80,000 doors in one month
F.I = () => {
  const w = world(0xcfe3f0, { floor: 0xefe6d2, env: .85, sun: 2.2, sh: 30, far: 140 }); const cols = 30, rows = 30, n = cols * rows;
  const dg = new THREE.BoxGeometry(.9, 1.5, .14); dg.translate(0, .75, 0); const kg = new THREE.SphereGeometry(.07, 8, 6); kg.translate(.28, .75, .09);
  const dm = new THREE.InstancedMesh(dg, new THREE.MeshStandardMaterial({ roughness: .5 }), n); dm.castShadow = true; dm.frustumCulled = false; w.scene.add(dm);
  const km = new THREE.InstancedMesh(kg, M(C.gold, .2, .6), n); km.frustumCulled = false; w.scene.add(km);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24 + c * 1.6, -58 + r * 1.9]);
  const col = new THREE.Color(), GC = [0xe4572e, 0x2e86ff, 0x2fa36b, 0xf5b700, 0x7b5fc7, 0x14213d]; for (let i = 0; i < n; i++) { col.setHex(GC[i % 6]); dm.setColorAt(i, col); }
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 DOORS', 4.6, 1, { bg: CREAM }); place(cnt, 0, 7.8, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene); const sh = shovel(1); holdSh(m, sh);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(dm, i, x, 0, z, s * 1.2); setI(km, i, x, 0, z, s * 1.2); }); doneI(dm); doneI(km);
    cnt.userData.set((Math.round(Math.min(80000, k * 80000 / n) / 10) * 10).toLocaleString('en-US') + ' DOORS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the biggest blizzard in fifty years
F.J = () => {
  const w = winter({ signs: TAG31, ...STORM, far: 70 }); const ws = walkSnow(w); const sn2 = snow(w, 260, 9); const wf = windFx(w, 60, 6, 0, .6, 8);
  const bn = label('BLIZZARD', 4.4, 1.1, { bg: BLUE, fg: '#fff' }); place(bn, 0, 6.0, -1.6, w.scene);
  const m = MS(); place(m, 0, 0, -.2, w.scene); const sh = shovel(1); holdSh(m, sh);
  const ps = [-3.6, 3.6].map((x, i) => { const p = townsperson(i + 5, { top: COATS[(i + 2) % 8] }); place(p, x, 0, -.8, w.scene); return p; });
  return { w, update(t, d) { tickW(w, t); sn2(t * 3); wf(t, 1); stampIn(bn, t, .05); ws.set(0, .6 + t / d * .4, 30);
    m.pose({ mood: 'shock', armL: [.4, .2], armR: [.5, -.1], lean: .22, tilt: Math.sin(t * 7) * .05, head: [0, .2, 0], blink: 1 }); m.position.x = -Math.sin(t * 2) * .1;
    ps.forEach((p, i) => { p.pose({ walk: t * 12 + i, mood: 'sad', armL: [2.5, .3], armR: [2.5, -.3], lean: .25, head: [0, .2, 0] }); p.position.x = (i ? 3.6 : -3.6) + t * (i ? 1.2 : 1.2); p.rotation.y = 1.57; });
    camTo(w, [0, 4.8, 15.5], [0, 4.6, 14.5], [0, 2.8, -1], [0, 2.8, -1], t / d, .012, t); } };
};

// at midnight the plow broke down: three feet of snow, nobody could get out
F.J2 = () => {
  const w = winter({ signs: TAG31, ...NIGHT, far: 90 }); lights(w, [1, 2, 3, 4, 5]).forEach(g => g.visible = true); moon(w, 6, 13);
  const deep = box(70, 1, 22, M(SNOWW, .9), .1); place(deep, 0, 0, 5, w.scene); const pl = plow(); place(pl, -4, 0, PLZ, w.scene); const sm = smokeFx(w, 14, 3);
  const ps = [-1, 0, 1].map((k, i) => { const p = i === 1 ? MS() : townsperson(i + 3, { top: COATS[i + 2] }); place(p, k * 6.55, 0, -3.2, w.scene); return p; });
  const ft = label('3 FEET', 2.2, .8, { bg: CREAM }); place(ft, 4.2, 4.6, -.4, w.scene); const br = label('BROKE DOWN', 2.8, .6, { bg: RED, fg: '#fff' }); place(br, -4, 5.0, PLZ, w.scene);
  return { w, update(t, d) { tickW(w, t); const bd = d * .18, k = eio(prog(t, d * .25, d * .75)); const h = lerp(.35, 1.7, k); deep.scale.y = h; deep.position.y = h / 2;
    pl.userData.blink(t, t < bd); const st = t > bd; pl.position.x = -4 + Math.min(t, bd) * 2; pl.rotation.z = st ? Math.sin(t * 30) * .006 : 0; sm(t, st ? [wpos(pl, -1.6, 2.4, 0)] : HIDE, .7);
    popIn(br, t, bd + .1, .9); popIn(ft, t, d * .6, .9);
    ps.forEach((p, i) => p.pose({ mood: 'shock', armL: [2.2 + Math.sin(t * 9 + i) * .2, .6], armR: [2.2 - Math.sin(t * 9 + i) * .2, .6], head: [0, -.05, 0], blink: blinkAt(t + i) }));
    camTo(w, [1.0, 6.5, 17], [1.0, 7.2, 19.5], [0, 2.0, -.5], [0, 2.4, -1], eio(t / d), st && t < bd + .3 ? .04 : 0, t); },
    overlay(g, t, d) { tint(g, .15); stamp2d(g, t, d * .2, 'CLUNK!', 1560, RED, 130); } };
};

// Marlo wakes every kid on the street: shovels up
F.K = () => {
  const w = winter({ signs: TAG31, ...NIGHT, far: 90 }); lights(w, [1, 2, 3, 4, 5]).forEach(g => g.visible = true);
  const deep = box(70, 1.2, 26, M(SNOWW, .9), .1); place(deep, 0, .6, 3, w.scene);
  const m = MS(); place(m, 0, 1.2, .2, w.scene); const mp = { userData: { keep() {} } };
  const ks = [-3.4, -2.2, 2.2, 3.4].map((x, i) => { const p = kid(i + 1); place(p, x, 1.2, -.4 - (i % 2) * .5, w.scene); holdSh(p, shovel(1)); return p; });
  return { w, update(t, d) { tickW(w, t); const a = d * .35;
    m.pose({ mood: t < a ? 'idea' : 'happy', armL: t < a ? [.3, .12] : [2.6, .3], armR: [2.6 + Math.sin(t * 10) * .2, -.4], head: [0, -.05, 0], blink: blinkAt(t) }); mp.userData.keep();
    ks.forEach((p, i) => { const q = eo(prog(t, a + i * .12, a + i * .12 + .35)); p.position.y = 1.2 - 1.6 * (1 - q); p.visible = q > 0; p.pose({ mood: 'happy', armL: [2.6, .3], armR: [2.8, -.2], lift: Math.abs(Math.sin(t * 7 + i)) * .15, blink: blinkAt(t + i) }); });
    camTo(w, [0, 6.0, 17.5], [0, 5.8, 16.5], [0, 3.2, -.5], [0, 3.2, -.5], eio(t / d)); },
    overlay(g, t, d) { tint(g, .12); stamp2d(g, t, d * .55, 'SHOVELS UP!', 1560, GOLD, 120); } };
};

// one long path, door to door, all night
F.K2 = () => {
  const w = winter({ signs: TAG31, bg: 0x4a5d94, sun: 1.4, env: .62, far: 90 }); lights(w, [1, 2, 3, 4, 5]).forEach(g => g.visible = true);
  const ws = walkSnow(w, 1.4, -22, 22); place(box(70, 1.4, 20, M(SNOWW, .9), .1), 0, .7, 11, w.scene);
  const ks = [0, 1, 2, 3, 4].map(i => { const p = i === 2 ? MS() : kid(i + 2); w.scene.add(p); holdSh(p, shovel(1)); return p; }); const sp = spray(w, 50, 51, .12);
  return { w, update(t, d) { tickW(w, t); const fx = lerp(-14, 10, t / d);
    ws.cols.forEach((b, i) => { const x = b.position.x; const k = x < fx ? 0 : 1; const q = Math.max(.03, x < fx - 1 ? 0 : (x < fx ? (fx - x) < 1 ? 1 - (fx - x) : 0 : 1)); const z = x < fx ? .03 : 1; b.scale.y = z; b.position.y = 1.4 * z / 2; });
    ks.forEach((p, i) => { const x = fx - 1 - i * 1.6; p.position.set(x, 0, -1.4 + (i % 2 ? .6 : -.4)); p.rotation.y = 1.3; dig(p, t, 'happy', 1.6, i); });
    sp(t, [fx, 1.4, -1.2, .6], true, 1, .4);
    camTo(w, [fx - 1.5, 7.6, 15.0], [fx - 1.5, 7.6, 15.0], [fx - 3.2, 1.6, -1.4], [fx - 3.2, 1.6, -1.4], 0); },
    overlay(g, t, d) { tint(g, .06); stamp2d(g, t, d * .6, 'DOOR TO DOOR!', 1560, GREEN, 110); } };
};

// the Marble Shovel: a gold blade on a wheel, push never lift
F.M = () => {
  const w = winter({ signs: [] }); const ws = walkSnow(w); const m = MS(); w.scene.add(m); const sh = shovel(1.0, true); holdSh(m, sh); const sp = spray(w, 40, 61, .12);
  const tl = label('MARBLE SHOVEL', 3.6, .8, { bg: GOLD }); place(tl, 0, 5.0, -2.6, w.scene); const shine = new THREE.PointLight(0xffc23a, 0, 8); w.scene.add(shine);
  return { w, update(t, d) { tickW(w, t); stampIn(tl, t, .08); const z = lerp(-3.4, 1.2, eio(prog(t, d * .15, d * .95))); m.position.set(0, 0, z - 1.4);
    ws.set(0, .5, .9);
    if (t < d * .15) pushSh(m, 0, 'smug'); else pushSh(m, t, 'happy', 9); sh.userData.glow(.5 + .4 * Math.sin(t * 8));
    const tip = wpos(sh, 0, -2.0, 0); sp(t, [tip[0] + .6, .6, tip[2], 2.2], t > d * .15, 1, .25); shine.position.set(tip[0], tip[1] + .4, tip[2] + .6); shine.intensity = 14;
    camTo(w, [3.6, 3.8, 9.5], [3.2, 3.4, 8.6], [0, 1.4, z - 1.2], [0, 1.4, z - 1.2], 0); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'PUSH!', 1560, INK, 150); if (t > d * .74) stamp2d(g, t, d * .76, 'NEVER LIFT!', 1560, GOLD, 120); } };
};

F.M2 = () => {
  const w = winter({ signs: TAG31, sh: 26 }); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$5', 2.2, 1.1, { bg: CREAM }), b = label('$20', 2.8, 1.3, { bg: GOLD }), fr = label('MARBLE SHOVEL', 3.8, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.4, -.8, w.scene); place(b, 1.6, 6.4, -.7, w.scene); place(fr, 1.6, 5.25, -.7, w.scene);
  const gs = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: COATS[i] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [.3, .12] }); return sideSh(p, true, 0); });
  gs.forEach(q => q.position.set(0, 2.15, .75));
  return { w, update(t, d) { tickW(w, t); gs.forEach((q, i) => q.userData.glow(.4 + .4 * Math.sin(t * 6 + i))); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot shovelers (N); they throw the snow onto the neighbours (N2)
function botScene31(bad) {
  return () => {
    const w = w31({}); const ws = walkSnow(w); const RX = [-6.55, 0, 6.55];
    const ds = RX.map((x, i) => { const r = shoveBot(); r.scale.setScalar(.85); place(r, x - .6, 0, -1.6, w.scene); r.rotation.y = .5; const p = townsperson(i + 4, { top: COATS[(i + 3) % 8] }); place(p, x + 2.4, 0, -1.2, w.scene); p.rotation.y = -.5;
      const mo = mound(1.2); place(mo, x + 2.4, .6, -1.2, w.scene); return { r, p, mo, sp: spray(w, 40, 70 + i, .14) }; });
    let m = null, pr = null, ph = null;
    if (!bad) { m = MS(); place(m, -3.3, 0, .6, w.scene); m.rotation.y = .5; pr = label('ROBOT SHOVELERS', 4.6, .8, { bg: RED, fg: '#fff' }); place(pr, 0, 5.8, -1.0, w.scene); ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, 0, 4.9, -.9, w.scene); }
    return { w, update(t, d) { tickW(w, t);
      ds.forEach(({ r, p, mo, sp }, i) => { r.userData.bad(bad); const sw = Math.sin(t * 8 + i); r.userData.arms.forEach(a => { a.rotation.x = -.7 - (bad ? Math.max(0, sw) * 1.6 : (sw * .3 + .3)); });
        const x = RX[i]; ws.set(x - .6, bad ? 0 : 1 - eo(prog(t, .1, d)), .9);
        const tz = d * (.15 + i * .17); const tip = wpos(r.userData.sh, 0, -1.9, 0);
        sp(t, bad ? [tip[0], tip[1] + .3, tip[2], 3.4] : [tip[0], tip[1] + .2, tip[2], -1.0], bad ? t > tz - .4 && t < tz + .8 : true, bad ? .15 : 1, bad ? .5 : .3);
        mo.userData.set(bad ? eo(prog(t, tz, tz + .6)) : 0);
        if (bad && t > tz) p.pose({ mood: 'shock', armL: [2.6, .5], armR: [2.6, -.5], blink: 1 }); else p.pose({ mood: bad ? 'stare' : 'happy', armL: [.3, .15], armR: [.3, .15], head: [0, .05, 0], blink: blinkAt(t + i) }); });
      if (!bad) { stampIn(pr, t, d * .05); popIn(ph, t, d * .4); m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.5, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); }
      const sh = bad && [.15, .32, .49].some(f => t > d * f && t < d * f + .25);
      camTo(w, [0, 4.8, 15.5], [0, 4.8, 14.5], [0, 2.0, -1.0], [0, 2.0, -1.0], t / d, sh ? .04 : 0, t); },
      overlay(g, t, d) { if (bad) stamp2d(g, t, d * .66, 'BURIED!', 1560, BLUE, 150); } };
  };
}
F.N = botScene31(false);
F.N2 = botScene31(true);

// MegaSock's own workers line up for Marlo's shovels
F.O = () => {
  const w = winter({ signs: TAG31, ...DUSK }); doorLight(w); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const gt = sideSh(m, true, -.8);
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickW(w, t); gt.userData.glow(.6); const q = eio(prog(t, 0, d * .7));
    ws.forEach((p, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2;
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', head: [0, .1, 0] }); else p.pose({ mood: 'sad', armL: [.9, .1], armR: [.9, .1], head: [0, .15, 0] }); });
    lb.position.set(ws[1].position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [.3, .12], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'ONE SHOVEL PLEASE', 1560, INK, 84); } };
};

F.Q = () => {
  const w = winter({ signs: ALL13, sh: 40, far: 150 });
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14;
  for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [.3, .12] }); const q = shovel(.9, i % 2 === 0); if (i % 2 === 0) q.userData.glow(.5); place(q, 0, 1.95, .7, p); }
  const wl = label('WAITING LIST: 40,000 DOORS', 8.8, .9, { bg: GOLD }); place(wl, 13, 6.4, -.9, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// this morning: the plow stops at Marlo's house (R); the driver knocks (S) and needs his driveway shoveled (S2)
F.R = () => {
  const w = w31({ signs: TAG31 }); const ws = walkSnow(w); ws.set(0, 0, .9); const pl = plow(); place(pl, -30, 0, PLZ, w.scene);
  const lb = label('THIS MORNING', 2.8, .65, { bg: CREAM }); place(lb, 0, 5.2, -2.4, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(lb, t, .05, .9); const q = eo(prog(t, 0, d * .8)); pl.position.x = lerp(-22, -1.6, q); pl.userData.blink(t);
    camTo(w, [5.5, 6.0, 19.0], [4.8, 5.6, 17.5], [-.6, 2.0, .6], [-.6, 2.0, .3], eio(t / d)); } };
};
F.S = () => {
  const w = w31({ signs: TAG31 }); const ws = walkSnow(w); ws.set(0, 0, .9); const pl = plow(); place(pl, -1.6, 0, PLZ, w.scene); pl.visible = false;
  w.houses[3].children.forEach(c => { if (Math.abs(c.position.y - 1.3) < .01 && Math.abs(c.position.z - .03) < .01) c.visible = false; }); const dr = houseDoor(w, 3, C.red); const dv = person(DRIVER); w.scene.add(dv); const m = MS(); w.scene.add(m); m.visible = false; const gs = shovel(1.0, true); holdSh(m, gs);
  const cash = label('$5', .7, .4, { bg: GREEN, fg: '#fff', rad: 8 }); place(cash, 0, -.3, .15, dv.userData.R.armR.userData.hand);
  let sw = 1;
  return { w, update(t, d, P) { tickW(w, t); sw = P ? P('S2', 0) : d * .45; pl.userData.blink(t, false);
    const wk = prog(t, 0, sw * .55); dv.position.set(lerp(3.6, 1.35, wk), 0, lerp(.4, -2.95, wk)); dv.rotation.y = wk < 1 ? -2.5 : -2.2;
    if (wk < 1) dv.pose({ walk: t * 10, mood: 'stare', head: [0, 0, 0] }); else if (t < sw) dv.pose({ mood: 'stare', armL: [.3, .12], armR: [1.4 + Math.abs(Math.sin(t * 16)) * .25, .1], head: [0, -.05, 0] });
    else { dv.position.set(1.75, 0, -2.5); dv.rotation.y = -.9; dv.pose({ mood: 'sad', armL: [.3, .12], armR: [1.3, -.2], head: [0, -.1, 0], blink: blinkAt(t) }); }
    cash.visible = t > sw; const op = eo(prog(t, sw, sw + .4)); dr.rotation.y = -1.3 * op; m.visible = t > sw; m.position.set(-.35, .3, -3.4 + op * .5); m.rotation.y = .5;
    m.pose({ mood: 'smug', armL: [.3, .12], armR: [.35, -.1], head: [.2, -.05, 0], blink: blinkAt(t) }); gs.userData.glow(.6);
    if (t < sw) camTo(w, [-4.0, 4.2, 10.0], [-3.4, 3.8, 8.4], [.6, 1.9, -2.0], [.6, 1.9, -2.6], eio(t / sw));
    else camTo(w, [.7, 3.5, 8.4], [.7, 3.3, 7.4], [.6, 2.0, -3.0], [.6, 2.0, -3.0], eio(prog(t, sw, d))); },
    overlay(g, t, d) { if (t < sw) stamp2d(g, t, sw * .6, 'KNOCK KNOCK', 1560, INK, 120); else stamp2d(g, t, sw + .1, 'ONE DOOR PLEASE', 1560, GREEN, 96); } };
};

F.Z = recap(['PLOW BURIED HIM', 'PLOW PALS, $5', '$1,000,000'], ALL13);

// ================= EP32: the lost end of the tape
// ---------- props: tape rolls (with the gold tab), torn strips, gifts, half-wrapped gifts, the tab machine, the gold Marble Roll dispenser, robot wrappers
const TAG32 = ['', '', '', 'TAB TAPE', '', '', ''];
const ALL14 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'TAB TAPE', 'PLOW PALS', 'ZAP TAP', 'CRUNCH CUP'];
const TAPEC = 0xf6e3a8, GIFTC = [0xe4572e, 0x2e86ff, 0x2fa36b, 0x7b5fc7, 0xf5b700, 0x1f6f78];
const annG = (ro, ri, dd) => { const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(0, 0, ri, 0, Math.PI * 2, true); s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: dd, bevelEnabled: false, curveSegments: 36 }); g.translate(0, 0, -dd / 2); g.dispose = () => {}; return g; };
const tapeG32 = annG(.5, .3, .34), coreG32 = annG(.3, .25, .37);
const tapeM = () => M(TAPEC, .12, 0, { transparent: true, opacity: .9 });
// a roll of tape; axis along z (we see the ring). userData.sp spins (rotation.z); tab = the gold Tab Tape tab; strip(len, tilt) = loose tape hanging off the right side
export function troll(s = 1, o = {}) {
  const g = new THREE.Group(), sp = new THREE.Group(); g.add(sp);
  sp.add(mesh(tapeG32, tapeM())); sp.add(mesh(coreG32, M(KRAFT, .8)));
  const tabM = o.gold ? goldMat() : M(GOLD, .25, .45); const tab = box(.07, .26, .3, tabM, .02); place(tab, 0, .62, 0, sp); tab.visible = !!o.tab;
  const stG = new THREE.BoxGeometry(.025, 1, .3); stG.translate(0, -.5, 0); const st = mesh(stG, M(TAPEC, .12, 0, { transparent: true, opacity: .8 }), false); place(st, .5, 0, 0, g); st.visible = false;
  g.userData = { sp, tab, tabM, strip(len, tilt = 0) { st.visible = len > .01; st.scale.y = Math.max(.01, len); st.rotation.z = tilt; }, glow(k) { if (o.gold) tabM.emissiveIntensity = k; } };
  g.scale.setScalar(s); return g;
}
// a gift box; origin at the bottom. half = only half wrapped (kraft box, paper on the bottom half, no bow)
export function gift(s = 1, c = RED, rc = GOLD, o = {}) {
  const g = new THREE.Group(); const w = o.w ?? 1.2, h = o.h ?? .9, dd = o.d ?? 1.0;
  if (o.half) { place(box(w, h, dd, KRAFT, .03, .8), 0, h / 2, 0, g); place(box(w + .03, h * .55, dd + .03, M(c, .55), .03), 0, h * .27, 0, g); }
  else { place(box(w, h, dd, M(c, .55), .04), 0, h / 2, 0, g); const rm = M(rc, .35, .2); place(box(w + .02, h + .02, .16, rm, .02), 0, h / 2, 0, g); place(box(.16, h + .02, dd + .02, rm, .02), 0, h / 2, 0, g);
    if (o.bow !== false) [-1, 1].forEach(sx => { const b = mesh(new THREE.TorusGeometry(.17, .06, 8, 16), rm); b.rotation.set(0, sx * .5, sx * .6); place(b, sx * .17, h + .14, 0, g); }); }
  const tg = o.tab ? box(.05, .16, .22, goldMat(), .02) : null; if (tg) { place(tg, w * .22, h + .08, dd / 2 - .2, g); g.userData.tab = tg; }
  g.scale.setScalar(s); return g;
}
// the Tab Tape machine; userData.jam(k, t)
function tabMachine() {
  const g = new THREE.Group(); place(box(2.6, 2.6, 1.8, M(0x3d5a80, .45, .2), .16), 0, 1.3, -.4, g);
  place(box(7.0, .22, 1.0, M(0x23252e, .7), .05), 0, 1.05, .9, g); [-3, -1, 1, 3].forEach(x => place(box(.16, 1.0, .16, C.grey, .03), x, .5, .9, g));
  const lb = label('TAB MACHINE', 2.2, .5, { bg: GOLD, rad: 12 }); place(lb, 0, 2.1, .52, g);
  const gr = mesh(new THREE.TorusGeometry(.42, .14, 8, 12), M(C.gold, .3, .5)); place(gr, -.6, 1.25, .55, g); const gr2 = mesh(new THREE.TorusGeometry(.3, .12, 8, 10), M(0xc9ced8, .3, .5)); place(gr2, .55, 1.35, .55, g);
  const lm = new THREE.MeshBasicMaterial({ color: 0x4ade80, toneMapped: false }); place(mesh(new THREE.SphereGeometry(.22, 14, 10), lm, false), 0, 2.85, -.3, g); const pl = new THREE.PointLight(0xff3b30, 0, 9); place(pl, 0, 3.2, .4, g);
  g.userData = { jam(k, t) { gr.rotation.z = k ? Math.sin(t * 40) * .05 : t * 4; gr2.rotation.z = k ? -Math.sin(t * 40) * .05 : -t * 5; const f = k && Math.sin(t * 12) > 0; lm.color.set(k ? (f ? 0xff3b30 : 0x7a1010) : 0x4ade80); pl.intensity = f ? 30 : 0; g.position.x = k ? Math.sin(t * 50) * .03 : 0; } };
  return g;
}
// the gold Marble Roll: a dispenser that pushes the end out when you press the marble. userData.press(k)
export function mroll(s = 1) {
  const g = new THREE.Group(); const gm = goldMat(); place(box(1.5, .45, .8, gm, .12), 0, .22, 0, g); place(box(.3, 1.0, .7, gm, .08), -.55, .7, 0, g); place(box(.3, 1.0, .7, gm, .08), .55, .7, 0, g);
  const r = troll(.95, { tab: false }); place(r, 0, .95, 0, g); r.rotation.y = Math.PI / 2;
  const bm = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: .12, metalness: .6, emissive: 0xffc400, emissiveIntensity: .2 }); const bt = mesh(new THREE.SphereGeometry(.16, 18, 12), bm); place(bt, .45, .5, .42, g);
  const stG = new THREE.BoxGeometry(.3, .025, 1); stG.translate(0, 0, .5); const st = mesh(stG, M(TAPEC, .12, 0, { transparent: true, opacity: .85 }), false); place(st, 0, .5, .3, g); st.rotation.x = .25;
  const tip = box(.3, .07, .14, goldMat(), .02); place(tip, 0, 0, 1, st);
  g.userData = { r, gm, press(k) { bt.position.y = .5 - .06 * Math.sin(Math.min(1, k * 3) * Math.PI); bm.emissiveIntensity = .2 + k * 1.8; st.scale.z = Math.max(.01, k * .8); tip.scale.z = 1 / Math.max(.01, k * .8); tip.visible = k > .02; st.visible = k > .02; }, glow(k) { gm.emissiveIntensity = k; } };
  g.userData.press(0); g.scale.setScalar(s); return g;
}
function wrapBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -1.0; }); const tr = troll(.7); place(tr, 0, -.85, .1, r.userData.arms[1]); r.userData.tr = tr; return r; }
// a strip of tape (lying across things); grow 0..1 along x
function tstrip(len = 2, s = 1) { const g0 = new THREE.BoxGeometry(1, .3, .03); g0.translate(.5, 0, 0); const m = mesh(g0, M(0xf2cf6a, .2, 0, { transparent: true, opacity: .93 }), false); m.userData.set = k => { m.visible = k > .01; m.scale.set(Math.max(.01, k * len), s, 1); }; m.userData.set(0); return m; }
const holdR = (m, o, y = -.15, z = .22, side = 'R') => inHand(m, o, side, y, z);
const inspect = (m, t, mood = 'stare', sp = 0) => m.pose({ mood, armL: [1.5, -.28], armR: [1.5, -.28], head: [0, .12, 0], look: [0, -.4], tilt: sp ? Math.sin(t * 9) * .03 : 0, blink: blinkAt(t) });
function desk32(o = {}) {
  const r = room({ night: o.night ?? false, tv: '', winX: o.winX ?? -3.4 }); r.tv.visible = false; r.couch.visible = false; r.lamp.visible = !!o.lamp; const w = r.w;
  const tb = ctable({ w: o.tw ?? 3.6, d: 1.4, h: 1.5, c: WOOD }); place(tb, 0, 0, o.tz ?? -.4, w.scene);
  const pp = box(2.4, .02, 1.1, M(o.paper ?? RED, .6), .01); place(pp, -.3, 1.58, o.tz ?? -.4, w.scene);
  if (o.tree) { const tr = xtree({ s: .62, lights: true, seed: 5 }); place(tr, 3.2, 0, -2.4, w.scene); }
  return { w, tb };
}
const w32 = (o = {}) => winter({ signs: [], ...o });

function marble14(second, hitF = .44) {
  return () => {
    const w = winter({ signs: second ? TAG32 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = troll(1.6, { tab: second, gold: second }); place(pr, -1.9, 3.3, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickW(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = Math.sin(t * 1.6) * .6; pr.userData.sp.rotation.z = t * 1.2; pr.userData.glow(second ? .5 + .3 * Math.sin(t * 6) : 0);
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble14(false, .5); F.L = marble14(true, .6);

// ================= SCENES (EP32)
// Marlo at his table, hunting for the end of the tape. o.mode: 'hunt' (A), 'spin' (B close), 'tear' (C), 'new' (D)
function tapeShot(o = {}) {
  return () => {
    const { w } = desk32({ tree: true }); const m = MS(); place(m, 0, 0, -1.75, w.scene);
    const gf = gift(1, GIFTC[1], GOLD, { half: true }); place(gf, -1.0, 1.57, -.3, w.scene); gf.rotation.y = .3;
    const tr = troll(.62); place(tr, 0, 2.12, -.72, w.scene); tr.userData.keep = () => {}; const lb = o.label ? label(o.label[0], o.label[1], .55, { bg: o.label[2] ?? CREAM }) : null; if (lb) place(lb, o.lpos?.[0] ?? 0, o.lpos?.[1] ?? 4.25, -2.9, w.scene);
    const nr = o.mode === 'new' ? troll(.55) : null; if (nr) { place(nr, .9, 1.88, -.1, w.scene); }
    const pt = o.mode === 'new' ? label('$5', .8, .45, { bg: GREEN, fg: '#fff', rad: 10 }) : null; if (pt) place(pt, .9, 2.5, -.05, w.scene);
    return { w, update(t, d) { if (lb) popIn(lb, t, .05, .9); tr.userData.keep();
      const sp = o.mode === 'tear' ? (t < d * .4 ? t * 2 : d * .8) : t * (o.fast ?? 5);
      tr.userData.sp.rotation.z = -sp + Math.sin(t * 23) * (o.mode === 'spin' ? .08 : 0);
      if (o.mode === 'tear') { const a = d * .4, b = a + .25; const k = eo(prog(t, a, b)); tr.userData.strip(t < a ? 0 : (t < b ? k * .9 : .25), t < b ? 0 : .6); m.pose({ mood: t < b ? 'idea' : 'sad', armL: [1.5, -.28], armR: [1.5, -.28], head: [0, .12, 0], look: [.2, -.4], blink: blinkAt(t) }); }
      else if (o.mode === 'spin') { const sc = Math.sin(t * 14); m.pose({ mood: t > d * .7 ? 'sad' : 'stare', armL: [1.5 + sc * .06, -.28], armR: [1.5, -.28], head: [0, .15, 0], look: [0, -.5], tilt: Math.sin(t * 9) * .02, blink: blinkAt(t) }); }
      else if (o.mode === 'new') { const g0 = d * .35; nr.visible = t < g0; if (pt) popIn(pt, t, .05, .9); tr.visible = t >= g0; inspect(m, t, t > d * .6 ? 'sad' : 'stare', 1); }
      else inspect(m, t, t > d * .6 ? 'shock' : 'stare', 1);
      camTo(w, o.cam?.[0] ?? [0, 3.2, 9.4], o.cam?.[1] ?? [0, 3.0, 8.4], o.look?.[0] ?? [0, 2.3, -1], o.look?.[1] ?? [0, 2.3, -1], eio(t / d)); },
      overlay(g, t, d) { if (o.stamps) o.stamps(g, t, d); } };
  };
}
F.A = tapeShot({ mode: 'hunt', fast: 3, label: ['20 MIN', 1.4, CREAM], stamps: (g, t, d) => stamp2d(g, t, d * .62, 'WHERE?!', 1560, RED, 160) });

// coin rain: tape rolls and gold-tab rolls
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const c = i % 2 ? troll(1.6, { tab: true, gold: true }) : gift(1.2, GIFTC[i]); if (i % 2) c.userData.glow(.6); c.rotation.set(0, (i - 1.5) * .5, 0); place(c, x, i % 2 ? 2.6 : 1.8, z, w.scene); });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = troll(1.0, { tab: i % 2 === 0, gold: true }); q.userData.glow(.7); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.9, 5.2 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .3, Math.sin(t + i) * .8, 0); q.userData.sp.rotation.z = t * 3 + i; });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

F.B = tapeShot({ mode: 'spin', fast: 9, cam: [[.3, 2.65, 3.6], [.2, 2.6, 3.1]], look: [[0, 2.4, -1], [0, 2.4, -1]], stamps: (g, t, d) => { if (t < d * .36) stamp2d(g, t, .05, 'SPIN', 1560, INK, 150); else if (t < d * .7) stamp2d(g, t, d * .36, 'SCRATCH', 1560, BLUE, 150); else stamp2d(g, t, d * .7, 'NOTHING', 1560, RED, 150); } });
F.C = tapeShot({ mode: 'tear', cam: [[.9, 2.9, 5.4], [.8, 2.8, 4.7]], look: [[.2, 2.2, -1], [.2, 2.2, -1]], stamps: (g, t, d) => stamp2d(g, t, d * .5, 'RIP!', 1560, RED, 170) });
F.D = tapeShot({ mode: 'new', fast: 4, label: ['NEW ROLL', 2.0, CREAM], lpos: [0, 4.3], stamps: (g, t, d) => stamp2d(g, t, d * .62, 'SAME PROBLEM', 1560, RED, 110) });

// the whole street stuck on the same roll
F.E = () => {
  const w = w32({ far: 160 }); const D = [-4.4, -2.2, 2.2, 4.4];
  const ps = D.map((x, i) => { const p = townsperson(i + 2, { top: COATS[(i + 2) % 8] }); place(p, x, 0, -1.6 - (i % 2) * .4, w.scene); p.rotation.y = -x * .04; const tr = troll(.55); holdR(p, tr, -.12, .28); p.userData.tr = tr; return p; });
  const m = MS(); place(m, 0, 0, -.8, w.scene);
  const tw = label('SAME ROLL!', 2.8, .7, { bg: RED, fg: '#fff' }); place(tw, 0, 5.4, -2.0, w.scene);
  return { w, update(t, d) { tickW(w, t);
    ps.forEach((p, i) => { p.userData.tr.userData.keep(); p.userData.tr.userData.sp.rotation.z = -t * (4 + i); inspect(p, t + i, i % 2 ? 'sad' : 'stare', 1); });
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', head: [Math.sin(t * 3.4) * .7, -.05, 0], look: [Math.sin(t * 3.4), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); stampIn(tw, t, d * .62);
    camTo(w, [0, 6.0, 19.0], [0, 6.8, 22.0], [0, 2.4, -1.0], [0, 2.6, -1.2], eio(t / d)); } };
};

// half-wrapped presents everywhere
F.E2 = () => {
  const { w } = treeRoom({ night: false, couch: false, lamp: false, tx: 2.0, s: .78 }); const r = rand(8);
  const gs = []; for (let i = 0; i < 11; i++) { const g0 = gift(.7 + r() * .4, GIFTC[i % 6], GOLD, { half: true, w: 1.1 + r() * .4 }); place(g0, -4 + (i % 6) * 1.5 + r() * .3, 0, -1.6 + Math.floor(i / 6) * 1.8, w.scene); g0.rotation.y = (r() - .5) * 1.2; gs.push(g0); }
  for (let i = 0; i < 5; i++) { const tr = troll(.45); place(tr, -3 + i * 1.5, .23, .6 + (i % 2) * .5, w.scene); tr.rotation.set(0, r() * 2, 0); }
  return { w, update(t, d) { gs.forEach((g0, i) => popIn(g0, t, i * .05, g0.scale.x > 0 ? 1 : 1)); camTo(w, [-2.0, 6.5, 10.5], [1.0, 6.0, 10.0], [-.6, 1.2, -1.0], [.6, 1.2, -1.0], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'HALF WRAPPED', 1560, INK, 110); } };
};

// the end isn't lost, it's just flat: fold it
F.G = () => {
  const w = world(0x1f6f78, { floor: 0x2b858f, env: .85, sun: 2.4, sh: 12 }); place(box(40, 22, .4, 0x2a8a95, .02, .9), 0, 11, -5, w.scene);
  const m = MS(); place(m, -1.5, 0, -.8, w.scene); m.rotation.y = .5;
  const tr = troll(2.0); place(tr, .8, 3.0, -1.4, w.scene); const tab = tr.userData.tab; tab.visible = true;
  const a = label('FLAT = LOST', 3.0, .6, { bg: RED, fg: '#fff' }), b = label('FOLD = FOUND', 3.2, .6, { bg: GREEN, fg: '#fff' }); place(a, .4, 5.15, -.9, w.scene); place(b, .4, 5.15, -.8, w.scene);
  const sk = sparkle(.5); w.scene.add(sk);
  return { w, update(t, d) { const s1 = d * .5; tr.userData.sp.rotation.z = Math.sin(t * 1.2) * .1; const k = eo(prog(t, s1, s1 + .35)); tab.scale.set(1, Math.max(.01, k * 1.3), 1); tab.position.y = .5 + .12 * k * 1.3; tab.visible = k > .01;
    stampIn(a, t, .1); a.visible = a.visible && t < s1; stampIn(b, t, s1); const tp = wpos(tr, 0, .78, .2); sk.position.set(tp[0] + .3, tp[1] + .3, tp[2] + .4); sk.rotation.y = t * 6; sk.visible = t > s1 + .2; sk.scale.setScalar(sk.visible ? 1 + .3 * Math.sin(t * 12) : .01);
    m.pose({ mood: t < s1 ? 'stare' : 'idea', armL: [.3, .12], armR: t < s1 ? [.45, -.1] : [2.0, -.2], head: [.4, -.05, 0], look: [.6, .2], blink: blinkAt(t) });
    camTo(w, [0, 3.6, 13.5], [0, 3.5, 12.5], [0, 2.9, -1], [0, 2.9, -1], eio(t / d)); } };
};

// Tab Tape: a gold tab on the end of every roll, $3
F.H = () => {
  const w = winter({ signs: TAG32 }); const sg = w.houses[3].userData.sign;
  const st = ctable({ w: 3.0, d: 1.2, h: 1.4, c: WOOD }); place(st, 0, 0, -1.2, w.scene); const m = MS(); place(m, 0, 0, -2.4, w.scene);
  const rs = []; for (let i = 0; i < 6; i++) { const tr = troll(.4, { tab: true }); place(tr, -1.1 + (i % 3) * 1.1 + (i > 2 ? .5 : 0), 1.58 + (i > 2 ? .45 : .2), -1.0 - (i > 2 ? .2 : 0), w.scene); tr.rotation.y = .2; rs.push(tr); }
  const pr = label('$3', 1.4, .8, { bg: GOLD }); place(pr, 1.6, 4.3, -1.9, w.scene); pr.rotation.z = -.05;
  const cs = [0, 1, 2].map(i => { const p = townsperson(i + 4, { top: COATS[(i + 1) % 8] }); w.scene.add(p); return p; });
  return { w, update(t, d) { tickW(w, t); stampIn(sg, t, d * .02); rs.forEach((r, i) => popIn(r, t, d * .35 + i * .07, .4));
    cs.forEach((p, i) => { const q = eo(prog(t, d * .2 + i * .25, d * .75 + i * .2)); p.position.set(lerp(9 + i * 2, 1.5 + i * 1.6, q), 0, .4 + (i % 2) * .6); p.rotation.y = -1.57 + q * .9; if (q < 1) p.pose({ walk: t * 10 + i, mood: 'happy' }); else p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.2, -.1], blink: blinkAt(t + i) }); });
    m.pose({ mood: 'happy', armL: [1.2, -.25], armR: [2.2 + Math.sin(t * 8) * .1, .3], head: [0, -.05, 0], blink: blinkAt(t) }); stampIn(pr, t, d * .78);
    camTo(w, [.6, 4.8, 14.5], [.6, 4.6, 13.4], [.4, 2.6, -1.4], [.4, 2.6, -1.4], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'TAB TAPE', 1560, GOLD, 140); } };
};

// 90,000 rolls in one month
F.I = () => {
  const w = world(0xcfe3f0, { floor: 0xefe6d2, env: .85, sun: 2.2, sh: 30, far: 140 }); const cols = 30, rows = 30, n = cols * rows;
  const rm = new THREE.InstancedMesh(tapeG32, tapeM(), n); rm.castShadow = true; rm.frustumCulled = false; w.scene.add(rm);
  const tg = new THREE.BoxGeometry(.07, .26, .3); tg.translate(0, .62, 0); const tm = new THREE.InstancedMesh(tg, M(GOLD, .25, .45), n); tm.frustumCulled = false; w.scene.add(tm);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24 + c * 1.6, -58 + r * 1.9]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 ROLLS', 4.6, 1, { bg: CREAM }); place(cnt, 0, 7.8, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene); const hr = troll(.6, { tab: true }); holdR(m, hr, -.1, .25);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(rm, i, x, .6 * s * 1.2, z, s * 1.2); setI(tm, i, x, .6 * s * 1.2, z, s * 1.2); }); doneI(rm); doneI(tm); hr.userData.keep();
    cnt.userData.set((Math.round(Math.min(90000, k * 90000 / n) / 10) * 10).toLocaleString('en-US') + ' ROLLS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// Christmas Eve: the busiest night of the year
F.J = () => {
  const w = winter({ signs: TAG32, ...NIGHT, far: 90 }); lights(w, [0, 1, 2, 3, 4, 5, 6]).forEach(g => g.visible = true); moon(w, 6, 13); bunting(w, -9, 9, 7.9, -1.6);
  const bn = label('CHRISTMAS EVE', 4.8, 1.0, { bg: RED, fg: '#fff' }); place(bn, 0, 6.3, -1.4, w.scene);
  const ps = [0, 1, 2, 3, 4, 5].map(i => { const p = townsperson(i + 1, { top: COATS[i % 8] }); w.scene.add(p); const gb = gift(.5, GIFTC[i]); inHand(p, gb, 'R', -.5, .25); p.userData.gb = gb; return p; });
  return { w, update(t, d) { tickW(w, t); stampIn(bn, t, .05);
    ps.forEach((p, i) => { const dir = i % 2 ? -1 : 1; const x = dir * lerp(-10 - i * 1.5, 10 - i * 1.5, t / d); p.position.set(x, 0, -.4 + (i % 3) * .6); p.rotation.y = dir * 1.57; p.pose({ walk: t * 16 + i, mood: 'shock', armR: [1.0, -.1], lean: .2, blink: blinkAt(t + i) }); p.userData.gb.userData.keep(); });
    camTo(w, [0, 4.8, 16.5], [0, 4.6, 15.0], [0, 2.9, -1], [0, 2.9, -1], eio(t / d)); },
    overlay(g, t, d) { tint(g, .1); } };
};

// midnight: the tab machine jams. 50,000 rolls, no tabs
F.J2 = () => {
  const r = room({ night: true, tv: '', winX: -3.6 }); r.tv.visible = r.couch.visible = r.lamp.visible = false; const w = r.w;
  const mc = tabMachine(); place(mc, -.4, 0, -1.6, w.scene); const sm = smokeFx(w, 14, 3);
  const rs = [...Array(7)].map(() => { const q = troll(.42); w.scene.add(q); return q; });
  const pile = []; for (let i = 0; i < 12; i++) { const q = troll(.36); const row = Math.floor(i / 5), c = i % 5 - (Math.floor(i / 5) === 2 ? 0 : 0); place(q, 1.0 + c * .48 + row * .24, .22 + row * .52, .5 + (i % 2) * .15, w.scene); q.rotation.y = .4; pile.push(q); }
  const ck = label('12:00', 1.5, .6, { bg: INK, fg: '#fff' }); place(ck, -2.8, 4.6, -2.9, w.scene);
  const a = label('50,000 ROLLS', 2.5, .55, { bg: CREAM }), b = label('NO TABS', 1.8, .55, { bg: RED, fg: '#fff' }); place(a, 1.45, 4.25, -1.0, w.scene); place(b, 1.45, 3.6, -.9, w.scene);
  const m = MS(); place(m, -2.0, 0, .1, w.scene); m.rotation.y = .45;
  return { w, update(t, d) { const jt = d * .2; const jam = t > jt; mc.userData.jam(jam, t); stampIn(ck, t, .02);
    rs.forEach((q, i) => { const T = jam ? jt : t; const x = -3.4 + ((T * 1.4 + i * .95) % 6.6); q.position.set(x, 1.37 + .21, -.7); q.rotation.y = 0; q.userData.sp.rotation.z = -T * 3; q.visible = true; });
    pile.forEach((q, i) => popIn(q, t, jt + .15 + i * .09, .36)); sm(t, jam ? [wpos(mc, -.9, 2.6, -.6)] : HIDE, .6);
    popIn(a, t, d * .5, .9); stampIn(b, t, d * .66);
    m.pose({ mood: jam ? 'shock' : 'neutral', armL: jam ? [2.4 + Math.sin(t * 20) * .1, .8] : [.3, .12], armR: jam ? [1.6, .5] : [.3, .12], head: [.4, -.05, 0], look: [.6, 0], blink: blinkAt(t) });
    camTo(w, [.1, 4.0, 13.6], [.1, 4.2, 14.6], [.1, 2.3, -1.0], [.1, 2.4, -1.0], eio(t / d), jam && t < jt + .3 ? .04 : 0, t); },
    overlay(g, t, d) { tint(g, .1); stamp2d(g, t, d * .2, 'JAMMED!', 1560, RED, 150); } };
};

// Marlo knocks on every door: tape up
F.K = () => {
  const w = winter({ signs: TAG32, ...NIGHT, far: 90 }); lights(w, [1, 2, 3, 4, 5]).forEach(g => g.visible = true); moon(w, 6, 13);
  const m = MS(); place(m, 0, 0, -.6, w.scene);
  const ns = [-2.7, -1.45, 1.45, 2.7].map((x, i) => { const p = townsperson(i + 2, { top: COATS[(i + 3) % 8] }); place(p, x, 0, -3.3, w.scene); const tr = troll(.5); holdR(p, tr, -.1, .25); p.userData.tr = tr; return p; });
  return { w, update(t, d) { tickW(w, t); const a = d * .3;
    m.pose({ mood: t < a ? 'idea' : 'happy', armL: t < a ? [1.3 + Math.abs(Math.sin(t * 14)) * .3, .1] : [2.6, .3], armR: [2.6 + Math.sin(t * 10) * .2, -.4], head: [0, -.05, 0], blink: blinkAt(t) });
    ns.forEach((p, i) => { const q = eo(prog(t, a + i * .12, a + i * .12 + .5)); p.position.z = lerp(-3.4, -1.3, q); p.visible = q > 0; p.userData.tr.userData.keep(); p.pose({ walk: q < 1 ? t * 10 : undefined, mood: 'happy', armL: [.3, .12], armR: [2.7, -.2], lift: q >= 1 ? Math.abs(Math.sin(t * 7 + i)) * .12 : 0, blink: blinkAt(t + i) }); });
    camTo(w, [0, 5.4, 17.0], [0, 5.2, 16.0], [0, 2.8, -1.0], [0, 2.8, -1.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .12); stamp2d(g, t, d * .55, 'TAPE UP!', 1560, GOLD, 140); } };
};

// folding tabs at his kitchen table all night
F.K2 = () => {
  const { w } = desk32({ night: true, tw: 5.6, paper: 0x2e86ff, lamp: false }); const fill = new THREE.PointLight(0xffd8a8, 40, 18); place(fill, 0, 6, 5, w.scene);
  const pp = [-2.0, -.7, .7, 2.0].map((x, i) => { const p = i === 1 ? MS() : townsperson(i + 2, { top: COATS[(i + 5) % 8] }); place(p, x, 0, -1.7, w.scene); return p; });
  const L = [], R = []; for (let i = 0; i < 10; i++) { const a = troll(.36); place(a, -2.7 + (i % 2) * .4, 1.75 + Math.floor(i / 2) * .05, -.1 - Math.floor(i / 2) * .12, w.scene); a.rotation.y = Math.PI / 2; L.push(a);
    const b = troll(.36, { tab: true }); place(b, 2.5 + (i % 2) * .4, 1.75 + Math.floor(i / 2) * .05, -.1 - Math.floor(i / 2) * .12, w.scene); b.rotation.y = -Math.PI / 2; R.push(b); }
  const ck = label('2:00 AM', 1.8, .6, { bg: INK, fg: '#fff' }); place(ck, 0, 4.9, -2.9, w.scene);
  return { w, update(t, d) { const k = Math.floor(prog(t, 0, d * .9) * 10); L.forEach((a, i) => a.visible = i >= k); R.forEach((b, i) => b.visible = i < k); ck.userData.set((2 + Math.floor(prog(t, 0, d) * 3)) + ':' + String(Math.floor(t * 31) % 60).padStart(2, '0') + ' AM'); popIn(ck, t, .02, .9);
    pp.forEach((p, i) => { const s = Math.sin(t * 11 + i * 1.3); p.pose({ mood: i === 1 ? 'happy' : (i % 2 ? 'happy' : 'stare'), armL: [1.15 + s * .12, -.2], armR: [1.15 - s * .12, .2], head: [0, .3, 0], look: [0, -.8], blink: blinkAt(t + i) }); });
    camTo(w, [0, 5.6, 13.0], [0, 5.3, 12.2], [0, 2.3, -1.2], [0, 2.3, -1.2], eio(t / d)); },
    overlay(g, t, d) { tint(g, .08); stamp2d(g, t, d * .55, 'ALL NIGHT!', 1560, GREEN, 140); } };
};

// the Marble Roll: press the gold marble, the tape pops out
F.M = () => {
  const { w } = desk32({ paper: 0x1f6f78 }); const m = MS(); place(m, -1.25, 0, -1.9, w.scene); m.rotation.y = .3;
  const mr = mroll(.9); place(mr, .55, 1.57, -.4, w.scene); mr.rotation.y = -.25;
  const tl = label('MARBLE ROLL', 2.4, .6, { bg: GOLD }); place(tl, .9, 3.7, -2.9, w.scene); const shine = new THREE.PointLight(0xffc23a, 0, 6); place(shine, .9, 2.6, .6, w.scene);
  return { w, update(t, d) { stampIn(tl, t, .08); const pa = d * .45; const k = eo(prog(t, pa, pa + .3)); mr.userData.press(k); mr.userData.glow(.35 + .25 * Math.sin(t * 7)); shine.intensity = t > pa ? 18 : 6;
    m.pose({ mood: t < pa ? 'smug' : 'happy', armL: [.3, .12], armR: t < pa ? [lerp(.3, 1.15, prog(t, 0, pa)), .55] : [1.15 - .06 * Math.sin(clamp((t - pa) * 3) * Math.PI), .55], head: [-.25, .2, 0], look: [.5, -.6], blink: blinkAt(t) });
    camTo(w, [1.5, 3.1, 7.6], [1.3, 3.0, 6.8], [.55, 2.3, -.8], [.55, 2.3, -.8], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .72) stamp2d(g, t, d * .5, 'PRESS!', 1560, INK, 150); if (t > d * .7) stamp2d(g, t, d * .72, 'POP!', 1560, GOLD, 170); } };
};

F.M2 = () => {
  const w = winter({ signs: TAG32, sh: 26 }); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$3', 2.2, 1.1, { bg: CREAM }), b = label('$10', 2.8, 1.3, { bg: GOLD }), fr = label('MARBLE ROLL', 3.6, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.4, -.8, w.scene); place(b, 1.6, 6.4, -.7, w.scene); place(fr, 1.6, 5.25, -.7, w.scene);
  const gs = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: COATS[i] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.2, .12] }); const q = mroll(.42); inHand(p, q, 'R', -.25, .2); return q; });
  return { w, update(t, d) { tickW(w, t); gs.forEach((q, i) => { q.userData.keep(); q.userData.glow(.4 + .3 * Math.sin(t * 6 + i)); }); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot gift wrappers (N); they tape the customers to the presents (N2)
function botScene32(bad) {
  return () => {
    const w = w32({}); const RX = [-5.2, 0, 5.2];
    const ds = RX.map((x, i) => { const r = wrapBot(); r.scale.setScalar(.85); place(r, x - 1.3, 0, -1.6, w.scene); r.rotation.y = .5; const p = townsperson(i + 4, { top: COATS[(i + 3) % 8] }); place(p, x + 1.6, 0, -1.2, w.scene); p.rotation.y = -.35;
      const gb = gift(1.3, GIFTC[i], GOLD); place(gb, x + .1, 0, -1.0, w.scene); const ss = [1.0, 1.9, 2.7].map((y, j) => { const s0 = tstrip(3.0, 1.1); place(s0, x - .6, y, -.2 + j * .02, w.scene); s0.rotation.z = (j - 1) * .08; return s0; }); return { r, p, ss }; });
    let m = null, pr = null, ph = null;
    if (!bad) { m = MS(); place(m, -2.6, 0, .9, w.scene); m.rotation.y = .5; pr = label('ROBOT GIFT WRAPPERS', 5.0, .8, { bg: RED, fg: '#fff' }); place(pr, 0, 5.2, -1.0, w.scene); ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, 0, 4.35, -.9, w.scene); }
    return { w, update(t, d) { tickW(w, t);
      ds.forEach(({ r, p, ss }, i) => { r.userData.bad(bad); const sw = Math.sin(t * 9 + i); r.userData.arms.forEach(a => { a.rotation.x = -1.0 - (bad ? Math.max(0, sw) * 1.2 : sw * .25); }); r.userData.tr.userData.sp.rotation.z = t * 8;
        const tz = d * (.12 + i * .17); ss.forEach((s0, j) => s0.userData.set(bad ? eo(prog(t, tz + j * .12, tz + j * .12 + .3)) : 0));
        if (bad && t > tz) p.pose({ mood: 'shock', armL: [.1, .05], armR: [.1, .05], tilt: Math.sin(t * 25) * .03, blink: 1 }); else p.pose({ mood: bad ? 'stare' : 'happy', armL: [.3, .15], armR: [.3, .15], head: [0, .05, 0], blink: blinkAt(t + i) }); });
      if (!bad) { stampIn(pr, t, d * .05); popIn(ph, t, d * .4); m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.5, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); }
      const sh = bad && [.12, .29, .46].some(f => t > d * f && t < d * f + .2);
      camTo(w, [0, 4.8, 15.5], [0, 4.8, 14.5], [0, 2.0, -1.0], [0, 2.0, -1.0], t / d, sh ? .035 : 0, t); },
      overlay(g, t, d) { if (bad) { if (t < d * .8) stamp2d(g, t, d * .62, 'STUCK!', 1560, BLUE, 160); else stamp2d(g, t, d * .8, 'STUCK!', 1560, RED, 170); } } };
  };
}
F.N = botScene32(false);
F.N2 = botScene32(true);

// MegaSock's own workers line up for Marlo's rolls
F.O = () => {
  const w = winter({ signs: TAG32, ...DUSK }); doorLight(w); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const gt = mroll(.5); holdR(m, gt, -.2, .25, 'L');
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickW(w, t); gt.userData.keep(); gt.userData.glow(.6); const q = eio(prog(t, 0, d * .7));
    ws.forEach((p, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2;
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', head: [0, .1, 0] }); else p.pose({ mood: 'sad', armL: [.9, .1], armR: [.9, .1], head: [0, .15, 0] }); });
    lb.position.set(ws[1].position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [.3, .12], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'ONE ROLL PLEASE', 1560, INK, 92); } };
};

F.Q = () => {
  const w = winter({ signs: ALL14, sh: 40, far: 150 });
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14;
  for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.0, .12] }); const q = troll(.45, { tab: true, gold: i % 2 === 0 }); if (i % 2 === 0) q.userData.glow(.5); inHand(p, q, 'R', -.15, .22); }
  const wl = label('WAITING LIST: 60,000 STORES', 9.2, .9, { bg: GOLD }); place(wl, 13, 6.4, -.9, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// this morning: a present from the MegaSock boss (R); Marlo looks for the end of the tape (S) and finds a gold tab (S2)
F.R = () => {
  const w = w32({ signs: TAG32 }); const gb = gift(.9, 0x3a3a48, RED); place(gb, 0, .3, -3.0, w.scene);
  const tg = label('FROM: MEGASOCK BOSS', 2.6, .45, { bg: CREAM, rad: 10 }); place(tg, 0, 1.5, -2.45, w.scene); tg.rotation.x = -.2;
  const bs = person(BOSS); w.scene.add(bs); const lb = label('THIS MORNING', 2.8, .65, { bg: CREAM }); place(lb, -2.6, 5.4, -2.4, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(lb, t, .05, .9); popIn(tg, t, d * .35, 1); const q = prog(t, 0, d); bs.position.set(lerp(1.6, 7.5, q), 0, lerp(-2.4, -.6, q)); bs.rotation.y = 1.9; bs.pose({ walk: t * 11, mood: 'smug', head: [-.6, 0, 0] });
    camTo(w, [2.5, 4.4, 12.0], [.6, 2.6, 5.4], [0, 1.6, -2.6], [0, 1.2, -2.8], eio(t / d)); } };
};
F.S = () => {
  const w = w32({ signs: [] }); const m = MS(); place(m, 0, 0, -1.6, w.scene);
  const gb = gift(.75, 0x3a3a48, RED, { tab: true, bow: false }); place(gb, 0, 1.6, -.62, w.scene); gb.userData.keep = () => {}; const sk = sparkle(.3); w.scene.add(sk); const gl = new THREE.PointLight(0xffc23a, 0, 4); w.scene.add(gl);
  let sw = 1;
  return { w, update(t, d, P) { tickW(w, t); sw = P ? P('S2', 0) : d * .55; gb.userData.keep();
    const tp = wpos(gb.userData.tab, 0, .1, 0); sk.position.set(tp[0] + .15, tp[1] + .25, tp[2] + .3); sk.rotation.y = t * 7; sk.visible = t > sw; sk.scale.setScalar(t > sw ? 1 + .3 * Math.sin(t * 14) : .01); gl.position.set(tp[0], tp[1] + .4, tp[2] + .6); gl.intensity = t > sw ? 10 : 0;
    gb.userData.tab.material.emissiveIntensity = t > sw ? .9 : .1;
    if (t < sw) m.pose({ mood: 'stare', armL: [1.3, -.4], armR: [1.3, .4], head: [Math.sin(t * 5) * .3, .35, 0], look: [Math.sin(t * 5) * .6, -.9], blink: blinkAt(t) });
    else m.pose({ mood: 'smug', armL: [1.3, -.4], armR: [1.3, .4], head: [0, .2, 0], look: [0, -.5], blink: blinkAt(t) });
    camTo(w, [.4, 3.4, 6.4], [.3, 3.2, 5.6], [0, 2.3, -1.3], [0, 2.3, -1.3], eio(t / d)); },
    overlay(g, t, d) { if (t >= sw) stamp2d(g, t, sw + .05, 'GOLD TAB!', 1560, GOLD, 140); } };
};

F.Z = recap(['LOST THE TAPE END', 'TAB TAPE, $3', '$1,000,000'], ALL14);

// ================= EP33: the hiccups
// ---------- props: bushes, the gold Marble Pop box (springs open), BOO bubbles, robot scarers with megaphones and a 9:00 clock
const TAG33 = ['', '', '', 'BOO CREW', '', '', ''];
const ALL15 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'BOO CREW', 'TAB TAPE', 'PLOW PALS', 'ZAP TAP'];
const GRANNY = { top: 0x7b5fc7, pant: 0x5a4a3a, skin: 0xf3d2b3, hair: 0xd9d9de, style: 'bun', shoe: 0x14213d, sockL: 0xfbf7ee, sockR: 0xfbf7ee };
const MAILC = { top: 0x2e86ff, pant: 0x23375a, skin: 0x8a5a35, hair: 0x1b1b1f, style: 'cap', shoe: 0x14213d, sockL: 0x14213d, sockR: 0x14213d };
const granny = () => { const p = person(GRANNY); p.scale.setScalar(.9); return p; };
// a hiccup spike: 1 at each hiccup, falls fast
const hicK = (t, per = .85, off = 0) => { const ph = ((t + off) % per + per) % per; return Math.exp(-ph * 13); };
const hicPose = (m, t, o = {}) => { const k = hicK(t, o.per ?? .85, o.off ?? 0); m.pose({ mood: k > .45 ? 'shock' : (o.mood ?? 'sad'), lift: k * (o.amp ?? .24), armL: o.armL ?? [.25 + k * .55, .18 + k * .3], armR: o.armR ?? [.25 + k * .55, .18 + k * .3], head: [o.hx ?? 0, -k * .28, 0], look: o.look, blink: blinkAt(t + (o.off ?? 0)) }); return k; };
const hicStamp = (g, t, per = .85, y = 1560, off = 0) => { const n = Math.floor((t + off) / per); stamp2d(g, t, n * per - off, 'HIC!', y, RED, 150); };
const boo3 = (s = 1, c = GOLD) => label('BOO!', 1.7 * s, .75 * s, { bg: c, fg: c === GOLD ? INK : '#fff', rad: 30 });
const hicTag = (s = 1) => label('HIC!', 1.2 * s, .55 * s, { bg: CREAM, fg: RED, rad: 22, border: '#e4572e' });
const scareUp = (p, t, mood = 'happy') => p.pose({ mood, armL: [2.7, .55 + Math.sin(t * 20) * .1], armR: [2.7, .55 - Math.sin(t * 20) * .1], lean: -.08, head: [0, -.1, 0] });
const jump = (m, T) => { const k = Math.exp(-Math.max(0, T) * 4) * (T > 0 ? 1 : 0); return k; };
export function bush(s = 1, seed = 3) { const g = new THREE.Group(); const r = rand(seed); [[-.8, .6, 0, .8], [0, .8, .1, 1.0], [.85, .6, 0, .78], [-.35, 1.25, -.1, .7], [.4, 1.3, -.1, .68]].forEach(([x, y, z, rr]) => place(sph(rr * (.92 + r() * .16), M(0x3a9a4f, .85)), x, y, z, g)); g.scale.setScalar(s); return g; }
// the gold Marble Pop: a box whose lid flips and a spring pops up a gold marble with a BOO! flag. userData.pop(k), glow(k)
export function mpop(s = 1) {
  const g = new THREE.Group(); const gm = goldMat(); place(box(1.0, .9, 1.0, gm, .1), 0, .45, 0, g);
  const dots = [[-.3, .3], [.3, -.2], [0, .05]]; dots.forEach(([x, y]) => place(sph(.07, M(RED, .4)), x, .45 + y, .51, g));
  const lid = new THREE.Group(); place(lid, 0, .9, -.5, g); place(box(1.06, .12, 1.06, gm, .05), 0, .06, .5, lid);
  const spr = new THREE.Group(); place(spr, 0, .9, 0, g); for (let i = 0; i < 6; i++) { const r0 = mesh(new THREE.TorusGeometry(.16, .035, 6, 16), M(0xc9ced8, .3, .7)); r0.rotation.x = Math.PI / 2; place(r0, 0, .1 + i * .14, 0, spr); }
  const hm = new THREE.MeshStandardMaterial({ color: 0xf5b700, roughness: .12, metalness: .6, emissive: 0xffc400, emissiveIntensity: .3 }); const hd = mesh(new THREE.SphereGeometry(.3, 22, 16), hm); place(hd, 0, 1.0, 0, spr);
  [-.1, .1].forEach(x => place(sph(.05, M(C.ink, .4)), x, 1.05, .27, spr)); const mo = sph(.08, M(C.ink, .4)); mo.scale.set(1, .7, .4); place(mo, 0, .9, .28, spr);
  const fl = label('BOO!', .9, .4, { bg: RED, fg: '#fff', rad: 16 }); place(fl, 0, 1.55, .02, spr);
  g.userData = { gm, pop(k) { const b = k > 0 ? back(clamp(k)) : 0; lid.rotation.x = -b * 1.9; spr.scale.set(1, Math.max(.02, b), 1); spr.visible = k > .01; spr.rotation.z = k > .3 ? Math.sin(k * 30) * .12 * (1 - k) : 0; }, glow(k) { gm.emissiveIntensity = k; hm.emissiveIntensity = .3 + k; } };
  g.userData.pop(0); g.scale.setScalar(s); return g;
}
function scareBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -1.2; }); const mp = megaphone(); place(mp, 0, -.75, .2, r.userData.arms[1]); r.userData.mp = mp; return r; }
const w33 = (o = {}) => winter({ signs: [], ...o });
const row33 = (w, xs, z = -1.4, o = {}) => xs.map((x, i) => { const p = townsperson(i + (o.seed ?? 2), { top: COATS[(i + (o.seed ?? 2)) % 8] }); place(p, x, 0, z - (i % 2) * (o.dz ?? .4), w.scene); p.rotation.y = o.ry ?? -x * .04; return p; });

function marble15(second, hitF = .44) {
  return () => {
    const w = winter({ signs: second ? TAG33 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = mpop(1.25); place(pr, -2.1, 2.6, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickW(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = Math.sin(t * 1.6) * .5; pr.userData.pop(second ? eo(prog(t, hit, hit + .4)) : 0); pr.userData.glow(second ? .5 + .3 * Math.sin(t * 6) : .15);
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      if (!after && !second) hicPose(m, t, { mood: 'stare', amp: .14, look: [0, 1] });
      else m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble15(false, .5); F.L = marble15(true, .6);

// ================= SCENES (EP33)
// three hours of hiccups on Marble Street
F.A = () => {
  const w = w33({}); const m = MS(); place(m, 0, 0, -1.2, w.scene);
  const lb = label('3 HOURS', 1.6, .5, { bg: CREAM }); place(lb, -.9, 4.75, -2.0, w.scene);
  const tg = hicTag(1); w.scene.add(tg);
  return { w, update(t, d) { tickW(w, t); popIn(lb, t, .05, .9); const k = hicPose(m, t, { per: .62, off: .5, mood: 'sad' }); tg.position.set(1.3, 4.0 + k * .3, -1.0); tg.visible = k > .25; tg.scale.setScalar(.8 + k * .4); tg.rotation.z = -.15;
    camTo(w, [.3, 3.4, 9.8], [.2, 3.2, 8.4], [0, 2.7, -1.2], [0, 2.7, -1.2], eio(t / d)); },
    overlay(g, t, d) { hicStamp(g, t, .62, 1560, .5); } };
};

// coin rain: gold Marble Pop boxes
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const c = mpop(1.3); c.userData.pop(i % 2 ? 1 : 0); c.userData.glow(.5); c.rotation.set(0, (i - 1.5) * .5, 0); place(c, x, 0, z, w.scene); });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = mpop(.8); q.userData.glow(.7); q.userData.pop(i % 2 ? .9 : 0); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.9, 5.2 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .3, Math.sin(t + i) * .8, 0); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// water upside down, holding his breath, nothing
F.B = () => {
  const r = room({ night: false, tv: '', winX: -3.6 }); r.tv.visible = r.couch.visible = r.lamp.visible = false; const w = r.w;
  const m = MS(); place(m, 0, 0, -1.2, w.scene); const cup = mug({}); cup.scale.setScalar(.55); w.scene.add(cup);
  const ck = label('HOUR 2', 1.7, .55, { bg: INK, fg: '#fff' }); place(ck, 2.4, 4.8, -2.9, w.scene);
  return { w, update(t, d) { popIn(ck, t, .05, .9); const a = d * .36, b = d * .7;
    if (t < a) { const k = eo(prog(t, 0, .35)); m.pose({ mood: 'stare', lean: k * 1.05, armL: [1.2, .1], armR: [1.4 + k * .6, -.1], head: [0, -.5 * k, 0], look: [0, 0], blink: blinkAt(t) }); cup.visible = true; const hp = wpos(m.userData.R.armR.userData.hand, 0, -.25, .12); cup.position.set(hp[0], hp[1] - .1, hp[2]); cup.rotation.set(Math.PI * k * .9, 0, 0); }
    else if (t < b) { cup.visible = false; const s = Math.sin(t * 30) * .01; m.pose({ mood: 'stare', armL: [2.1, -.9], armR: [2.1, -.9], head: [0, .05, 0], lift: s, tilt: s, blink: .7 }); m.children[0].scale.set(1.03, 1, 1.03); }
    else { m.children[0].scale.set(1, 1, 1); cup.visible = false; hicPose(m, t, { per: .5, off: .5 - b % .5, mood: 'sad' }); }
    camTo(w, [.4, 3.2, 9.0], [.3, 3.0, 8.0], [0, 2.4, -1.2], [0, 2.4, -1.2], eio(t / d)); },
    overlay(g, t, d) { const a = d * .36, b = d * .7; if (t < a) stamp2d(g, t, .05, 'UPSIDE DOWN', 1560, BLUE, 120); else if (t < b) stamp2d(g, t, a, 'HOLD BREATH', 1560, INK, 120); else stamp2d(g, t, b, 'NOTHING', 1560, RED, 150); } };
};

// the kid next door jumps out of a bush: BOO!
F.C = () => {
  const w = w33({}); const bs = bush(1.1, 4); place(bs, 1.6, 0, -1.9, w.scene);
  const kd = kid(5, { top: 0x2fa36b }); place(kd, 1.6, 0, -2.2, w.scene);
  const m = MS(); w.scene.add(m); const bo = boo3(1.1); w.scene.add(bo);
  return { w, update(t, d) { tickW(w, t); const a = d * .5; const T = t - a; const q = eo(prog(t, 0, a * .9));
    m.position.set(lerp(-2.6, .1, q), 0, -1.0); m.rotation.y = t < a ? 1.2 : .25;
    if (t < a) hicPose(m, t, { per: .6, mood: 'sad', armL: undefined }); else { const k = jump(m, T); m.pose({ mood: 'shock', lift: k * 1.2, armL: [2.5, .9], armR: [2.5, .9], head: [.5, -.2, 0], look: [1, 0], tilt: k * .1 }); }
    const ku = eo(prog(t, a - .05, a + .15)); kd.position.y = lerp(-1.4, 0, ku); kd.position.z = lerp(-2.2, -1.3, ku); kd.visible = t > a - .1; if (t > a) scareUp(kd, t); else kd.pose({});
    bo.position.set(1.3, 4.3, -1.0); stampIn(bo, t, a + .02, 1); bo.rotation.z = .12;
    camTo(w, [0, 3.6, 11.5], [.2, 3.3, 10.2], [0, 2.0, -1.4], [.3, 2.0, -1.4], eio(t / d), T > 0 && T < .25 ? .05 : 0, t); },
    overlay(g, t, d) { if (t < d * .5) hicStamp(g, t, .6); else flash(g, t, d * .5, '255,240,180', .5); } };
};

// gone. instantly
F.D = () => {
  const w = w33({}); const m = MS(); place(m, 0, 0, -1.2, w.scene); const sk = [0, 1, 2].map(() => { const s = sparkle(.4); w.scene.add(s); return s; });
  return { w, update(t, d) { tickW(w, t); m.pose({ mood: t < d * .3 ? 'shock' : 'happy', armL: [.3, .12], armR: [.3, .12], head: [Math.sin(t * 2) * .15, -.05, 0], blink: blinkAt(t) });
    sk.forEach((s, i) => { const a = t * 2 + i * 2.1; s.position.set(Math.cos(a) * 1.3, 3.0 + Math.sin(a * 1.3) * .5, -1.0 + Math.sin(a) * .5); s.rotation.y = t * 6; s.visible = t > d * .3; });
    camTo(w, [.2, 3.3, 6.6], [.2, 3.2, 5.8], [0, 3.0, -1.2], [0, 3.0, -1.2], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .3, 'GONE!', 1560, GREEN, 170); } };
};

// half the street has the hiccups
F.E = () => {
  const w = w33({ far: 160 }); const D = [-4.4, -2.2, 2.2, 4.4]; const ps = row33(w, D, -1.6);
  const tg = ps.map(() => { const q = hicTag(.8); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 0, -.8, w.scene);
  return { w, update(t, d) { tickW(w, t);
    ps.forEach((p, i) => { const k = hicPose(p, t, { per: .7 + i * .07, off: i * .31, mood: i % 2 ? 'sad' : 'stare' }); tg[i].position.set(p.position.x + .6, 3.9 + k * .3, p.position.z + .4); tg[i].visible = k > .3; tg[i].scale.setScalar(.7 + k * .4); });
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', head: [Math.sin(t * 3.4) * .7, -.05, 0], look: [Math.sin(t * 3.4), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [0, 6.0, 19.0], [0, 6.8, 22.0], [0, 2.4, -1.0], [0, 2.6, -1.2], eio(t / d)); } };
};

// hic hic hic everywhere
F.E2 = () => {
  const w = w33({ far: 160, sh: 30 }); const xs = []; for (let i = 0; i < 10; i++) xs.push(-9 + i * 2);
  const ps = row33(w, xs, -.4, { seed: 1, dz: 1.4 }); const tg = ps.map(() => { const q = hicTag(.9); w.scene.add(q); return q; });
  return { w, update(t, d) { tickW(w, t); ps.forEach((p, i) => { const k = hicPose(p, t, { per: .55 + (i % 4) * .08, off: i * .23, mood: i % 3 ? 'sad' : 'shock' }); tg[i].position.set(p.position.x + .5, 4.0 + k * .4, p.position.z + .4); tg[i].visible = k > .3; tg[i].scale.setScalar(.7 + k * .5); tg[i].rotation.z = (i % 2 ? .15 : -.15); });
    camTo(w, [-2.0, 6.5, 15.5], [1.5, 6.0, 14.5], [-.6, 2.4, -1.0], [.6, 2.4, -1.0], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'EVERYWHERE', 1560, RED, 120); } };
};

// you can't scare yourself, but someone else can
F.G = () => {
  const w = world(0x1f6f78, { floor: 0x2b858f, env: .85, sun: 2.4, sh: 12 }); place(box(40, 22, .4, 0x2a8a95, .02, .9), 0, 11, -5, w.scene);
  const m = MS(); place(m, -.6, 0, -.8, w.scene); const fr = townsperson(3, { top: COATS[4] }); place(fr, 1.6, 0, -1.8, w.scene); fr.rotation.y = -.5;
  const a = label('SCARE YOURSELF = NO', 4.0, .6, { bg: RED, fg: '#fff' }), b = label('SOMEONE ELSE = YES', 4.0, .6, { bg: GREEN, fg: '#fff' }); place(a, .4, 5.15, -.9, w.scene); place(b, .4, 5.15, -.8, w.scene);
  const bo = boo3(.9); place(bo, 1.5, 4.5, -1.2, w.scene);
  return { w, update(t, d) { const s1 = d * .5, T = t - s1; a.visible = b.visible = false;
    if (t < s1) { m.pose({ mood: 'stare', armL: [2.6, .5], armR: [2.6, .5], head: [0, -.05, 0], blink: blinkAt(t) }); fr.visible = false; bo.visible = false; }
    else { fr.visible = true; const q = eo(prog(t, s1, s1 + .15)); fr.position.x = lerp(3.2, 1.6, q); scareUp(fr, t); stampIn(bo, t, s1 + .05, 1); const k = jump(m, T - .1); m.pose({ mood: T > .7 ? 'idea' : 'shock', lift: k * 1.0, armL: [2.3, .8], armR: [2.3, .8], head: [.4, -.1, 0], look: [.8, 0], blink: 1 }); }
    camTo(w, [0, 3.6, 13.5], [0, 3.5, 12.5], [.3, 2.9, -1], [.3, 2.9, -1], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .5) stamp2d(g, t, .08, "CAN'T SCARE YOURSELF", 420, RED, 80); else stamp2d(g, t, d * .5, 'SOMEONE ELSE CAN', 420, GREEN, 90); } };
};

// Boo Crew: one surprise scare, cure guaranteed, $2
F.H = () => {
  const w = winter({ signs: TAG33 }); const sg = w.houses[3].userData.sign;
  const st = ctable({ w: 3.0, d: 1.2, h: 1.4, c: WOOD }); place(st, 0, 0, -1.2, w.scene); const m = MS(); place(m, 0, 0, -2.4, w.scene);
  const gl = label('CURE GUARANTEED', 2.8, .5, { bg: CREAM, rad: 10 }); place(gl, 0, 1.15, -.58, w.scene);
  const pr = label('$2', 1.4, .8, { bg: GOLD }); place(pr, 1.6, 4.3, -1.9, w.scene); pr.rotation.z = -.05;
  const cs = [0, 1, 2].map(i => { const p = townsperson(i + 4, { top: COATS[(i + 1) % 8] }); w.scene.add(p); return p; });
  return { w, update(t, d) { tickW(w, t); stampIn(sg, t, d * .02); popIn(gl, t, d * .3, 1);
    cs.forEach((p, i) => { const q = eo(prog(t, d * .1 + i * .25, d * .65 + i * .2)); p.position.set(lerp(9 + i * 2, 1.5 + i * 1.6, q), 0, .4 + (i % 2) * .6); p.rotation.y = -1.57 + q * .9; if (q < 1) p.pose({ walk: t * 10 + i, mood: 'sad', lift: hicK(t, .6, i * .2) * .2 }); else hicPose(p, t, { per: .6, off: i * .2 }); });
    m.pose({ mood: 'happy', armL: [1.2, -.25], armR: [2.2 + Math.sin(t * 8) * .1, .3], head: [0, -.05, 0], blink: blinkAt(t) }); stampIn(pr, t, d * .8);
    camTo(w, [.6, 4.8, 14.5], [.6, 4.6, 13.4], [.4, 2.6, -1.4], [.4, 2.6, -1.4], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'BOO CREW', 1560, GOLD, 140); } };
};

// 80,000 hiccups cured
F.I = () => {
  const w = world(0xcfe3f0, { floor: 0xefe6d2, env: .85, sun: 2.2, sh: 30, far: 140 }); const cols = 30, rows = 30, n = cols * rows;
  const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(.9, .8, .9), M(GOLD, .25, .45), n); bm.castShadow = true; bm.frustumCulled = false; w.scene.add(bm);
  const hm = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 12, 8), M(C.gold, .15, .6), n); hm.frustumCulled = false; w.scene.add(hm);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24 + c * 1.6, -58 + r * 1.9]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 CURED', 4.6, 1, { bg: CREAM }); place(cnt, 0, 7.8, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(bm, i, x, .4 * s, z, s); setI(hm, i, x, (.8 + .35 * clamp((t - a - .1) / .2)) * s, z, s); }); doneI(bm); doneI(hm);
    cnt.userData.set((Math.round(Math.min(80000, k * 80000 / n) / 10) * 10).toLocaleString('en-US') + ' CURED'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the whole town learns his face
F.J = () => {
  const w = winter({ signs: TAG33, ...DUSK }); doorLight(w); const m = MS(); place(m, 0, 0, -.6, w.scene);
  const ps = row33(w, [-4.2, -2.6, 2.6, 4.2], -1.8, { seed: 3 }); ps.forEach(p => { p.rotation.y = -Math.sign(p.position.x) * .8; });
  const lb = label("IT'S MARLO!", 3.2, .7, { bg: RED, fg: '#fff' }); place(lb, 0, 5.2, -1.6, w.scene);
  return { w, update(t, d) { tickW(w, t); stampIn(lb, t, d * .4);
    ps.forEach((p, i) => { const sd = p.position.x < 0 ? 'R' : 'L'; const arm = [1.6, sd === 'R' ? -.5 : -.5]; p.pose({ mood: 'smug', armL: sd === 'L' ? arm : [.2, .12], armR: sd === 'R' ? arm : [.2, .12], head: [-Math.sign(p.position.x) * .3, 0, 0], blink: blinkAt(t + i) }); });
    m.pose({ mood: t > d * .4 ? 'shock' : 'neutral', head: [Math.sin(t * 3) * .5, -.05, 0], look: [Math.sin(t * 3), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [0, 4.8, 15.5], [0, 4.6, 14.0], [0, 2.6, -1.0], [0, 2.6, -1.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .05); } };
};

// Marlo walks up, nobody jumps. 10,000 hiccups, no cure
F.J2 = () => {
  const w = winter({ signs: [], ...DUSK }); doorLight(w);
  const ps = row33(w, [-1.0, .8, 2.6, 4.4], -1.6, { seed: 5 }); ps.forEach(p => p.rotation.y = -.5);
  const m = MS(); w.scene.add(m); const bo = boo3(1); w.scene.add(bo);
  const a = label('10,000 HICCUPS', 4.4, .85, { bg: CREAM }), b = label('NO CURE', 2.0, .6, { bg: RED, fg: '#fff' }); place(a, 1.6, 5.0, -2.6, w.scene); b.visible = false;
  return { w, update(t, d) { tickW(w, t); const s = d * .25; const q = eo(prog(t, 0, s));
    m.position.set(lerp(-6, -3.0, q), 0, -.8); m.rotation.y = .9; if (t < s) m.pose({ walk: t * 10, mood: 'smug', blink: blinkAt(t) }); else if (t < d * .5) scareUp(m, t, 'happy'); else m.pose({ mood: 'sad', armL: [.2, .12], armR: [.2, .12], head: [.3, .15, 0], blink: blinkAt(t) });
    bo.position.set(-3.0, 4.6, -.6); stampIn(bo, t, s, .9); bo.visible = bo.visible && t < d * .5;
    ps.forEach((p, i) => hicPose(p, t, { per: .7 + i * .06, off: i * .3, mood: 'stare', hx: -.5 }));
    popIn(a, t, d * .55, .9);
    camTo(w, [.2, 4.4, 14.5], [.2, 4.6, 15.4], [.2, 2.6, -1.0], [.2, 2.7, -1.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .06); if (t > d * .3 && t < d * .55) stamp2d(g, t, d * .3, 'NOTHING', 1560, INK, 150); if (t >= d * .55 && t < d * .72) hicStamp(g, t, .7); if (t >= d * .72) stamp2d(g, t, d * .72, 'NO CURE', 1560, RED, 150); } };
};

// the neighbors help: the grandma, the mailman
F.K = () => {
  const w = winter({ signs: TAG33, ...DUSK }); doorLight(w); const m = MS(); place(m, 0, 0, -.6, w.scene);
  const gm = granny(); place(gm, -1.7, 0, -3.3, w.scene); const ml = person(MAILC); place(ml, 1.7, 0, -3.3, w.scene); const bx = gift(.5, KRAFT, 0x8a5a35, { bow: false }); inHand(ml, bx, 'R', -.5, .25);
  const la = label('GRANDMA', 2.0, .5, { bg: CREAM }), lm = label('MAILMAN', 2.0, .5, { bg: CREAM }); w.scene.add(la); w.scene.add(lm);
  return { w, update(t, d) { tickW(w, t); const a = d * .25, b = d * .6;
    m.pose({ mood: t < a ? 'idea' : 'happy', armL: t < a ? [1.3 + Math.abs(Math.sin(t * 14)) * .3, .1] : [.3, .12], armR: t < a ? [.3, .12] : [1.6, -.6], head: [0, -.05, 0], blink: blinkAt(t) });
    [[gm, a, la], [ml, b, lm]].forEach(([p, s, l], i) => { const q = eo(prog(t, s, s + .45)); p.position.z = lerp(-3.4, -1.3, q); p.visible = q > 0; if (p === ml) bx.userData.keep(); p.pose({ walk: q < 1 ? t * 10 : undefined, mood: 'smug', armL: [.3, .12], armR: p === ml ? [1.0, -.1] : [.3, .12], blink: blinkAt(t + i) }); l.position.set(p.position.x, 4.3, p.position.z + .3); popIn(l, t, s + .3, 1); });
    camTo(w, [0, 5.0, 15.0], [0, 4.8, 14.0], [0, 2.6, -1.0], [0, 2.6, -1.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .06); } };
};

// nobody ever expects the grandma
F.K2 = () => {
  const w = w33({}); const mb = mailbox(0x2e86ff); place(mb, .9, 0, -1.6, w.scene);
  const gm = granny(); place(gm, 1.3, 0, -2.3, w.scene); const v = townsperson(6, { top: COATS[2] }); w.scene.add(v); const bo = boo3(1.0); w.scene.add(bo);
  return { w, update(t, d) { tickW(w, t); const a = d * .45, T = t - a; const q = eo(prog(t, 0, a));
    v.position.set(lerp(-3.4, -.4, q), 0, -.9); v.rotation.y = t < a ? 1.3 : .5;
    if (t < a) { v.pose({ walk: t * 9, mood: 'sad', lift: hicK(t, .55) * .2, head: [0, -hicK(t, .55) * .25, 0] }); gm.position.set(1.3, -.6, -2.3); gm.visible = false; }
    else { const k = jump(v, T); v.pose({ mood: T > .9 ? 'happy' : 'shock', lift: k * 1.1, armL: [2.4, .9], armR: [2.4, .9], head: [.5, -.2, 0], blink: 1 }); gm.visible = true; const u = eo(prog(t, a - .05, a + .12)); gm.position.set(lerp(1.3, .6, u), 0, lerp(-2.3, -1.4, u)); gm.rotation.y = -.6; scareUp(gm, t, 'happy'); }
    bo.position.set(1.1, 3.8, -1.2); stampIn(bo, t, a + .02, 1); bo.rotation.z = .12;
    camTo(w, [0, 3.4, 10.5], [.2, 3.2, 9.6], [0, 2.0, -1.4], [.2, 2.0, -1.4], eio(t / d), T > 0 && T < .25 ? .05 : 0, t); },
    overlay(g, t, d) { if (t > d * .45) { flash(g, t, d * .45, '255,240,180', .45); stamp2d(g, t, d * .62, 'GRANDMA!', 1560, BLUE, 150); } } };
};

// the Marble Pop: a gold box that pops when you least expect it
F.M = () => {
  const { w } = desk32({ paper: 0x1f6f78 }); const m = MS(); place(m, -1.25, 0, -1.9, w.scene); m.rotation.y = .3;
  const mp = mpop(.75); place(mp, .6, 1.57, -.4, w.scene); mp.rotation.y = -.25;
  const tl = label('MARBLE POP', 2.4, .6, { bg: GOLD }); place(tl, -.1, 4.0, -2.9, w.scene); const shine = new THREE.PointLight(0xffc23a, 0, 6); place(shine, .9, 2.6, .6, w.scene);
  return { w, update(t, d) { stampIn(tl, t, .08); const pa = d * .62, T = t - pa; mp.userData.pop(t > pa ? clamp(T / .35) : 0); mp.userData.glow(.35 + .25 * Math.sin(t * 7)); shine.intensity = t > pa ? 18 : 6; mp.position.x = .6 + (t < pa ? Math.sin(t * 40) * .01 * prog(t, pa - .6, pa) : 0);
    if (t < pa) m.pose({ mood: 'stare', armL: [.3, .12], armR: [.3, .12], head: [-.25, .2, 0], look: [.5, -.6], lean: prog(t, 0, pa) * .15, blink: blinkAt(t) });
    else { const k = jump(m, T); m.pose({ mood: T > .8 ? 'happy' : 'shock', lift: k * .9, armL: [2.4, .8], armR: [2.4, .8], head: [-.25, -.1, 0], look: [.5, 0], blink: 1 }); }
    camTo(w, [.8, 3.5, 9.6], [.7, 3.4, 8.7], [-.2, 2.5, -1.0], [-.2, 2.5, -1.0], eio(t / d), T > 0 && T < .2 ? .04 : 0, t); },
    overlay(g, t, d) { if (t > d * .62) { flash(g, t, d * .62, '255,240,180', .4); stamp2d(g, t, d * .62, 'POP!', 1560, GOLD, 170); } } };
};

F.M2 = () => {
  const w = winter({ signs: TAG33, sh: 26 }); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$2', 2.2, 1.1, { bg: CREAM }), b = label('$10', 2.8, 1.3, { bg: GOLD }), fr = label('MARBLE POP', 3.6, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.4, -.8, w.scene); place(b, 1.6, 6.4, -.7, w.scene); place(fr, 1.6, 5.25, -.7, w.scene);
  const gs = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: COATS[i] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.2, .12] }); const q = mpop(.42); inHand(p, q, 'R', -.3, .2); return q; });
  return { w, update(t, d) { tickW(w, t); gs.forEach((q, i) => { q.userData.keep(); q.userData.glow(.4 + .3 * Math.sin(t * 6 + i)); }); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot scarers (N); boo at nine sharp, nobody jumps (N2)
function botScene33(bad) {
  return () => {
    const w = w33({}); const RX = [-5.2, 0, 5.2];
    const ds = RX.map((x, i) => { const r = scareBot(); r.scale.setScalar(.85); place(r, x - 1.2, 0, -1.6, w.scene); r.rotation.y = .5; const p = townsperson(i + 4, { top: COATS[(i + 3) % 8] }); place(p, x + 1.3, 0, -1.2, w.scene); p.rotation.y = -.35;
      const bo = boo3(.7, RED); place(bo, x - .6, 3.4, -1.0, w.scene); bo.visible = false; const ht = hicTag(.7); w.scene.add(ht); return { r, p, bo, ht }; });
    let m = null, pr = null, ph = null, ck = null;
    if (!bad) { m = MS(); place(m, -2.6, 0, .9, w.scene); m.rotation.y = .5; pr = label('ROBOT SCARERS', 4.2, .8, { bg: RED, fg: '#fff' }); place(pr, 0, 5.2, -1.0, w.scene); ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, 0, 4.35, -.9, w.scene); }
    else { ck = label('9:00', 2.0, .8, { bg: INK, fg: '#fff' }); place(ck, 0, 5.3, -1.0, w.scene); }
    return { w, update(t, d) { tickW(w, t); const yell = bad && t > d * .12;
      ds.forEach(({ r, p, bo, ht }, i) => { r.userData.bad(bad); const sw = Math.sin(t * 9 + i); r.userData.arms.forEach((a, j) => { a.rotation.x = -1.2 - (j === 1 && yell ? .3 + Math.max(0, sw) * .3 : sw * .1); }); r.position.x = RX[i] - 1.2 + (yell ? Math.sin(t * 40) * .03 : 0);
        if (bad) { stampIn(bo, t, d * .12 + i * .05, 1); const k = hicPose(p, t, { per: .7 + i * .05, off: i * .3, mood: 'stare', hx: -.3 }); ht.position.set(p.position.x + .6, 4.0 + k * .3, p.position.z + .3); ht.visible = t > d * .55 && k > .3; }
        else { p.pose({ mood: 'neutral', armL: [.3, .15], armR: [.3, .15], head: [-.3, .05, 0], blink: blinkAt(t + i) }); ht.visible = false; } });
      if (!bad) { stampIn(pr, t, d * .05); popIn(ph, t, d * .4); m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.5, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); }
      else stampIn(ck, t, .02);
      camTo(w, [0, 4.8, 15.5], [0, 4.8, 14.5], [0, 2.0, -1.0], [0, 2.0, -1.0], t / d); },
      overlay(g, t, d) { if (bad) { if (t < d * .55) stamp2d(g, t, d * .3, 'EVERYONE KNEW', 1560, INK, 110); else stamp2d(g, t, d * .55, 'NOBODY JUMPED', 1560, RED, 110); } } };
  };
}
F.N = botScene33(false);
F.N2 = botScene33(true);

// MegaSock's own workers line up for Marlo's boxes
F.O = () => {
  const w = winter({ signs: TAG33 }); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const gt = mpop(.45); holdR(m, gt, -.3, .25, 'L');
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickW(w, t); gt.userData.keep(); gt.userData.glow(.6); const q = eio(prog(t, 0, d * .7));
    ws.forEach((p, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2; const hk = hicK(t, .65, i * .25);
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', head: [0, .1 - hk * .25, 0], lift: hk * .15 }); else p.pose({ mood: 'sad', armL: [.9, .1], armR: [.9, .1], head: [0, .15 - hk * .25, 0], lift: hk * .18 }); });
    lb.position.set(ws[1].position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [.3, .12], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'ONE BOX PLEASE', 1560, INK, 100); } };
};

F.Q = () => {
  const w = winter({ signs: ALL15, sh: 40, far: 150 });
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14;
  for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.0, .12] }); const q = mpop(.4); q.userData.glow(.4); inHand(p, q, 'R', -.3, .2); }
  const wl = label('WAITING LIST: 70,000 FAMILIES', 9.6, .9, { bg: GOLD }); place(wl, 13, 6.4, -.9, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// this morning: the hiccups again (R); he opens his front door (S) and the whole street yells BOO (S2)
F.R = () => {
  const r = room({ night: false, tv: '', winX: -3.6 }); r.tv.visible = r.couch.visible = r.lamp.visible = false; const w = r.w;
  const m = MS(); place(m, 0, 0, -1.0, w.scene); const cup = mug({}); cup.scale.setScalar(.5); inHand(m, cup, 'R', -.3, .15);
  const lb = label('THIS MORNING', 2.4, .55, { bg: CREAM }); place(lb, 0, 5.0, -2.9, w.scene); const tg = hicTag(1); w.scene.add(tg);
  return { w, update(t, d) { popIn(lb, t, .05, .9); cup.userData.keep(); const k = hicPose(m, t, { per: .6, off: .35, mood: 'sad', armL: [.3, .15], armR: [1.2, -.1] }); tg.position.set(1.2, 4.0 + k * .3, -.8); tg.visible = k > .3; tg.scale.setScalar(.8 + k * .4);
    camTo(w, [.3, 3.4, 9.0], [.2, 3.2, 7.8], [0, 2.7, -1.0], [0, 2.7, -1.0], eio(t / d)); },
    overlay(g, t, d) { hicStamp(g, t, .6, 1560, .35); } };
};
F.S = () => {
  const w = w33({}); const dr = houseDoor(w, 3, C.red); const m = MS(); place(m, 0, 0, -3.6, w.scene);
  const xs = [-5.4, -4.0, -2.6, 2.6, 4.0, 5.4]; const ps = xs.map((x, i) => { const p = i === 0 ? granny() : (i === 5 ? person(MAILC) : townsperson(i + 1, { top: COATS[(i + 2) % 8] })); place(p, x, 0, -1.0 + Math.abs(x) * .05, w.scene); p.rotation.y = -Math.sign(x) * .9; return p; });
  const bo = boo3(1.3); place(bo, 0, 5.6, -2.0, w.scene); let sw = 1;
  return { w, update(t, d, P) { tickW(w, t); sw = P ? P('S2', 0) : d * .35; const T = t - sw;
    dr.rotation.y = -eo(prog(t, .05, .4)) * 1.6; const q = eo(prog(t, .2, sw)); m.position.z = lerp(-3.6, -1.9, q);
    if (t < sw) { hicPose(m, t, { per: .55, mood: 'sad' }); ps.forEach((p, i) => p.pose({ mood: 'smug', armL: [.3, .12], armR: [.3, .12], lean: .1, blink: blinkAt(t + i) })); }
    else { const k = jump(m, T); m.pose({ mood: T > .8 ? 'happy' : 'shock', lift: k * 1.1, armL: [2.4, .9], armR: [2.4, .9], head: [0, -.15, 0], blink: 1 }); ps.forEach(p => scareUp(p, t, 'happy')); }
    stampIn(bo, t, sw + .02, 1); bo.rotation.z = -.06;
    camTo(w, [0, 3.8, 11.5], [0, 4.2, 13.5], [0, 2.4, -2.4], [0, 2.6, -2.2], eio(t / d), T > 0 && T < .25 ? .05 : 0, t); },
    overlay(g, t, d) { if (t >= sw) { flash(g, t, sw, '255,240,180', .45); if (t > sw + d * .25) stamp2d(g, t, sw + d * .25, 'GONE!', 1560, GREEN, 170); } else hicStamp(g, t, .55); } };
};

F.Z = recap(['HICCUPS FOR 3 HOURS', 'BOO CREW, $2', '$1,000,000'], ALL15);

// ================= EP34: the snooze button
// ---------- props: a bed, alarm clocks, KNOCK! tags, the gold Marble Muffin, a city bus, nightcaps, robot knockers
const TAG34 = ['', '', '', 'KNOCK KNOCK', '', '', ''];
const ALL16 = ['ODD PAIRS', 'NO SQUEAK', 'GOLDEN TOAST', 'KNOCK KNOCK', 'BOO CREW', 'TAB TAPE', 'PLOW PALS'];
const QUILT = 0x2e86ff, PJ = [0x8fb8ff, 0xf2a9a0, 0xb8e0c8, 0xd9c2f0, 0xfff0a8, 0x9fd6e0];
const MORN34 = { bg: 0xf9d7a0, env: .82, sun: 2.0 };
// a bed along x; head (pillow) at -x. mattress top at y 1.15
export function bed(o = {}) {
  const g = new THREE.Group(), L = o.L ?? 5.0, Wd = o.w ?? 2.4;
  place(box(L, .5, Wd, WOOD, .06), 0, .45, 0, g); [-1, 1].forEach(s => [-1, 1].forEach(k => place(box(.2, .3, .2, LEG, .03), s * (L / 2 - .2), .15, k * (Wd / 2 - .2), g)));
  place(box(L - .1, .45, Wd - .1, CREAM, .12, .9), 0, .92, 0, g);
  place(box(.25, 2.4, Wd + .1, WOOD, .08), -L / 2 - .05, 1.2, 0, g); place(sph(.14, M(C.gold, .25, .4)), -L / 2 - .05, 2.45, Wd / 2, g); place(sph(.14, M(C.gold, .25, .4)), -L / 2 - .05, 2.45, -Wd / 2, g);
  const pl = box(.9, .32, 1.4, 0xffffff, .14, .9); place(pl, -L / 2 + .65, 1.3, 0, g);
  g.userData = { top: 1.15 }; if (o.s) g.scale.setScalar(o.s); return g;
}
// a twin-bell alarm clock; origin at the bottom. userData.ring(k, t) shakes it, set(txt) the time
export function clock(s = 1, o = {}) {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); const c = o.c ?? RED;
  const body = cyl(.5, .5, .36, M(c, .35, .2), 32); body.rotation.x = Math.PI / 2; place(body, 0, .66, 0, b);
  const face = label(o.txt ?? '7:00', .8, .8, { bg: CREAM, rad: 400, size: 300 }); place(face, 0, .66, .19, b);
  const rim = mesh(new THREE.TorusGeometry(.5, .05, 8, 32), M(C.gold, .25, .5)); place(rim, 0, .66, .18, b);
  const bells = [-1, 1].map(sx => { const q = mesh(new THREE.SphereGeometry(.26, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M(C.gold, .2, .6)); q.rotation.z = sx * .55; place(q, sx * .32, 1.12, 0, b); return q; });
  const ham = new THREE.Group(); place(ham, 0, 1.16, 0, b); place(cyl(.025, .025, .3, C.ink, 6), 0, .1, 0, ham); place(sph(.06, C.ink), 0, .26, 0, ham);
  [-1, 1].forEach(sx => { const l = cyl(.04, .03, .3, C.ink, 8); l.rotation.z = sx * .5; place(l, sx * .3, .17, 0, b); });
  g.userData = { b, face, set: t => face.userData.set(t), ring(k, t) { b.rotation.z = k * Math.sin(t * 60) * .12; b.position.y = k * Math.abs(Math.sin(t * 30)) * .06; ham.rotation.z = k * Math.sin(t * 90) * .7; } };
  g.scale.setScalar(s); return g;
}
const knockTag = (s = 1, c = CREAM) => label('KNOCK!', 1.6 * s, .6 * s, { bg: c, fg: c === CREAM ? INK : '#fff', rad: 24, border: '#14213d' });
const ringTag = (s = 1) => label('RING!', 1.3 * s, .55 * s, { bg: RED, fg: '#fff', rad: 22 });
// the gold Marble Muffin: gold wrapper, a muffin top and a gold marble; userData.glow(k)
export function muffin(s = 1, gold = true) {
  const g = new THREE.Group(); const wm = gold ? goldMat() : M(0xe4572e, .5);
  place(cyl(.32, .24, .36, wm, 18), 0, .18, 0, g); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; place(box(.03, .34, .04, gold ? M(0xc98a00, .3, .5) : M(0xb8421e, .5), .01), Math.cos(a) * .29, .18, Math.sin(a) * .29, g); }
  const top = sph(.38, M(0xb8743a, .75)); top.scale.set(1, .62, 1); place(top, 0, .42, 0, g);
  const r = rand(9); for (let i = 0; i < 6; i++) place(sph(.045, M(0x5a3a22, .7)), (r() - .5) * .45, .55 + r() * .06, (r() - .5) * .45, g);
  if (gold) place(sph(.12, M(C.gold, .12, .6)), 0, .66, 0, g);
  g.userData = { glow: k => { if (gold) wm.emissiveIntensity = k * 1.6; } }; g.scale.setScalar(s); return g;
}
function mbasket(s = 1) { const g = basket(0xc98f55, 1); [[-.25, -.1], [.22, -.12], [0, .2], [.05, -.25]].forEach(([x, z]) => { const q = muffin(.55); place(q, x, .45, z, g); q.userData.glow(.4); }); g.scale.setScalar(s); return g; }
// a city bus driving along x; userData.go(x) moves it and turns the wheels
function bus() {
  const g = new THREE.Group(); place(box(7.2, 2.6, 2.4, 0x2fa36b, .3, .5), 0, 1.75, 0, g); place(box(7.25, .5, 2.45, 0xfbf7ee, .1), 0, .75, 0, g);
  for (let i = 0; i < 5; i++) { const wn = label('', 1.05, .95, { bg: '#bfe6ff', rad: 30 }); place(wn, -2.8 + i * 1.3, 2.25, 1.22, g); }
  const sg = label('MARBLE ST', 2.2, .45, { bg: INK, fg: '#f5b700', rad: 12 }); place(sg, 1.2, 3.25, 1.22, g); sg.rotation.y = 0;
  const ws = [-2.4, 2.4].map(x => { const w = wheel(); w.scale.setScalar(1.0); place(w, x, .55, 1.25, g); return w; });
  place(box(.1, .5, .5, M(0xfff3b0, .2), .04), 3.62, 1.0, .8, g);
  g.userData.go = x => { g.position.x = x; ws.forEach(w => { w.userData.sp.rotation.z = -x / .58; }); }; return g;
}
// pajamas: a townsperson in a pastel top with a nightcap
function pjs(i) { const p = townsperson(i, { top: PJ[i % 6], pant: PJ[(i + 2) % 6] }); const hd = p.userData.R.head || null; const cap = mesh(new THREE.ConeGeometry(.55, 1.1, 16), M(PJ[(i + 3) % 6], .8)); cap.rotation.z = .5; const pom = sph(.14, M(0xfbf7ee, .8)); place(pom, -.5, .45, 0, cap);
  const H = p.userData.R; const host = H.head ?? H.hd ?? null; if (host) place(cap, .25, 1.75, 0, host); else place(cap, .2, 4.1, 0, p.children[0]); return p; }
function knockBot() { const r = robot(); r.userData.arms.forEach(a => { a.rotation.x = -1.3; }); const hm = new THREE.Group(); place(cyl(.05, .05, .9, C.ink, 8), 0, 0, 0, hm); const hh = box(.6, .35, .35, M(0x8d99ae, .3, .6), .05); place(hh, 0, .5, 0, hm); place(hm, 0, -.8, .2, r.userData.arms[1]); r.userData.hm = hm; return r; }
// lying in bed: head toward -x, top arm = armL
const lieM = (m, x = 2.15, y = 1.95, z = -1.3) => { m.rotation.set(0, 0, Math.PI / 2); m.position.set(x, y, z); return m; };
const sleepPose = (m, t, o = {}) => m.pose({ mood: o.mood ?? 'neutral', armL: o.armL ?? [.2, .1], armR: [.1, .1], head: [0, 0, 0], blink: o.blink ?? .1 });
// slap the snooze: armL swings up over the head toward the clock, k 0..1
const slap = (m, t, k, mood = 'sad') => m.pose({ mood, armL: [lerp(.3, 2.3, k), lerp(.1, -.1, k)], armR: [.1, .1], head: [0, 0, -.6], blink: .15 });
function bedroom(o = {}) {
  const r = room({ night: false, tv: '', winX: o.winX ?? 3.6 }); r.tv.visible = r.couch.visible = r.lamp.visible = false; const w = r.w;
  w.scene.background = new THREE.Color(0xf3d9b0);
  const bd = bed(); place(bd, .4, 0, -1.4, w.scene);
  const st = ctable({ w: 1.2, d: 1.0, h: 1.4, c: WOOD }); place(st, -3.0, 0, -1.2, w.scene);
  const ck = clock(.8, { txt: o.txt ?? '7:00' }); place(ck, -3.0, 1.47, -1.0, w.scene); ck.rotation.y = .35;
  const m = MS(); lieM(m); w.scene.add(m);
  const bl = box(2.2, 1.5, 1.9, M(QUILT, .9), .4); place(bl, 2.0, 1.8, -1.3, w.scene);
  const bt = box(.3, 1.52, 1.92, M(0xfbf7ee, .9), .12); place(bt, .95, 1.8, -1.3, w.scene);
  return { w, m, ck, st, bl };
}
const camBed = (w, t, d, o = {}) => camTo(w, o.a ?? [-.9, 4.6, 13.6], o.b ?? [-1.0, 4.4, 12.4], o.la ?? [-1.0, 2.0, -1.2], o.lb ?? [-1.1, 2.0, -1.2], eio(t / d), o.sh ?? 0, t);
const knockPose = (p, t, k = 1, mood = 'smug', side = 'R') => { const s = Math.max(0, Math.sin(t * 22)) * k; const arm = [1.5 + s * .25, -.2]; p.pose({ mood, armL: side === 'L' ? arm : [.3, .12], armR: side === 'R' ? arm : [.3, .12], lean: .04 + s * .04, head: [0, .05, 0], blink: blinkAt(t) }); return s; };
const w34 = (o = {}) => winter({ signs: [], ...MORN34, ...o });

function marble16(second, hitF = .44) {
  return () => {
    const w = winter({ signs: second ? TAG34 : [], ...MORN34 }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? mbasket(1.4) : clock(1.3); place(pr, -2.1, second ? 2.4 : 2.2, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickW(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = Math.sin(t * 1.6) * .5; if (!second) pr.userData.ring(t < hit ? 1 : 0, t);
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1], blink: !after && !second ? .45 : 1 });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble16(false, .5); F.L = marble16(true, .6);

// ================= SCENES (EP34)
// snooze, nine times (A); still snoozes (R)
function snoozeShot(o = {}) {
  return () => {
    const b = bedroom({ txt: o.txt ?? '7:00' }); const { w, m, ck } = b; const rt = ringTag(.8); w.scene.add(rt);
    const lb = o.label ? label(o.label, 2.4, .6, { bg: CREAM }) : null; if (lb) place(lb, -1.0, 4.2, -2.9, w.scene);
    return { w, update(t, d) { if (lb) popIn(lb, t, .05, .9); const per = o.per ?? d, ph = (t % per) / per; const ringing = ph < .45; const k = ph < .45 ? 0 : (ph < .6 ? eo(prog(ph, .45, .6)) : 1 - eo(prog(ph, .75, 1)));
      ck.userData.ring(ringing ? 1 : 0, t); rt.position.set(-2.6, 3.4, -.6); rt.visible = ringing && Math.sin(t * 20) > -.6; rt.rotation.z = .15;
      slap(m, t, k, ringing ? 'sad' : 'neutral');
      camBed(w, t, d, o.cam ?? {}); },
      overlay(g, t, d) { const per = o.per ?? d; const n = Math.floor(t / per); if (o.count) { stamp2d(g, t, n * per + per * .5, 'SNOOZE x' + Math.min(9, o.count0 + n), 1560, BLUE, 140); } else stamp2d(g, t, d * .5, o.stamp ?? 'SNOOZE', 1560, BLUE, 150); } };
  };
}
F.A = snoozeShot({ per: .53, count: true, count0: 7, label: 'SNOOZE' });

// coin rain: alarm clocks and gold muffins
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const c = i % 2 ? clock(1.3) : mbasket(1.3); c.rotation.set(0, (i - 1.5) * .5, 0); place(c, x, 0, z, w.scene); });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 2 ? clock(.8) : muffin(1.1); if (q.userData.glow) q.userData.glow(.7); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.9, 5.2 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .3, Math.sin(t + i) * .8, 0); if (q.userData.ring) q.userData.ring(1, t + i); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// missed the bus; boss docks him $50
F.B = () => {
  const w = w34({ far: 160 }); const bs = bus(); place(bs, 0, 0, 4.4, w.scene); const m = MS(); w.scene.add(m);
  return { w, update(t, d) { tickW(w, t); const a = d * .2; bs.userData.go(lerp(2.6, 14, eio(prog(t, a, d * .95))));
    const q = prog(t, 0, d * .75); m.position.set(lerp(-3.4, -.6, eo(q)), 0, 2.4); m.rotation.y = 1.4;
    if (q < 1) m.pose({ walk: t * 15, mood: t > a ? 'shock' : 'sad', armL: [2.0 + Math.sin(t * 15) * .3, .3], lean: .15, head: [-.4, .05, 0], blink: 1 }); else m.pose({ mood: 'sad', armL: [.2, .12], armR: [.2, .12], head: [-.5, .2, 0], blink: blinkAt(t) });
    camTo(w, [-1.0, 5.0, 24.0], [0, 5.0, 23.0], [.5, 2.0, 3.0], [1.5, 2.0, 3.0], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .62) stamp2d(g, t, d * .3, 'MISSED!', 1560, RED, 160); else stamp2d(g, t, d * .62, '-$50', 1560, RED, 190); } };
};

// three alarm clocks, snoozed all three
F.C = () => {
  const b = bedroom({}); const { w, m, ck } = b; ck.visible = false;
  const cs = [0, 1, 2].map(i => { const c = clock(.62, { c: [RED, BLUE, GREEN][i], txt: ['7:00', '7:05', '7:10'][i] }); w.scene.add(c); return c; });
  cs[0].position.set(-3.35, 1.47, -1.3); cs[1].position.set(-2.65, 1.47, -.95); cs[2].position.set(-3.1, 1.47, -.55);
  const lb = label('3 CLOCKS', 2.4, .6, { bg: CREAM }); place(lb, -1.0, 4.2, -2.9, w.scene);
  return { w, update(t, d) { const s = d * .38; popIn(lb, t, .05, .9);
    cs.forEach((c, i) => { c.rotation.y = .3 - i * .2; const off = s + i * (d - s) * .28; c.userData.ring(t < off ? 1 : 0, t + i); });
    const ph = t < s ? 0 : ((t - s) % ((d - s) * .28)) / ((d - s) * .28); const k = t < s ? 0 : Math.sin(clamp(ph) * Math.PI);
    slap(m, t, k, 'sad'); camBed(w, t, d, {}); },
    overlay(g, t, d) { const s = d * .38; if (t < s) stamp2d(g, t, .08, 'RING RING RING', 1560, RED, 110); else { const n = Math.min(3, 1 + Math.floor((t - s) / ((d - s) * .28))); stamp2d(g, t, s + (n - 1) * (d - s) * .28, 'SNOOZE ' + n, 1560, BLUE, 140); } } };
};

// the neighbour knocks; he is up in one second
F.D = () => {
  const w = w34({}); const dr = houseDoor(w, 3, C.red); const m = MS(); place(m, 0, 0, -3.6, w.scene);
  const nb = townsperson(3, { top: COATS[5] }); place(nb, 1.25, 0, -2.6, w.scene); nb.rotation.y = -.9; const kt = knockTag(.8); w.scene.add(kt);
  return { w, update(t, d) { tickW(w, t); const a = d * .42, T = t - a;
    const s = t < a ? knockPose(nb, t, 1, 'neutral') : 0; if (t >= a) nb.pose({ mood: 'happy', armL: [.3, .12], armR: [.3, .12], head: [-.2, 0, 0], blink: blinkAt(t) });
    kt.position.set(.7, 3.3 + (t % .3) * .3, -2.4); kt.visible = t < a && s > .3; kt.rotation.z = .12;
    dr.rotation.y = -eo(prog(t, a, a + .2)) * 1.6; const q = eo(prog(t, a + .05, a + .35)); m.position.z = lerp(-3.6, -2.2, q); m.visible = t > a;
    const k = jump(m, T); m.pose({ mood: T > .6 ? 'happy' : 'shock', lift: k * .9, armL: [2.4, .8], armR: [2.4, .8], head: [0, -.1, 0], blink: 1 });
    camTo(w, [.4, 3.6, 10.5], [.3, 3.5, 9.4], [.3, 2.4, -2.6], [.3, 2.4, -2.6], eio(t / d), T > 0 && T < .25 ? .04 : 0, t); },
    overlay(g, t, d) { const a = d * .42; if (t < a) stamp2d(g, t, .08, 'KNOCK KNOCK', 1560, INK, 130); else { flash(g, t, a, '255,240,180', .45); stamp2d(g, t, a + .2, '1 SECOND', 1560, GREEN, 140); } } };
};

// half the street is late (E); running for the bus in pajamas (E2)
F.E = () => {
  const w = w34({ far: 160 }); const m = MS(); place(m, 0, 0, -2.4, w.scene); const dr = houseDoor(w, 3, C.red); dr.rotation.y = -1.6;
  const ps = [0, 1, 2, 3, 4].map(i => { const p = pjs(i + 1); w.scene.add(p); return p; });
  const lb = label('LATE!', 1.8, .6, { bg: RED, fg: '#fff' }); place(lb, 0, 5.0, -2.2, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(lb, t, d * .5, .9);
    ps.forEach((p, i) => { const x = lerp(-10 - i * 2.2, 12 - i * 2.2, (t + i * .1) / d); p.position.set(x, 0, -.2 + (i % 2) * 1.2); p.rotation.y = 1.4; p.pose({ walk: t * 16 + i, mood: i % 2 ? 'shock' : 'sad', lean: .18, armL: [1.2, .2], armR: [.3 + Math.sin(t * 16 + i) * .6, .1], blink: 1 }); });
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', head: [Math.sin(t * 3.4) * .7, -.05, 0], look: [Math.sin(t * 3.4), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [0, 5.0, 17.0], [0, 5.6, 19.0], [0, 2.4, -1.0], [0, 2.6, -1.2], eio(t / d)); } };
};
F.E2 = () => {
  const w = w34({ far: 160 }); const bs = bus(); place(bs, 0, 0, 5.0, w.scene);
  const ps = [0, 1, 2, 3, 4, 5].map(i => { const p = pjs(i + 2); w.scene.add(p); return p; });
  return { w, update(t, d) { tickW(w, t); bs.userData.go(lerp(3, 10, eio(t / d)));
    ps.forEach((p, i) => { const x = lerp(-5 + (i % 3) * 1.4, -1 + (i % 3) * 1.4, t / d); p.position.set(x - (i > 2 ? 1.6 : 0), 0, 1.4 + (i % 3) * .8 + (i > 2 ? .5 : 0)); p.rotation.y = 1.3; p.pose({ walk: t * 17 + i * 1.3, mood: i % 2 ? 'shock' : 'sad', lean: .2, armL: [2.2 + Math.sin(t * 9 + i) * .3, .3], armR: [.3, .1], blink: 1 }); });
    camTo(w, [-1.0, 5.0, 25.0], [.5, 5.0, 24.0], [0, 2.2, 3.0], [1.5, 2.2, 3.0], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'WAIT!', 1560, RED, 170); } };
};

// you can snooze a clock, you can't snooze a knock
F.G = () => {
  const w = world(0x1f6f78, { floor: 0x2b858f, env: .85, sun: 2.4, sh: 12 }); place(box(40, 22, .4, 0x2a8a95, .02, .9), 0, 11, -5, w.scene);
  const m = MS(); place(m, -.4, 0, -.8, w.scene); const tb = ctable({ w: 1.2, d: 1.0, h: 1.4 }); place(tb, -2.3, 0, -.9, w.scene); const ck = clock(.7); place(ck, -2.3, 1.47, -.8, w.scene); ck.rotation.y = .4;
  const dp = doorP(0xe4572e); place(dp, 2.0, 0, -2.0, w.scene); dp.rotation.y = -.35; const kt = knockTag(.8); place(kt, 1.6, 3.4, -1.6, w.scene);
  return { w, update(t, d) { const s1 = d * .5, T = t - s1;
    ck.userData.ring(t < s1 * .55 ? 1 : 0, t);
    if (t < s1) { const k = eo(prog(t, s1 * .35, s1 * .55)); m.pose({ mood: 'smug', armL: [lerp(.3, 1.3, k), lerp(.12, -.55, k)], armR: [.3, .12], head: [-.4, .1, 0], look: [-.6, -.3], blink: blinkAt(t) }); kt.visible = false; }
    else { stampIn(kt, t, s1, 1); kt.rotation.z = Math.sin(t * 30) * .08; const k = jump(m, T - .05); m.pose({ mood: T > .6 ? 'idea' : 'shock', lift: k * 1.0, armL: [2.3, .8], armR: [2.3, .8], head: [.4, -.1, 0], look: [.8, 0], blink: 1 }); }
    camTo(w, [0, 3.6, 13.5], [0, 3.5, 12.5], [0, 2.6, -1], [0, 2.6, -1], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .5) stamp2d(g, t, .08, 'CLOCK = SNOOZE', 420, BLUE, 90); else stamp2d(g, t, d * .5, 'KNOCK = UP!', 420, GREEN, 100); } };
};

// Knock Knock: a real knock at your door, any time, $1
F.H = () => {
  const w = winter({ signs: TAG34, ...MORN34 }); const sg = w.houses[3].userData.sign;
  const st = ctable({ w: 3.0, d: 1.2, h: 1.4, c: WOOD }); place(st, 0, 0, -1.2, w.scene); const m = MS(); place(m, 0, 0, -2.4, w.scene);
  const ck = clock(.55); place(ck, -.9, 1.47, -1.1, w.scene);
  const gl = label('ANY TIME YOU WANT', 2.8, .5, { bg: CREAM, rad: 10 }); place(gl, 0, 1.15, -.58, w.scene);
  const pr = label('$1', 1.4, .8, { bg: GOLD }); place(pr, 1.6, 4.3, -1.9, w.scene); pr.rotation.z = -.05;
  const cs = [0, 1, 2].map(i => { const p = pjs(i + 4); w.scene.add(p); return p; });
  return { w, update(t, d) { tickW(w, t); stampIn(sg, t, d * .02); popIn(gl, t, d * .3, 1); ck.userData.ring(Math.sin(t * 2) > .6 ? 1 : 0, t);
    cs.forEach((p, i) => { const q = eo(prog(t, d * .1 + i * .25, d * .65 + i * .2)); p.position.set(lerp(9 + i * 2, 1.5 + i * 1.6, q), 0, .4 + (i % 2) * .6); p.rotation.y = -1.57 + q * .9; if (q < 1) p.pose({ walk: t * 8 + i, mood: 'sad', blink: .35 }); else p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.0, .1], blink: blinkAt(t + i) }); });
    const ks = Math.max(0, Math.sin(t * 22)); m.pose({ mood: 'happy', armL: [1.2, -.25], armR: [1.6 + ks * .3, -.2], head: [0, -.05, 0], blink: blinkAt(t) }); stampIn(pr, t, d * .8);
    camTo(w, [.6, 4.8, 14.5], [.6, 4.6, 13.4], [.4, 2.6, -1.4], [.4, 2.6, -1.4], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'KNOCK KNOCK', 1560, GOLD, 130); } };
};

// 50,000 doors knocked
F.I = () => {
  const w = world(0xcfe3f0, { floor: 0xefe6d2, env: .85, sun: 2.2, sh: 30, far: 140 }); const cols = 30, rows = 30, n = cols * rows;
  const dm = new THREE.InstancedMesh(new THREE.BoxGeometry(.8, 1.3, .12), M(0xffffff, .5), n); dm.castShadow = true; dm.frustumCulled = false; w.scene.add(dm);
  const col = new THREE.Color(); const DC = [0xe4572e, 0x2e86ff, 0x2fa36b, 0x7b5fc7, 0xf5b700, 0x1f6f78]; for (let i = 0; i < n; i++) dm.setColorAt(i, col.set(DC[i % 6])); dm.instanceColor.needsUpdate = true;
  const km = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 10, 8), M(C.gold, .15, .6), n); km.frustumCulled = false; w.scene.add(km);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24 + c * 1.6, -58 + r * 1.9]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 DOORS', 4.6, 1, { bg: CREAM }); place(cnt, 0, 7.8, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(dm, i, x, .65 * s, z, s); setI(km, i, x + .25 * s, .65 * s, z + .08, s); }); doneI(dm); doneI(km);
    cnt.userData.set((Math.round(Math.min(50000, k * 50000 / n) / 10) * 10).toLocaleString('en-US') + ' DOORS'); const ks = Math.max(0, Math.sin(t * 22)); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [1.6 + ks * .3, -.2], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// winter: everyone wants 7 a.m.
F.J = () => {
  const w = winter({ signs: TAG34, ...DUSK }); doorLight(w); const m = MS(); place(m, 0, 0, -.6, w.scene);
  const ps = row33(w, [-4.2, -2.6, 2.6, 4.2], -1.8, { seed: 3 }); ps.forEach(p => { p.rotation.y = -Math.sign(p.position.x) * .5; });
  const tg = ps.map(p => { const q = label('7:00', 1.2, .55, { bg: GOLD, rad: 20 }); w.scene.add(q); return q; });
  const lb = label('7:00 AM', 3.0, .9, { bg: RED, fg: '#fff' }); place(lb, 0, 6.3, -1.6, w.scene);
  return { w, update(t, d) { tickW(w, t); stampIn(lb, t, d * .5);
    ps.forEach((p, i) => { const up = Math.sin(t * 8 + i) * .15; p.pose({ mood: 'smug', armL: [2.7, .3 + up], armR: [.2, .12], head: [-Math.sign(p.position.x) * .3, 0, 0], blink: blinkAt(t + i) }); tg[i].position.set(p.position.x, 4.6 + up * .5, p.position.z + .3); popIn(tg[i], t, d * .1 + i * .08, 1); });
    m.pose({ mood: t > d * .5 ? 'shock' : 'neutral', head: [Math.sin(t * 3) * .5, -.05, 0], look: [Math.sin(t * 3), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [0, 4.8, 15.5], [0, 4.6, 14.0], [0, 2.8, -1.0], [0, 2.8, -1.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .05); } };
};

// one Marlo, 3,000 doors, half the town overslept
F.J2 = () => {
  const w = winter({ signs: [], ...DUSK }); doorLight(w);
  const ds = [-2, -1, 0, 1, 2].map(i => { const dp = doorP(DC34[(i + 2) % 5]); place(dp, i * 2.3, 0, -1.8, w.scene); return dp; });
  const zz = ds.map(d0 => { const z = ZZ(); place(z, d0.position.x + .5, 3.4, -1.4, w.scene); z.visible = false; return z; });
  const m = MS(); w.scene.add(m); m.scale.setScalar(.85);
  const a = label('3,000 DOORS', 4.0, .85, { bg: CREAM }); place(a, 0, 5.2, -2.6, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(a, t, .05, .9); const s = d * .45;
    if (t < s) { const x = -4.6 + (t / s) * 9.2; m.position.set(x, 0, -.6); m.rotation.y = 1.3; m.pose({ walk: t * 18, mood: 'shock', lean: .22, armL: [1.5 + Math.max(0, Math.sin(t * 30)) * .3, -.2], blink: 1 }); }
    else { m.position.set(4.4, 0, -.4); m.rotation.y = -.4; m.pose({ mood: 'sad', armL: [.2, .12], armR: [.2, .12], lean: .25, head: [0, .25, 0], blink: blinkAt(t) }); }
    zz.forEach((z, i) => { popIn(z, t, s + .1 + i * .1, .9); if (z.visible) z.position.y = 3.4 + Math.sin(t * 3 + i) * .15; });
    camTo(w, [.2, 4.4, 15.5], [.2, 4.6, 16.4], [.2, 2.6, -1.0], [.2, 2.7, -1.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .06); if (t >= d * .55) stamp2d(g, t, d * .62, 'OVERSLEPT', 1560, RED, 140); } };
};
const DC34 = [0xe4572e, 0x2e86ff, 0x2fa36b, 0x7b5fc7, 0x1f6f78];

// the early birds: grandmas up at five
F.K = () => {
  const w = winter({ signs: TAG34, ...DUSK }); doorLight(w); const m = MS(); place(m, 0, 0, -.6, w.scene);
  const gs = [-1.9, 1.9, 3.6].map((x, i) => { const g0 = granny(); place(g0, x, 0, -3.3, w.scene); return g0; });
  const la = label('UP AT 5:00', 2.6, .6, { bg: GOLD }); place(la, .6, 5.75, -1.2, w.scene);
  return { w, update(t, d) { tickW(w, t); const a = d * .3;
    m.pose({ mood: t < a ? 'idea' : 'happy', armL: t < a ? [1.3 + Math.abs(Math.sin(t * 14)) * .3, .1] : [.3, .12], armR: t < a ? [.3, .12] : [1.6, -.6], head: [0, -.05, 0], blink: blinkAt(t) });
    gs.forEach((p, i) => { const s = a + i * .3; const q = eo(prog(t, s, s + .45)); p.position.z = lerp(-3.4, -1.4 + (i === 2 ? -.6 : 0), q); p.visible = q > 0; p.pose({ walk: q < 1 ? t * 10 : undefined, mood: 'happy', armL: [.3, .12], armR: q >= 1 ? [1.5 + Math.max(0, Math.sin(t * 22 + i)) * .25, -.2] : [.3, .12], blink: blinkAt(t + i) }); });
    stampIn(la, t, d * .55);
    camTo(w, [.6, 5.0, 15.0], [.6, 4.8, 14.0], [.6, 2.6, -1.0], [.6, 2.6, -1.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .06); } };
};

// nobody snoozes a grandma
F.K2 = () => {
  const w = w34({}); const dr = houseDoor(w, 4, C.ink); const gm = granny(); place(gm, 6.55 + 1.3, 0, -2.6, w.scene); gm.rotation.y = -.9;
  const v = pjs(3); place(v, 6.55, 0, -3.6, w.scene); const kt = knockTag(.75); w.scene.add(kt);
  return { w, update(t, d) { tickW(w, t); const a = d * .4, T = t - a;
    if (t < a) { const s = knockPose(gm, t, 1, 'smug'); kt.position.set(6.55 + .7, 3.2, -2.3); kt.visible = s > .3; kt.rotation.z = .12; } else { kt.visible = false; gm.pose({ mood: 'happy', armL: [.3, .12], armR: [.3, .12], blink: blinkAt(t) }); }
    dr.rotation.y = -eo(prog(t, a, a + .18)) * 1.6; const q = eo(prog(t, a + .02, a + .3)); v.position.z = lerp(-3.6, -2.3, q); v.visible = t > a;
    const k = jump(v, T); v.pose({ mood: T > .7 ? 'happy' : 'shock', lift: k * .8, armL: [2.4, .8], armR: [2.4, .8], blink: 1 });
    camTo(w, [6.8, 3.4, 10.0], [6.8, 3.3, 9.2], [6.8, 2.3, -2.6], [6.8, 2.3, -2.6], eio(t / d), T > 0 && T < .2 ? .04 : 0, t); },
    overlay(g, t, d) { if (t > d * .4) { flash(g, t, d * .4, '255,240,180', .4); stamp2d(g, t, d * .45, 'UP!', 1560, GREEN, 180); } } };
};

// the Marble Muffin: warm, but only if you open the door
F.M = () => {
  const w = w34({ flakes: true }); const dr = houseDoor(w, 4, C.ink); const X = 6.55;
  const ss = ctable({ w: .9, d: .8, h: 1.2, c: WOOD }); place(ss, X + .9, 0, -2.4, w.scene); const mf = muffin(.9); place(mf, X + .9, 1.27, -2.3, w.scene); const sm = steam(w, 8, 4);
  const tl = label('MARBLE MUFFIN', 2.2, .5, { bg: GOLD }); place(tl, X + .3, 2.95, -2.9, w.scene);
  const v = pjs(5); place(v, X, 0, -3.7, w.scene); const held = muffin(.55); inHand(v, held, 'R', -.32, .2); held.visible = false;
  return { w, update(t, d) { tickW(w, t); stampIn(tl, t, .08); const a = d * .55; mf.userData.glow(.4 + .25 * Math.sin(t * 6)); held.userData.glow(.5); mf.rotation.y = t * .8;
    sm(t, t < a + .5 ? [[X + .9, 1.95, -2.3]] : [[0, -30, 0]], .45);
    dr.rotation.y = -eo(prog(t, a, a + .2)) * 1.6; const q = eo(prog(t, a + .05, a + .4)); v.position.z = lerp(-3.7, -2.9, q); v.visible = t > a;
    const grab = t > a + .55; mf.visible = !grab; held.visible = grab; v.pose({ mood: t > a + .4 ? 'happy' : 'stare', armL: [.3, .12], armR: grab ? [1.4, -.1] : [lerp(.3, .9, q), .1], lean: grab ? 0 : .2 * q, blink: t < a + .3 ? .4 : blinkAt(t) }); held.userData.keep();
    camTo(w, [X + .7, 2.6, 5.4], [X + .4, 3.0, 8.6], [X + .6, 1.3, -2.5], [X + .2, 2.1, -2.6], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .55) stamp2d(g, t, d * .25, 'WARM', 1560, RED, 160); else stamp2d(g, t, d * .6, 'OPEN THE DOOR', 1560, GREEN, 110); } };
};

F.M2 = () => {
  const w = winter({ signs: TAG34, sh: 26, ...MORN34 }); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$1', 2.2, 1.1, { bg: CREAM }), b = label('$2', 2.8, 1.3, { bg: GOLD }), fr = label('MARBLE MUFFIN', 3.6, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.4, -.8, w.scene); place(b, 1.6, 6.4, -.7, w.scene); place(fr, 1.6, 5.25, -.7, w.scene);
  const gs = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: COATS[i] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.2, .12] }); const q = muffin(.55); inHand(p, q, 'R', -.3, .2); return q; });
  return { w, update(t, d) { tickW(w, t); gs.forEach((q, i) => { q.userData.keep(); q.userData.glow(.4 + .3 * Math.sin(t * 6 + i)); }); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot knockers (N); they knock so hard the doors fall off (N2)
function botScene34(bad) {
  return () => {
    const w = w34({}); const DX = [-2.3, 0, 2.3];
    const ds = DX.map((x, i) => { const dp = doorP(DC34[i + 1]); place(dp, x, 0, -2.4, w.scene); const r = knockBot(); r.scale.setScalar(.95); place(r, x + .2, 0, -1.0, w.scene); r.rotation.y = Math.PI; return { dp, r }; });
    const dust = smokeFx(w, 12, 6, 0xd8cfb9);
    let m = null, pr = null, ph = null;
    if (!bad) { m = MS(); place(m, -1.3, 0, 2.2, w.scene); m.rotation.y = .5; m.scale.setScalar(.9); pr = label('ROBOT KNOCKERS', 4.2, .8, { bg: RED, fg: '#fff' }); place(pr, 0, 5.2, -2.0, w.scene); ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, 0, 4.35, -1.9, w.scene); }
    return { w, update(t, d) { tickW(w, t); const fall = d * .42;
      ds.forEach(({ dp, r }, i) => { r.userData.bad(bad); const sw = Math.max(0, Math.sin(t * (bad ? 26 : 10) + i)); r.userData.arms[1].rotation.x = -1.3 - sw * (bad ? .7 : .3); r.userData.arms[0].rotation.x = -.3; r.position.x = DX[i] + .2 + (bad ? Math.sin(t * 40 + i) * .03 : 0);
        const fk = bad ? eo(prog(t, fall + i * .08, fall + i * .08 + .3)) : 0; dp.userData.door.rotation.x = fk * 1.5; dp.userData.door.rotation.y = 0; });
      dust(t, bad && t > fall ? DX.map(x => [x, .3, -1.4]) : [], .7);
      if (!bad) { stampIn(pr, t, d * .05); popIn(ph, t, d * .4); m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.5, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); }
      camTo(w, [0, 4.6, 15.5], [0, 4.6, 14.5], [0, 2.2, -1.2], [0, 2.2, -1.2], t / d, bad && t > fall && t < fall + .4 ? .05 : 0, t); },
      overlay(g, t, d) { if (bad) { if (t < d * .42) stamp2d(g, t, .08, 'BANG BANG', 1560, INK, 130); else stamp2d(g, t, d * .45, 'DOORS FELL OFF', 1560, RED, 110); } } };
  };
}
F.N = botScene34(false);
F.N2 = botScene34(true);

// MegaSock's own workers sign up for Marlo's knock
F.O = () => {
  const w = winter({ signs: TAG34, ...MORN34 }); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const gt = muffin(.55); holdR(m, gt, -.3, .25, 'L');
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickW(w, t); gt.userData.keep(); gt.userData.glow(.6); const q = eio(prog(t, 0, d * .7));
    ws.forEach((p, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2;
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', head: [0, .1, 0], blink: .35 }); else p.pose({ mood: 'happy', armL: [.9, .1], armR: [.9, .1], head: [0, .05, 0], blink: blinkAt(t + i) }); });
    lb.position.set(ws[1].position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [.3, .12], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'SIGN ME UP', 1560, INK, 120); } };
};

F.Q = () => {
  const w = winter({ signs: ALL16, sh: 40, far: 150, ...MORN34 });
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14;
  for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.0, .12] }); const q = muffin(.5); q.userData.glow(.4); inHand(p, q, 'R', -.3, .2); }
  const wl = label('WAITING LIST: 90,000 HOMES', 9.6, .9, { bg: GOLD }); place(wl, 13, 6.4, -.9, w.scene);
  return { w, update(t, d) { tickW(w, t); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// he still snoozes (R); every morning at six (S) a grandma knocks (S2)
F.R = snoozeShot({ per: 1.0, stamp: 'STILL', label: 'TODAY', txt: '6:00', cam: { a: [-.7, 4.2, 12.0], b: [-.8, 4.0, 11.0] } });
F.S = () => {
  const w = w34({}); const dr = houseDoor(w, 3, C.red); const m = MS(); place(m, 0, 0, -3.6, w.scene);
  const gm = granny(); place(gm, 1.3, 0, -2.5, w.scene); gm.rotation.y = -.9; const bk = mbasket(.45); inHand(gm, bk, 'L', -.45, .25);
  const lb = label('6:00 AM', 2.2, .6, { bg: CREAM }); place(lb, -.5, 4.7, -2.8, w.scene); const kt = knockTag(.8); w.scene.add(kt); let sw = 1;
  return { w, update(t, d, P) { tickW(w, t); popIn(lb, t, .05, .9); sw = P ? P('S2', 0) + .35 : d * .5; const T = t - sw; bk.userData.keep();
    if (t < sw) { const s = knockPose(gm, t, 1, 'smug'); kt.position.set(.75, 3.2, -2.3); kt.visible = s > .3; kt.rotation.z = .12; } else { kt.visible = false; gm.pose({ mood: 'happy', armL: [.3, .12], armR: [.3, .12], blink: blinkAt(t) }); }
    dr.rotation.y = -eo(prog(t, sw, sw + .2)) * 1.6; const q = eo(prog(t, sw + .03, sw + .35)); m.position.z = lerp(-3.6, -2.1, q); m.visible = t > sw;
    const k = jump(m, T); m.pose({ mood: T > .6 ? 'happy' : 'shock', lift: k * 1.0, armL: [2.4, .9], armR: [2.4, .9], head: [0, -.1, 0], blink: 1 });
    camTo(w, [.4, 3.6, 10.5], [.3, 3.8, 11.5], [.3, 2.4, -2.5], [.3, 2.5, -2.4], eio(t / d), T > 0 && T < .25 ? .04 : 0, t); },
    overlay(g, t, d) { if (t < sw) stamp2d(g, t, .1, 'KNOCK KNOCK', 1560, INK, 130); else { flash(g, t, sw, '255,240,180', .45); stamp2d(g, t, sw + .25, 'UP!', 1560, GREEN, 180); } } };
};

F.Z = recap(['SNOOZED 9 TIMES', 'KNOCK KNOCK, $1', '$1,000,000'], ALL16);

// ================= EP35: the missed garbage truck
// ---------- props: wheelie bins (hinged lid, wheels, house number), the city garbage truck, trash bags, raccoons, lemons, robot bins, wind debris
const TAG35 = ['', '', '', 'BIN BUDDY', '', '', ''];
const ALL17 = ['ODD PAIRS', 'KNOCK KNOCK', 'GOLDEN TOAST', 'BIN BUDDY', 'BOO CREW', 'TAB TAPE', 'PLOW PALS'];
const BINC = [0x2fa36b, 0x2e86ff, 0x3d5a80, 0x7b5fc7, 0x1f6f78, 0xe4572e];
const STORM35 = { bg: 0x6f7f99, env: .6, sun: 1.3 };
const TRUCKC = 0x2fa36b, BAGC = 0x3b4a3e, LEMONC = 0xf7d02c;
// a wheelie bin; origin at the bottom centre, front +z, handle and wheels at the back. userData.open(k), setNum(txt), glow(k)
export function wbin35(o = {}) {
  const g = new THREE.Group(), c = o.c ?? BINC[0]; const mat = o.gold ? goldMat() : M(c, .5);
  place(box(1.15, 1.55, 1.1, mat, .1), 0, .95, 0, g); place(box(1.2, .14, 1.15, o.gold ? M(0xc98a00, .3, .5) : M(C.ink, .5), .05), 0, .3, 0, g);
  const piv = new THREE.Group(); place(piv, 0, 1.76, -.6, g); place(box(1.3, .12, 1.28, o.gold ? mat : M(c, .45), .05), 0, 0, .62, piv); place(box(.5, .08, .12, C.ink, .03), 0, -.02, 1.24, piv);
  place(box(1.1, .1, .14, C.ink, .04), 0, 1.62, -.66, g);
  [-.5, .5].forEach(x => { const wh = cyl(.2, .2, .14, M(0x23252e, .8), 16); wh.rotation.z = Math.PI / 2; place(wh, x, .2, -.45, g); });
  let num = null; if (o.num !== undefined) { num = label(String(o.num), .7, .7, { bg: o.numBg ?? '#f5b700', fg: '#14213d', rad: 18 }); place(num, 0, 1.05, .56, g); }
  g.userData = { lid: piv, num, open: k => { piv.rotation.x = -k * 1.9; }, setNum: s => num && num.userData.set(s), glow: k => { if (o.gold) mat.emissiveIntensity = k * 1.4; } };
  if (o.s) g.scale.setScalar(o.s); return g;
}
// a black trash bag; origin at the bottom
function tbag35(s = 1) { const g = new THREE.Group(), bm = M(BAGC, .28); const b = sph(.5, bm); b.scale.set(1.05, .85, .95); place(b, 0, .42, 0, g); const b2 = sph(.36, bm); place(b2, .05, .78, 0, g); const k = cyl(.06, .14, .22, bm, 10); place(k, .05, 1.1, 0, g); [-1, 1].forEach(sx => { const ear = mesh(new THREE.ConeGeometry(.08, .3, 8), bm); ear.rotation.z = -sx * .9; place(ear, .05 + sx * .14, 1.24, 0, g); }); g.scale.setScalar(s); return g; }
// the city garbage truck; travels toward +x (cab at +x). userData.go(x), blink(t)
function truck35() {
  const g = new THREE.Group(); const oc = M(TRUCKC, .45, .1);
  place(box(5.0, 2.8, 2.4, oc, .2), -1.0, 2.05, 0, g); place(box(1.9, 2.0, 2.3, M(0xfbf7ee, .45), .18), 2.5, 1.65, 0, g); place(box(6.9, .35, 2.5, C.ink, .06), .1, .62, 0, g);
  place(box(.5, 2.2, 2.3, M(0x1f7a42, .5), .1), -3.6, 1.8, 0, g);
  const gl = M(0x9fd8ff, .05, .2); place(box(.06, .85, 1.9, gl, .02), 3.47, 2.05, 0, g); place(box(1.2, .75, .06, gl, .02), 2.55, 2.05, 1.16, g);
  const ws = []; [-2.6, 2.4].forEach(x => [-1, 1].forEach(z => { const wh = new THREE.Group(); place(wh, x, .62, z * 1.12, g); const r = cyl(.62, .62, .42, M(0x23252e, .8), 24); r.rotation.x = Math.PI / 2; wh.add(r); const hb = box(.5, .14, .44, M(0xc9ced8, .3, .5), .04); wh.add(hb); ws.push(wh); }));
  const lm = new THREE.MeshBasicMaterial({ color: 0xffa31a, toneMapped: false }); place(mesh(new THREE.SphereGeometry(.18, 12, 8), lm, false), 2.5, 2.8, 0, g);
  const lb = label('CITY TRASH', 3.6, .7, { bg: CREAM, rad: 14 }); place(lb, -1.0, 2.2, 1.22, g);
  const dv = person(DRIVER); dv.scale.setScalar(.5); place(dv, 2.4, 1.0, 0, g); dv.rotation.y = 1.2;
  g.userData = { go: x => { g.position.x = x; ws.forEach(w0 => { w0.rotation.z = -x / .62; }); }, blink: t => lm.color.set(Math.sin(t * 14) > 0 ? 0xffa31a : 0x7a4a10) };
  return g;
}
// a raccoon facing +x; origin at the bottom
function coon35(s = 1) {
  const g = new THREE.Group(), gr = M(0x7d7f8c, .8), dk = M(0x23252e, .7), lt = M(0xe9e6df, .8);
  const b = sph(.45, gr); b.scale.set(1.35, .8, .85); place(b, 0, .42, 0, g); const h = sph(.3, gr); place(h, .58, .7, 0, g);
  const sn = sph(.12, lt); sn.scale.set(1.4, .8, 1); place(sn, .86, .64, 0, g); place(sph(.04, dk), 1.0, .66, 0, g);
  place(box(.12, .14, .52, dk, .05), .78, .76, 0, g); [-.1, .1].forEach(z => place(sph(.045, M(0xffffff, .3)), .86, .78, z, g));
  [-.15, .15].forEach(z => { const e = mesh(new THREE.ConeGeometry(.09, .18, 8), gr); place(e, .5, 1.0, z, g); });
  for (let i = 0; i < 4; i++) { const t = cyl(.13 - i * .015, .13 - i * .015, .22, i % 2 ? dk : gr, 12); t.rotation.z = 1.0; place(t, -.62 - i * .17, .55 + i * .12, 0, g); }
  [[-.3, -.2], [-.3, .2], [.3, -.2], [.3, .2]].forEach(([x, z]) => place(cyl(.07, .07, .2, dk, 8), x, .1, z, g));
  g.scale.setScalar(s); return g;
}
function lemon35(s = 1) { const g = new THREE.Group(); const l = sph(.3, M(LEMONC, .45)); l.scale.set(1.3, .95, .95); g.add(l); [-1, 1].forEach(k => { const tp = sph(.08, M(LEMONC, .45)); place(tp, k * .4, 0, 0, g); }); place(sph(.06, M(0x3fae5a, .6)), .38, .14, 0, g); g.scale.setScalar(s); return g; }
// MegaSock's self-driving bin: dark bin, red eye, MEGA tag, antenna
function rbin35() { const b = wbin35({ c: 0x3a3a48 }); const em = new THREE.MeshBasicMaterial({ color: 0xff3b2e, toneMapped: false }); const eye = mesh(new THREE.BoxGeometry(.7, .14, .05), em, false); place(eye, 0, 1.45, .57, b);
  const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, .95, .57, b); place(cyl(.03, .03, .6, C.ink, 6), .4, 2.1, -.3, b); place(sph(.08, em), .4, 2.42, -.3, b);
  b.userData.bad = k => em.color.set(k ? (Math.random() > .5 ? 0xff3b2e : 0x661111) : 0xff3b2e); return b; }
// wind debris: paper scraps and leaves blowing along +x
function debris35(w, n = 40, seed = 6) { const r = rand(seed); const cs = [0xfbf7ee, 0xc98f55, 0xe4572e, 0x9bc53d]; const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .02, .22), M(0xffffff, .8), n); m.frustumCulled = false; w.scene.add(m);
  const col = new THREE.Color(); for (let i = 0; i < n; i++) m.setColorAt(i, col.set(cs[i % 4])); m.instanceColor.needsUpdate = true;
  const D = []; for (let i = 0; i < n; i++) D.push([r(), .5 + r() * 6, -3 + r() * 10, 9 + r() * 8, r() * 6]);
  return (t, on = true) => { D.forEach((p, i) => { if (!on) { setI(m, i, 0, -9, 0, .001); return; } const x = ((t * p[3] / 30 + p[0]) % 1) * 36 - 18; setI(m, i, x, p[1] + Math.sin(t * 5 + p[4]) * .5, p[2], 1, t * 7 + p[4], t * 5 + p[4]); }); doneI(m); };
}
const trashBits = w => burst(w, 22, 11, M(0x8a7a5a, .8), new THREE.BoxGeometry(.18, .06, .14));
const tick35 = (w, t) => tickGutter(w, t * .4);
const sun35 = (o = {}) => sunlift({ signs: [], ...o });
const dragPose = (p, t, mood = 'sad', k = 3) => p.pose({ walk: t * k, mood, armL: [.9, .1], armR: [.3, .12], lean: .25, head: [0, .1, 0], blink: blinkAt(t) });
const vestKid = (i, o = {}) => { const p = kid(i, { top: COATS[i % 8], ...o }); apron(p, 0xf5b700); return p; };
const CURB = .35;

function marble17(second, hitF = .44) {
  return () => {
    const w = sunlift({ signs: second ? TAG35 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? wbin35({ gold: true, num: 7, numBg: '#fbf7ee' }) : wbin35({ c: BINC[2] }); pr.scale.setScalar(1.05); place(pr, -2.2, 1.6, .3, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tick35(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = Math.sin(t * 1.6) * .6; pr.userData.open(second ? .4 + .3 * Math.sin(t * 4) : 0); pr.userData.glow(second ? .4 + .3 * Math.sin(t * 6) : 0);
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1], blink: !after && !second ? .45 : 1 });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble17(false, .5); F.L = marble17(true, .6);

// ================= SCENES (EP35)
// missed the truck by three seconds
F.A = () => {
  const w = sun35({ far: 160 }); const tr = truck35(); place(tr, 0, 0, 4.4, w.scene); const m = MS(); w.scene.add(m); const bg = tbag35(.75); holdR(m, bg, -.55, .2);
  return { w, update(t, d) { tick35(w, t); tr.userData.blink(t); const a = d * .25; tr.userData.go(lerp(6.5, 18, eio(prog(t, a, d))));
    const q = prog(t, 0, d * .55); m.position.set(lerp(-.2, .4, q), 0, lerp(-3.0, .1, eo(q))); m.rotation.y = lerp(0, .9, q);
    if (q < 1) m.pose({ walk: t * 14, mood: 'shock', armL: [2.2, .3], armR: [.6, -.1], lean: .15, blink: 1 }); else m.pose({ mood: 'shock', armL: [2.4, .4], armR: [.6, -.1], head: [.5, 0, 0], look: [.8, 0], blink: 1 });
    bg.userData.keep(); camTo(w, [-.6, 4.6, 18.0], [.4, 4.4, 17.0], [1.0, 2.2, 1.0], [2.2, 2.2, 1.6], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .62) stamp2d(g, t, d * .3, 'WAIT!', 1560, RED, 170); else stamp2d(g, t, d * .62, 'MISSED!', 1560, RED, 170); } };
};

// coin rain: bins and trash bags
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const c = wbin35({ c: BINC[i], s: 1.2, num: [3, 7, 5, 9][i] }); c.rotation.y = (i - 1.5) * .5; place(c, x, 0, z, w.scene); });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 2 ? tbag35(.7) : wbin35({ gold: true, s: .7 }); if (q.userData.glow) q.userData.glow(.7); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.9, 4.6 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .3, Math.sin(t + i) * .8, 0); if (q.userData.open) q.userData.open(.5 + .5 * Math.sin(t * 5 + i)); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// chased it in his socks; the bag rips
F.B = () => {
  const w = sun35({ far: 160 }); const tr = truck35(); place(tr, 0, 0, 5.2, w.scene); const m = MS(); w.scene.add(m); const bg = tbag35(.75); holdR(m, bg, -.55, .2); const bits = trashBits(w);
  return { w, update(t, d) { tick35(w, t); tr.userData.blink(t); tr.userData.go(lerp(4, 22, t / d)); const rip = d * .58, T = t - rip;
    const x = t < rip ? lerp(-4, 3, t / rip) : 3 + Math.min(.6, T * 1.5); m.position.set(x, 0, 2.6); m.rotation.y = 1.45; bg.visible = t < rip; bg.userData.keep();
    if (t < rip) m.pose({ walk: t * 16, mood: 'shock', armL: [2.0 + Math.sin(t * 16) * .3, .3], armR: [.6, -.1], lean: .2, blink: 1 }); else m.pose({ mood: 'sad', armL: [.3, .12], armR: [.9, -.1], lean: 0, head: [0, .3, 0], look: [0, -1], blink: blinkAt(t) });
    bits(T, x + .5, .9, 3.0, .8);
    camTo(w, [-2.5, 4.6, 21.0], [2.0, 4.4, 20.0], [-.5, 2.2, 2.6], [3.0, 2.2, 2.6], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .58) stamp2d(g, t, .1, 'COME BACK!', 1560, INK, 120); else stamp2d(g, t, d * .58, 'RIIIP!', 1560, RED, 170); } };
};

// a week of trash piling up; raccoons move in
F.C = () => {
  const w = sun35({}); const m = MS(); place(m, 2.0, 0, -1.2, w.scene); m.rotation.y = -.5;
  const P0 = [[-1.2, -2.0], [-.3, -2.1], [.6, -2.0], [-.8, -1.2], [.2, -1.2], [-1.6, -1.1], [1.1, -1.2], [-.7, -1.6, 1], [.2, -1.6, 1], [-.25, -1.8, 2]];
  const bags = P0.map(([x, z, l]) => { const b = tbag35(.8 + (l ? 0 : .1)); place(b, x, (l ?? 0) * .75, z, w.scene); b.rotation.y = x; return b; });
  const cs = [[-.25, 2.2, -1.8, .7], [-1.6, .9, -1.0, .6], [.9, .9, -1.0, .6]].map(([x, y, z, s], i) => { const c = coon35(s); place(c, x, y, z, w.scene); c.rotation.y = i === 1 ? -.4 : (i === 2 ? -2.6 : -1.3); return c; });
  const lb = label('DAY 1', 2.0, .6, { bg: CREAM }); place(lb, .6, 4.3, -2.6, w.scene);
  return { w, update(t, d) { tick35(w, t); popIn(lb, t, .05, .9); const gr = d * .55; const day = Math.min(7, 1 + Math.floor(t / gr * 7)); lb.userData.set('DAY ' + day);
    bags.forEach((b, i) => popIn(b, t, .05 + i * gr / bags.length, b.userData.s0 ??= b.scale.x, .25));
    cs.forEach((c, i) => { popIn(c, t, gr + .1 + i * .18, c.userData.s0 ??= c.scale.x, .3); if (c.visible) c.position.y += 0; });
    m.pose({ mood: t > gr ? 'shock' : 'sad', armL: [.3, .12], armR: t > gr ? [2.6, -.9] : [.3, .12], head: [-.3, .05, 0], look: [-.5, -.2], blink: blinkAt(t) });
    camTo(w, [.4, 3.8, 11.5], [.4, 3.6, 10.5], [.2, 1.6, -1.6], [.2, 1.6, -1.6], eio(t / d)); },
    overlay(g, t, d) { if (t > d * .55) stamp2d(g, t, d * .6, 'RACCOONS!', 1560, RED, 150); } };
};

// the grandma next door drags her bin, one inch at a time
F.D = () => {
  const w = sun35({}); const X = 6.55; const gm = granny(); w.scene.add(gm); const bn = wbin35({ c: BINC[1] }); w.scene.add(bn);
  const m = MS(); place(m, X - 4.2, 0, -.4, w.scene); m.rotation.y = .7; const lb = label('1 INCH', 1.8, .6, { bg: CREAM }); place(lb, X - .9, 4.6, -1.8, w.scene);
  return { w, update(t, d) { tick35(w, t); popIn(lb, t, d * .45, .9); const z = lerp(-2.6, -1.9, t / d) + Math.max(0, Math.sin(t * 3)) * .05;
    gm.position.set(X + .2, 0, z); gm.rotation.y = 0; gm.pose({ walk: t * 2.5, mood: 'sad', armL: [-.5, .15], armR: [-.5, -.15], lean: .3, head: [0, .2, 0], blink: blinkAt(t) });
    bn.position.set(X + .2, .15, z - 1.15); bn.rotation.set(.3, Math.PI, 0);
    m.pose({ mood: t > d * .5 ? 'idea' : 'stare', armL: [.2, .12], armR: [.2, .12], head: [.3, 0, 0], look: [.7, 0], blink: blinkAt(t) });
    camTo(w, [X - 1.6, 3.6, 11.0], [X - 1.0, 3.4, 10.2], [X - 1.2, 1.8, -1.8], [X - .8, 1.8, -1.8], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .35, 'SO HEAVY', 1560, INK, 140); } };
};

// every house has the same problem (E); forgotten, overflowing, rolling away (E2)
F.E = () => {
  const w = sun35({ far: 160 }); const m = MS(); place(m, 0, 0, -.8, w.scene);
  const bs = [-2, -1, 1, 2].map((k, i) => { const b = wbin35({ c: BINC[i + 1] }); place(b, k * 6.55 + 1.6, 0, -1.6, w.scene); b.userData.open(.5); const t = tbag35(.65); place(t, 0, 1.75, .35, b); return b; });
  const lb = label('SAME PROBLEM', 3.6, .75, { bg: RED, fg: '#fff' }); place(lb, 0, 5.4, -1.8, w.scene);
  return { w, update(t, d) { tick35(w, t); stampIn(lb, t, d * .5); bs.forEach((b, i) => { b.userData.open(.45 + .1 * Math.sin(t * 6 + i)); });
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', head: [Math.sin(t * 3.4) * .7, -.05, 0], look: [Math.sin(t * 3.4), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [0, 5.0, 19.0], [0, 5.6, 21.0], [0, 2.4, -1.0], [0, 2.6, -1.2], eio(t / d)); } };
};
F.E2 = () => {
  const w = sun35({ far: 160 }); const X0 = -4;
  const b1 = wbin35({ c: BINC[2] }); place(b1, X0, 0, -1.6, w.scene); const cw = label('FORGOT', 1.6, .5, { bg: CREAM }); place(cw, X0, 2.6, -1.0, w.scene);
  const b2 = wbin35({ c: BINC[3] }); place(b2, 0, 0, -1.6, w.scene); const ob = [0, 1, 2].map(i => { const t = tbag35(.6); place(t, (i - 1) * .4, 1.75 + (i === 1 ? .45 : 0), .3, b2); return t; });
  const b3 = wbin35({ c: BINC[4] }); w.scene.add(b3);
  return { w, update(t, d) { tick35(w, t); const s1 = d * .33, s2 = d * .66;
    popIn(cw, t, .05, 1); b2.userData.open(.6 + .15 * Math.sin(t * 9)); ob.forEach((q, i) => { q.position.y = 1.75 + (i === 1 ? .45 : 0) + Math.abs(Math.sin(t * 9 + i)) * .12; });
    const q = prog(t, s2, d); b3.position.set(4 + q * 7, .2, -1.2 + q * 5); b3.rotation.set(-.4, -1.2, Math.min(1.3, q * 3)); b3.userData.open(q);
    const cx = t < s1 ? X0 : (t < s2 ? 0 : 4 + q * 3);
    camTo(w, [cx, 3.2, 9.5], [cx, 3.2, 9.5], [cx, 1.5, -1.6], [cx, 1.5, -1.6], 0); },
    overlay(g, t, d) { const s1 = d * .33, s2 = d * .66; if (t < s1) stamp2d(g, t, .05, 'FORGOTTEN', 1560, INK, 140); else if (t < s2) stamp2d(g, t, s1, 'OVERFLOWING', 1560, RED, 130); else stamp2d(g, t, s2, 'ROLLING AWAY', 1560, BLUE, 130); } };
};

// nobody hates trash; they hate remembering trash day
F.G = () => {
  const w = world(0x1f6f78, { floor: 0x2b858f, env: .85, sun: 2.4, sh: 12 }); place(box(40, 22, .4, 0x2a8a95, .02, .9), 0, 11, -5, w.scene);
  const m = MS(); place(m, 0, 0, -.6, w.scene); const tb = tbag35(.9); place(tb, -2.4, 0, -.8, w.scene);
  const cal = label('TRASH DAY?', 2.2, 1.2, { bg: CREAM, fg: '#e4572e', rad: 20, border: '#14213d' }); place(cal, .9, 5.3, -1.8, w.scene); cal.scale.setScalar(.85); const qm = QM(1.0); place(qm, -1.3, 5.3, -1.6, w.scene);
  return { w, update(t, d) { const s1 = d * .5; tb.rotation.y = Math.sin(t * 1.5) * .3;
    if (t < s1) { m.pose({ mood: 'smug', armL: [1.2, -.5], armR: [.3, .12], head: [-.4, .05, 0], look: [-.7, -.2], blink: blinkAt(t) }); cal.visible = qm.visible = false; }
    else { stampIn(cal, t, s1, 1); popIn(qm, t, s1 + .25, 1); qm.rotation.z = Math.sin(t * 8) * .15; m.pose({ mood: 'idea', armL: [.3, .12], armR: [2.5, -.7], head: [.4, -.05, 0], look: [.7, .2], blink: blinkAt(t) }); }
    camTo(w, [0, 3.6, 13.5], [0, 3.5, 12.5], [0, 2.6, -1], [0, 2.6, -1], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .5) stamp2d(g, t, .08, 'TRASH = FINE', 1560, GREEN, 110); else stamp2d(g, t, d * .5, 'REMEMBERING = PAIN', 1560, RED, 85); } };
};

// Bin Buddy: rolls your bin out and back, $1 a week
F.H = () => {
  const w = sunlift({ signs: TAG35 }); const sg = w.houses[3].userData.sign; const m = MS(); w.scene.add(m); const bn = wbin35({ c: BINC[0], num: 7, numBg: '#fbf7ee' }); w.scene.add(bn);
  const gl = label('OUT & BACK', 2.6, .6, { bg: CREAM }); place(gl, -2.4, 3.2, -1.6, w.scene);
  const pr = label('$1 / WEEK', 2.6, .8, { bg: GOLD }); place(pr, 2.4, 4.6, -1.6, w.scene); pr.rotation.z = -.05;
  return { w, update(t, d) { tick35(w, t); stampIn(sg, t, .05); popIn(gl, t, d * .3, 1);
    const ph = t / (d * .8), out = ph < .5, k = out ? eio(clamp(ph * 2)) : eio(clamp((ph - .5) * 2)); const z = out ? lerp(-2.4, CURB - 1.2, k) : lerp(CURB - 1.2, -2.4, k);
    m.position.set(.4, 0, z - 1.3); m.rotation.y = 0; bn.position.set(.4, .15, z); bn.rotation.set(-.25, 0, 0);
    m.pose({ walk: t * 9, mood: 'happy', armL: [1.0, .1], armR: [1.0, -.1], lean: .1, blink: blinkAt(t) }); if (ph > 1) { m.pose({ mood: 'smug', armL: [.3, .12], armR: [.3, .12], blink: blinkAt(t) }); bn.rotation.x = 0; bn.position.y = 0; }
    stampIn(pr, t, d * .78); camTo(w, [1.8, 4.6, 15.0], [1.6, 4.4, 14.0], [.4, 2.6, -1.8], [.4, 2.6, -1.8], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'BIN BUDDY', 1560, GOLD, 140); } };
};

// 40,000 bins
F.I = () => {
  const w = world(0xcfe3f0, { floor: 0xefe6d2, env: .85, sun: 2.2, sh: 30, far: 140 }); const cols = 30, rows = 30, n = cols * rows;
  const dm = new THREE.InstancedMesh(new THREE.BoxGeometry(.9, 1.2, .9), M(0xffffff, .5), n); dm.castShadow = true; dm.frustumCulled = false; w.scene.add(dm);
  const col = new THREE.Color(); for (let i = 0; i < n; i++) dm.setColorAt(i, col.set(BINC[i % 6])); dm.instanceColor.needsUpdate = true;
  const km = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, .12, 1.0), M(C.gold, .2, .5), n); km.frustumCulled = false; w.scene.add(km);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24 + c * 1.6, -58 + r * 1.9]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 BINS', 4.6, 1, { bg: CREAM }); place(cnt, 0, 7.8, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(dm, i, x, .6 * s, z, s); setI(km, i, x, 1.25 * s, z, s); }); doneI(dm); doneI(km);
    cnt.userData.set((Math.round(Math.min(40000, k * 40000 / n) / 10) * 10).toLocaleString('en-US') + ' BINS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the windstorm hits on trash day
F.J = () => {
  const w = street({ signs: TAG35, ...STORM35, far: 120 }); lift(w); const m = MS(); place(m, 0, 0, -.4, w.scene); const db = debris35(w);
  const bs = [-4.2, -2.2, 2.2, 4.2].map((x, i) => { const b = wbin35({ c: BINC[i] }); place(b, x, 0, -1.4, w.scene); return b; });
  const lb = label('TRASH DAY', 3.0, .8, { bg: RED, fg: '#fff' }); place(lb, 0, 5.6, -1.6, w.scene);
  return { w, update(t, d) { tick35(w, t); db(t); stampIn(lb, t, d * .55);
    bs.forEach((b, i) => { b.rotation.z = -Math.abs(Math.sin(t * 7 + i)) * .18; b.userData.open(.3 + .6 * Math.abs(Math.sin(t * 9 + i * 1.7))); });
    m.pose({ mood: 'shock', armL: [1.6, .5], armR: [1.6, .5], lean: -.28 + Math.sin(t * 9) * .04, head: [-.3, .05, 0], blink: 1 });
    camTo(w, [0, 4.4, 15.0], [0, 4.2, 13.6], [0, 2.4, -1.0], [0, 2.4, -1.0], eio(t / d), .02, t); },
    overlay(g, t, d) { tint(g, .12); } };
};

// bins flying everywhere; whose bin is whose?
F.J2 = () => {
  const w = street({ signs: [], ...STORM35, far: 120 }); lift(w); const db = debris35(w, 50, 8); const m = MS(); place(m, .5, 0, .2, w.scene);
  const R = rand(21); const fb = [0, 1, 2, 3, 4, 5].map(i => { const b = wbin35({ c: BINC[i] }); w.scene.add(b); return { b, y: 2.5 + R() * 4, z: -2.5 + R() * 4, o: R(), sp: 7 + R() * 5 }; });
  const bags = [0, 1, 2].map(i => { const q = tbag35(.6); w.scene.add(q); return q; });
  return { w, update(t, d) { tick35(w, t); db(t);
    fb.forEach((f, i) => { const x = ((t * f.sp / 26 + f.o) % 1) * 26 - 13; f.b.position.set(x, f.y + Math.sin(t * 3 + i) * .8, f.z); f.b.rotation.set(t * 2 + i, t * 1.5, t * 3 + i); f.b.userData.open(.5 + .5 * Math.sin(t * 8 + i)); });
    bags.forEach((q, i) => { const x = ((t * 9 / 26 + i * .33) % 1) * 26 - 13; q.position.set(x, 5.5 + Math.sin(t * 4 + i) * 1.2, -1); q.rotation.set(t * 3, t * 2, i); });
    m.pose({ mood: 'shock', armL: [2.6, .7], armR: [2.6, .7], head: [Math.sin(t * 4) * .5, -.3, 0], look: [Math.sin(t * 4), .5], blink: 1 });
    camTo(w, [0, 4.6, 15.5], [0, 4.6, 16.4], [0, 3.0, -1.0], [0, 3.1, -1.0], eio(t / d), .025, t); },
    overlay(g, t, d) { tint(g, .14); if (t >= d * .62) stamp2d(g, t, d * .66, 'WHOSE BIN?', 1560, RED, 150); } };
};

// the street kids paint giant gold numbers on every bin
F.K = () => {
  const w = sunlift({ signs: TAG35 }); const m = MS(); place(m, -1.9, 0, -.2, w.scene); m.rotation.y = .5;
  const NUM = [3, 5, 9]; const bs = [-.5, .8, 2.1].map((x, i) => { const b = wbin35({ c: BINC[i + 1], num: NUM[i] }); place(b, x, 0, -1.8, w.scene); return b; });
  const ks = [0, 1, 2].map(i => { const p = kid(i + 2); place(p, bs[i].position.x, 0, -3.0, w.scene); p.rotation.y = 0; return p; });
  const can = cyl(.25, .25, .4, M(C.gold, .25, .5), 16); place(can, -1.2, 1.5, .4, w.scene);
  const lb = label('GOLD PAINT', 2.4, .6, { bg: GOLD }); place(lb, -1.4, 5.0, -1.2, w.scene); lb.visible = false;
  return { w, update(t, d) { tick35(w, t); const a = d * .35;
    m.pose({ mood: 'happy', armL: [.3, .12], armR: t < a ? [1.3, -.2] : [.3, .12], head: [.3, 0, 0], blink: blinkAt(t) }); can.visible = t < a;
    ks.forEach((p, i) => { const pa = a + i * .35; const br = Math.sin(t * 14 + i); p.pose({ mood: 'happy', armL: [.3, .12], armR: t > pa ? [1.3 + br * .25, -.2] : [.3, .12], head: [0, .25, 0], blink: blinkAt(t + i) }); const nm = bs[i].userData.num; stampIn(nm, t, pa + .3, 1); });
    camTo(w, [.1, 4.2, 15.5], [.2, 4.0, 14.5], [.1, 2.1, -1.4], [.2, 2.1, -1.4], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .6, 'BIG NUMBERS', 1560, GOLD, 130); } };
};

// even a toddler can find bin number nine
F.K2 = () => {
  const w = sunlift({ signs: [] }); const bs = [7, 8, 9].map((n, i) => { const b = wbin35({ c: BINC[i], num: n }); place(b, -1.6 + i * 1.6, 0, -1.8, w.scene); return b; });
  const td = kid(2); td.scale.setScalar(.48); w.scene.add(td); const hb = label('9!', .8, .6, { bg: GOLD, rad: 20 }); w.scene.add(hb);
  return { w, update(t, d) { tick35(w, t); const q = eo(prog(t, 0, d * .55)); td.position.set(lerp(-3.5, 1.6, q), 0, -.6); td.rotation.y = q < 1 ? 1.5 : 0;
    if (q < 1) td.pose({ walk: t * 12, mood: 'happy', blink: blinkAt(t) }); else td.pose({ mood: 'happy', armL: [2.6, .5], armR: [2.6, .5], lift: Math.abs(Math.sin(t * 8)) * .2, blink: blinkAt(t) });
    hb.position.set(1.6, 2.3, -.9); popIn(hb, t, d * .58, 1);
    camTo(w, [0, 2.6, 8.0], [.3, 2.4, 7.2], [0, 1.2, -1.4], [.3, 1.2, -1.4], eio(t / d)); },
    overlay(g, t, d) { if (t > d * .58) stamp2d(g, t, d * .6, 'FOUND IT', 1560, GREEN, 150); } };
};

// the Lemon Rinse: lemons, not old fish
F.M = () => {
  const w = sunlift({ signs: TAG35 }); const m = MS(); place(m, -1.1, 0, -.6, w.scene); m.rotation.y = .7;
  const bn = wbin35({ c: BINC[0], num: 7, numBg: '#fbf7ee' }); place(bn, 1.0, 0, -1.4, w.scene); bn.rotation.y = -.3;
  const sp = spray(w, 60, 7, .1); const fish = label('OLD FISH', 1.9, .5, { bg: '#8d99ae', fg: '#fff' }); place(fish, .8, 3.2, -1.0, w.scene);
  const ls = [0, 1, 2, 3].map(i => { const l = lemon35(.8); w.scene.add(l); return l; }); const sk = [0, 1, 2].map(() => { const s = sparkle(.8); w.scene.add(s); return s; });
  const tl = label('LEMON RINSE', 2.6, .6, { bg: GOLD }); place(tl, .2, 6.1, -1.8, w.scene);
  return { w, update(t, d) { tick35(w, t); stampIn(tl, t, .08); const a = d * .45; bn.userData.open(.9);
    sp(t, t < a ? [-.6, 2.4, -1.0, 1.6] : null, t < a, -.2, .4); fish.visible = t < a * .8; if (fish.visible) fish.rotation.z = Math.sin(t * 10) * .05;
    ls.forEach((l, i) => { const T = t - a - i * .1; l.visible = T > 0; const f = clamp(T / .5); l.position.set(.8 + (i - 1.5) * .7 * f, 2.2 + f * 1.5 + Math.sin(t * 3 + i) * .15, -1.2); l.rotation.set(t + i, t * 2, 0); });
    sk.forEach((s, i) => { s.visible = t > a; s.position.set(.8 + (i - 1) * 1.1, 2.0 + Math.abs(Math.sin(t * 3 + i)) * .6, -.6); s.rotation.y = t * 3; });
    m.pose({ mood: t > a ? 'happy' : 'smug', armL: [1.2, -.2], armR: [1.2, -.1], head: [.3, 0, 0], blink: blinkAt(t) });
    camTo(w, [0, 3.8, 14.5], [.1, 3.6, 13.5], [0, 2.3, -1.2], [.1, 2.3, -1.2], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .45) stamp2d(g, t, d * .15, 'NO MORE FISH', 1560, INK, 120); else stamp2d(g, t, d * .5, 'LEMON FRESH', 1560, GOLD, 130); } };
};

F.M2 = () => {
  const w = sunlift({ signs: TAG35, sh: 26 }); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$1', 2.2, 1.1, { bg: CREAM }), b = label('$2', 2.8, 1.3, { bg: GOLD }), fr = label('LEMON RINSE', 3.6, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.4, -.8, w.scene); place(b, 1.6, 6.4, -.7, w.scene); place(fr, 1.6, 5.25, -.7, w.scene);
  const gs = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: COATS[i] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.2, .12] }); const q = lemon35(.6); inHand(p, q, 'R', -.3, .2); return q; });
  return { w, update(t, d) { tick35(w, t); gs.forEach(q => q.userData.keep()); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's self-driving robot bins (N); they miss the truck and dump on the boss (N2)
function botScene35(bad) {
  return () => {
    const w = sun35({ far: 160 }); const bs = [0, 1, 2].map(i => { const r = rbin35(); w.scene.add(r); return r; });
    let m = null, pr = null, ph = null, tr = null, bo = null, bags = null;
    if (!bad) { m = MS(); place(m, -3.6, 0, .4, w.scene); m.rotation.y = .6; pr = label('ROBOT BINS', 3.6, .8, { bg: RED, fg: '#fff' }); place(pr, 0, 5.0, -2.0, w.scene); ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, 0, 4.15, -1.9, w.scene); }
    else { tr = truck35(); place(tr, -1.5, 0, 5.6, w.scene); tr.userData.go(-1.5); bo = person(BOSS); place(bo, 3.6, 0, -.4, w.scene); bo.rotation.y = -.3; const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, bo.children[0]); bags = [0, 1, 2, 3].map(() => { const q = tbag35(.55); w.scene.add(q); return q; }); }
    return { w, update(t, d) { tick35(w, t);
      bs.forEach((r, i) => { r.userData.bad(bad); if (!bad) { r.position.set(-1.6 + i * 2.2 + Math.sin(t * 2 + i) * .1, 0, -1.5); r.rotation.y = Math.sin(t * 1.5 + i) * .3; r.userData.open(0); }
        else { const q = prog(t, i * .12, d * .42 + i * .12); r.position.set(lerp(-6 + i * .6, 1.8 + i * .9, eio(q)), 0, lerp(2.4, 1.9, q)); r.rotation.y = 1.57; const tip = eo(prog(t, d * .45 + i * .1, d * .55 + i * .1)); r.rotation.z = -tip * 1.3; r.userData.open(tip); } });
      if (!bad) { stampIn(pr, t, d * .05); popIn(ph, t, d * .4); m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.5, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); camTo(w, [0, 4.0, 13.5], [0, 4.0, 12.5], [0, 2.0, -1.2], [0, 2.0, -1.2], t / d); }
      else { const hit = d * .5; bags.forEach((q, i) => { const T = t - hit - i * .07; const r = fly(q, T, [2.4 + i * .5, 2.0, 1.9], [.5 - i * .1, 4.0, -1.0], .5 + i * .6); q.visible = T > 0; q.rotation.set(T * 4, i, T * 3); });
        bo.pose({ mood: t > hit + .3 ? 'shock' : 'smug', armL: t > hit + .3 ? [2.5, .6] : [.3, .12], armR: t > hit + .3 ? [2.5, .6] : [1.2, -.3], blink: t > hit + .3 ? 1 : blinkAt(t) });
        camTo(w, [1.6, 5.0, 18.5], [2.2, 4.8, 17.5], [1.8, 2.2, .8], [2.4, 2.2, .8], t / d, t > hit + .2 && t < hit + .6 ? .05 : 0, t); } },
      overlay(g, t, d) { if (bad) { if (t < d * .42) stamp2d(g, t, .08, 'MISSED IT', 1560, INK, 130); else stamp2d(g, t, d * .52, 'SPLAT!', 1560, RED, 170); } } };
  };
}
F.N = botScene35(false);
F.N2 = botScene35(true);

// MegaSock's own workers sign up
F.O = () => {
  const w = sunlift({ signs: TAG35 }); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const gt = lemon35(.6); holdR(m, gt, -.3, .25, 'L'); const bn = wbin35({ c: BINC[0], num: 7, numBg: '#fbf7ee' }); place(bn, -2.6, 0, -2.4, w.scene);
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tick35(w, t); gt.userData.keep(); const q = eio(prog(t, 0, d * .7));
    ws.forEach((p, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2;
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', head: [0, .1, 0], blink: .35 }); else p.pose({ mood: 'happy', armL: [.9, .1], armR: [.9, .1], head: [0, .05, 0], blink: blinkAt(t + i) }); });
    lb.position.set(ws[1].position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [.3, .12], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.2, 17.5], [1.5, 4, 16.2], [1.6, 3.0, -1.6], [1.5, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'SIGN ME UP', 1560, INK, 120); } };
};

F.Q = () => {
  const w = sunlift({ signs: ALL17, sh: 40, far: 150 });
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14;
  for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [.3, .12] }); const b = wbin35({ c: BINC[i % 6], s: .7 }); place(b, 2.2 + i * 2.2 - .9, 0, -.6, w.scene); b.rotation.y = -1.57; }
  const wl = label('WAITING LIST: 80,000 HOMES', 9.6, .9, { bg: GOLD }); place(wl, 13, 6.4, -.9, w.scene);
  return { w, update(t, d) { tick35(w, t); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// he still forgets trash day
F.R = () => {
  const w = sunlift({ signs: TAG35 }); const m = MS(); place(m, 0, 0, -2.2, w.scene);
  const cal = label('TUESDAY?', 2.4, .8, { bg: CREAM, fg: '#e4572e', rad: 16, border: '#14213d' }); place(cal, 1.2, 2.4, -1.0, w.scene); cal.scale.setScalar(.8); const qm = QM(1); place(qm, -1.5, 3.2, -1.4, w.scene);
  return { w, update(t, d) { tick35(w, t); popIn(cal, t, .2, 1); popIn(qm, t, d * .4, 1); qm.rotation.z = Math.sin(t * 8) * .15;
    m.pose({ mood: 'stare', armL: [.3, .12], armR: [2.7 + Math.sin(t * 12) * .1, -1.0], head: [.3, 0, .15], look: [.5, .3], blink: blinkAt(t) });
    camTo(w, [.2, 3.6, 10.5], [.2, 3.4, 9.6], [.2, 2.6, -2.2], [.2, 2.6, -2.2], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'STILL', 1560, BLUE, 160); } };
};

// every Tuesday at six (S), a kid in a gold vest rolls out his bin (S2)
F.S = () => {
  const w = street({ signs: [], ...MORN34 }); const dr = houseDoor(w, 3, C.red); const m = MS(); place(m, 0, 0, -3.6, w.scene);
  const bn = wbin35({ c: BINC[0], num: 7, numBg: '#fbf7ee' }); w.scene.add(bn); const k = vestKid(3); w.scene.add(k);
  const lb = label('TUESDAY 6:00 AM', 3.4, .6, { bg: CREAM }); place(lb, .3, 4.6, -2.6, w.scene); let sw = 1;
  return { w, update(t, d, P) { tick35(w, t); popIn(lb, t, .05, .9); sw = P ? P('S2', 0) + .1 : d * .4; const T = t - sw;
    const q = eio(prog(t, 0, sw)); k.position.set(lerp(5, 2.3, q), 0, -1.2); k.rotation.y = -1.57; if (q < 1) k.pose({ walk: t * 12, mood: 'happy', blink: blinkAt(t) });
    const r = eio(prog(t, sw, sw + 1.1)); if (t < sw) bn.position.set(1.4, 0, -2.4), bn.rotation.set(0, 0, 0); else { const z = lerp(-2.4, CURB - .2, r); bn.position.set(1.4, r < 1 ? .15 : 0, z); bn.rotation.set(r < 1 ? .3 : 0, Math.PI, 0); k.position.set(2.3, 0, z + .3); k.rotation.y = 0; k.pose({ walk: r < 1 ? t * 12 : 0, mood: 'happy', armL: [1.0, .1], armR: r < 1 ? [1.0, -.1] : [2.6, -.4], blink: blinkAt(t) }); }
    const o = prog(t, sw + .9, sw + 1.2); dr.rotation.y = -eo(o) * 1.6; m.visible = o > 0; m.position.z = lerp(-3.6, -2.6, eo(o)); m.pose({ mood: 'happy', armL: [.3, .12], armR: [2.3, -.5], head: [.4, 0, 0], look: [.6, 0], blink: .6 });
    camTo(w, [1.0, 3.8, 12.5], [1.0, 3.6, 11.6], [1.0, 2.0, -1.6], [1.0, 2.0, -1.6], eio(t / d)); },
    overlay(g, t, d) { tint(g, 0); if (t > d * .62) stamp2d(g, t, d * .66, 'BIN BUDDY', 1560, GOLD, 140); } };
};

F.Z = recap(['MISSED THE TRUCK', 'BIN BUDDY, $1', '$1,000,000'], ALL17);

// ================= EP36: one mosquito
// ---------- props: window screens (mesh drawn on a canvas, holes, tape, shreds), mosquitoes, swarms, hail, gold/lavender patches, zapper drones, a buzzing order phone
const TAG36 = ['', '', '', 'PATCH PAL', '', '', ''];
const ALL18 = ['ODD PAIRS', 'BIN BUDDY', 'GOLDEN TOAST', 'PATCH PAL', 'KNOCK KNOCK', 'TAB TAPE', 'PLOW PALS'];
const NIGHT36 = { bg: 0x1d2850, env: .5, sun: .9 };
const STORM36 = { bg: 0x55627e, env: .55, sun: 1.2 };
const LAV = 0x9b7fd4, LAVS = '#9b7fd4';
// ragged polygon path helper for the canvas
function rag(g, cx, cy, r, seed, k = .35) { const rr = rand(seed); g.beginPath(); const n = 14; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, q = r * (1 - k / 2 + rr() * k); i ? g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) : g.moveTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); }
// a window screen; origin at its centre, facing +z. st = { holes: [[u, v, r]], tape: bool, shred: 0..1 }. userData.draw(st), patch(i, k, kind)
export function screen36(o = {}) {
  const g = new THREE.Group(), w = o.w ?? 1.3, h = o.h ?? 1.4;
  const fm = M(o.frame ?? 0x8d99ae, .4, .3); const th = .07;
  place(box(w + th, th, .06, fm, .02), 0, h / 2, 0, g); place(box(w + th, th, .06, fm, .02), 0, -h / 2, 0, g);
  place(box(th, h, .06, fm, .02), -w / 2, 0, 0, g); place(box(th, h, .06, fm, .02), w / 2, 0, 0, g);
  const cv = document.createElement('canvas'); cv.width = Math.round(512 * Math.min(1, w / h)); cv.height = Math.round(512 * Math.min(1, h / w)); const cx = cv.getContext('2d');
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const pm = new THREE.MeshStandardMaterial({ map: tx, transparent: true, roughness: .8, depthWrite: false }); const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), pm); pl.position.z = .005; g.add(pl);
  let key = '';
  const draw = (st = {}) => { const k = JSON.stringify(st); if (k === key) return; key = k; const W0 = cv.width, H0 = cv.height; cx.clearRect(0, 0, W0, H0);
    cx.fillStyle = 'rgba(70,80,100,.18)'; cx.fillRect(0, 0, W0, H0); cx.strokeStyle = 'rgba(40,48,66,.85)'; cx.lineWidth = 2.2;
    for (let x = 0; x < W0; x += 14) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H0); cx.stroke(); } for (let y = 0; y < H0; y += 14) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W0, y); cx.stroke(); }
    const holes = [...(st.holes || [])]; const sh = st.shred || 0;
    if (sh > 0) { const rr = rand(31); for (let i = 0; i < 7; i++) holes.push([.15 + rr() * .7, .12 + rr() * .76, (.08 + rr() * .12) * sh, 40 + i]); }
    holes.forEach(([u, v, r, sd], i) => { const R0 = r * Math.min(W0, H0) * 2; cx.save(); cx.globalCompositeOperation = 'destination-out'; rag(cx, u * W0, v * H0, R0, sd ?? (7 + i)); cx.fill(); cx.restore();
      cx.strokeStyle = 'rgba(25,30,45,.95)'; cx.lineWidth = 5; rag(cx, u * W0, v * H0, R0, sd ?? (7 + i)); cx.stroke();
      const rr = rand((sd ?? 7 + i) + 3); cx.lineWidth = 2.5; for (let q = 0; q < 10; q++) { const a = rr() * 6.283; cx.beginPath(); cx.moveTo(u * W0 + Math.cos(a) * R0, v * H0 + Math.sin(a) * R0); cx.lineTo(u * W0 + Math.cos(a) * R0 * .7, v * H0 + Math.sin(a) * R0 * .7); cx.stroke(); } });
    if (st.tape) { cx.fillStyle = 'rgba(214,196,150,.95)'; const [u, v] = (st.holes && st.holes[0]) || [.5, .5]; [-.6, .6].forEach(a => { cx.save(); cx.translate(u * W0, v * H0); cx.rotate(a); cx.fillRect(-W0 * .3, -H0 * .05, W0 * .6, H0 * .1); cx.restore(); }); }
    tx.needsUpdate = true; };
  draw(o.st ?? { holes: [] });
  const patches = []; g.userData = { draw, w, h, patch(i, k, kind = 'gold') { let p = patches[i]; if (!p) { p = patch36(kind); p.visible = false; g.add(p); patches[i] = p; } const hs = o.at ? o.at[i] : null; if (hs) p.position.set((hs[0] - .5) * w, (.5 - hs[1]) * h, .05); p.visible = k > 0; p.scale.setScalar(Math.max(.0001, back(clamp(k)) * (hs ? hs[2] * Math.min(w, h) * 12 : 1))); return p; } };
  if (o.s) g.scale.setScalar(o.s); return g;
}
// a square patch; origin at its centre. gold = the Patch Pal patch, lav = the Lavender Patch
function patch36(kind = 'gold', s = 1) { const g = new THREE.Group(); const mat = kind === 'gold' ? goldMat() : new THREE.MeshStandardMaterial({ color: LAV, roughness: .45, emissive: 0x7a55d0, emissiveIntensity: .25 });
  place(box(.42, .42, .03, mat, .04), 0, 0, 0, g); const gr = label('', .34, .34, { bg: null, border: kind === 'gold' ? '#c98a00' : '#6a4fb0', rad: 20 }); place(gr, 0, 0, .02, g);
  g.userData.glow = k => { mat.emissiveIntensity = k * 1.3; }; g.scale.setScalar(s); return g; }
// a cartoon mosquito facing +x; origin at the thorax. userData.flap(t)
export function mosq36(s = 1) {
  const g = new THREE.Group(), dk = M(0x2b2d3a, .45), st = M(0xfbf7ee, .5);
  const ab = mesh(new THREE.CapsuleGeometry(.07, .34, 6, 12), dk); ab.rotation.z = Math.PI / 2 - .25; place(ab, -.27, .04, 0, g);
  [-.18, -.28, -.38].forEach(x => { const r = mesh(new THREE.TorusGeometry(.074, .018, 6, 16), st); r.rotation.y = Math.PI / 2; r.rotation.x = .25; place(r, x, .02 + (x + .18) * -.25, 0, g); });
  place(sph(.1, dk), 0, 0, 0, g); place(sph(.075, dk), .14, .02, 0, g); [-.045, .045].forEach(z => place(sph(.035, M(0xe4572e, .3)), .18, .05, z, g));
  const pr = cyl(.012, .006, .32, dk, 6); pr.rotation.z = -Math.PI / 2 - .35; place(pr, .33, -.04, 0, g);
  [[-.06, 1], [0, 1], [.06, 1], [-.06, -1], [0, -1], [.06, -1]].forEach(([x, sz], i) => { const l = cyl(.008, .008, .5, dk, 5); l.rotation.set(sz * .9, 0, (i % 3 - 1) * .5); place(l, x + (i % 3 - 1) * .1, -.16, sz * .17, g); });
  const wm = new THREE.MeshStandardMaterial({ color: 0xdff3ff, transparent: true, opacity: .55, roughness: .2, side: THREE.DoubleSide, depthWrite: false });
  const wings = [-1, 1].map(sz => { const piv = new THREE.Group(); place(piv, -.02, .08, sz * .04, g); const wg = new THREE.Mesh(new THREE.CircleGeometry(.2, 18), wm); wg.scale.set(1.5, .5, 1); wg.rotation.x = -Math.PI / 2; place(wg, -.22, 0, sz * .09, piv); return { piv, sz }; });
  g.userData.flap = t => wings.forEach(({ piv, sz }) => { piv.rotation.x = sz * (.25 + Math.sin(t * 90) * .55); });
  g.scale.setScalar(s); return g;
}
const bzz = (s = 1) => label('BZZZ', 1.3 * s, .5 * s, { bg: null, fg: '#14213d', size: 340 });
// a cloud of tiny mosquitoes: f(t, centre, spread, on)
function swarm36(w, n = 70, seed = 12) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 6, 4), M(0x23252e, .5), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([r() * 6.28, r() * 6.28, .4 + r() * .6, 2 + r() * 3]);
  return (t, c, sp = 1.5, on = true) => { D.forEach((p, i) => { if (!on) { setI(m, i, 0, -9, 0, .001); return; } setI(m, i, c[0] + Math.sin(t * p[3] + p[0]) * sp * p[2], c[1] + Math.sin(t * p[3] * 1.3 + p[1]) * sp * .6 * p[2], c[2] + Math.cos(t * p[3] + p[1]) * sp * .5 * p[2], 1); }); doneI(m); }; }
// falling hail: f(t, on)
function hail36(w, n = 140, seed = 14) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.1, 8, 6), M(0xeef7ff, .2), n); m.frustumCulled = false; m.castShadow = true; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 26, r(), -3.6 + r() * 11, .7 + r() * .7]);
  return (t, on = true) => { D.forEach((p, i) => { if (!on) { setI(m, i, 0, -9, 0, .001); return; } const q = (t * 1.6 * p[3] + p[1]) % 1; setI(m, i, p[0] + q * 1.5, 12 - q * 12, p[2], 1); }); doneI(m); }; }
// lavender sprig; origin at the bottom of the stem
function lavender36(s = 1) { const g = new THREE.Group(); place(cyl(.025, .025, .7, M(0x3fae5a, .6), 6), 0, .35, 0, g); for (let i = 0; i < 7; i++) place(sph(.07 - i * .005, M(LAV, .6)), (i % 2 ? .03 : -.03), .62 + i * .07, 0, g); g.scale.setScalar(s); return g; }
// MegaSock zapper drone: dark body, four rotors, red eye, MEGA tag, zapper prongs. userData.spin(t), tip() = prong world point
function drone36() { const g = new THREE.Group(); const bm = M(0x3a3a48, .4, .3);
  place(box(1.1, .4, 1.1, bm, .12), 0, 0, 0, g); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 0, .56, g);
  const em = new THREE.MeshBasicMaterial({ color: 0xff3b2e, toneMapped: false }); place(mesh(new THREE.SphereGeometry(.09, 10, 8), em, false), 0, .2, .5, g);
  const rots = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => { place(box(.7, .06, .08, C.ink, .02), x * .45, .12, z * .45, g).rotation.y = x * z * .78; const r = new THREE.Group(); place(r, x * .75, .3, z * .75, g); place(cyl(.04, .04, .2, C.ink, 6), 0, -.1, 0, r); [0, 1].forEach(k => { const b = box(.9, .03, .1, M(0x8d99ae, .4), .01); b.rotation.y = k * Math.PI / 2; r.add(b); }); return r; });
  [-.15, .15].forEach(x => place(cyl(.025, .025, .45, M(0xc9ced8, .3, .6), 6), x, -.4, .35, g)); const tipO = new THREE.Object3D(); place(tipO, 0, -.65, .35, g);
  g.userData = { spin: t => rots.forEach((r, i) => { r.rotation.y = t * 40 + i; }), tip: () => { tipO.getWorldPosition(V); return [V.x, V.y, V.z]; }, em }; return g; }
// the order phone: screen says NEW ORDER. userData.buzz(on, t)
function phone36(s = 1) { const g = new THREE.Group(); place(box(.5, .95, .08, C.ink, .07), 0, 0, 0, g); const sc = label('NEW\nORDER', .42, .8, { bg: '#2fa36b', fg: '#fff', rad: 6 }); place(sc, 0, 0, .045, g); sc.material.toneMapped = false;
  g.userData.buzz = (on, t) => { g.rotation.z = on ? Math.sin(t * 70) * .1 : 0; g.position.x += 0; sc.visible = true; sc.material.color.set(on ? 0xffffff : 0x99aa99); }; g.scale.setScalar(s); return g; }
// screens on the street's ground-floor windows; list of [house, side, st]
function streetScreens(w, list) { return list.map(([i, sd, st, at]) => { const s = screen36({ st, at }); place(s, (i - 3) * 6.55 + sd * 1.95, 2.0, -3.9, w.scene); return s; }); }
const tick36 = (w, t) => tickGutter(w, t * .4);
const sun36 = (o = {}) => sunlift({ signs: [], ...o });
const night36 = (o = {}) => { const w = street({ signs: [], ...NIGHT36, ...o }); lift(w); return w; };
const scratch = (m, t, mood = 'sad') => { const s = Math.sin(t * 24); m.pose({ mood, armL: [1.9 + s * .15, -.55], armR: [1.2 - s * .2, .9], head: [.3, .05, .1], blink: blinkAt(t) }); };
const H1 = [[.5, .5, .06]];
// a window screen in a wall for close-ups (room window)
function closeWin(o = {}) { const r = room({ night: o.night ?? false, tv: '', winX: 0 }); r.tv.visible = r.couch.visible = r.lamp.visible = false; const w = r.w;
  const s = screen36({ w: 2.4, h: 2.0, st: o.st ?? { holes: [[.55, .45, .04]] }, at: o.at ?? [[.55, .45, .05]] }); place(s, 0, 5.0, -2.9, w.scene); return { w, s }; }

function marble18(second, hitF = .44) {
  return () => {
    const w = sunlift({ signs: second ? TAG36 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = screen36({ w: 1.5, h: 1.5, st: { holes: [[.5, .5, .07]] }, at: [[.5, .5, .08]] }); place(pr, -2.2, 2.6, .3, w.scene); if (second) pr.userData.patch(0, 1);
    const mq = second ? null : mosq36(1.3); if (mq) w.scene.add(mq);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tick36(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = Math.sin(t * 1.6) * .5; if (second) pr.userData.patch(0, 1).userData.glow(.4 + .3 * Math.sin(t * 6));
      if (mq) { mq.userData.flap(t); mq.position.set(-2.2 + Math.sin(t * 3) * 1.1, 3.6 + Math.sin(t * 5) * .4, .8); mq.rotation.y = Math.cos(t * 3) > 0 ? 0 : Math.PI; }
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1], blink: !after && !second ? .45 : 1 });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble18(false, .5); F.L = marble18(true, .6);

// night bedroom: dark sky, Marlo in bed
function nightBed(o = {}) { const b = bedroom({ txt: o.txt ?? '2:00' }); b.w.scene.background = new THREE.Color(0x1d2850); const lt = new THREE.PointLight(0x9fb4ff, 30, 16); place(lt, -1, 6, 4, b.w.scene); return b; }

// ================= SCENES (EP36)
// almost asleep; then, a mosquito
F.A = () => {
  const b = nightBed(); const { w, m } = b; const mq = mosq36(1.6); w.scene.add(mq); const bz = bzz(1); w.scene.add(bz);
  return { w, update(t, d) { const a = d * .35; mq.userData.flap(t); mq.visible = bz.visible = t > a; const T = t - a;
    mq.position.set(lerp(3.5, -.3, eo(clamp(T / .8))) + Math.sin(t * 6) * .25, 3.1 + Math.sin(t * 9) * .2, .2); mq.rotation.y = Math.PI + Math.sin(t * 6) * .3;
    bz.position.set(mq.position.x + .3, mq.position.y + .6, .3); bz.rotation.z = Math.sin(t * 30) * .06;
    sleepPose(m, t, { mood: t > a + .5 ? 'shock' : 'neutral', blink: t > a + .5 ? 1 : .1 });
    camBed(w, t, d, { a: [-.6, 4.0, 11.5], b: [-.7, 3.8, 10.4], la: [-.6, 2.4, -.8], lb: [-.6, 2.5, -.8] }); },
    overlay(g, t, d) { tint(g, .4); if (t > d * .35) stamp2d(g, t, d * .4, 'BZZZZ', 1560, RED, 170); } };
};

// coin rain: mosquitoes and gold patches
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const s = screen36({ w: 1.6, h: 1.8, st: { holes: [[.4 + i * .05, .5, .06]] } }); s.rotation.y = (i - 1.5) * .5; place(s, x, 1.2, z, w.scene); });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 2 ? mosq36(1.6) : patch36('gold', 1.5); if (q.userData.glow) q.userData.glow(.7); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.9, 4.6 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .3, Math.sin(t + i) * .8, 0); if (q.userData.flap) q.userData.flap(t + i); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// slaps at it, misses, slaps himself
F.B = () => {
  const b = nightBed(); const { w, m } = b; const mq = mosq36(1.6); w.scene.add(mq);
  return { w, update(t, d) { mq.userData.flap(t); const s1 = d * .3, s2 = d * .68;
    const k = t < s1 ? eo(prog(t, s1 - .25, s1)) : (t < s2 ? 1 - eo(prog(t, s1 + .1, s1 + .35)) : eo(prog(t, s2 - .2, s2)));
    slap(m, t, k, t > s2 ? 'sad' : 'shock');
    const esc = prog(t, s1 - .1, s1 + .4); mq.position.set(lerp(-.6, 2.4, eo(esc)) + Math.sin(t * 7) * .2, lerp(3.2, 4.4, esc) + Math.sin(t * 9) * .2, .3); mq.rotation.y = esc > 0 && esc < 1 ? 0 : Math.PI;
    camBed(w, t, d, { a: [-.5, 4.2, 11.5], b: [-.6, 4.0, 10.6], la: [-.4, 2.5, -.8], lb: [-.4, 2.6, -.8], sh: (t > s2 && t < s2 + .25) ? .05 : 0 }); },
    overlay(g, t, d) { tint(g, .25); const s1 = d * .3, s2 = d * .68; if (t < s2) stamp2d(g, t, s1, 'MISSED', 1560, INK, 150); else stamp2d(g, t, s2, 'OUCH!', 1560, RED, 170); } };
};

// morning: nineteen bites
F.C = () => {
  const r0 = room({ night: false, tv: '', winX: 3.6 }); r0.tv.visible = r0.couch.visible = r0.lamp.visible = false; const w = r0.w;
  const m = MS(); place(m, 0, 0, -.6, w.scene); const R = m.userData.R; const rr = rand(19);
  const bumps = []; const add = (p, x, y, z) => { const s = sph(.07, M(0xe86a6a, .5)); place(s, x, y, z, p); bumps.push(s); };
  [[.42, .5, .6], [-.4, .62, .62], [.2, 1.25, .62], [-.5, .35, .5]].forEach(q => add(R.head, ...q));
  [R.armL, R.armR].forEach(A => { for (let i = 0; i < 3; i++) add(A, (rr() - .5) * .2, -.3 - i * .2, .17); });
  for (let i = 0; i < 9; i++) add(m.children[0], (rr() - .5) * .8, 1.3 + rr() * .6, .5);
  const lb = label('0 BITES', 2.6, .7, { bg: CREAM }); place(lb, 0, 5.6, -2.0, w.scene);
  return { w, update(t, d) { const gr = d * .75; let n = 0; bumps.forEach((b, i) => { const a = .05 + i * gr / bumps.length; popIn(b, t, a, 1, .15); if (t > a) n++; }); lb.userData.set(n + (n === 1 ? ' BITE' : ' BITES')); popIn(lb, t, .02, .9);
    scratch(m, t); camTo(w, [0, 3.9, 11.0], [0, 3.8, 10.0], [0, 2.9, -1], [0, 2.9, -1], eio(t / d)); },
    overlay(g, t, d) { if (t > d * .7) stamp2d(g, t, d * .72, 'ITCHY!', 1560, RED, 160); } };
};

// one tiny hole in his window screen
F.D = () => {
  const { w, s } = closeWin({}); const m = MS(); place(m, -2.6, 0, -1.2, w.scene); m.rotation.y = .5; const mq = mosq36(1.3); w.scene.add(mq);
  const rg = new THREE.Mesh(new THREE.TorusGeometry(.32, .04, 8, 30), new THREE.MeshBasicMaterial({ color: 0xe4572e, toneMapped: false })); place(rg, .12, 5.1, -2.75, w.scene);
  return { w, update(t, d) { mq.userData.flap(t); const a = d * .25, b = d * .6; const q = prog(t, a, b);
    mq.position.set(lerp(.1, .15, q), 5.1 + Math.sin(t * 9) * .05, lerp(-3.4, -1.8, eo(q))); mq.rotation.y = -Math.PI / 2;
    popIn(rg, t, d * .55, 1); rg.scale.multiplyScalar(1 + Math.sin(t * 10) * .05);
    m.pose({ mood: t > d * .55 ? 'shock' : 'stare', armL: [.3, .12], armR: t > d * .55 ? [2.0, -.3] : [.3, .12], head: [.5, -.3, 0], look: [.6, .6], blink: blinkAt(t) });
    camTo(w, [-.6, 4.6, 6.2], [-.3, 4.8, 5.0], [0, 4.7, -2.9], [.1, 4.9, -2.9], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .55, 'ONE TINY HOLE', 1560, RED, 110); } };
};

// every window has the same problem
F.E = () => {
  const w = sun36({ far: 160 }); const m = MS(); place(m, 0, 0, -.8, w.scene);
  streetScreens(w, [[1, 1, { holes: [[.4, .4, .07]] }], [2, -1, { holes: [[.6, .5, .06]] }], [2, 1, { holes: [[.3, .6, .08]] }], [3, -1, { holes: [[.55, .45, .06]] }], [3, 1, { holes: [[.5, .3, .07]] }], [4, -1, { holes: [[.4, .6, .06]] }], [4, 1, { holes: [[.6, .4, .08]] }], [5, -1, { holes: [[.5, .5, .06]] }]]);
  const sw = swarm36(w, 24, 3); const lb = label('SAME PROBLEM', 3.6, .75, { bg: RED, fg: '#fff' }); place(lb, 0, 5.4, -1.8, w.scene);
  return { w, update(t, d) { tick36(w, t); stampIn(lb, t, d * .5); sw(t, [0, 3.4, -2.6], 4);
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', head: [Math.sin(t * 3.4) * .7, -.05, 0], look: [Math.sin(t * 3.4), 0], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [0, 5.0, 19.0], [0, 5.6, 21.0], [0, 2.4, -1.0], [0, 2.6, -1.2], eio(t / d)); } };
};
// tiny holes, ripped screens, screens held with tape
F.E2 = () => {
  const w = sun36({ far: 160 }); const xs = [-6.55 - 1.95, 0 - 1.95, 6.55 - 1.95];
  streetScreens(w, [[2, -1, { holes: [[.5, .45, .05], [.3, .7, .03]] }], [3, -1, { shred: .8 }], [4, -1, { holes: [[.5, .5, .09]], tape: true }]]);
  return { w, update(t, d) { tick36(w, t); const s1 = d * .33, s2 = d * .66; const cx = t < s1 ? xs[0] : (t < s2 ? xs[1] : xs[2]);
    camTo(w, [cx, 2.4, 3.2], [cx, 2.4, 2.9], [cx, 2.0, -3.9], [cx, 2.0, -3.9], 0); },
    overlay(g, t, d) { const s1 = d * .33, s2 = d * .66; if (t < s1) stamp2d(g, t, .05, 'TINY HOLES', 1560, INK, 140); else if (t < s2) stamp2d(g, t, s1, 'RIPPED', 1560, RED, 150); else stamp2d(g, t, s2, 'TAPE?!', 1560, BLUE, 150); } };
};

// nobody wants a new window; they want the hole gone
F.G = () => {
  const w = world(0x1f6f78, { floor: 0x2b858f, env: .85, sun: 2.4, sh: 12 }); place(box(40, 22, .4, 0x2a8a95, .02, .9), 0, 11, -5, w.scene);
  const m = MS(); place(m, 0, 0, -.6, w.scene);
  const nw = label('NEW WINDOW\n$500', 2.4, 1.3, { bg: CREAM, fg: '#14213d', rad: 20, border: '#14213d' }); place(nw, -1.6, 5.2, -1.8, w.scene); nw.scale.setScalar(.85);
  const x1 = box(2.4, .16, .05, RED, .04), x2 = box(2.4, .16, .05, RED, .04); x1.rotation.z = .5; x2.rotation.z = -.5; place(x1, -1.6, 5.2, -1.7, w.scene); place(x2, -1.6, 5.2, -1.7, w.scene);
  const sc = screen36({ w: 1.4, h: 1.4, st: { holes: [[.5, .5, .08]] }, at: [[.5, .5, .09]] }); place(sc, 1.8, 5.0, -1.6, w.scene);
  return { w, update(t, d) { const s1 = d * .45; popIn(nw, t, .05, .85); x1.visible = x2.visible = t > s1 * .6; sc.visible = t > s1; sc.userData.patch(0, prog(t, s1 + .4, s1 + .75)); sc.rotation.y = Math.sin(t * 2) * .2;
    if (t < s1) m.pose({ mood: 'stare', armL: [1.6, -.3], armR: [.3, .12], head: [-.4, -.1, 0], look: [-.7, .4], blink: blinkAt(t) });
    else m.pose({ mood: 'idea', armL: [.3, .12], armR: [2.3, -.6], head: [.4, -.1, 0], look: [.7, .4], blink: blinkAt(t) });
    camTo(w, [0, 3.6, 13.5], [0, 3.5, 12.5], [0, 2.8, -1], [0, 2.8, -1], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .45) stamp2d(g, t, .1, 'TOO MUCH', 1560, RED, 140); else stamp2d(g, t, d * .5, 'JUST THE HOLE', 1560, GREEN, 120); } };
};

// Patch Pal: any hole patched in one minute, $1
F.H = () => {
  const w = sunlift({ signs: TAG36 }); const sg = w.houses[3].userData.sign; const m = MS(); place(m, .7, 0, -2.2, w.scene); m.rotation.y = .7;
  const [sc] = streetScreens(w, [[3, 1, { holes: [[.5, .5, .07]] }, [[.5, .5, .08]]]]);
  const pt = patch36('gold', 1); holdR(m, pt, -.25, .3);
  const gl = label('1 MINUTE', 2.4, .6, { bg: CREAM }); place(gl, -2.2, 3.4, -1.6, w.scene);
  const pr = label('$1 / HOLE', 2.6, .8, { bg: GOLD }); place(pr, -2.0, 4.9, -1.6, w.scene); pr.rotation.z = -.05;
  return { w, update(t, d) { tick36(w, t); stampIn(sg, t, .05); popIn(gl, t, d * .3, 1); const a = d * .55; pt.visible = t < a; pt.userData.keep(); sc.userData.patch(0, prog(t, a, a + .3)).userData.glow(t > a ? .5 : 0);
    m.pose({ mood: t > a ? 'happy' : 'smug', armL: [.3, .12], armR: t < a ? [lerp(.6, 1.9, prog(t, a - .5, a)), -.5] : [.3, .12], head: [.6, -.1, 0], look: [.6, .3], blink: blinkAt(t) });
    stampIn(pr, t, d * .76); camTo(w, [.8, 3.8, 11.0], [.9, 3.7, 10.0], [.6, 2.6, -2.6], [.7, 2.6, -2.6], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .3, 'PATCH PAL', 1560, GOLD, 140); } };
};

// 40,000 holes
F.I = () => {
  const w = world(0xcfe3f0, { floor: 0xefe6d2, env: .85, sun: 2.2, sh: 30, far: 140 }); const cols = 30, rows = 30, n = cols * rows;
  const dm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 1.1, .08), M(0x8d99ae, .5, .3), n); dm.castShadow = true; dm.frustumCulled = false; w.scene.add(dm);
  const km = new THREE.InstancedMesh(new THREE.BoxGeometry(.45, .45, .06), M(C.gold, .2, .5), n); km.frustumCulled = false; w.scene.add(km);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24 + c * 1.6, -58 + r * 1.9]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 HOLES', 4.6, 1, { bg: CREAM }); place(cnt, 0, 7.8, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(dm, i, x, .75, z, 1); setI(km, i, x, .75, z + .08, s); }); doneI(dm); doneI(km);
    cnt.userData.set((Math.round(Math.min(40000, k * 40000 / n) / 10) * 10).toLocaleString('en-US') + ' HOLES'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// a giant hailstorm, on a summer night
F.J = () => {
  const w = street({ signs: TAG36, ...STORM36, far: 120 }); lift(w); const m = MS(); place(m, 0, 0, -.4, w.scene); const hl = hail36(w);
  const ss = streetScreens(w, [[2, 1, { holes: [] }], [3, -1, { holes: [] }], [3, 1, { holes: [] }], [4, -1, { holes: [] }]]);
  const lb = label('HAIL!', 2.4, .8, { bg: RED, fg: '#fff' }); place(lb, 0, 5.6, -1.6, w.scene);
  return { w, update(t, d) { tick36(w, t); hl(t); stampIn(lb, t, d * .3);
    ss.forEach((s, i) => s.userData.draw({ shred: Math.round(clamp((t - d * .35 - i * .2) / (d * .5)) * 4) / 4 }));
    m.pose({ mood: 'shock', armL: [2.7, .3], armR: [2.7, -.3], head: [0, -.2, 0], lift: Math.abs(Math.sin(t * 8)) * .06, blink: 1 });
    camTo(w, [0, 4.4, 15.0], [0, 4.2, 13.6], [0, 2.4, -1.0], [0, 2.4, -1.0], eio(t / d), .02, t); },
    overlay(g, t, d) { tint(g, .22); } };
};

// every screen shredded; the mosquitoes are coming
F.J2 = () => {
  const w = night36({ far: 120 }); const m = MS(); place(m, .5, 0, -.6, w.scene);
  streetScreens(w, [[2, -1, { shred: 1 }], [2, 1, { shred: 1 }], [3, -1, { shred: 1 }], [3, 1, { shred: 1 }], [4, -1, { shred: 1 }], [4, 1, { shred: 1 }]]);
  const sw = swarm36(w, 110, 5); const dl = doorLight(w, 0, 18);
  return { w, update(t, d) { tick36(w, t); const q = eo(prog(t, d * .3, d)); sw(t, [lerp(-14, -3, q), 4.2 + Math.sin(t) * .3, lerp(1, -.5, q)], lerp(1.5, 2.6, q), t > d * .2);
    m.pose({ mood: 'shock', armL: [1.6, .5], armR: [1.6, .5], head: [-.5, -.1, 0], look: [-.8, .3], lean: -.1, blink: 1 });
    camTo(w, [-1.5, 4.4, 15.5], [-2.5, 4.6, 16.4], [-1.5, 3.0, -1.0], [-2.5, 3.1, -1.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .12); if (t < d * .55) stamp2d(g, t, .08, 'SHREDDED', 1560, INK, 140); else stamp2d(g, t, d * .62, 'INCOMING!', 1560, RED, 150); } };
};

// the street kids get gold mesh; every kid takes one window
F.K = () => {
  const w = street({ signs: TAG36, ...DUSK }); lift(w); doorLight(w, 0, 22); const m = MS(); place(m, -2.9, 0, -.4, w.scene); m.rotation.y = .5;
  const ss = streetScreens(w, [[3, -1, { shred: .6 }, [[.5, .5, .2]]], [3, 1, { shred: .6 }, [[.5, .5, .2]]], [4, -1, { shred: .6 }, [[.5, .5, .2]]]]);
  const xs = [-1.95, 1.95, 6.55 - 1.95]; const ks = xs.map((x, i) => { const p = vestKid(i + 2); place(p, x, 0, -2.7, w.scene); p.rotation.y = Math.PI; return p; });
  const roll = cyl(.2, .2, .7, M(C.gold, .25, .5), 16); roll.rotation.z = Math.PI / 2; holdR(m, roll, -.2, .3);
  const lb = label('GOLD MESH', 2.4, .6, { bg: GOLD }); place(lb, -3.0, 4.6, -1.2, w.scene);
  return { w, update(t, d) { tick36(w, t); roll.userData.keep(); popIn(lb, t, .1, 1); const a = d * .3;
    m.pose({ mood: 'happy', armL: [.3, .12], armR: [1.3, -.2], head: [.4, 0, 0], blink: blinkAt(t) });
    ks.forEach((p, i) => { const pa = a + i * .4; const br = Math.sin(t * 14 + i); p.pose({ mood: 'happy', armL: t > pa ? [2.4 + br * .1, .2] : [.3, .12], armR: t > pa ? [2.4 - br * .1, -.2] : [.3, .12], blink: blinkAt(t + i) }); ss[i].userData.patch(0, prog(t, pa + .3, pa + .6)).userData.glow(.4); });
    camTo(w, [-.7, 4.2, 14.5], [-.4, 4.0, 13.5], [-.7, 2.2, -2.4], [-.4, 2.2, -2.4], eio(t / d)); },
    overlay(g, t, d) { tint(g, .08); stamp2d(g, t, d * .6, 'ONE KID EACH', 1560, GOLD, 130); } };
};

// patch, press, done: ten seconds a hole
F.K2 = () => {
  const { w, s } = closeWin({ night: false, st: { holes: [[.5, .5, .09]] }, at: [[.5, .5, .1]] }); const k = vestKid(2); place(k, -2.4, 0, -1.0, w.scene); k.rotation.y = .6;
  const tm = label('10 SEC', 1.6, .6, { bg: CREAM }); place(tm, 0, 3.55, -2.7, w.scene); const sk = [0, 1, 2].map(() => { const q = sparkle(.6); w.scene.add(q); return q; });
  return { w, update(t, d) { const a = d * .3, b = d * .58, c = d * .8; popIn(tm, t, .05, 1); tm.userData.set(Math.max(0, 10 - Math.floor(t / d * 11)) + ' SEC');
    const p = s.userData.patch(0, prog(t, a - .2, a + .1)); p.userData.glow(.4); const pr = prog(t, b - .15, b + .1); p.scale.z = 1; p.position.z = .05 + (1 - Math.sin(pr * Math.PI)) * 0 - Math.sin(pr * Math.PI) * .03;
    sk.forEach((q, i) => { q.visible = t > c; q.position.set((i - 1) * .9, 5.0 + Math.abs(Math.sin(t * 4 + i)) * .5, -2.6); q.rotation.y = t * 3; });
    k.pose({ mood: 'happy', armL: [.3, .12], armR: [t > a - .3 && t < c ? 2.0 : .4, -.3], head: [.4, -.2, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.9, 5.6], [0, 5.0, 5.0], [0, 4.9, -2.9], [0, 5.0, -2.9], eio(t / d)); },
    overlay(g, t, d) { const a = d * .3, b = d * .58, c = d * .8; if (t < b) stamp2d(g, t, a, 'PATCH', 1560, GOLD, 160); else if (t < c) stamp2d(g, t, b, 'PRESS', 1560, BLUE, 160); else stamp2d(g, t, c, 'DONE', 1560, GREEN, 160); } };
};

// the Lavender Patch: people love the smell, mosquitoes hate it
F.M = () => {
  const w = sunlift({ signs: TAG36 }); const m = MS(); place(m, -2.0, 0, -.8, w.scene); m.rotation.y = .6; const lv = lavender36(1.1); holdR(m, lv, -.2, .25);
  const sc = screen36({ w: 1.8, h: 1.8, st: { holes: [[.5, .5, .08]] }, at: [[.5, .5, .1]] }); place(sc, 1.2, 2.6, -1.2, w.scene); sc.rotation.y = -.2;
  const mqs = [0, 1, 2].map(() => { const q = mosq36(1.1); w.scene.add(q); return q; }); const sk = [0, 1, 2].map(() => { const s = sparkle(.7); w.scene.add(s); return s; });
  const tl = label('LAVENDER PATCH', 3.2, .6, { bg: LAVS, fg: '#fff' }); place(tl, .2, 5.6, -1.8, w.scene);
  return { w, update(t, d) { tick36(w, t); lv.userData.keep(); stampIn(tl, t, .08); const a = d * .25, b = d * .55; sc.userData.patch(0, prog(t, a, a + .3), 'lav');
    mqs.forEach((q, i) => { q.userData.flap(t + i); const T = prog(t, b + i * .12, b + .5 + i * .12); const ph = T < .5 ? eo(T * 2) : 1 - eo((T - .5) * 2) * 1.8; q.position.set(lerp(5.5, 2.0, ph) + i * .3, 2.2 + i * .5 + Math.sin(t * 8 + i) * .1, -.6); q.rotation.y = T < .5 ? Math.PI : 0; q.visible = t > b - .1; });
    sk.forEach((s, i) => { s.visible = t > a + .3; s.position.set(1.2 + (i - 1) * .9, 2.0 + Math.abs(Math.sin(t * 3 + i)) * .9, -.8); s.rotation.y = t * 3; });
    m.pose({ mood: 'happy', armL: [.3, .12], armR: [1.4, -.2], head: [0, -.15, 0], blink: .5 });
    camTo(w, [0, 3.8, 14.5], [.1, 3.6, 13.5], [0, 2.5, -1.2], [.1, 2.5, -1.2], eio(t / d)); },
    overlay(g, t, d) { if (t < d * .55) stamp2d(g, t, d * .28, 'SMELLS NICE', 1560, LAVS, 120); else stamp2d(g, t, d * .62, 'BUGS: YUCK', 1560, RED, 130); } };
};

F.M2 = () => {
  const w = sunlift({ signs: TAG36, sh: 26 }); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$1', 2.2, 1.1, { bg: CREAM }), b = label('$2', 2.8, 1.3, { bg: GOLD }), fr = label('LAVENDER PATCH', 3.8, .8, { bg: LAVS, fg: '#fff' }); place(a, 1.6, 6.4, -.8, w.scene); place(b, 1.6, 6.4, -.7, w.scene); place(fr, 1.6, 5.25, -.7, w.scene);
  const gs = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: COATS[i] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.2, .12] }); const q = lavender36(.8); inHand(p, q, 'R', -.3, .2); return q; });
  return { w, update(t, d) { tick36(w, t); gs.forEach(q => q.userData.keep()); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot zapper drones (N); they miss every mosquito and zap the boss (N2)
function botScene36(bad) {
  return () => {
    const w = sun36({ far: 160 }); const ds = [0, 1, 2].map(i => { const r = drone36(); w.scene.add(r); return r; });
    let m = null, pr = null, ph = null, bo = null, bl = null, mq = null, sm = null;
    if (!bad) { m = MS(); place(m, -3.6, 0, .4, w.scene); m.rotation.y = .6; pr = label('ROBOT ZAPPERS', 3.8, .8, { bg: RED, fg: '#fff' }); place(pr, 0, 6.0, -2.0, w.scene); ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, 0, 5.15, -1.9, w.scene); }
    else { bo = person(BOSS); place(bo, 2.2, 0, -.6, w.scene); bo.rotation.y = -.4; const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, bo.children[0]); bl = bolt(w, 7, 5); mq = mosq36(1.3); w.scene.add(mq); sm = burst(w, 14, 4, M(0x55555f, .9), new THREE.SphereGeometry(.16, 8, 6)); }
    return { w, update(t, d) { tick36(w, t);
      ds.forEach((r, i) => { r.userData.spin(t); r.position.set(-2.4 + i * 2.4 + Math.sin(t * 2 + i) * .3, 3.6 + Math.sin(t * 3 + i) * .25, -1.2); r.rotation.y = Math.sin(t * 1.5 + i) * .4; });
      if (!bad) { stampIn(pr, t, d * .05); popIn(ph, t, d * .4); m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.5, -.2, 0], look: [.6, .4], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); camTo(w, [0, 4.2, 14.5], [0, 4.2, 13.5], [0, 2.6, -1.2], [0, 2.6, -1.2], t / d); }
      else { const hit = d * .55; mq.userData.flap(t); const mx = t < hit ? Math.sin(t * 5) * 2.2 : 2.2 + Math.sin(t * 6) * .4; mq.position.set(mx, 2.6 + Math.sin(t * 7) * .4, -.2); mq.rotation.y = Math.cos(t * 5) > 0 ? 0 : Math.PI;
        const zi = Math.floor(t / .32) % 3, on = (t % .32) < .14; const tip = ds[t < hit ? zi : 2].userData.tip();
        const tgt = t < hit ? [mq.position.x + (zi - 1) * .7, mq.position.y - .6, -.2] : [2.2, 3.9, -.6]; bl.set(tip, tgt, t, t < hit ? on : t < hit + .45, 1);
        const zapped = t > hit; sm(t - hit - .1, 2.2, 4.4, -.6, .6);
        bo.pose({ mood: zapped ? 'shock' : 'smug', armL: zapped ? [2.5, .6] : [.3, .12], armR: zapped ? [2.5, .6] : [1.2, -.3], lift: zapped && t < hit + .45 ? Math.abs(Math.sin(t * 40)) * .08 : 0, blink: zapped ? 1 : blinkAt(t) });
        camTo(w, [.6, 4.4, 15.5], [.9, 4.2, 14.5], [.6, 2.8, -.6], [.9, 2.8, -.6], t / d, t > hit && t < hit + .4 ? .05 : 0, t); } },
      overlay(g, t, d) { if (bad) { if (t < d * .55) stamp2d(g, t, .08, 'MISSED', 1560, INK, 140); else stamp2d(g, t, d * .56, 'ZAP!', 1560, BLUE, 180); } } };
  };
}
F.N = botScene36(false);
F.N2 = botScene36(true);

// MegaSock's own workers sign up
F.O = () => {
  const w = sunlift({ signs: TAG36 }); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const gt = patch36('gold', 1); holdR(m, gt, -.3, .25, 'L'); gt.userData.glow(.4);
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tick36(w, t); gt.userData.keep(); const q = eio(prog(t, 0, d * .7));
    ws.forEach((p, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2;
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', head: [0, .1, 0], blink: .35 }); else p.pose({ mood: 'happy', armL: [.9, .1], armR: [.9, .1], head: [0, .05, 0], blink: blinkAt(t + i) }); });
    lb.position.set(ws[1].position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [.3, .12], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.2, 17.5], [1.5, 4, 16.2], [1.6, 3.0, -1.6], [1.5, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'SIGN ME UP', 1560, INK, 120); } };
};

F.Q = () => {
  const w = sunlift({ signs: ALL18, sh: 40, far: 150 });
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14;
  for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [.3, .12] }); const s = screen36({ w: .9, h: 1.0, st: { holes: [[.5, .5, .08]] } }); place(s, 2.2 + i * 2.2 - .9, .6, -.6, w.scene); s.rotation.y = -1.2; }
  const wl = label('WAITING LIST: 90,000 HOMES', 9.6, .9, { bg: GOLD }); place(wl, 13, 6.4, -.9, w.scene);
  return { w, update(t, d) { tick36(w, t); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// he still hears buzzing every night
F.R = () => {
  const b = nightBed({ txt: '11:00' }); const { w, m } = b; const bz = bzz(1); w.scene.add(bz);
  return { w, update(t, d) { bz.position.set(-2.6, 3.4 + Math.sin(t * 3) * .1, -.6); bz.rotation.z = Math.sin(t * 30) * .06; popIn(bz, t, d * .2, 1);
    sleepPose(m, t, { mood: 'stare', blink: 1 }); m.userData.R.head.rotation.y = -.5;
    camBed(w, t, d, { a: [-1.2, 4.0, 11.0], b: [-1.4, 3.8, 10.0], la: [-1.4, 2.4, -.9], lb: [-1.6, 2.5, -.9] }); },
    overlay(g, t, d) { tint(g, .28); stamp2d(g, t, d * .5, 'STILL', 1560, BLUE, 160); } };
};

// but now, it is his phone (S); new orders all night (S2)
F.S = () => {
  const b = nightBed({ txt: '11:00' }); const { w, m, ck } = b; ck.visible = false; const ph = phone36(1); place(ph, -3.0, 1.95, -1.0, w.scene); ph.rotation.x = -.15;
  const tags = [0, 1, 2, 3, 4].map(i => { const l = label('+1 ORDER', 1.5, .45, { bg: '#2fa36b', fg: '#fff', rad: 22 }); w.scene.add(l); return l; }); const bz = bzz(.9); w.scene.add(bz);
  return { w, update(t, d, P) { const sw = P ? P('S2', 0) : d * .45; const x0 = -3.0; ph.position.x = x0; ph.userData.buzz(Math.sin(t * 5) > -.3, t);
    bz.position.set(-2.2, 3.0, -.6); bz.visible = Math.sin(t * 5) > -.3 && t < sw;
    tags.forEach((l, i) => { const a = sw + i * (d - sw) / 5; l.visible = t > a; const T = t - a; l.position.set(-2.9 + (i % 2 ? .5 : -.4), 2.8 + T * 1.6, -.7); l.material.opacity = 1 - clamp((T - 1.0) / .4); });
    sleepPose(m, t, { mood: t > sw ? 'happy' : 'smug', armL: [1.2, -.3], blink: 1 }); m.userData.R.head.rotation.y = -.6;
    camBed(w, t, d, { a: [-2.4, 3.4, 7.5], b: [-2.6, 3.3, 6.6], la: [-2.6, 2.4, -1.0], lb: [-2.7, 2.5, -1.0] }); },
    overlay(g, t, d) { tint(g, .2); if (t > d * .35 && t < d * .5) stamp2d(g, t, d * .35, 'PHONE!', 1560, GREEN, 150); if (t > d * .62) stamp2d(g, t, d * .66, 'PATCH PAL', 1560, GOLD, 140); } };
};

F.Z = recap(['19 MOSQUITO BITES', 'PATCH PAL, $1', '$1,000,000'], ALL18);

// ---------- props: glow dots (Toe Glow), dot packs, trays of dots, glow socks, a purple toe, toy blocks, storm clouds, robot night lights, order boxes
const TAG37 = ['', '', '', 'TOE GLOW', '', '', ''];
const ALL19 = ['ODD PAIRS', 'BIN BUDDY', 'PATCH PAL', 'TOE GLOW', 'KNOCK KNOCK', 'TAB TAPE', 'PLOW PALS'];
const GLW = 0x8dffb4, GLWS = '#8dffb4';
const STORM37 = { bg: 0x5a6680, env: .5, sun: 1.0 };
// a glow-in-the-dark dot facing +z; userData.glow(k)
export function dot37(s = 1) { const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color: 0x7dffa8, emissive: 0x2cff7a, emissiveIntensity: .8, roughness: .4 });
  const d = cyl(.16, .16, .05, mat, 24); d.rotation.x = Math.PI / 2; g.add(d); const rim = mesh(new THREE.TorusGeometry(.16, .025, 8, 24), M(C.gold, .25, .5), false); g.add(rim);
  g.userData.glow = k => { mat.emissiveIntensity = k * .9; mat.color.setRGB(lerp(.55, .3, k), lerp(.6, 1, k), lerp(.6, .5, k)); }; g.userData.glow(1); g.scale.setScalar(s); return g; }
// a Toe Glow pack: dark card, name on top, four dots
export function pack37(s = 1) { const g = new THREE.Group(); place(box(.8, 1.0, .06, M(C.ink, .6), .04), 0, 0, 0, g);
  const l = label('TOE GLOW', .7, .2, { bg: GOLD, rad: 10 }); place(l, 0, .36, .04, g); const ds = [[-.18, .02], [.18, .02], [-.18, -.3], [.18, -.3]].map(([x, y]) => { const d = dot37(.8); place(d, x, y, .05, g); return d; });
  g.userData.glow = k => ds.forEach(d => d.userData.glow(k)); g.scale.setScalar(s); return g; }
// a tray of dots; origin at centre, facing up. userData.glow(k)
function tray37(s = 1) { const g = new THREE.Group(); place(box(1.2, .08, .8, M(0x8d99ae, .4, .3), .03), 0, 0, 0, g); const ds = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const d = dot37(.7); d.rotation.x = -Math.PI / 2; place(d, -.42 + i * .28, .07, -.24 + j * .24, g); ds.push(d); }
  g.userData.glow = k => ds.forEach(d => d.userData.glow(k)); g.scale.setScalar(s); return g; }
// a glowing sock
function gsock(s = 1) { const o = sock('stripe', s); o.material = new THREE.MeshStandardMaterial({ color: 0x6fe89a, emissive: 0x2cff7a, emissiveIntensity: .55, roughness: .8 }); return o; }
// a big purple toe bump stuck on Marlo's right shoe; userData.grow(k)
function toe37(m) { const b = sph(.2, M(0x8e4fc7, .45)); place(b, 0, -.92, .48, m.userData.R.legR); b.scale.setScalar(.3); b.userData.grow = k => b.scale.setScalar(lerp(.3, 1.6, k)); return b; }
function blocks37(w, x, z) { const cs = [0xe4572e, 0x2e86ff, 0xf5b700, 0x2fa36b, 0x7b5fc7]; const r = rand(4); for (let i = 0; i < 7; i++) { const b = box(.42, .42, .42, cs[i % 5], .06); b.rotation.y = r() * 1.5; place(b, x + (r() - .5) * 1.6, .21 + (i > 4 ? .42 : 0), z + (r() - .5) * .8, w.scene); } }
function clouds37(w, n = 7, y = 11, z = -14) { const r = rand(8); const cm = M(0x7c8699, .95); const cs = []; for (let i = 0; i < n; i++) { const g = new THREE.Group(); for (let k = 0; k < 4; k++) place(sph(1.2 + r() * .8, cm), k * 1.4 - 2, r() * .6, r() * .4, g); place(g, -16 + i * 5.5, y + r() * 2, z - r() * 3, w.scene); cs.push(g); } return cs; }
// MegaSock robot night light: a robot with a glowing lamp dome, rolling on a wheel base
function lampBot() { const r = robot(); const lm = new THREE.MeshBasicMaterial({ color: 0xfff1a8, toneMapped: false }); const dm = mesh(new THREE.SphereGeometry(.42, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), lm, false); place(dm, 0, 2.28, 0, r);
  const lt = new THREE.PointLight(0xfff1a8, 26, 9); place(lt, 0, 2.6, .4, r); r.userData.arms.forEach(a => { a.rotation.x = -.4; }); return r; }
function obox37(s = 1) { const g = new THREE.Group(); place(box(1.2, 1.0, 1.0, KRAFT, .04, .9), 0, .5, 0, g); const l = label('TOE GLOW', .9, .28, { bg: GOLD, rad: 10 }); place(l, 0, .6, .51, g); g.scale.setScalar(s); return g; }
// hopping on the left foot, holding the right
const hop = (m, t, mood = 'shock', k = 1) => m.pose({ mood, legR: -1.0, legL: .1, armL: [1.7 + Math.sin(t * 18) * .35 * k, .9], armR: [.9, -.4], lean: .08, tilt: Math.sin(t * 9) * .1 * k, lift: Math.abs(Math.sin(t * 9)) * .35 * k, head: [0, .25, 0], look: [0, -.8], blink: 1 });
const grope = (m, t, mood = 'stare') => m.pose({ walk: t * 4, mood, armL: [1.5 + Math.sin(t * 5) * .2, .15], armR: [1.5 - Math.sin(t * 5) * .2, -.15], head: [Math.sin(t * 2.5) * .4, 0, 0], look: [Math.sin(t * 2.5), 0], blink: blinkAt(t) });
function darkRoom(o = {}) { const r = room({ night: true, tv: '', winX: o.winX ?? -4.3 }); r.tv.visible = r.couch.visible = r.lamp.visible = false; const w = r.w; w.scene.environmentIntensity = .18; w.sun.intensity = .3; w.scene.traverse(o => { if (o.isPointLight && o.intensity === 40) o.intensity = 10; }); return { w }; }
const tick37 = (w, t) => tickGutter(w, t * .4);
const dusk37 = (o = {}) => { const w = street({ signs: TAG37, ...DUSK, ...o }); lift(w); return w; };
const night37 = (o = {}) => { const w = street({ signs: [], ...NIGHT36, ...o }); lift(w); return w; };
// glow dots on the street's door corners: list of [house, side]
function streetDots(w, list) { return list.map(([i, sd]) => { const d = dot37(1.3); place(d, (i - 3) * 6.55 + sd * .8, .6, -3.5, w.scene); return d; }); }

function marble19(second, hitF = .44) {
  return () => {
    const w = sunlift({ signs: second ? TAG37 : [] }); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? pack37(1.6) : ctable({ w: 1.4, d: .9, h: 1.2 }); place(pr, -2.3, second ? 2.6 : 0, second ? .3 : .2, w.scene);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tick37(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; if (second) { pr.rotation.y = Math.sin(t * 1.6) * .5; pr.userData.glow(.6 + .4 * Math.sin(t * 6)); } else pr.rotation.y = .5;
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1], blink: !after && !second ? .45 : 1 });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble19(false, .5); F.L = marble19(true, .6);

// ================= SCENES (EP37)
// 3 AM, up for water; then, the bed leg
F.A = () => {
  const { w } = darkRoom({}); const bd = bed(); place(bd, 1.6, 0, -1.6, w.scene); const m = MS(); w.scene.add(m);
  const cl = label('3:00 AM', 2.0, .6, { bg: INK, fg: '#ff5a4f', rad: 16 }); place(cl, -1.0, 5.4, -3.0, w.scene); const gl = cyl(.18, .15, .45, M(0xdff3ff, .1, 0, { transparent: true, opacity: .7 }), 16);
  const mn = new THREE.PointLight(0x9fb4ff, 18, 14); place(mn, -3, 6, 2, w.scene);
  return { w, update(t, d) { const hit = d * .72; const q = clamp(t / hit); m.position.set(lerp(-2.6, -.75, q), 0, -.05); m.rotation.y = t < hit ? 1.2 : .9;
    if (t < hit) { m.pose({ walk: t * 7, mood: 'neutral', armL: [.3, .12], armR: [.3, .12], head: [0, .1, 0], blink: .25 }); }
    else hop(m, t - hit, 'shock');
    camTo(w, [-.8, 3.6, 14.0], [-.7, 3.3, 12.8], [-.4, 2.3, -1], [-.4, 2.2, -1], eio(t / d), (t > hit && t < hit + .25) ? .06 : 0, t); },
    overlay(g, t, d) { tint(g, .15); if (t > d * .72) stamp2d(g, t, d * .72, 'BONK!', 1560, RED, 180); } };
};

// coin rain: glow dots and glow socks
F.A2 = () => {
  const w = world(0x1d2850, { floor: 0x2a3a6e, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 2 ? gsock(.7) : pack37(1.2); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    fl.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.9, 4.6 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(Math.sin(t * 2 + i) * .3, Math.sin(t + i) * .8, 0); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// hops, trips on his shoe, hits the door
F.B = () => {
  const { w } = darkRoom({ winX: 4.3 }); const dr = doorP(0x2e86ff); place(dr, -3.2, 0, -2.9, w.scene); const m = MS(); w.scene.add(m);
  const sh = box(.42, .3, .8, 0xfbf7ee, .12); place(sh, 0, .15, .2, w.scene); sh.rotation.y = .4; const mn = new THREE.PointLight(0x9fb4ff, 18, 14); place(mn, 2, 6, 3, w.scene);
  return { w, update(t, d) { const s1 = d * .38, s2 = d * .72;
    if (t < s1) { m.position.set(lerp(2.6, .6, t / s1), 0, .2); m.rotation.set(0, -1.1, 0); hop(m, t); }
    else if (t < s2) { const q = prog(t, s1, s1 + .35); m.position.set(lerp(.6, -2.0, eo(prog(t, s1, s2))), 0, lerp(.2, -1.4, prog(t, s1, s2))); m.rotation.set(0, -1.9, -.5 * Math.sin(q * Math.PI)); m.pose({ mood: 'shock', armL: [2.5, .8], armR: [2.5, .8], lean: .3, legL: -.4, legR: .5, blink: 1 }); }
    else { m.position.set(-2.1, 0, -1.5); m.rotation.set(0, -2.3, 0); m.pose({ mood: 'sad', armL: [2.0, -.3], armR: [.4, .2], head: [0, .2, .2], lean: -.1, blink: .3 }); }
    camTo(w, [0, 3.8, 14.0], [-.6, 3.6, 13.0], [0, 2.3, -1], [-.8, 2.2, -1.4], eio(t / d), (t > s2 && t < s2 + .25) ? .07 : 0, t); },
    overlay(g, t, d) { tint(g, .15); const s1 = d * .38, s2 = d * .72; if (t < s1) stamp2d(g, t, .05, 'HOP HOP', 1560, INK, 140); else if (t < s2) stamp2d(g, t, s1, 'TRIP!', 1560, BLUE, 160); else stamp2d(g, t, s2, 'DOOR!', 1560, RED, 170); } };
};

// morning: purple and huge
F.C = () => {
  const r0 = room({ night: false, tv: '', winX: 3.6 }); r0.tv.visible = r0.couch.visible = r0.lamp.visible = false; const w = r0.w;
  const m = MS(); place(m, 0, 0, -.6, w.scene); m.rotation.y = .5; const tb = toe37(m);
  const lb = label('TOE SIZE', 2.6, .7, { bg: CREAM }); place(lb, -2.2, 5.6, -2.0, w.scene);
  return { w, update(t, d) { tb.userData.grow(eo(prog(t, d * .1, d * .8))); lb.userData.set(t > d * .6 ? 'HUGE!' : 'PURPLE'); popIn(lb, t, .05, .9);
    m.pose({ mood: 'sad', legR: -.9, armL: [.7, .3], armR: [.7, -.3], lean: .22, head: [0, .45, 0], look: [0, -1], blink: blinkAt(t) });
    camTo(w, [1.5, 3.0, 9.6], [1.3, 2.7, 8.6], [0, 1.7, -.6], [0, 1.5, -.6], eio(t / d)); },
    overlay(g, t, d) { if (t > d * .6) stamp2d(g, t, d * .62, 'OUCH', 1560, RED, 160); } };
};

// in the dark, he could not see a thing
F.D = () => {
  const { w } = darkRoom({}); const m = MS(); w.scene.add(m); const tb = ctable({ w: 1.6, d: 1.0, h: 1.3 }); place(tb, 1.8, 0, -.6, w.scene);
  const qs = [0, 1, 2].map(() => { const q = QM(1); w.scene.add(q); return q; }); const mn = new THREE.PointLight(0x9fb4ff, 12, 14); place(mn, -3, 6, 2, w.scene);
  return { w, update(t, d) { m.position.set(lerp(-1.6, .2, t / d), 0, -.2); m.rotation.y = .5; grope(m, t);
    qs.forEach((q, i) => { popIn(q, t, .2 + i * .35, 1); q.position.set(m.position.x - 1 + i, 5.2 + Math.sin(t * 3 + i) * .15, -.4); });
    camTo(w, [0, 3.8, 14.0], [0, 3.6, 13.0], [0, 2.6, -1], [0, 2.6, -1], eio(t / d)); },
    overlay(g, t, d) { tint(g, .3); stamp2d(g, t, d * .5, "CAN'T SEE", 1560, INK, 140); } };
};

// everyone on the street stubbed a toe this week
F.E = () => {
  const w = night37({ far: 140 }); const m = MS(); place(m, 0, 0, -.4, w.scene); doorLight(w, 0, 18);
  const ps = [0, 1, 2, 3].map(i => { const p = townsperson(i + 2, { top: COATS[i + 1] }); place(p, [-6.5, -3.6, 3.6, 6.5][i], 0, -1.6, w.scene); p.rotation.y = [.5, .3, -.3, -.5][i]; return p; });
  const tags = ps.map(() => { const l = label('OUCH!', 1.4, .5, { bg: RED, fg: '#fff', rad: 22 }); w.scene.add(l); return l; });
  return { w, update(t, d) { tick37(w, t); ps.forEach((p, i) => { hop(p, t + i * .7, 'sad'); popIn(tags[i], t, .1 + i * .3, 1); tags[i].position.set(p.position.x, 4.8 + Math.sin(t * 4 + i) * .1, -1.4); });
    m.pose({ mood: 'shock', head: [Math.sin(t * 3) * .6, 0, 0], armL: [.3, .3], armR: [.3, .3], blink: 1 });
    camTo(w, [0, 4.4, 17.5], [0, 4.6, 16.0], [0, 2.4, -1], [0, 2.4, -1], eio(t / d)); },
    overlay(g, t, d) { tint(g, .1); stamp2d(g, t, d * .6, 'EVERYONE', 1560, RED, 150); } };
};

// table legs, door frames, toy blocks
F.E2 = () => {
  const { w } = darkRoom({}); const tb = ctable({ w: 1.6, d: 1.0, h: 1.3 }); place(tb, -6, 0, -1.2, w.scene); const dr = doorP(0x7b5fc7); place(dr, 0, 0, -2.2, w.scene); blocks37(w, 6, -1.0);
  const lt = [-6, 0, 6].map(x => { const l = new THREE.PointLight(0xffe0a8, 14, 7); place(l, x + 1, 3, 2, w.scene); return l; });
  return { w, update(t, d) { const s1 = d * .33, s2 = d * .66; const cx = t < s1 ? -6.7 : (t < s2 ? -.7 : 6); const cy = t < s1 ? .9 : (t < s2 ? 1.0 : .5);
    camTo(w, [cx + 1.0, cy + 1.2, 3.8], [cx + .8, cy + 1.0, 3.3], [cx, cy, -1.2], [cx, cy, -1.2], prog(t, t < s1 ? 0 : t < s2 ? s1 : s2, t < s1 ? s1 : t < s2 ? s2 : d)); },
    overlay(g, t, d) { tint(g, .25); const s1 = d * .33, s2 = d * .66; if (t < s1) stamp2d(g, t, .05, 'TABLE LEGS', 1560, INK, 140); else if (t < s2) stamp2d(g, t, s1, 'DOOR FRAMES', 1560, RED, 130); else stamp2d(g, t, s2, 'TOY BLOCKS', 1560, BLUE, 140); } };
};

// nobody wants the big light; they want to see the corners
F.G = () => {
  const { w } = darkRoom({}); const m = MS(); place(m, -.6, 0, -.4, w.scene);
  const bl = label('BIG LIGHT', 2.2, .75, { bg: '#fff3b0', fg: '#14213d', rad: 20, border: '#14213d' }); place(bl, -1.0, 5.6, -2.0, w.scene);
  const x1 = box(2.6, .16, .05, RED, .04), x2 = box(2.6, .16, .05, RED, .04); x1.rotation.z = .3; x2.rotation.z = -.3; place(x1, -1.0, 5.6, -1.9, w.scene); place(x2, -1.0, 5.6, -1.9, w.scene); x1.scale.x = x2.scale.x = .9;
  const tb = ctable({ w: 1.6, d: 1.0, h: 1.3 }); place(tb, 1.6, 0, -1.0, w.scene); const ds = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const d = dot37(1); place(d, 1.6 + sx * .65, .5, -1.0 + sz * .35 + .08, w.scene); return d; });
  const ov = new THREE.PointLight(0xfff3b0, 0, 30); place(ov, 0, 8, 2, w.scene); const gl = new THREE.PointLight(GLW, 0, 5); place(gl, 1.6, .8, 0, w.scene);
  return { w, update(t, d) { const s1 = d * .45; ov.intensity = t < s1 * .6 ? 160 : 0; popIn(bl, t, .05, 1); x1.visible = x2.visible = t > s1 * .6;
    ds.forEach((q, i) => { popIn(q, t, s1 + .1 + i * .12, 1); q.userData.glow(1); }); gl.intensity = t > s1 ? 8 : 0;
    if (t < s1) m.pose({ mood: 'sad', armL: [2.0, -.3], armR: [.3, .12], head: [-.3, -.2, 0], look: [-.5, .5], blink: .3 });
    else m.pose({ mood: 'idea', armL: [.3, .12], armR: [2.3, -.6], head: [.5, .1, 0], look: [.7, -.4], blink: blinkAt(t) });
    camTo(w, [0, 4.0, 15.5], [0, 3.8, 14.5], [0, 3.0, -1], [.2, 2.9, -1], eio(t / d)); },
    overlay(g, t, d) { tint(g, t < d * .27 ? .0 : .2); if (t < d * .45) stamp2d(g, t, .1, 'TOO BRIGHT', 1560, RED, 140); else stamp2d(g, t, d * .5, 'JUST CORNERS', 1560, GREEN, 120); } };
};

// Toe Glow: glowing dots for every corner, $2 a pack
F.H = () => {
  const w = dusk37({}); const sg = w.houses[3].userData.sign; const m = MS(); place(m, .9, 0, -2.0, w.scene); m.rotation.y = -.5; doorLight(w, 0, 14);
  const pk = pack37(.8); holdR(m, pk, -.25, .3, 'L'); const ds = streetDots(w, [[3, -1], [3, 1]]);
  const pr = label('$2 / PACK', 2.2, .7, { bg: GOLD }); place(pr, -.9, 3.3, -1.2, w.scene); pr.rotation.z = -.05;
  return { w, update(t, d) { tick37(w, t); stampIn(sg, t, .05); pk.userData.keep(); pk.userData.glow(1); ds.forEach((q, i) => { popIn(q, t, d * .4 + i * .25, 1.3); q.userData.glow(.8 + .2 * Math.sin(t * 6)); });
    m.pose({ mood: t > d * .4 ? 'happy' : 'smug', armL: [1.2, .2], armR: [.3, .12], head: [-.3, -.1, 0], blink: blinkAt(t) });
    stampIn(pr, t, d * .76); camTo(w, [.2, 3.8, 13.0], [.3, 3.6, 12.0], [0, 2.5, -2.6], [.1, 2.4, -2.6], eio(t / d)); },
    overlay(g, t, d) { tint(g, .12); stamp2d(g, t, d * .25, 'TOE GLOW', 1560, GOLD, 150); } };
};

// 60,000 packs
F.I = () => {
  const w = world(0x1d2850, { floor: 0x2a3a6e, env: .6, sun: 1.6, sh: 30, far: 140 }); const cols = 30, rows = 30, n = cols * rows;
  const dm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 1.2, .08), M(C.ink, .5), n); dm.castShadow = true; dm.frustumCulled = false; w.scene.add(dm);
  const km = new THREE.InstancedMesh(new THREE.CylinderGeometry(.26, .26, .06, 20), new THREE.MeshStandardMaterial({ color: 0x7dffa8, emissive: 0x2cff7a, emissiveIntensity: .8 }), n); km.frustumCulled = false; w.scene.add(km);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24 + c * 1.6, -58 + r * 1.9]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 PACKS', 4.6, 1, { bg: CREAM }); place(cnt, 0, 7.8, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(dm, i, x, .75, z, 1); setI(km, i, x, .75, z + .08, s, Math.PI / 2); }); doneI(dm); doneI(km);
    cnt.userData.set((Math.round(Math.min(60000, k * 60000 / n) / 10) * 10).toLocaleString('en-US') + ' PACKS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// a giant storm: three days of clouds, no sun
F.J = () => {
  const w = street({ signs: TAG37, ...STORM37, far: 120 }); lift(w); const m = MS(); place(m, 0, 0, -.4, w.scene); const cs = clouds37(w); const rn = rainFx(w, 170, 4);
  const dy = label('DAY 1', 2.4, .8, { bg: CREAM }); place(dy, 0, 5.8, -1.6, w.scene);
  return { w, update(t, d) { tick37(w, t); rn(t); cs.forEach((c, i) => { c.position.x = -16 + i * 5.5 + t * .6; }); popIn(dy, t, .05, 1); dy.userData.set('DAY ' + Math.min(3, 1 + Math.floor(t / d * 3)));
    m.pose({ mood: 'sad', armL: [2.7, .3], armR: [.3, .2], head: [0, -.35, 0], look: [0, 1], blink: blinkAt(t) });
    camTo(w, [0, 4.0, 14.0], [0, 4.4, 15.2], [0, 3.0, -1.0], [0, 3.6, -1.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .15); stamp2d(g, t, d * .7, 'NO SUN', 1560, INK, 160); } };
};

// the dots stopped glowing; the whole street stubbing toes again
F.J2 = () => {
  const w = night37({ far: 120 }); const m = MS(); place(m, 0, 0, -.6, w.scene);
  const ds = streetDots(w, [[2, -1], [2, 1], [3, -1], [3, 1], [4, -1], [4, 1]]);
  const ps = [0, 1, 2].map(i => { const p = townsperson(i + 4, { top: COATS[i + 3] }); place(p, [-5, 4, 7][i], 0, -1.8, w.scene); p.rotation.y = [.4, -.3, -.5][i]; return p; });
  return { w, update(t, d) { tick37(w, t); ds.forEach((q, i) => q.userData.glow(1 - clamp((t - .1 - i * .12) / (d * .3)))); ps.forEach((p, i) => { if (t > d * .4 + i * .2) hop(p, t + i, 'sad'); else p.pose({ walk: t * 7 + i, mood: 'stare', blink: .4 }); });
    m.pose({ mood: 'shock', armL: [1.6, .5], armR: [1.6, .5], head: [0, -.05, 0], lean: -.1, blink: 1 });
    camTo(w, [0, 3.6, 14.5], [0, 3.8, 15.5], [0, 2.2, -1.5], [0, 2.4, -1.5], eio(t / d)); },
    overlay(g, t, d) { tint(g, .18); if (t < d * .45) stamp2d(g, t, d * .22, 'NO GLOW', 1560, INK, 150); } };
};

// every porch lamp on; the kids hold the dots to the light
F.K = () => {
  const w = night37({}); const m = MS(); place(m, -2.7, 0, .2, w.scene); m.rotation.y = .5;
  const lamps = [1, 2, 3, 4, 5].map(i => doorLight(w, (i - 3) * 6.55, 0));
  const xs = [-6.55 + 1.2, 1.2, 6.55 + 1.2]; const ks = xs.map((x, i) => { const p = vestKid(i + 2); place(p, x, 0, -2.3, w.scene); p.rotation.y = .25; const tr = tray37(.9); inHand(p, tr, 'R', -.5, .3); return { p, tr }; });
  return { w, update(t, d) { lamps.forEach((l, i) => { l.intensity = t > .15 + i * .25 ? 22 : 0; });
    ks.forEach(({ p, tr }, i) => { const a = d * .35 + i * .3; tr.userData.keep(); tr.userData.glow(clamp((t - a) / .8)); p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.5, -.1], head: [0, -.1, 0], blink: blinkAt(t + i) }); });
    m.pose({ mood: 'happy', armL: [2.2, .5], armR: [.3, .12], head: [.2, 0, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.2, 15.5], [0, 4.0, 14.0], [0, 2.6, -2.0], [0, 2.6, -2.0], eio(t / d)); },
    overlay(g, t, d) { tint(g, .1); stamp2d(g, t, d * .6, 'LIGHTS ON', 1560, GOLD, 140); } };
};

// shine, flip, glow: ten seconds a tray
F.K2 = () => {
  const w = world(0x1d2850, { floor: 0x2a3a6e, env: .4, sun: .8, sh: 8 }); const tr = tray37(2.2); place(tr, 0, 2.2, 0, w.scene); tr.rotation.x = .5;
  const lp = cyl(.5, .9, .8, M(0x3a3a48, .4), 24); place(lp, 0, 5.6, 0, w.scene); const bulb = sph(.35, new THREE.MeshBasicMaterial({ color: 0xfff1a8, toneMapped: false })); place(bulb, 0, 5.15, 0, w.scene);
  const lt = new THREE.PointLight(0xfff1a8, 0, 12); place(lt, 0, 4.8, .5, w.scene); const tm = label('10 SEC', 1.8, .6, { bg: CREAM }); place(tm, 2.6, 4.6, 0, w.scene);
  return { w, update(t, d) { const a = d * .05, b = d * .4, c = d * .72; const on = t > a && t < c; lt.intensity = on ? 60 : 0; bulb.visible = on;
    tr.rotation.x = .5 + Math.PI * eio(prog(t, b, b + .4)) * 2; tr.userData.glow(t > c ? 1 : clamp((t - a) / (c - a)) * .5); popIn(tm, t, .05, 1); tm.userData.set(Math.max(0, 10 - Math.floor(t / d * 11)) + ' SEC');
    camTo(w, [0, 4.0, 10.5], [0, 3.8, 9.6], [0, 3.5, 0], [0, 3.4, 0], eio(t / d)); },
    overlay(g, t, d) { const b = d * .4, c = d * .72; if (t < b) stamp2d(g, t, .05, 'SHINE', 1560, GOLD, 160); else if (t < c) stamp2d(g, t, b, 'FLIP', 1560, BLUE, 160); else stamp2d(g, t, c, 'GLOW', 1560, GREEN, 160); } };
};

// Glow Socks: your own toes light the way
F.M = () => {
  const { w } = darkRoom({}); const m = MS(); place(m, -1.6, 0, -.6, w.scene); m.rotation.y = .4; const s1 = gsock(.55), s2 = gsock(.55); holdR(m, s1, -.3, .2); holdR(m, s2, -.3, .2, 'L');
  const gl = new THREE.PointLight(GLW, 8, 5); w.scene.add(gl); const path = [0, 1, 2, 3, 4].map(i => { const d = dot37(1.2); d.rotation.x = -Math.PI / 2; place(d, -.4 + i * 1.1, .04, .4 - i * .25, w.scene); return d; });
  const tl = label('GLOW SOCKS', 3.0, .7, { bg: GLWS, fg: '#14213d' }); place(tl, 0, 5.8, -1.8, w.scene);
  return { w, update(t, d) { s1.userData.keep(); s2.userData.keep(); stampIn(tl, t, .08); gl.position.set(1.0, .6, 1.0); path.forEach((q, i) => popIn(q, t, d * .4 + i * .15, 1.2));
    m.pose({ mood: 'happy', armL: [2.3, .4], armR: [2.3, .4], head: [0, -.1, 0], lift: Math.abs(Math.sin(t * 5)) * .08, blink: blinkAt(t) });
    camTo(w, [-.3, 3.9, 14.5], [-.1, 3.7, 13.5], [-.3, 2.8, -1], [-.1, 2.7, -1], eio(t / d)); },
    overlay(g, t, d) { tint(g, .2); if (t > d * .5) stamp2d(g, t, d * .55, 'NO MORE OUCH', 1560, GREEN, 120); } };
};

F.M2 = () => {
  const w = sunlift({ signs: TAG37, sh: 26 }); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$2', 2.2, 1.1, { bg: CREAM }), b = label('$5', 2.8, 1.3, { bg: GOLD }), fr = label('GLOW SOCKS', 3.8, .8, { bg: GLWS, fg: '#14213d' }); place(a, 1.6, 6.4, -.8, w.scene); place(b, 1.6, 6.4, -.7, w.scene); place(fr, 1.6, 5.25, -.7, w.scene);
  const gs = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: COATS[i] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.2, .12] }); const q = gsock(.5); inHand(p, q, 'R', -.3, .2); return q; });
  return { w, update(t, d) { tick37(w, t); gs.forEach(q => q.userData.keep()); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot night lights follow you (N); they roll under feet and trip the boss (N2)
function botScene37(bad) {
  return () => {
    const w = night37({ far: 160 }); const rs = [0, 1, 2].map(() => { const r = lampBot(); w.scene.add(r); return r; });
    let m = null, pr = null, ph = null, bo = null, ps = null;
    if (!bad) { m = MS(); place(m, -3.6, 0, .4, w.scene); m.rotation.y = .6; pr = label('ROBOT NIGHT LIGHTS', 4.6, .8, { bg: RED, fg: '#fff' }); place(pr, 0, 6.0, -2.0, w.scene); ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, 0, 5.15, -1.9, w.scene);
      ps = [0, 1].map(i => { const p = townsperson(i + 5, { top: COATS[i + 2] }); w.scene.add(p); return p; }); }
    else { bo = person(BOSS); w.scene.add(bo); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, bo.children[0]); }
    return { w, update(t, d) { tick37(w, t);
      if (!bad) { ps.forEach((p, i) => { p.position.set(-1 + i * 3.5 + t * 1.2, 0, -1.6); p.rotation.y = 1.57; p.pose({ walk: t * 8 + i, mood: 'stare', blink: blinkAt(t + i) }); const r = rs[i]; r.position.set(p.position.x - 1.6, 0, -1.6); r.rotation.y = 1.57; r.rotation.z = Math.sin(t * 8 + i) * .04; });
        rs[2].position.set(-6 + t, 0, -2.2); rs[2].rotation.y = 1.57;
        stampIn(pr, t, d * .05); popIn(ph, t, d * .4); m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.5, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) }); camTo(w, [0, 4.2, 15.5], [0, 4.2, 14.5], [0, 2.6, -1.2], [0, 2.6, -1.2], t / d); }
      else { const hit = d * .55; rs.forEach((r, i) => { const x = lerp(-7 + i * 1.6, -1.6 + i * 1.0, clamp(t / hit)); r.position.set(x, 0, -1.6 + (i - 1) * .4); r.rotation.y = 1.57; });
        bo.position.set(lerp(4.5, 1.6, clamp(t / hit)), 0, 0); bo.rotation.y = -1.57;
        if (t < hit) bo.pose({ walk: t * 8, mood: 'smug', blink: blinkAt(t) }); else { bo.rotation.y = -1.57; fall(bo, (t - hit) / .45, t); }
        camTo(w, [.6, 4.2, 14.5], [.9, 4.0, 13.5], [.6, 2.2, -.8], [1.0, 1.8, -.4], t / d, t > hit + .35 && t < hit + .65 ? .06 : 0, t); } },
      overlay(g, t, d) { tint(g, .08); if (bad) { if (t < d * .55) stamp2d(g, t, .08, 'UNDER FEET', 1560, INK, 130); else stamp2d(g, t, d * .62, 'TRIPPED!', 1560, RED, 160); } } };
  };
}
F.N = botScene37(false);
F.N2 = botScene37(true);

// MegaSock's own workers wear Glow Socks
F.O = () => {
  const w = sunlift({ signs: TAG37 }); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const gt = gsock(.55); holdR(m, gt, -.3, .25, 'L');
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.95, .56, p.children[0]); const s = gsock(.45); inHand(p, s, 'R', -.3, .2); return { p, s }; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tick37(w, t); gt.userData.keep(); const q = eio(prog(t, 0, d * .7));
    ws.forEach(({ p, s }, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2; s.userData.keep();
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'happy', armR: [1.0, -.1], head: [0, .1, 0], blink: .35 }); else p.pose({ mood: 'happy', armL: [.9, .1], armR: [2.2, -.1], head: [0, .05, 0], blink: blinkAt(t + i) }); });
    lb.position.set(ws[1].p.position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', armL: [1.2, -.25], armR: [.3, .12], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.2, 17.5], [1.5, 4, 16.2], [1.6, 3.0, -1.6], [1.5, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'GLOW SQUAD', 1560, INK, 130); } };
};

F.Q = () => {
  const w = street({ signs: ALL19, ...DUSK, sh: 40, far: 150 }); lift(w); doorLight(w, 0, 18);
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14;
  for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: COATS[i % 8] }); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.3, .12], armR: [1.1, .12] }); const s = pack37(.7); inHand(p, s, 'R', -.3, .2); s.userData.keep(); }
  const wl = label('WAITING LIST: 80,000 HOMES', 9.6, .9, { bg: GOLD }); place(wl, 13, 6.4, -.9, w.scene);
  return { w, update(t, d) { tick37(w, t); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// he still stubs his toe every night
F.R = () => {
  const { w } = darkRoom({}); const m = MS(); place(m, 0, 0, -.2, w.scene); const ds = [[-2.4, -1.2], [2.4, -1.2], [-3.6, .2], [3.6, .2]].map(([x, z]) => { const d = dot37(1.2); d.rotation.x = -Math.PI / 2; place(d, x, .04, z, w.scene); return d; });
  const bx = obox37(.9); place(bx, .7, 0, -.1, w.scene); bx.rotation.y = -.3;
  return { w, update(t, d) { const hit = d * .45; if (t < hit) { m.position.x = lerp(-1.6, -.2, t / hit); m.rotation.y = 1.0; m.pose({ walk: t * 7, mood: 'neutral', blink: .3 }); } else { m.rotation.y = .7; hop(m, t - hit, 'shock'); }
    camTo(w, [0, 3.8, 14.0], [0, 3.6, 13.0], [0, 2.4, -1], [0, 2.4, -1], eio(t / d), (t > hit && t < hit + .22) ? .05 : 0, t); },
    overlay(g, t, d) { tint(g, .15); stamp2d(g, t, d * .45, 'STILL', 1560, BLUE, 160); } };
};

// but now, on boxes of new orders (S); piled to the ceiling (S2)
F.S = () => {
  const { w } = darkRoom({}); const lt = new THREE.PointLight(0xffe0a8, 40, 20); place(lt, 0, 7, 4, w.scene);
  const m = MS(); place(m, -.6, 0, .6, w.scene); m.rotation.y = .4; const r = rand(3);
  for (let c = 0; c < 7; c++) for (let h = 0; h < 9; h++) { const b = obox37(1); b.rotation.y = (r() - .5) * .2; place(b, -3.6 + c * 1.25 + (h % 2) * .15, h * 1.0, -2.2, w.scene); }
  const front = obox37(1); place(front, .6, 0, .3, w.scene); front.rotation.y = -.5;
  return { w, update(t, d, P) { const sw = P ? P('S2', 0) : d * .6; if (t < sw * .5) m.pose({ walk: t * 7, mood: 'happy', blink: blinkAt(t) }); else hop(m, t, t > sw ? 'happy' : 'shock', .8);
    const q = eio(prog(t, sw, d)); camTo(w, [0, 3.6, 13.5], [0, 6.0, 15.0], [0, 2.4, -1], [0, 7.0, -2.2], q); },
    overlay(g, t, d) { tint(g, .12); if (t < d * .6) stamp2d(g, t, d * .3, 'OUCH', 1560, RED, 150); else stamp2d(g, t, d * .68, 'ORDERS!', 1560, GOLD, 150); } };
};

F.Z = recap(['STUBBED TOES', 'TOE GLOW, $2', '$1,000,000'], ALL19);
