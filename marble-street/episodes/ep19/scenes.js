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
const TAGM = ['', '', '', 'CLAP TAG', '', '', ''];
const ALL2 = ['ODD PAIRS', 'NO SQUEAK', 'PLANT HOTEL', 'CLAP TAG', 'POP SHOP', 'NO WOBBLE', 'FLAT FIX'];
const clap = (m, t, a, b, mood = 'smug') => { const on = (t > a && t < a + .22) || (t > b && t < b + .22); m.pose({ mood, armL: [1.4, on ? -.05 : .35], armR: [1.4, on ? -.05 : .35], head: [0, -.05, 0], blink: blinkAt(t) }); };
const QM = (s = 1) => label('?', .7 * s, .7 * s, { bg: GOLD, fg: INK, rad: 40 });

function marble2(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? TAGM : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    const pr = second ? dock(1.6) : remote(1.3); place(pr, -1.9, second ? .6 : 1.1, -.3, w.scene); if (second) { const r2 = remote(1.1, true); r2.rotation.x = -Math.PI / 2; place(r2, 0, .2, 0, pr); }
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6; pr.rotation.y = t * 1.2; if (!second) pr.rotation.z = .3;
      let x = 0, y, z = -.8; if (t < hit) { y = lerp(15, 4.2, (t / hit) ** 2); } else { const T = t - hit, f2 = clamp(T / .6); x = lerp(0, 2.3, f2); y = lerp(4.2, 1.8, f2 * f2) + Math.sin(f2 * Math.PI) * 2.1; z = lerp(-.8, -.6, f2); }
      mb.visible = t < jarT + .02; mb.position.set(x, y, z); j.userData.setN((second ? 39 : 29) + (t > jarT ? 1 : 0));
      const after = t > hit; glow.intensity = after ? 120 * Math.exp(-(t - hit) * 2.2) : 0;
      const sq = after ? 1 + Math.sin(clamp((t - hit) / .22) * Math.PI) * -.09 : 1; m.children[0].scale.set(1 / sq, sq, 1 / sq);
      m.pose({ mood: after ? (second ? 'happy' : 'idea') : (second ? 'smug' : 'stare'), head: after ? [0, -.1, 0] : [0, .02, 0], armL: after ? [2.2, .35] : [0, .12], armR: after ? [.5, .9] : [0, .12], lift: after ? Math.exp(-(t - hit) * 3.5) * .3 : 0, look: after ? [0, 0] : [0, 1] });
      camTo(w, [.6, 3.4, 15.2], [.6, 3.6, 13.6], [.6, 3.2, -1], [.6, 3.3, -1], eio(t / d), (after && t < hit + .24) ? .035 : 0, t);
    }, overlay(g, t, d) { const hit = Math.min(d - .9, d * hitF); const f = 1 - prog(t, hit, hit + .18); if (t > hit && f > 0) { g.fillStyle = `rgba(255,236,170,${f * .55})`; g.fillRect(0, 0, W, H); } } };
  };
}
F.F = marble2(false, .5); F.L = marble2(true, .64);

// ================= SCENES
// every single night: where is the remote?
F.A = () => {
  const { w, couch: cc, tv: t0 } = room({ tv: 'MARBLE CUP\nLIVE', tvX: 1.5 }); const m = MS(); place(m, .2, 0, .2, w.scene);
  const ck = label('8:00 PM', 2.0, .6, { bg: CREAM }); place(ck, -1.1, 6.6, -2.9, w.scene);
  const q = [QM(1), QM(.8), QM(.9)]; [[-1.5, 4.6, .4], [1.5, 4.9, .4], [.1, 5.6, .4]].forEach((p, i) => place(q[i], ...p, w.scene));
  return { w, update(t, d) { popIn(ck, t, .03, .9); q.forEach((l, i) => wig(l, t, d * (.3 + i * .12), 1));
    const s = t > d * .3; m.pose({ mood: s ? 'shock' : 'stare', armL: s ? [2.7, -.25] : [.4, .2], armR: s ? [2.7, -.25] : [.4, .2], head: [Math.sin(t * 3) * .4, .05, 0], look: [Math.sin(t * 3) * .6, 0], blink: blinkAt(t) });
    camTo(w, [.4, 3.6, 13.5], [.4, 3.5, 12.3], [.4, 3.0, -1], [.4, 3.0, -1], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'WHERE?!', 1560, RED, 150); } };
};

// coin rain: remotes, tags, cushions
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, .4], [3.6, .2], [-2.2, -2.8], [2.4, -3.0]].forEach(([x, z], i) => { const c = couch({ s: .7, c: [0x2f6f8f, 0xe4572e, 0x7b5fc7, 0x2fa36b][i] }); place(c, x, 0, z, w.scene); c.rotation.y = (i - 1.5) * .35; });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 3 === 0 ? remote(1.8) : i % 3 === 1 ? ctag(2.4) : box(1.2, .4, 1.0, CUSH[0], .15, .85); w.scene.add(q); return q; });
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

// under the couch, behind the lamp, even in the fridge
F.B = () => {
  const { w, couch: cc, lamp: lp } = room({ cx: -1.2, lx: -4.1, tvX: 6 }); const fr = fridge(); place(fr, 3.4, 0, -2.2, w.scene);
  const rm = remote(.9); place(rm, 3.4, 1.95, -1.9, w.scene); rm.rotation.z = Math.PI / 2;
  const m = MS(); w.scene.add(m); const tags = ['COUCH?', 'LAMP?', 'FRIDGE?!'].map((s, i) => { const l = label(s, 2.4, .62, { bg: i === 2 ? GOLD : CREAM }); w.scene.add(l); return l; });
  return { w, update(t, d) {
    const p1 = d * .05, p2 = d * .38, p3 = d * .68;
    const x = t < p2 - .3 ? .4 : t < p3 - .3 ? lerp(.4, -3.3, eo(prog(t, p2 - .3, p2))) : lerp(-3.3, 1.0, eo(prog(t, p3 - .35, p3)));
    m.position.set(x, 0, -.2); m.rotation.y = t > p3 ? .6 : 0;
    cc.userData.cs.forEach((q, i) => { const k = eo(prog(t, p1 + i * .15, p1 + .6 + i * .15)); q.position.y = .8 + Math.sin(k * Math.PI) * 2.2 - k * .55; q.position.z = .08 + k * 1.8; q.position.x = (i - 1) * 1.13 + (i - 1) * k * .5; q.rotation.x = k * 1.4 * (i % 2 ? 1 : -1); });
    lp.rotation.z = t > p2 ? -.28 * Math.sin(clamp((t - p2) / .6) * Math.PI) : 0;
    const op = eo(prog(t, p3, p3 + .35)); fr.userData.door.rotation.y = -1.7 * op; fr.userData.fl.intensity = 25 * op;
    tags.forEach((l, i) => { const a = [p1 + .1, p2 + .1, p3 + .25][i]; l.position.set([-1.2, -4.0, 3.4][i], [4.7, 4.4, 4.3][i], [.6, -1.4, -.8][i]); stampIn(l, t, a, .9); if (i < 2 && t > [p2, p3][i]) l.visible = false; });
    const busy = t < p3; m.pose(busy ? { mood: 'stare', armL: [1.2 + Math.sin(t * 14) * .3, .2], armR: [1.2 - Math.sin(t * 14) * .3, .2], lean: .25, head: [0, .3, 0], look: [0, -.8], blink: blinkAt(t) } : { mood: 'shock', armL: [2.6, .4], armR: [2.6, .4], head: [.3, 0, 0], look: [.5, 0] });
    const cx = t < p2 ? -1.2 : t < p3 ? -3.0 : 2.6, k = t < p2 ? 0 : eio(prog(t, (t < p3 ? p2 : p3) - .3, (t < p3 ? p2 : p3) + .2)), px = t < p2 ? -1.2 : t < p3 ? lerp(-1.2, -3.0, k) : lerp(-3.0, 2.6, k);
    camTo(w, [px, 3.6, 13], [px, 3.6, 13], [px, 2.6, -1], [px, 2.6, -1], 0); } };
};

// found it, but the game is over
F.C = () => {
  const { w, couch: cc, tv: t0 } = room({ tv: 'FINAL\n3 - 2', tvX: 1.1 }); t0.position.y = 5.1;
  const m = MS(); place(m, -.8, 0, .3, w.scene); m.rotation.y = .35; const rm = remote(.85); hold(m, rm, 1.5, .9); rm.rotation.x = -.3;
  return { w, update(t, d) { const s = t > d * .35; t0.userData.sc.userData.set(s ? 'GAME\nOVER' : 'FINAL\n3 - 2');
    m.pose({ mood: s ? 'sad' : 'happy', armL: [.3, .15], armR: [1.4, .1], head: [.35, s ? .25 : -.2, 0], look: [.5, s ? -.2 : .5], blink: blinkAt(t) });
    camTo(w, [0, 3.8, 14], [0, 3.8, 13], [0, 3.3, -1], [0, 3.3, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'MISSED IT', 1560, RED, 130); } };
};

// a new remote costs $30, lost by Friday
F.D = () => {
  const w = street({ ...SUN }); lift(w);
  const sk = grocer(); place(sk, 1.8, 0, -.9, w.scene); sk.rotation.y = -.45; const bill = label('REMOTE $30', 2.0, .7, { bg: CREAM, rad: 10 }); place(bill, 1.0, 5.6, -.6, w.scene);
  const m = MS(); place(m, -.9, 0, -.6, w.scene); m.rotation.y = .4; const rm = remote(.85); hold(m, rm, 1.5, .9);
  const fri = label('FRIDAY', 2.2, .7, { bg: GOLD }); place(fri, -.6, 5.0, -.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); const fz = d * .6; popIn(bill, t, .05, .9); stampIn(fri, t, fz, .8); rm.visible = t < fz + .25; if (t > fz) rm.scale.setScalar(.85 * Math.max(.001, 1 - (t - fz) / .25));
    sk.visible = t < fz; sk.pose({ mood: 'smug', armL: [.3, .1], armR: [1.3, .1], head: [-.3, 0, 0] });
    const s = t > fz + .2; m.pose({ mood: s ? 'shock' : 'happy', armL: s ? [2.5, .4] : [.3, .15], armR: s ? [2.5, .4] : [1.4, .1], head: [.3, 0, 0], look: [.5, 0], lift: s && t < fz + .45 ? .1 : 0, blink: blinkAt(t) });
    camTo(w, [.4, 3.8, 15.5], [.4, 3.7, 14.5], [.4, 2.8, -1], [.4, 2.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .25, '-$30', 1520, RED, 150); if (t > d * .6) stamp2d(g, t, d * .6 + .2, 'GONE!', 1560, INK, 130); } };
};

// next day: the neighbour is searching too
F.E = () => {
  const w = street({ ...SUN }); lift(w); const X = HX(4);
  const p = townsperson(5, { top: 0xc9c4ee }); place(p, X + 1.0, 0, -1.6, w.scene); p.rotation.y = -.3;
  const c = couch({ s: .75, c: 0x7b5fc7 }); place(c, X + 1.4, 0, -3.0 + .3, w.scene); c.userData.cs[1].position.y = 2.2; c.userData.cs[1].rotation.x = .5;
  const m = MS(); place(m, X - 2.2, 0, .4, w.scene); m.rotation.y = .6;
  const too = label('TOO?!', 1.6, .62, { bg: GOLD }); place(too, X - 2.0, 5.0, .2, w.scene); const q = QM(1); place(q, X + 1.0, 4.6, -1.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(too, t, d * .62, .9); wig(q, t, d * .1);
    p.pose({ mood: 'sad', armL: [1.0 + Math.sin(t * 10) * .3, .2], armR: [1.0 - Math.sin(t * 10) * .3, .2], lean: .45, head: [Math.sin(t * 4) * .4, .35, 0], look: [0, -1], blink: blinkAt(t) });
    m.pose({ mood: t > d * .6 ? 'idea' : 'stare', head: [.3, 0, 0], look: [.6, .2], blink: blinkAt(t), ...(t > d * .6 ? { armR: [2.5, .1], armL: [.3, .15] } : crossed) });
    camTo(w, [X - .7, 4.0, 17.5], [X - .5, 3.9, 16.5], [X - .7, 2.6, -1.0], [X - .5, 2.6, -1.0], t / d); } };
};

// remotes, keys, glasses: the whole street is looking
function keys() { const g = new THREE.Group(); const r = mesh(new THREE.TorusGeometry(.18, .04, 8, 20), M(0xc9ced8, .3, .6)); g.add(r); [0, 1].forEach(i => { const k = box(.1, .5, .04, M([C.gold, 0xc9ced8][i], .3, .6), .02); k.rotation.z = (i - .5) * .7; place(k, (i - .5) * .2, -.35, 0, g); }); return g; }
function glasses() { const g = new THREE.Group(); [-1, 1].forEach(s => { const r = mesh(new THREE.TorusGeometry(.2, .04, 8, 20), M(C.ink, .4)); place(r, s * .26, 0, 0, g); }); place(box(.14, .04, .04, C.ink, .01), 0, .04, 0, g); return g; }
F.E2 = () => {
  const w = street({ ...SUN, sh: 30 });
  const ps = [[-2.8, -1.0], [0, -1.6], [2.8, -1.0]].map(([x, z], i) => { const p = townsperson(i + 3); place(p, x, 0, z, w.scene); return p; });
  const it = [remote(1.1), keys(), glasses()]; it.forEach((o, i) => { o.scale.multiplyScalar(1.6); place(o, [-2.8, 0, 2.8][i], 1.0, [-1.0, -1.6, -1.0][i] + 1.4, w.scene); });
  const TX = ['REMOTES', 'KEYS', 'GLASSES'], at0 = [.05, .28, .5], ls = TX.map((s, i) => { const l = label(s, 2.4, .6, { bg: RED, fg: '#fff' }); place(l, [-2.3, 0, 2.3][i], [4.3, 4.9, 4.3][i], .5, w.scene); return l; });
  return { w, update(t, d) { tickGutter(w, t * .5);
    ls.forEach((l, i) => wig(l, t, d * at0[i] + .1, .9)); it.forEach((o, i) => { popIn(o, t, d * at0[i] + .05, 1.6); o.rotation.y = t * 2; o.position.y = 1.0 + Math.sin(t * 4 + i) * .15; });
    ps.forEach((p, i) => { p.pose({ mood: 'sad', armL: [1.0 + Math.sin(t * 10 + i) * .3, .2], armR: [1.0 - Math.sin(t * 10 + i) * .3, .2], lean: .4, head: [Math.sin(t * 4 + i) * .4, .3, 0], look: [0, -1], blink: blinkAt(t + i) }); });
    camTo(w, [0, 4.0, 20.5], [0, 4.6, 23.5], [0, 2.4, 0], [0, 2.7, -.5], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .75, 'LOST STREET', 1560, RED, 115); } };
};

// everybody loses things, nobody can hear them
F.G = () => {
  const w = street(SUN);
  const ps = [0, 1, 2, 3].map(i => { const x = [-3.6, -1.4, 1.4, 3.6][i], z = [.2, -1.2, -1.2, .2][i]; const p = townsperson(i + 6); place(p, x, 0, z - .4, w.scene); const q = QM(.7); place(q, x, 4.3, z - .2, w.scene); return { p, q }; });
  const m = MS(); place(m, 0, 0, 2.4, w.scene);
  const a = label('EVERYBODY LOSES', 4.4, .72, { bg: GOLD }), b = label('NOBODY HEARS IT', 4.4, .72, { bg: RED, fg: '#fff' }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .5);
    ps.forEach(({ p, q }, i) => { wig(q, t, d * .05 + i * .08, 1); p.pose({ mood: 'sad', armL: [.25, .2], armR: [.25, .2], head: [Math.sin(t * 2 + i) * .5, .15, 0], look: [Math.sin(t * 2 + i), 0] }); });
    m.pose({ mood: t > d * .65 ? 'idea' : 'stare', armR: t > d * .65 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19.5], [0, 4.4, 18.3], [0, 3.6, 0], [0, 3.7, 0], eio(t / d)); } };
};

// Clap Tag: clap twice, it beeps. $2
F.H = () => {
  const w = street({ ...SUN, signs: TAGM }); lift(w); const sg = w.houses[3].userData.sign;
  const m = MS(); place(m, -1.6, 0, -.4, w.scene); m.rotation.y = .45;
  const pl = new THREE.Group(); place(box(1.6, 1.0, 1.0, 0x8a5a35, .08), 0, .5, 0, pl); [[-.4, 0], [.3, .2], [0, -.2]].forEach(([x, z]) => place(sph(.55, M(0x3fae5a, .8)), x, 1.3, z, pl)); place(pl, 1.9, 0, -.6, w.scene);
  const rm = remote(.9, true); rm.rotation.set(0, 0, -.5); place(rm, 1.55, 1.25, .1, w.scene);
  const pr = label('$2 / TAG', 2.6, .8, { bg: GOLD }); place(pr, .1, .9, 1.6, w.scene); pr.rotation.z = -.04;
  const bp = label('BEEP!', 1.5, .55, { bg: RED, fg: '#fff', rad: 20 }); place(bp, 1.9, 3.2, -.2, w.scene);
  const tag = ctag(2.2); place(tag, 0, 6.3, -1.0, w.scene);
  return { w, update(t, d) { tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .1, 2.2); tag.rotation.y = t * 2.5; tag.userData.glow(.4 + .3 * Math.sin(t * 5));
    const c1 = d * .38, c2 = d * .46, be = d * .5; clap(m, t, c1, c2, t > be ? 'happy' : 'smug');
    const on = t > be; rm.userData.tag.userData.glow(on ? .6 + .4 * Math.sin(t * 30) : 0); if (on) wig(bp, t, be); else bp.visible = false;
    rm.position.y = on ? 1.25 + Math.abs(Math.sin(t * 20)) * .08 : 1.25;
    stampIn(pr, t, d * .78);
    camTo(w, [.2, 4.0, 15.5], [.2, 4.2, 16.5], [.2, 2.9, -.6], [.2, 3.1, -.6], eio(t / d));
  }, overlay(g, t, d) { stamp2d(g, t, d * .62, 'CLAP CLAP!', 1560, GREEN, 130); } };
};

// 10,000 tags, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 58, rows = 62, n = cols * rows;
  const pl = new THREE.InstancedMesh(new THREE.CylinderGeometry(.3, .3, .07, 18), new THREE.MeshStandardMaterial({ roughness: .25, metalness: .5, color: 0xffffff }), n); pl.castShadow = true; pl.frustumCulled = false; w.scene.add(pl);
  const RC = [0xf5b700, 0xe0a040, 0xf5b700, 0xffc83a, 0xe0a040, 0xf5b700], col = new THREE.Color();
  for (let i = 0; i < n; i++) pl.setColorAt(i, col.set(RC[i % 6])); pl.instanceColor.needsUpdate = true;
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-28.5 + c, -56 + r * .95]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 TAGS', 3.8, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(pl, i, x, .05 * s, z, s); }); doneI(pl);
    cnt.userData.set((Math.round(Math.min(10000, k * 10000 / n) / 10) * 10).toLocaleString('en-US') + ' TAGS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the Marble Cup final on one giant screen
const CX = [-3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3], CZ = [-1.9, -.7];
function hall(w, n = 2) { const ch = chairs(w, CX.length * n); let i = 0; for (let r = 0; r < n; r++) CX.forEach(x => ch.set(i++, x, CZ[r] ?? (-1.9 + r * 1.2), 0, -1)); ch.done(); return ch; }
function bigScreen(w, txt) { const s = tv(txt, { w: 5.6, h: 3.0, wall: true }); place(s, 0, 5.9, -2.9, w.scene); [-1, 1].forEach(k => place(box(.25, 4.6, .25, C.ink, .05), k * 2.6, 2.3, -3.0, w.scene)); w.houses[3].userData.sign && (w.houses[3].userData.sign.visible = false); return s; }
F.J = () => {
  const w = street({ ...SUN, signs: TAGM }); lift(w); bunting(w, -7, 7, 8.6, .3);
  const sc = bigScreen(w, 'MARBLE CUP\nFINAL'); hall(w);
  const m = MS(); place(m, 1.7, 0, 1.9, w.scene); m.rotation.y = -.3;
  return { w, update(t, d) { tickGutter(w, t * .5);
    m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 6)) * .08, blink: blinkAt(t) });
    camTo(w, [0, 5.0, 19], [0, 5.0, 17.8], [0, 3.6, 0], [0, 3.6, 0], t / d); } };
};

// ten minutes before kickoff: the only remote vanished
F.J2 = () => {
  const w = street({ ...DUSK, signs: TAGM, sh: 30 }); lift(w); bunting(w, -7, 7, 8.6, .3);
  const sc = bigScreen(w, 'KICKOFF\n10:00'); hall(w);
  const m = MS(); place(m, 0, 0, 2.0, w.scene);
  const nr = label('NO REMOTE', 3.0, .8, { bg: RED, fg: '#fff' }); place(nr, 0, 4.3, 1.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const sec = Math.max(0, 600 - Math.floor(t * 4)); sc.userData.sc.userData.set('KICKOFF\n' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'));
    stampIn(nr, t, d * .45, .9);
    const s = t > d * .3; m.pose({ mood: s ? 'shock' : 'stare', armL: s ? [1.2, .9] : [.6, .3], armR: s ? [1.2, .9] : [.6, .3], head: [Math.sin(t * 5) * (s ? .4 : 0), .1, 0], look: [0, -.3], lift: s && t < d * .3 + .25 ? .1 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.8, 17.5], [0, 5.0, 18.5], [0, 3.6, .5], [0, 3.8, .5], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .22, 'GONE!', 1560, RED, 150); } };
};

// every neighbour checks one cushion
F.K = () => {
  const w = street({ ...SUN, signs: TAGM }); lift(w); bunting(w, -7, 7, 8.6, .3); bigScreen(w, 'KICKOFF\n5:00');
  const SX = [-3.3, -1.1, 1.1, 3.3];
  const ks = SX.map((x, i) => { const p = townsperson(i + 1); w.scene.add(p); const c = box(1.0, .35, .8, [0xe4572e, 0x2e86ff, 0x2fa36b, 0x7b5fc7][i], .12, .85); w.scene.add(c); return { p, c, sx: [-14, -12, 12, 14][i], ex: x }; });
  const m = MS(); place(m, 0, 0, 1.6, w.scene);
  const tl = label('ONE CUSHION EACH', 4.4, .8, { bg: GOLD }), it = label('300 PEOPLE', 3.0, .7, { bg: CREAM }); place(tl, 0, 7.9, -1.0, w.scene); place(it, 0, -9, -1.0, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(tl, t, d * .05); stampIn(it, t, d * .55, .9);
    ks.forEach((k, i) => { const q = eio(prog(t, d * .05 + i * d * .04, d * .4 + i * d * .04)); k.p.position.set(lerp(k.sx, k.ex, q), 0, -.6); k.p.rotation.y = q < 1 ? (k.sx < 0 ? 1.4 : -1.4) : 0;
      const up = q >= 1 ? Math.abs(Math.sin((t - d * .45) * 6 + i)) : 0;
      k.p.pose({ walk: q < 1 ? t * 12 + i : undefined, mood: q >= 1 ? 'stare' : 'happy', armL: q < 1 ? [2.9, -.3] : [2.4 + up * .5, -.2], armR: q < 1 ? [2.9, -.3] : [2.4 + up * .5, -.2], head: [0, q >= 1 ? -.2 : 0, 0] });
      k.c.position.set(k.p.position.x, 4.45 + up * .4, -.6); k.c.visible = true; k.c.rotation.x = up * .6; });
    m.pose({ mood: 'idea', armL: [1.3, .1], armR: [2.4, .1], head: [Math.sin(t * 2) * .3, -.05, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.2, 20.5], [0, 4.2, 19], [0, 3.0, -.3], [0, 3.0, -.3], eio(t / d)); } };
};

// found it: in the popcorn bucket, just in time
F.K2 = () => {
  const w = street({ ...DUSK, signs: TAGM }); lift(w); bunting(w, -7, 7, 8.6, .3); const sc = bigScreen(w, 'KICKOFF\n0:05'); hall(w);
  const pc = popcorn(1.5); place(pc, 1.1, .62, -.7, w.scene); const rm = remote(.9); w.scene.add(rm);
  const m = MS(); place(m, -.4, 0, .4, w.scene); m.rotation.y = .3;
  const ps = [0, 1, 2].map(i => { const p = townsperson(i + 4); place(p, [-2.4, 2.8, 3.8][i], 0, [.6, .8, -.2][i], w.scene); p.rotation.y = [.5, -.5, -.6][i]; return p; });
  return { w, update(t, d) { const up = d * .25, hold2 = d * .5; const k = eo(prog(t, up, up + .4));
    if (t < hold2) { rm.position.set(1.1, .62 + 1.2 * 1.5 * .6 + k * 1.3, -.7); rm.rotation.set(0, 0, .4 - k * .4); }
    else { const q = eo(prog(t, hold2, hold2 + .3)); rm.position.set(lerp(1.1, -.4 + .7, q), lerp(3.1, 5.3, q), lerp(-.7, .9, q)); rm.rotation.set(0, 0, 0); }
    if (t > d * .75) sc.userData.sc.userData.set('KICKOFF!');
    const s = t > up; m.pose({ mood: s ? 'happy' : 'stare', armL: [.3, .15], armR: t > hold2 ? [2.9, .1] : [.8, .2], head: [-.3, -.1, 0], look: [.5, .2], lift: t > hold2 ? Math.abs(Math.sin(t * 7)) * .12 : 0, blink: blinkAt(t) });
    ps.forEach((p, i) => p.pose({ mood: s ? 'happy' : 'stare', armL: s ? [2.4, .5] : [.3, .1], armR: s ? [2.4, .5] : [.3, .1], lift: s ? Math.abs(Math.sin(t * 7 + i)) * .1 : 0 }));
    camTo(w, [.3, 4.2, 15.5], [.3, 4.4, 14.5], [.3, 3.2, -.2], [.3, 3.4, -.2], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .3, 'FOUND IT!', 1560, GREEN, 140); } };
};

// the Marble Dock: a gold couch magnet. Click.
F.M = () => {
  const { w, couch: cc } = room({ night: false, tvX: 6 }); const m = MS(); place(m, .6, 0, -.4, w.scene); m.rotation.y = -.4;
  const dk = dock(1.1); place(dk, -1.95, 1.3, -1.85, w.scene); const rm = remote(.8, true); w.scene.add(rm);
  const shine = new THREE.PointLight(0xffc23a, 0, 7); place(shine, -1.9, 2.0, -.5, w.scene);
  const tl = label('MARBLE DOCK', 3.4, .8, { bg: GOLD }); place(tl, 0, 5.4, -2.8, w.scene);
  return { w, update(t, d) { stampIn(tl, t, .08); const sw = d * .3, ck = d * .5;
    const q = eo(prog(t, sw, ck)); rm.position.set(lerp(.2, -1.95, q), lerp(3.0, 1.48, q) + Math.sin(q * Math.PI) * 1.2, lerp(.3, -1.85, q)); rm.rotation.set(lerp(0, -Math.PI / 2, q), lerp(0, Math.PI * 2, q), 0);
    const gl = t > ck ? .6 + .4 * Math.sin((t - ck) * 14) : 0; dk.userData.mat.emissiveIntensity = gl * 2.2; shine.intensity = gl * 30;
    m.pose({ mood: t > ck ? 'happy' : 'smug', armL: [.3, .15], armR: t < sw + .2 ? [1.8, .1] : [.6, .2], head: [-.35, -.05, 0], look: [-.6, -.2], blink: blinkAt(t) });
    camTo(w, [-.6, 3.8, 14.5], [-.6, 3.6, 13.6], [-.6, 2.6, -1], [-.6, 2.6, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'CLICK!', 1560, GOLD, 150); } };
};

F.M2 = () => {
  const w = street({ signs: TAGM, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$2', 2.2, 1.1, { bg: CREAM }), b = label('$10', 2.6, 1.3, { bg: GOLD }), fr = label('EACH', 3.0, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = dock(.9); s.rotation.x = Math.PI / 2; hold(p, s, 1.7, 1.0); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => { s.rotation.z = Math.sin(t * 3 + i) * .3; s.userData.mat.emissiveIntensity = .5 + .5 * Math.sin(t * 6 + i); }); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot dogs
F.N = () => {
  const w = street({ ...DUSK, signs: TAGM }); lift(w); const X = HX(4);
  const ds = [0, 1, 2].map(i => { const d = rdog(); place(d, X - 2.9 + i * 1.6, 0, -.4 + (i % 2) * .6, w.scene); d.scale.setScalar(1.6); d.rotation.y = -.5; const r = remote(.5); r.rotation.set(0, 0, Math.PI / 2); place(r, .75, .9, 0, d.userData.hd); return d; });
  const m = MS(); place(m, X - 4.4, 0, 2.0, w.scene); m.rotation.y = .9; const pr = label('ROBOT FETCH', 3.6, .8, { bg: RED, fg: '#fff' }); place(pr, X - 1.3, 5.2, -1.0, w.scene);
  const ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - 1.3, 4.3, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t); ds.forEach((g, i) => { g.userData.tail.rotation.z = Math.sin(t * 14 + i) * .4; g.userData.b.position.y = Math.abs(Math.sin(t * 8 + i)) * .12; });
    stampIn(pr, t, d * .05); popIn(ph, t, d * .4);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.1, 0], look: [.6, .3], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - 1.3, 3.4, 13.5], [X - 1.3, 3.4, 12.6], [X - 1.3, 2.4, -.5], [X - 1.3, 2.4, -.5], t / d); } };
};

// day one: the robot dogs chew every remote in half
F.N2 = () => {
  const w = street({ ...DUSK, signs: TAGM, sh: 30 }); lift(w);
  const RX = [-3.0, 0, 3.0];
  const rs = RX.map((x, i) => { const d = rdog(); place(d, x - .6, 0, -.2, w.scene); d.scale.setScalar(1.5); d.rotation.y = -.3; const p = townsperson(i + 2); place(p, x + .9, 0, -1.6, w.scene); p.rotation.y = -.3; return { d, p }; });
  const N = 30, bt = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .45, .12), M(REMC, .45), N); bt.frustumCulled = false; bt.castShadow = true; w.scene.add(bt); const r = rand(4); const SD = []; for (let i = 0; i < N; i++) SD.push([r(), (r() - .5) * 2.4, r() * 6, 2 + r() * 2]);
  return { w, update(t, d) { tickGutter(w, t); const on = d * .12;
    rs.forEach(({ d: dg, p }, i) => { dg.userData.bad(t > on); dg.userData.hd.rotation.z = t > on ? Math.abs(Math.sin(t * 22 + i)) * .35 : 0; dg.userData.b.rotation.x = t > on ? Math.sin(t * 30 + i) * .04 : 0;
      p.pose({ mood: t > on + .3 ? 'shock' : 'stare', armL: t > on + .3 ? [2.6, .5] : [.3, .1], armR: t > on + .3 ? [2.6, .5] : [.3, .1], head: [-.3, .15, 0], lift: t > on + .3 && t < on + .55 ? .1 : 0 }); });
    SD.forEach((p, i) => { const k = i % 3, x0 = RX[k] - .6 + 1.2, T = t - on - p[0] * (d * .7); if (T < 0) { setI(bt, i, 0, -5, 0, .001); return; } const q = (T % 1.1); setI(bt, i, x0 + q * p[1], 1.3 + p[3] * q - 5 * q * q, -.2 + q * .8, 1, p[2] + q * 8, p[2] * 2 + q * 6); }); doneI(bt);
    camTo(w, [0, 3.6, 14.5], [0, 3.8, 15.5], [0, 2.2, .3], [0, 2.2, .3], t / d, t > d * .55 && t < d * .55 + .4 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'CRUNCH!', 1560, RED, 150); } };
};

// MegaSock's own workers line up at Marlo's door
F.O = () => {
  const w = street({ ...DUSK, signs: TAGM }); lift(w); doorLight(w); const m = MS(); place(m, -1.2, 0, -2.6, w.scene); m.rotation.y = .6;
  const ws = [0, 1, 2, 3].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.75, .56, p); const h = remote(.6); h.position.set(-.2, 0, 0); const half = remote(.6); half.scale.y = .3; hold(p, half, 1.4, .95); return { p }; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t); const q = eio(prog(t, 0, d * .7));
    ws.forEach(({ p }, i) => { const x = lerp(10 + i * 3.0, .9 + i * 2.0, q); p.position.set(x, 0, -1.6); p.rotation.y = -1.2;
      if (q < .98) p.pose({ walk: t * 10 + i, mood: 'sad', armL: [1.2, .05], armR: [1.2, -.05], head: [0, .1, 0] }); else p.pose({ mood: 'sad', armL: [1.2, .05], armR: [1.2, -.05], head: [0, .15, 0] }); });
    lb.position.set(ws[1].p.position.x, 4.4, -1.4); popIn(lb, t, .15);
    m.pose({ mood: 'smug', ...crossed, head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [2.2, 4.2, 17.5], [2.0, 4, 16.2], [2.2, 3.0, -1.6], [2.0, 3.0, -1.6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'ONE TAG PLEASE', 1560, INK, 95); } };
};

F.Q = () => {
  const w = street({ signs: ALL2, sh: 40, far: 150 }); lift(w);
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 14; for (let i = 0; i < n; i++) { const p = townsperson(i + 2); place(p, 2.2 + i * 2.2, 0, -1.4, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [1.0, .05], armR: [1.0, -.05], head: [0, 0, 0] }); if (i % 3 === 1) { const c = couch({ s: .28, c: [0x2e86ff, 0xe4572e, 0x2fa36b][i % 3] }); place(c, 0, 1.0, .9, p); } else { const r = remote(.6, true); hold(p, r, 1.6, 1.0); } }
  const wl = label('WAITING LIST: 10,000 COUCHES', 7.4, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// last night: sits down (R); reaches out, remote right there (S); didn't miss a second (S2)
F.R = () => {
  const { w, couch: cc, tv: t0 } = room({ tv: 'MARBLE CUP\nLIVE', tvX: 1.6 }); const dk = dock(.9); place(dk, -1.95, 1.3, -1.85, w.scene); const rm = remote(.7, true); rm.rotation.x = -Math.PI / 2; place(rm, 0, .2, 0, dk);
  const m = MS(); w.scene.add(m); const dt = label('LAST NIGHT', 2.4, .65, { bg: CREAM }); place(dt, -1.2, 6.1, -2.9, w.scene);
  return { w, update(t, d) { popIn(dt, t, .05); dk.userData.mat.emissiveIntensity = .3; const q = eio(prog(t, 0, d * .5)), sd = eio(prog(t, d * .5, d * .8));
    if (sd <= 0) { m.position.set(lerp(4.5, .3, q), 0, -.2); m.rotation.y = q < 1 ? -1.45 : 0; walkPose(m, t, 'happy'); }
    else { m.rotation.y = 0; m.position.set(.3, lerp(0, -.15, sd), lerp(-.2, -1.75, sd)); m.pose({ mood: 'happy', legL: -1.45 * sd, legR: -1.45 * sd, armL: [.6, .2], armR: [.6, .2], head: [0, -.1, 0], blink: blinkAt(t) }); }
    camTo(w, [.8, 3.6, 13.5], [.2, 3.4, 12.6], [.8, 2.6, -1.4], [.2, 2.5, -1.4], eio(t / d)); } };
};
F.S = () => {
  const { w, couch: cc, tv: t0 } = room({ tv: 'MARBLE CUP\nLIVE', tvX: 1.6 }); const dk = dock(.9); place(dk, -1.95, 1.3, -1.85, w.scene); const rm = remote(.7, true); w.scene.add(rm);
  const m = MS(); place(m, .3, -.15, -1.75, w.scene);
  let sw = 1;
  return { w, update(t, d, P) { sw = P ? P('S2', 0) : d * .6; dk.userData.mat.emissiveIntensity = .3;
    const rch = eo(prog(t, .15, .5)), grab = t > .55; const hx = -1.95, hy = 1.48, hz = -1.85;
    if (!grab) { rm.position.set(hx, hy, hz); rm.rotation.set(-Math.PI / 2, 0, 0); } else { const k = eo(prog(t, .55, .85)); rm.position.set(lerp(hx, -.4, k), lerp(hy, 2.6, k), lerp(hz, -.9, k)); rm.rotation.set(lerp(-Math.PI / 2, -.3, k), 0, 0); }
    if (t > sw) t0.userData.sc.userData.set('GOAL!');
    const cheer = t > sw + .1;
    sit(m, { mood: cheer ? 'happy' : (grab ? 'smug' : 'neutral'), armL: cheer ? [2.6, .4] : [lerp(.6, 1.3, rch), lerp(.2, -.1, rch)], armR: cheer ? [2.6, .4] : [.6, .2], head: [cheer ? 0 : -.35, cheer ? -.15 : 0, 0], look: cheer ? [.3, .4] : [-.6, -.3], lift: cheer ? Math.abs(Math.sin(t * 8)) * .15 : 0, blink: blinkAt(t) });
    if (cheer) { rm.position.set(-.9, 4.0 + Math.abs(Math.sin(t * 8)) * .15, -1.5); rm.rotation.set(0, 0, .2); }
    const pan = eio(prog(t, sw - .1, sw + .4)); camTo(w, [-.6, 3.2, 10.5], [.8, 3.8, 13.5], [-.8, 2.3, -1.6], [.8, 3.4, -1.6], pan); },
    overlay(g, t, d) { if (t < sw - .1) stamp2d(g, t, .62, 'RIGHT THERE', 1560, GREEN, 120); else stamp2d(g, t, sw + .25, 'NOT ONE SECOND', 1560, GOLD, 95); } };
};

F.Z = recap(['LOST REMOTE', 'CLAP TAG, $2', '$1,000,000'], ALL2);
