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

const SHOP = ['', '', '', 'NO SQUEAK', '', '', ''];
const ALL = ['ODD PAIRS', 'SPOT STOP', 'PLANT HOTEL', 'NO SQUEAK', 'POP SHOP', 'NO WOBBLE', 'FLAT FIX'];
const GATEZ = -2.2;
const myGate = w => { const f = fence({ gc: TEAL }); place(f, 0, 0, GATEZ, w.scene); return f; };

function marbleScene(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? SHOP : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    const f = myGate(w); f.position.z = -2.6;
    if (second) { const c = oilcan(1.1); place(c, -1.9, 0, -.3, w.scene); c.rotation.y = .5; }
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6;
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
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
// the garden gate squeaks, every single night
F.A = () => {
  const w = nightStreet({ mx: 1.6, my: 9.5 }); doorLight(w, 0, 16); const f = myGate(w);
  const m = MS(); place(m, 1.25, 0, -1.6, w.scene); m.rotation.y = -1.0;
  const tg = sqTag(1.1); place(tg, -.55, 2.5, -1.9, w.scene); const ck = label('11:59 PM', 2.0, .6, { bg: CREAM }); place(ck, 1.0, 4.9, -2.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const sw = d * .38; f.userData.gate.rotation.y = .95 * eo(prog(t, sw - .1, sw + .5)); popIn(ck, t, .03, .9); wig(tg, t, sw);
    const s = t > sw; m.pose({ mood: s ? 'shock' : 'neutral', armL: s ? [1.2, .1] : [.9, .05], armR: s ? [2.4, .3] : [.2, .1], head: [-.3, s ? -.05 : .15, 0], look: [-.5, -.3], lift: s && t < sw + .25 ? .1 : 0, blink: blinkAt(t) });
    camTo(w, [.35, 3.5, 13.5], [.35, 3.4, 12.5], [.35, 2.2, -1.6], [.35, 2.1, -1.6], eio(t / d)); },
    overlay(g, t, d) { tint(g); stamp2d(g, t, d * .38, 'SQUEAK!', 1560, RED, 150); } };
};

// coin rain: gates, oil cans, gold pens
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .6], [3.6, .2], [-1.6, -2.8], [2.2, -3.0], [-4.8, -1.8], [5, -2.0]].forEach(([x, z], i) => { const f = fence({ w: .9, gc: [TEAL, 0x2e86ff, 0xe4572e][i % 3], s: 1.3 }); place(f, x, 0, z, w.scene); f.rotation.y = (i - 2.5) * .3; f.userData.gate.rotation.y = .3 + (i % 3) * .3; });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 3 === 0 ? oilcan(1.4) : i % 3 === 1 ? oilpen(2.2) : gateP({ s: 1.2, c: TEAL }); w.scene.add(q); return q; });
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

// midnight: squeak, the whole street wakes up
F.B = () => {
  const w = nightStreet({ mx: -1.5, my: 14 }); const f = myGate(w); const L = lights(w, [2, 3, 4]);
  const m = MS(); place(m, .3, 0, -1.2, w.scene); m.rotation.y = -.3;
  const ck = label('12:00 AM', 2.6, .75, { bg: CREAM }); place(ck, 0, 9.4, -2.5, w.scene);
  const tg = sqTag(1.6); place(tg, -.4, 2.9, -1.6, w.scene);
  return { w, update(t, d) { const sw = d * .25; f.userData.gate.rotation.y = .95 * eo(prog(t, sw - .1, sw + .4)); popIn(ck, t, .02); wig(tg, t, sw);
    L.forEach((g, i) => { g.visible = t > d * (.45 + [1, 0, 2][i] * .12); });
    const s = t > sw; m.pose({ mood: s ? 'shock' : 'stare', armL: s ? [2.6, .5] : [.2, .1], armR: s ? [2.6, .5] : [.2, .1], head: [0, -.15, 0], lift: s && t < sw + .25 ? .12 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 22], [0, 5.6, 30], [0, 3.4, -2], [0, 4.4, -2], eio(t / d)); },
    overlay(g, t, d) { tint(g, .25); stamp2d(g, t, d * .62, 'WIDE AWAKE', 1560, RED, 120); } };
};

// the dog next door howls until sunrise
F.C = () => {
  const w = nightStreet({ mx: 2.5, my: 11 }); myGate(w); const dg = dog(); place(dg, 1.35, 0, -.5, w.scene); dg.rotation.y = -.45; dg.scale.setScalar(1.2);
  const m = MS(); place(m, -1.2, 0, -1.4, w.scene); m.rotation.y = .2; const ck = label('2 AM', 1.8, .6, { bg: CREAM }); place(ck, -.6, 5.2, -2.2, w.scene);
  const N0 = new THREE.Color(NIGHT.bg), D0 = new THREE.Color(0xf9c98a), cc = new THREE.Color(); const mn = w.moon;
  return { w, update(t, d) { tickGutter(w, t * .3); const k = eio(prog(t, d * .2, d * .95)); cc.copy(N0).lerp(D0, k); w.scene.background.copy(cc); w.scene.fog.color.copy(cc); w.sun.intensity = lerp(NIGHT.sun, 2.0, k); w.scene.environmentIntensity = lerp(NIGHT.env, .8, k);
    if (mn) mn.position.y = lerp(11, 2, k); popIn(ck, t, .03, .9); ck.userData.set(['2 AM', '3 AM', '4 AM', '5 AM', '6 AM'][Math.min(4, Math.floor(t / d * 5))]);
    dg.userData.howl(.75 + Math.sin(t * 5) * .2); dg.userData.tail.rotation.z = Math.sin(t * 12) * .3;
    m.pose({ mood: 'sad', armL: [2.75, -.25], armR: [2.75, -.25], head: [.2, .2, 0], look: [.5, -.2], blink: Math.max(.3, blinkAt(t) * (1 - k * .6)) });
    camTo(w, [.15, 3.4, 14.5], [.15, 3.3, 13.8], [.15, 2.4, -1], [.15, 2.4, -1], t / d); },
    overlay(g, t, d) { tint(g, .4 * (1 - eio(prog(t, d * .2, d * .95)))); stamp2d(g, t, d * .1, 'AWOOOO!', 1560, INK, 130); } };
};

// a handyman charges $40; next night, squeak
F.D = () => {
  const w = street({ ...SUN }); lift(w); const f = myGate(w); const N0 = new THREE.Color(SUN.bg), N1 = new THREE.Color(NIGHT.bg), cc = new THREE.Color();
  const hm = person({ ...GROCER, top: 0x3d5a80, style: 'cap', hair: 0xe4572e }); apron(hm, 0x8d99ae); place(hm, 1.7, 0, -.9, w.scene); hm.rotation.y = -.45; const bill = label('FIX $40', 1.7, .9, { bg: CREAM, rad: 10 }); hold(hm, bill, 1.6, 1.0);
  const m = MS(); place(m, -.9, 0, -.6, w.scene); m.rotation.y = .4; const tg = sqTag(1.2); place(tg, -.5, 2.7, -1.7, w.scene);
  return { w, update(t, d) { const nt = d * .62, k = prog(t, nt - .15, nt); cc.copy(N0).lerp(N1, k); w.scene.background.copy(cc); w.scene.fog.color.copy(cc); w.sun.intensity = lerp(2.4, NIGHT.sun, k); w.scene.environmentIntensity = lerp(.78, NIGHT.env, k);
    hm.visible = t < nt; hm.pose({ mood: 'smug', armL: [.3, .1], armR: [1.4, .1], head: [-.3, 0, 0] });
    const sw = nt + .15; f.userData.gate.rotation.y = .9 * eo(prog(t, sw, sw + .4)); wig(tg, t, sw + .05);
    const s = t > sw; m.pose({ mood: s ? 'shock' : 'sad', armL: s ? [2.5, .4] : [.2, .15], armR: s ? [2.5, .4] : [.2, .15], head: [.3, .2, 0], look: [.5, 0], lift: s && t < sw + .25 ? .1 : 0, blink: blinkAt(t) });
    camTo(w, [.2, 3.8, 16.5], [.2, 3.6, 15.5], [.2, 2.4, -1], [.2, 2.4, -1], t / d); },
    overlay(g, t, d) { tint(g, .4 * prog(t, d * .62 - .15, d * .62)); stamp2d(g, t, d * .3, '-$40', 1520, RED, 150); } };
};

// next day: the neighbour's door squeaks too
F.E = () => {
  const w = street({ ...SUN }); lift(w); const X = HX(4); const dr = houseDoor(w, 4);
  const p = townsperson(5, { top: 0xc9c4ee }); place(p, X + 1.25, 0, -3.0, w.scene); p.rotation.y = -.5;
  const m = MS(); place(m, X - 2.3, 0, .4, w.scene); m.rotation.y = .6; const tg = sqTag(1.2); place(tg, X - .9, 3.4, -3.2, w.scene);
  const too = label('TOO?!', 1.6, .62, { bg: GOLD }); place(too, X - 2.1, 5.0, .2, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); const sw = d * .25; dr.rotation.y = -1.1 * eo(prog(t, sw, sw + .6)); wig(tg, t, sw + .1); stampIn(too, t, d * .62, .9);
    p.pose({ mood: t > sw ? 'shock' : 'neutral', armL: [1.3, .1], armR: [.2, .1], head: [-.3, .1, 0], blink: blinkAt(t) });
    m.pose({ mood: t > d * .6 ? 'idea' : 'stare', head: [.3, 0, 0], look: [.6, .2], blink: blinkAt(t), ...(t > d * .6 ? { armR: [2.5, .1], armL: [.3, .15] } : crossed) });
    camTo(w, [X - .9, 4.0, 17.5], [X - .7, 3.9, 16.5], [X - .9, 2.6, -1.0], [X - .7, 2.6, -1.0], t / d); } };
};

// gates, doors, mailboxes: the whole street squeaks
F.E2 = () => {
  const w = street({ ...SUN, sh: 30 });
  const gt = fence({ w: .9, gc: 0x2e86ff }); place(gt, -3.0, 0, -1.4, w.scene);
  const dr = doorP(0xe4572e); place(dr, 0, 0, -2.0, w.scene);
  const mb = mailbox(0x2fa36b); place(mb, 3.0, 0, -.9, w.scene); mb.scale.setScalar(1.25);
  const ps = [[-1.75, -.9], [1.4, -1.3], [3.7, -2.4]].map(([x, z], i) => { const p = townsperson(i + 3); place(p, x, 0, z, w.scene); return p; });
  const TX = ['GATES', 'DOORS', 'MAILBOXES'], at0 = [.05, .28, .5], ls = TX.map((s, i) => { const l = label(s, 2.4, .6, { bg: RED, fg: '#fff' }); place(l, [-3.0, 0, 3.0][i], [4.0, 4.6, 4.0][i], .5, w.scene); return l; });
  return { w, update(t, d) { tickGutter(w, t * .5);
    gt.userData.gate.rotation.y = .9 * Math.abs(Math.sin(clamp((t - d * at0[0]) / .7) * Math.PI)); dr.userData.door.rotation.y = -1.0 * Math.abs(Math.sin(clamp((t - d * at0[1]) / .8) * Math.PI)); mb.userData.lid.rotation.x = 1.3 * Math.abs(Math.sin(clamp((t - d * at0[2]) / .6) * Math.PI));
    ls.forEach((l, i) => wig(l, t, d * at0[i] + .1, .9));
    ps.forEach((p, i) => { const s = t > d * at0[i] + .1; p.pose({ mood: s ? 'sad' : 'neutral', armL: s ? [2.7, -.25] : [.3, .2], armR: s ? [2.7, -.25] : [.3, .2], head: [0, .1, 0], blink: blinkAt(t + i) }); });
    camTo(w, [0, 4.0, 20.5], [0, 4.6, 23.5], [0, 2.4, 0], [0, 2.7, -.5], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .75, 'SQUEAK STREET', 1560, RED, 105); } };
};

// every house has a squeak, nobody has the oil
F.G = () => {
  const w = street(SUN);
  const ps = [0, 1, 2, 3].map(i => { const x = [-3.6, -1.4, 1.4, 3.6][i], z = [.2, -1.2, -1.2, .2][i]; const p = townsperson(i + 6); place(p, x + .5, 0, z - .4, w.scene); const f = fence({ w: .9, gc: [0x2e86ff, 0xe4572e, 0x2fa36b, 0x7b5fc7][i], s: .75 }); place(f, x - .2, 0, z + .5, w.scene); return { p, f }; });
  const m = MS(); place(m, 0, 0, 2.4, w.scene);
  const a = label('SQUEAKS', 3.0, .72, { bg: GOLD }), b = label('NOBODY HAS OIL', 4.2, .72, { bg: RED, fg: '#fff' }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .5);
    ps.forEach(({ p, f }, i) => { f.userData.gate.rotation.y = .8 * Math.abs(Math.sin(t * 2.2 + i)); p.pose({ mood: 'sad', armL: [.25, .2], armR: [.25, .2], head: [Math.sin(t * 2 + i) * .25, .25, 0], look: [0, -1] }); });
    m.pose({ mood: t > d * .65 ? 'idea' : 'stare', armR: t > d * .65 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19.5], [0, 4.4, 18.3], [0, 3.6, 0], [0, 3.7, 0], eio(t / d)); } };
};

// No Squeak opens: one drop on every hinge, $1
F.H = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const sg = w.houses[3].userData.sign;
  const f = fence({ w: .9, gc: 0x2e86ff }); place(f, .4, 0, -1.2, w.scene);
  const m = MS(); place(m, -1.75, 0, -.4, w.scene); m.rotation.y = .7;
  const can = oilcan(.8); w.scene.add(can); const dp = drop(); w.scene.add(dp);
  const p = townsperson(2); place(p, 2.4, 0, .1, w.scene); p.rotation.y = -.5;
  const pr = label('$1 / HINGE', 3.0, .8, { bg: GOLD }); place(pr, .3, .9, 1.6, w.scene); pr.rotation.z = -.04;
  const tag = label('ONE DROP', 2.8, .8, { bg: PINK }); place(tag, .3, 6.0, -1.0, w.scene);
  const HX0 = .4 - .66, HY = 1.05;
  return { w, update(t, d) {
    tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .2); stampIn(pr, t, d * .8);
    const pour = d * .3, q = eo(prog(t, pour - .3, pour)); can.position.set(HX0 - .95, HY + .55, -1.05); can.rotation.set(0, .3, -q * .55);
    const T = t - pour - .05; dp.visible = T > 0 && T < .35; dp.position.set(HX0 + .05, lerp(HY + 1.05, HY + .1, clamp(T / .35) ** 2), -1.15);
    const op = d * .55; f.userData.gate.rotation.y = .9 * Math.abs(Math.sin(clamp((t - op) / 1.0) * Math.PI));
    p.pose({ mood: t > op ? 'happy' : 'stare', armL: t > op ? [2.3, .4] : [.3, .1], armR: [1.0, .1], head: [0, .1, 0] });
    m.pose({ mood: t > op ? 'happy' : 'stare', armL: [.3, .1], armR: [1.4 - q * .2, .1], head: [-.2, .2, 0], look: [.4, -.5], blink: blinkAt(t) });
    camTo(w, [.3, 4.0, 15.5], [.3, 4.2, 16.5], [.3, 2.9, -.8], [.3, 3.1, -.8], eio(t / d));
  }, overlay(g, t, d) { stamp2d(g, t, d * .6, 'SILENT!', 1560, GREEN, 140); } };
};

// 10,000 hinges, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 58, rows = 62, n = cols * rows;
  const pl = new THREE.InstancedMesh(new THREE.BoxGeometry(.62, .05, .42), new THREE.MeshStandardMaterial({ roughness: .3, metalness: .5, color: 0xffffff }), n); pl.castShadow = true; pl.frustumCulled = false; w.scene.add(pl);
  const br = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .07, .46, 8), M(0x3a3a48, .4, .5), n); br.frustumCulled = false; w.scene.add(br);
  const RC = [0xf5b700, 0xc9ced8, 0xf5b700, 0xe0a040, 0xc9ced8, 0xf5b700], col = new THREE.Color();
  for (let i = 0; i < n; i++) pl.setColorAt(i, col.set(RC[i % 6])); pl.instanceColor.needsUpdate = true;
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-28.5 + c, -56 + r * .95]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 HINGES', 3.8, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(pl, i, x, .05 * s, z, s); setI(br, i, x - .33, .09 * s, z, s, Math.PI / 2); }); doneI(pl); doneI(br);
    cnt.userData.set((Math.round(Math.min(10000, k * 10000 / n) / 10) * 10).toLocaleString('en-US') + ' HINGES'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the piano concert on Marble Street
const CX = [-3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3], CZ = [-1.9, -.7];
function hall(w, n = 2) { const ch = chairs(w, CX.length * n); let i = 0; for (let r = 0; r < n; r++) CX.forEach(x => ch.set(i++, x, CZ[r] ?? (-1.9 + r * 1.2), 0, -1)); ch.done(); return ch; }
F.J = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); bunting(w, -7, 7, 6.6, .3);
  const bn = label('PIANO CONCERT', 4.8, .9, { bg: BLUE, fg: '#fff' }); place(bn, 0, 5.5, 1.5, w.scene); w.houses[3].userData.sign.visible = false;
  hall(w); const pn = piano(); place(pn, -1.2, 0, 2.2, w.scene); pn.rotation.y = Math.PI / 2; pn.scale.setScalar(.95);
  const m = MS(); place(m, 1.7, 0, 1.9, w.scene); m.rotation.y = -.3;
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(bn, t, d * .1, .9);
    m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 6)) * .08, blink: blinkAt(t) });
    camTo(w, [0, 4.8, 18], [0, 4.8, 16.8], [0, 2.8, 0], [0, 2.8, 0], t / d); } };
};

// an hour before: the oil runs out, 300 squeaky chairs
F.J2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w); bunting(w, -7, 7, 6.6, .3);
  const ch = chairs(w, CX.length * 3), CZ3 = [-2.0, -.8, .4];
  const m = MS(); place(m, 0, 0, 2.2, w.scene); const can = oilcan(.8); w.scene.add(can);
  w.houses[3].userData.sign.visible = false; const cn = label('300 CHAIRS', 3.2, .8, { bg: CREAM }); place(cn, 0, 4.7, 1.4, w.scene); const ck = label('1 HOUR', 2.0, .6, { bg: CREAM }); place(ck, 0, 5.6, 1.4, w.scene);
  const tgs = [[-2.2, -2.0], [2.2, -.8], [0, .4]].map(([x, z]) => { const l = sqTag(.9); place(l, x, 1.9, z + .3, w.scene); return l; });
  return { w, update(t, d) { tickGutter(w, t * .3); popIn(ck, t, .03, .9);
    let i = 0; CZ3.forEach((z, r) => CX.forEach((x, c) => ch.set(i++, x, z, t > d * .45 ? Math.sin(t * 18 + c + r * 2) * .08 : 0, -1))); ch.done(); stampIn(cn, t, d * .5, .9);
    tgs.forEach((l, k) => wig(l, t, d * (.48 + k * .08)));
    const sh = Math.sin(t * 20) * .15 * (t > d * .1 && t < d * .45 ? 1 : 0); can.position.set(.95, 2.6 + sh * .3, 2.9); can.rotation.set(0, -.3, Math.PI * .85 + sh);
    m.pose({ mood: t > d * .3 ? 'shock' : 'stare', armL: [.3, .15], armR: [2.5 + sh, .25], head: [.25, -.25, 0], look: [.5, .5], blink: blinkAt(t), lift: t > d * .3 && t < d * .3 + .25 ? .1 : 0 });
    camTo(w, [0, 4.6, 17.5], [0, 4.8, 18.5], [0, 2.6, .5], [0, 2.8, .5], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .22, 'NO OIL!', 1560, RED, 150); } };
};

// soap: the whole street rubs every hinge together
F.K = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); bunting(w, -7, 7, 6.6, .3); hall(w);
  const SX = [-3.3, -1.1, 1.1, 3.3]; const sp = SX.map(x => { const s = soap([0xbfe6ff, 0xf2a9a0, 0xfff07a, 0xb6f0c9][SX.indexOf(x)]); place(s, x + .35, 1.12, -1.65, w.scene); return s; });
  const ks = SX.map((x, i) => { const p = townsperson(i + 1); w.scene.add(p); return { p, sx: [-14, -12, 12, 14][i], ex: x }; });
  const m = MS(); place(m, 0, 0, 1.6, w.scene); const bx = soap(0xbfe6ff); bx.scale.setScalar(1.8); hold(m, bx, 1.25, 1.0);
  w.houses[3].userData.sign.visible = false; const tl = label('BARS OF SOAP', 3.4, .8, { bg: GOLD }), it = label('WHOLE STREET', 3.2, .7, { bg: CREAM }); place(tl, 0, 5.6, 1.4, w.scene); place(it, 0, 4.7, 1.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(tl, t, d * .05); stampIn(it, t, d * .55, .9);
    ks.forEach((k, i) => { const q = eio(prog(t, d * .08 + i * d * .04, d * .42 + i * d * .04)); k.p.position.set(lerp(k.sx, k.ex - .25, q), 0, -1.0); k.p.rotation.y = q < 1 ? (k.sx < 0 ? 1.4 : -1.4) : Math.PI;
      const wk = q >= 1 ? Math.sin((t - d * .5) * 14 + i) : 0;
      k.p.pose({ walk: q < 1 ? t * 12 + i : undefined, mood: 'happy', armL: q < 1 ? undefined : [.9, .1], armR: q < 1 ? undefined : [1.0 + wk * .3, .1], lean: q >= 1 ? .35 : 0 });
      popIn(sp[i], t, d * .5 + i * .08, 1); if (sp[i].visible) sp[i].position.x = SX[i] + .35 + (q >= 1 ? wk * .12 : 0); });
    m.pose({ mood: 'idea', armL: [1.3, .1], armR: [1.3, .1], head: [Math.sin(t * 2) * .3, -.05, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.2, 20.5], [0, 4.2, 19], [0, 2.6, -.3], [0, 2.6, -.3], eio(t / d)); } };
};

// showtime: not a single squeak
F.K2 = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); bunting(w, -7, 7, 6.6, .3); doorLight(w, 0, 18); hall(w);
  const aud = []; CZ.forEach((z, r) => CX.forEach((x, c) => { if ((c + r) % 2 === 0 || c === 3) return; const p = townsperson(c + r * 3 + 1); place(p, x, -.42, z + .08, w.scene); aud.push(p); }));
  const pn = piano(); place(pn, -3.7, 0, 2.3, w.scene); pn.rotation.y = Math.PI / 2; pn.scale.setScalar(.95);
  const pl = townsperson(4, { top: 0x14213d }); place(pl, -3.7 + 1.55, -.45, 2.3, w.scene); pl.rotation.y = -Math.PI / 2;
  const m = MS(); place(m, 0, 0, -1.9 + .08, w.scene); m.position.y = -.42;
  w.houses[3].userData.sign.visible = false; const ok = label('NOT A SQUEAK', 3.6, .75, { bg: GREEN, fg: '#fff' }); place(ok, 0, 4.8, 1.4, w.scene); const st = label('SHOWTIME', 2.6, .6, { bg: CREAM }); place(st, 0, 5.7, 1.4, w.scene);
  return { w, update(t, d) { popIn(st, t, .03, .9); stampIn(ok, t, d * .45);
    aud.forEach((p, i) => sit(p, { mood: 'happy', armL: [.9, .1], armR: [.9, .1], head: [Math.sin(t * 2 + i) * .15, 0, 0] }));
    sit(pl, { mood: 'happy', armL: [1.3 + Math.abs(Math.sin(t * 9)) * .2, .05], armR: [1.3 + Math.abs(Math.sin(t * 9 + 1)) * .2, -.05], head: [0, .2, 0] });
    sit(m, { mood: 'happy', armL: [.9, .1], armR: [.9, .1], head: [-.3, 0, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.6, 16.5], [0, 4.8, 17.5], [0, 2.4, 0], [0, 2.6, 0], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .6, 'SHHH...', 1560, GREEN, 130); } };
};

// Marble Drops: a gold oil pen, one click, quiet for a year
F.M = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); w.houses[3].userData.sign.visible = false;
  const piv = new THREE.Group(); place(piv, -.9, 0, .4, w.scene); const gp = gateP({ c: TEAL, s: 2.0 }); piv.add(gp); place(box(.36, 3.4, .36, PICKET, .05), -1.12, 1.7, .4, w.scene);
  const m = MS(); place(m, 1.9, 0, -.6, w.scene); m.rotation.y = -.35;
  const pn = oilpen(1.5); w.scene.add(pn); const hy = 2.1, hx = -.86, ty = hy + .57 * 1.5 + .05;
  const shine = new THREE.PointLight(0xffc23a, 0, 7); place(shine, hx, hy + .3, 1.6, w.scene);
  const tl = label('MARBLE DROPS', 3.6, .8, { bg: GOLD }); place(tl, .2, 5.9, -.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .6); stampIn(tl, t, .08); const sw = d * .32, ck = d * .5;
    const q = eo(prog(t, sw - .4, sw)); pn.position.set(lerp(2.6, hx, q), lerp(6.4, ty, q) - (t > ck && t < ck + .15 ? .12 : 0), lerp(2.2, .55, q)); pn.rotation.set(0, t * (t < sw ? 6 : 0), (1 - q) * 2);
    const gl = t > ck ? .6 + .4 * Math.sin((t - ck) * 14) : 0; pn.userData.mat.emissiveIntensity = gl * 2.2; shine.intensity = gl * 30;
    piv.rotation.y = t > d * .7 ? .7 * Math.abs(Math.sin((t - d * .7) * 3)) : 0;
    m.pose({ mood: t > ck ? 'idea' : 'smug', armL: [.3, .15], armR: t > sw ? [1.9, .1] : [.3, .15], head: [.25, -.05, 0], look: [-.5, .2], blink: blinkAt(t) });
    camTo(w, [.4, 4.0, 15.5], [.4, 4.0, 14.8], [.4, 2.9, .3], [.4, 2.9, .3], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .68, 'QUIET FOR A YEAR', 1560, GOLD, 90); } };
};

F.M2 = () => {
  const w = street({ signs: SHOP, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$1', 2.2, 1.1, { bg: CREAM }), b = label('$5', 2.6, 1.3, { bg: GOLD }), fr = label('EACH', 3.0, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = oilpen(1.1); hold(p, s, 1.7, 1.0); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => { s.rotation.z = Math.sin(t * 3 + i) * .3; s.userData.mat.emissiveIntensity = .5 + .5 * Math.sin(t * 6 + i); }); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot oilers
function nozzle(rb) { const n = cyl(.06, .1, .7, M(0x3a3a48, .4, .5), 10); n.rotation.x = Math.PI / 2; place(n, 0, -.75, .3, rb.userData.arms[1]); return n; }
F.N = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); const X = HX(4);
  const rbs = [0, 1].map(i => { const rb = robot(); place(rb, X - 1.7 + i * 3.4, 0, -1.0, w.scene); rb.scale.setScalar(1.3); nozzle(rb); const c = oilcan(.9); place(c, X - 1.7 + i * 3.4 + 1.1, 0, .2, w.scene); return rb; });
  const m = MS(); place(m, X - 4.2, 0, 2.0, w.scene); m.rotation.y = .9; const pr = label('ROBOT OILERS', 3.8, .8, { bg: RED, fg: '#fff' }); place(pr, X - .4, 6.9, -1.0, w.scene);
  const ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - .3, 5.9, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t); rbs.forEach((rb, k) => rb.userData.arms.forEach((a, i) => a.rotation.x = -1.0 - Math.sin(t * 16 + i * 3 + k) * .4));
    stampIn(pr, t, d * .05); popIn(ph, t, d * .4);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.1, 0], look: [.6, .3], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - 1.0, 4.4, 18.5], [X - 1.0, 4.4, 17.3], [X - 1.0, 3.0, -.5], [X - 1.0, 3.0, -.5], t / d); } };
};

// day one: so much oil the whole street slips
F.N2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w);
  const RX = [-3.2, 0, 3.2];
  const rs = RX.map((x, i) => { const rb = robot(); place(rb, x - .3, 0, -2.0, w.scene); rb.scale.setScalar(1.1); nozzle(rb); const p = townsperson(i + 2); place(p, x + .4, 0, .6, w.scene); const pd = puddle(1, 0x5a3d0a); place(pd, x + .3, .12, .7, w.scene); return { rb, p, pd }; });
  const N = 60, sp = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 8, 6), M(OILC, .1, .3), N); sp.frustumCulled = false; w.scene.add(sp); const r = rand(4); const SD = []; for (let i = 0; i < N; i++) SD.push([r(), (r() - .5) * 1.6, r() * 1.5]);
  return { w, update(t, d) { tickGutter(w, t); const on = d * .1, fall = d * .55;
    rs.forEach((o, i) => { o.rb.userData.bad(t > fall); o.rb.userData.arms.forEach((a, k) => a.rotation.x = t > on ? -1.3 - Math.abs(Math.sin(t * 22 + k + i)) * .3 : -1.0); o.rb.rotation.z = t > on ? Math.sin(t * 30 + i) * .03 : 0;
      const g = eo(prog(t, on, fall)); o.pd.scale.set(.1 + 1.6 * g, 1, .1 + 1.2 * g); o.pd.visible = t > on;
      const fq = eo(prog(t, fall + i * .08, fall + .35 + i * .08)), sl = t > on && t < fall ? Math.sin(t * 14 + i) * .18 : 0, side = i % 2 ? 1 : -1;
      o.p.rotation.set(0, 0, side * (1.45 * fq) + sl); o.p.position.y = .25 * fq;
      o.p.pose({ mood: fq > 0 ? 'shock' : 'stare', armL: [2.2 + sl, .9], armR: [2.2 - sl, .9], legL: Math.sin(t * 16 + i) * .5 * (t > on ? 1 : 0), legR: -Math.sin(t * 16 + i) * .5 * (t > on ? 1 : 0), head: [0, .1, 0] }); });
    SD.forEach((p, i) => { const k = i % 3, x0 = RX[k] - .3, q = ((t * 1.6 + p[0]) % 1); setI(sp, i, x0 + q * 1.0, t > on ? 2.6 - q * 2.4 + Math.sin(q * Math.PI) * .6 : -5, -1.4 + q * 2.0 + p[1] * .2, 1 - q * .4); }); doneI(sp);
    camTo(w, [0, 4.2, 16.5], [0, 4.4, 17.5], [0, 2.4, .3], [0, 2.4, .3], t / d, t > fall && t < fall + .5 ? .05 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .58, 'SLIP!', 1560, RED, 150); } };
};

// MegaSock's own workers slide to Marlo's door
F.O = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.75, .56, p); const pd = puddle(.6, 0x5a3d0a); w.scene.add(pd); return { p, pd }; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t); const q = eio(prog(t, 0, d * .7));
    ws.forEach(({ p, pd }, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.2, q); p.position.set(x, 0, -1.6); p.rotation.set(0, -1.2, q < .98 ? Math.sin(t * 9 + i) * .12 : 0); pd.position.set(x + .2, .12, -1.5);
      if (q < .98) p.pose({ mood: 'shock', armL: [.4, 1.3 + Math.sin(t * 9 + i) * .3], armR: [.4, 1.3 - Math.sin(t * 9 + i) * .3], lean: -.15, head: [0, -.1, 0] }); else p.pose({ mood: 'sad', armL: [1.0, .05], armR: [1.0, -.05], head: [0, .15, 0] }); });
    lb.position.set(ws[1].p.position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', ...crossed, head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .35, 'WHEEE...', 1560, INK, 110); } };
};

F.Q = () => {
  const w = street({ signs: ALL, sh: 40, far: 150 }); lift(w);
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14; for (let i = 0; i < n; i++) { const p = townsperson(i + 2); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [1.0, .05], armR: [1.0, -.05], head: [0, 0, 0] }); if (i % 3 === 1) { const dr = doorP([0x2e86ff, 0xe4572e, 0x2fa36b][i % 3]); dr.scale.setScalar(.45); place(dr, .1, 1.05, .9, p); } }
  const wl = label('WAITING LIST: 10,000 DOORS', 7.0, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// last night: the same old gate (R); midnight, not a sound (S); even the dog slept (S2)
function home(final) {
  return () => {
    const w = nightStreet({ mx: 1.2, my: 10, signs: SHOP }); doorLight(w, 0, 14); const f = myGate(w);
    const m = MS(); w.scene.add(m); const dg = dog(); place(dg, 3.1, 0, -1.0, w.scene); dg.rotation.y = -.4; dg.scale.setScalar(1.15); const zz = ZZ(); place(zz, 3.4, 2.0, -.9, w.scene);
    const dt = label('LAST NIGHT', 2.4, .65, { bg: CREAM }); place(dt, .2, 5.7, -1, w.scene);
    let sw = 1;
    return { w, update(t, d, P) {
      if (!final) { popIn(dt, t, .05); zz.visible = false; dg.userData.sleep(0); dg.userData.howl(0); const q = eio(prog(t, 0, d * .8)), x = lerp(-5, .45, q); m.position.set(x, 0, -.9); m.rotation.y = q < 1 ? 1.45 : -.5;
        if (q < 1) walkPose(m, t, 'happy'); else m.pose({ mood: 'smug', armL: [.2, .1], armR: [.9, .05], head: [-.3, 0, 0], look: [-.6, -.3], blink: blinkAt(t) });
        camTo(w, [-1.0, 3.4, 14.5], [.2, 3.3, 13.5], [-1.0, 2.3, -1.5], [.2, 2.2, -1.5], eio(t / d)); }
      else { dt.visible = false; sw = P ? P('S2', 0) : d * .55; m.position.set(.45, 0, -1.0); m.rotation.y = -.5;
        f.userData.gate.rotation.y = .95 * eo(prog(t, .25, .9)); dg.userData.sleep(1); dg.userData.tail.rotation.z = 0;
        zz.visible = t > sw; if (zz.visible) { zz.position.y = 1.9 + ((t - sw) % 1.2) * .5; zz.scale.setScalar(.8 + ((t - sw) % 1.2) * .3); }
        m.pose({ mood: t > sw ? 'happy' : 'smug', armL: [.9, .05], armR: t > sw ? [.3, .15] : [2.4, .3], head: [t > sw ? .5 : -.4, 0, 0], look: t > sw ? [.7, 0] : [-.6, -.3], blink: blinkAt(t) });
        const pan = eio(prog(t, sw - .1, sw + .45)); camTo(w, [.2, 3.3, 12.8], [3.3, 2.4, 8.0], [.2, 2.1, -1.6], [3.4, .9, -1.0], pan); } },
      overlay(g, t, d) { tint(g); if (final) { if (t < sw - .1) { stamp2d(g, t, .05, 'MIDNIGHT', 420, INK, 90); stamp2d(g, t, Math.min(sw - .6, .55), 'NOT A SOUND', 600, GREEN, 90); } stamp2d(g, t, sw + .35, 'ALL ASLEEP', 520, BLUE, 110); } } };
  };
}
F.R = home(false); F.S = home(true);

F.Z = recap(['SQUEAKY GATE', 'HINGE OILING, $1', '$1,000,000'], ALL);
