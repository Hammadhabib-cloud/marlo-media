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
const SHOP = ['', '', '', 'POP SHOP', '', '', ''];
const STORE = ['', '', 'SHOP', '', '', '', ''];
const ALL = ['ODD PAIRS', 'SPOT STOP', 'PLANT HOTEL', 'POP SHOP', 'HOLD UP', 'NO WOBBLE', 'UNTANGLED'];

function marbleScene(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? SHOP : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    if (second) { const tb = ctable({ s: .75 }); place(tb, -3.3, 0, -1.4, w.scene); [-.55, .55].forEach((x, i) => { const j = pjar({ kind: i ? 'jam' : 'pickle', s: .9, tag: null }); place(j, x, 1.52, 0, tb.userData.tl); j.userData.lid.position.set(.45, .2, .35); j.userData.lid.rotation.x = 1.3; }); }
    else { const j = pjar({ s: 1.0 }); place(j, -3.0, 0, -.6, w.scene); j.rotation.y = .3; }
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

// ================= SCENES
// twenty minutes on one pickle jar outside house 7
F.A = () => {
  const w = street({ ...SUN }); lift(w);
  const m = MS(); place(m, 0, 0, -.6, w.scene); const j = pjar(); hold(m, j, 1.35, 1.2);
  const ck = label('20 MIN', 1.7, .62, { bg: CREAM }); place(ck, 1.3, 5.0, -1.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); strain(m, t, 1.4); j.userData.lid.rotation.y = Math.sin(t * 16) * .05; popIn(ck, t, d * .35, .9);
    camTo(w, [.2, 3.6, 10.5], [.2, 3.5, 9.2], [.1, 2.4, -.2], [.1, 2.3, -.2], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .72, 'STUCK!', 1560, RED, 140); } };
};

// coin rain: jars, pickles, gold grips, gold marbles
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, 1.2], [3.8, .4], [-1.8, -2.6], [2.4, -2.8], [-4.6, -1.4], [5, -1.6]].forEach(([x, z], i) => { const j = pjar({ kind: ['pickle', 'jam', 'pb'][i % 3], s: 1.5 }); place(j, x, 0, z, w.scene); j.rotation.y = (i - 2.5) * .3; });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 3 === 0 ? pickle(3.2) : i % 3 === 1 ? grip(1.4) : pjar({ s: 1.1, tag: null }); w.scene.add(q); return q; });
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

// towel, hot water, then a spoon: still stuck
F.B = () => {
  const w = street({ ...SUN }); lift(w);
  const tb = ctable({ w: 2.6 }); place(tb, 2.0, 0, -.6, w.scene);
  const tw = towel(); place(tw, -.6, 1.55, 0, tb.userData.tl); const kt = kettle(.9); place(kt, .55, 1.52, 0, tb.userData.tl);
  const m = MS(); place(m, -.6, 0, .2, w.scene); m.rotation.y = .25; const j = pjar(); hold(m, j, 1.35, 1.2);
  const sp = spoon(1); w.scene.add(sp);
  const L = ['TOWEL', 'HOT WATER', 'SPOON'].map((s, i) => { const l = label(s, 2.4, .6, { bg: i === 2 ? RED : CREAM, fg: i === 2 ? '#fff' : INK }); place(l, .6, 6.0 - i * .8, -.6, w.scene); return l; });
  return { w, update(t, d) { tickGutter(w, t * .3); L.forEach((l, i) => stampIn(l, t, d * (.03 + i * .27), .9));
    const s0 = d * .6; const on = t > s0; sp.visible = on; const hit = on ? Math.abs(Math.sin((t - s0) * 14)) : 0;
    sp.position.set(.2, 2.85 + hit * .5, 1.35); sp.rotation.set(0, 0, .9 - hit * .5);
    if (on) m.pose({ mood: 'shock', armL: [1.35, .12], armR: [2.0 + hit * .4, .3], head: [0, .2, 0], look: [0, -1], blink: blinkAt(t) }); else strain(m, t, 1.2);
    camTo(w, [.2, 4.2, 12.5], [.2, 4.0, 11.6], [.2, 3.0, -.2], [.2, 2.9, -.2], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .82, 'STILL STUCK', 1560, RED, 110); } };
};

// the jar slips, smashes; pickles roll down Marble Street
F.C = () => {
  const w = street({ ...SUN }); lift(w);
  const m = MS(); place(m, 0, 0, .2, w.scene); const j = pjar(); w.scene.add(j);
  const ps = []; for (let i = 0; i < 6; i++) { const p = pickle(1.4); w.scene.add(p); ps.push(p); }
  const sh = shards(w, 18); const pd = puddle(1); w.scene.add(pd);
  return { w, update(t, d) { tickGutter(w, t * .3); const sl = d * .18;
    const r = fly(j, t - sl, [0, 1.25, 1.2], [1.2, 2.5, 1.1], .1); j.rotation.z = -clamp(t - sl) * 5; j.visible = !r.landed;
    const lt = r.landed ? r.after : -1; pd.visible = lt > 0; if (lt > 0) { pd.position.set(r.x, .1, r.z); pd.scale.set(1.4 * eo(clamp(lt / .3)), 1, eo(clamp(lt / .3))); }
    sh.D.forEach((p, i) => { const q = lt > 0 ? clamp(lt / .5) : 0; setI(sh.m, i, (r.x ?? 0) + p[0] * q * 1.6, lt > 0 ? .05 + Math.max(0, Math.sin(q * Math.PI) * p[1] * .5) : -5, (r.z ?? 0) + p[2] * q, 1, p[3], p[3] * .5); }); doneI(sh.m);
    ps.forEach((p, i) => { const k = lt > 0 ? lt : 0; const x = (r.x ?? 1) + .2 + k * (3.2 + i * .45); p.visible = lt > 0; p.position.set(x, .12, (r.z ?? 2) + (i % 3) * .35 - .3); p.rotation.set(x * 4, 0, Math.PI / 2); });
    const s = t > sl; m.pose({ mood: s ? 'shock' : 'stare', armL: s ? [2.4, .5] : [1.4, .12], armR: s ? [2.4, .5] : [1.4, .12], head: [s ? -.3 : 0, .25, 0], look: s ? [.8, -1] : [0, -1], lift: s && t < sl + .3 ? .12 : 0 });
    const cx = lerp(.6, 3.2, eio(prog(t, sl + .3, d))); camTo(w, [cx, 3.8, 12.5], [cx, 3.6, 12.0], [cx, 1.8, .8], [cx, 1.6, 1.0], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .18 + .3, 'SMASH!', 1560, RED, 140); } };
};

// a new jar costs $6
F.D = () => {
  const w = street({ ...DUSK, signs: STORE }); lift(w); doorLight(w, HX(2)); const X = HX(2);
  const gr = grocer(); place(gr, X + 1.3, 0, -.3, w.scene); gr.rotation.y = -.45; const bill = label('PICKLES $6', 1.7, .9, { bg: CREAM, rad: 10 }); hold(gr, bill, 1.6, 1.0);
  const m = MS(); place(m, X - 1.1, 0, .9, w.scene); m.rotation.y = .45; const j = pjar(); hold(m, j, 1.35, 1.2);
  return { w, update(t, d) { tickGutter(w, t * .3); gr.pose({ mood: 'smug', armL: [.3, .1], armR: [1.4, .1], head: [-.3, 0, 0] });
    m.pose({ mood: 'sad', armL: [1.35, .12], armR: [1.35, .12], head: [.3, .2, 0], look: [.5, 0], blink: blinkAt(t) });
    camTo(w, [X + .1, 3.9, 13.2], [X + .1, 3.7, 12.3], [X + .1, 2.4, .2], [X + .1, 2.4, .2], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, '-$6', 1520, RED, 150); } };
};

// next day: the neighbour and a stuck jam jar
F.E = () => {
  const w = street({ ...SUN }); lift(w); const X = HX(4);
  const p = townsperson(5, { top: 0xc9c4ee }); place(p, X, 0, .2, w.scene); p.rotation.y = -.3; const j = pjar({ kind: 'jam' }); hold(p, j, 1.35, 1.2);
  const m = MS(); place(m, X - 2.6, 0, 1.4, w.scene); m.rotation.y = .7;
  const ck = label('10 MIN', 1.7, .62, { bg: CREAM }); place(ck, X + .4, 5.0, .2, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); strain(p, t, 1.4); j.userData.lid.rotation.y = Math.sin(t * 16) * .05; stampIn(ck, t, d * .7, .9);
    m.pose({ mood: 'stare', head: [.3, 0, 0], look: [.6, 0], blink: blinkAt(t), ...crossed });
    camTo(w, [X - 1, 3.9, 13.4], [X - .8, 3.8, 12.4], [X - 1, 2.4, .6], [X - .8, 2.4, .6], t / d); } };
};

// the whole street: pickles, jam, peanut butter
F.E2 = () => {
  const w = street({ ...SUN, sh: 30 });
  const P = [[-2.6, .8], [2.6, .8], [-1.4, -1.2], [1.4, -1.2], [0, -2.6]], LY = [4.1, 4.1, 4.8, 4.8, 5.5];
  const TX = ['PICKLES', 'JAM', 'PEANUT BUTTER', 'JAM', 'PICKLES'], KK = { PICKLES: 'pickle', JAM: 'jam', 'PEANUT BUTTER': 'pb' };
  const ns = P.map(([x, z], i) => { const p = townsperson(i + 3); place(p, x, 0, z, w.scene); const j = pjar({ kind: KK[TX[i]], tag: null }); hold(p, j, 1.35, 1.2);
    const l = label(TX[i], TX[i].length > 8 ? 2.8 : 1.9, .5, { bg: RED, fg: '#fff' }); place(l, x, LY[i], z + 1.2, w.scene); return { p, l, j }; });
  const m = MS(); place(m, 0, 0, 3.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5);
    ns.forEach((n, i) => { const a = .05 + [2, 1, 0, 3, 4][i] * d * .12; stampIn(n.l, t, a, .9); if (t > a) strain(n.p, t + i, 1.3); else n.p.pose({ mood: 'neutral', armL: [1.35, .1], armR: [1.35, .1] }); n.j.userData.lid.rotation.y = Math.sin(t * 16 + i) * .05; });
    m.pose({ mood: 'shock', head: [Math.sin(t * 2.4) * .45, -.1, 0], armL: [.2, .25], armR: [.2, .25] });
    camTo(w, [0, 4.4, 16], [0, 5.4, 20], [0, 2.6, 0], [0, 3.0, -.5], eio(t / d)); } };
};

// every kitchen has a jar nobody can open
F.G = () => {
  const w = street(SUN);
  const ps = [0, 1, 2, 3].map(i => { const x = [-4.2, -2.1, 2.1, 4.2][i], z = [.6, -.6, -.6, .6][i]; const p = townsperson(i + 6); place(p, x, 0, z, w.scene); const j = pjar({ kind: ['pickle', 'jam', 'pb', 'honey'][i], tag: null }); hold(p, j, 1.35, 1.2); return { p, j }; });
  const m = MS(); place(m, 0, 0, 2.4, w.scene);
  const a = label('EVERY KITCHEN', 4.0, .72, { bg: GOLD }), b = label('NOBODY CAN OPEN IT', 4.4, .72, { bg: RED, fg: '#fff' }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .5);
    ps.forEach((q, i) => { q.p.pose({ mood: 'sad', armL: [1.35, .12], armR: [1.4 + Math.sin(t * 14 + i) * .06, .12], tilt: Math.sin(t * 14 + i) * .03, head: [0, .25, Math.sin(t * 2 + i) * .1], look: [0, -1] }); q.j.userData.lid.rotation.y = Math.sin(t * 14 + i) * .05; });
    m.pose({ mood: t > d * .65 ? 'idea' : 'stare', armR: t > d * .65 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19], [0, 4.4, 17.8], [0, 3.7, 0], [0, 3.8, 0], eio(t / d)); } };
};

// Pop Shop opens: bring your jar, he pops it, $1
F.H = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const sg = w.houses[3].userData.sign;
  const bench = ctable({ c: 0x8a5a35, w: 3.2 }); place(bench, .4, 0, .4, w.scene); const m = MS(); place(m, .4, 0, -.9, w.scene);
  const js = [0, 1, 2].map(i => { const j = pjar({ kind: ['jam', 'pb', 'honey'][i], s: .8, tag: null }); place(j, -.8 + i * .7, 1.52, .5, w.scene); return j; });
  const pj = pjar({ s: .95 }); place(pj, 1.4, 1.52, .5, w.scene);
  const pr = label('$1 / JAR', 3.0, .8, { bg: GOLD }); place(pr, .4, 1.0, 1.15, w.scene); pr.rotation.z = -.04;
  const tag = label('BRING YOUR JAR', 3.6, .8, { bg: PINK }); place(tag, .4, 6.0, -1.0, w.scene);
  const p = townsperson(2); place(p, 4.4, 0, 1.2, w.scene); p.rotation.y = -.6;
  return { w, update(t, d) {
    tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .3); stampIn(pr, t, d * .82);
    js.forEach((j, i) => popIn(j, t, d * (.3 + i * .06), .8));
    const pp = d * .58, q = clamp((t - pp) / .5); const lid = pj.userData.lid; lid.position.set(q * .7, pj.userData.h + .05 + Math.sin(q * Math.PI) * 1.4, q * .3); lid.rotation.x = q * 4; if (q >= 1) lid.position.y = .05;
    p.pose({ mood: t > pp ? 'happy' : 'stare', armL: t > pp ? [2.3, .4] : [.3, .1], armR: [.3, .1] });
    m.pose({ mood: t > pp ? 'happy' : 'stare', armL: [1.3, .2], armR: t < pp ? [1.35 + Math.sin(t * 16) * .1, .1] : [2.4, .4], head: [0, .1, 0], look: [0, -.6], blink: blinkAt(t) });
    camTo(w, [1.0, 4.3, 16.5], [1.0, 4.5, 17.5], [1.0, 3.2, -.5], [1.0, 3.4, -.5], eio(t / d));
  }, overlay(g, t, d) { stamp2d(g, t, d * .6, 'POP!', 900, GREEN, 150); } };
};

// 10,000 jars, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 70, rows = 72, n = cols * rows;
  const bd = new THREE.InstancedMesh(new THREE.CylinderGeometry(.24, .24, .5, 14), new THREE.MeshStandardMaterial({ roughness: .35, color: 0xffffff }), n); bd.castShadow = true; bd.frustumCulled = false; w.scene.add(bd);
  const hd = new THREE.InstancedMesh(new THREE.CylinderGeometry(.26, .26, .1, 14), new THREE.MeshStandardMaterial({ roughness: .4, color: 0xffffff }), n); hd.frustumCulled = false; w.scene.add(hd);
  const TC = [BRINE, JAM, PB, 0xf5a623, BRINE, JAM], LC = [0xe4572e, 0xf5b700, 0x2e86ff, 0x14213d, 0xe4572e, 0xf5b700], col = new THREE.Color();
  for (let i = 0; i < n; i++) { bd.setColorAt(i, col.set(TC[i % 6])); hd.setColorAt(i, col.set(LC[i % 6])); } bd.instanceColor.needsUpdate = true; hd.instanceColor.needsUpdate = true;
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-34.5 + c, -64 + r * .95]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 JARS', 3.6, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(bd, i, x, .25 * s, z, s); setI(hd, i, x, .55 * s, z, s); }); doneI(bd); doneI(hd);
    cnt.userData.set((Math.round(Math.min(10000, k * 10000 / n) / 10) * 10).toLocaleString('en-US') + ' JARS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the pickle festival
F.J = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); bunting(w, -7, 7, 6.6, .3);
  const bn = label('PICKLE FESTIVAL', 5.2, .9, { bg: GREEN, fg: '#fff' }); place(bn, 0, 7.0, .8, w.scene);
  [[-4.2, .6], [4.2, .6]].forEach(([x, z], k) => { const tb = ctable({ s: .8 }); place(tb, x, 0, z, w.scene); [0, 1, 2].forEach(i => { const j = pjar({ kind: k ? 'jam' : 'pickle', s: .7, tag: null }); place(j, -.7 + i * .7, 1.52, 0, tb.userData.tl); }); });
  const big = pickle(4.5); big.rotation.z = .3; place(big, 1.9, 5.0, -1.5, w.scene);
  const ps = [0, 1, 2, 3].map(i => { const p = townsperson(i + 1); place(p, [-5.8, 5.8, -2.6, 2.6][i], 0, [1.8, 1.8, 3.2, 3.2][i], w.scene); p.rotation.y = [.8, -.8, .4, -.4][i]; return p; });
  const m = MS(); place(m, 0, 0, 1.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(bn, t, d * .1, .9); big.rotation.z = .3 + Math.sin(t * 3) * .1;
    ps.forEach((p, i) => p.pose({ mood: 'happy', armL: [.9, .2], armR: [.9, .2], head: [0, .1, 0] }));
    m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 6)) * .08, blink: blinkAt(t) });
    camTo(w, [0, 4.4, 17], [0, 4.4, 15.8], [0, 3.5, 0], [0, 3.5, 0], t / d); } };
};

// that morning: 3,000 jars arrive frozen shut
F.J2 = () => {
  const w = street({ ...DAWN, bg: 0xcfe3ef, signs: SHOP, sh: 30 }); lift(w); const sn = snow(w, 90);
  const cs = []; for (let i = 0; i < 6; i++) { const c = crate(.9); place(c, -1.5 + (i % 2) * 1.95, Math.floor(i / 2) * .5, -1.4, w.scene); cs.push(c); }
  const m = MS(); place(m, 1.35, 0, 1.2, w.scene); m.rotation.y = -.2; const j = pjar({ kind: 'jam', frozen: true }); hold(m, j, 1.35, 1.2);
  const cn = label('3,000 JARS', 3.2, .8, { bg: CREAM }); place(cn, -1.2, 3.4, -.3, w.scene); cn.scale.setScalar(.8);
  return { w, update(t, d) { sn(t); cs.forEach((c, i) => popIn(c, t, .02 + i * .04, .9)); popIn(cn, t, d * .25, .8);
    const s0 = d * .5; const s = t > s0; if (!s) strain(m, t, 1.5); else m.pose({ mood: 'shock', armL: [1.35, .12], armR: [1.35, .12], head: [0, -.1, 0], lift: Math.abs(Math.sin(t * 8)) * .05, blink: blinkAt(t) });
    j.userData.lid.rotation.y = s ? 0 : Math.sin(t * 16) * .03;
    camTo(w, [0, 3.9, 13.5], [0, 4.2, 15], [0, 2.2, -.2], [0, 2.4, -.2], t / d, s && t < s0 + .4 ? .04 : 0, t); },
    overlay(g, t, d) { g.fillStyle = 'rgba(170,215,255,.12)'; g.fillRect(0, 0, W, H); stamp2d(g, t, d * .52, 'FROZEN SHUT', 1560, BLUE, 110); } };
};

// buckets of hot water: the whole street dunks jars
F.K = () => {
  const w = street({ ...SUN, bg: 0xcfe3ef, signs: SHOP }); lift(w);
  const BX = [-1.8, 1.8]; BX.forEach(x => { const b = bucket(1.1); place(b, x, 0, 2.4, w.scene); });
  const st = steam(w, 40);
  const ks = []; for (let i = 0; i < 6; i++) { const p = townsperson(i + 1); const j = pjar({ kind: ['jam', 'pickle', 'pb', 'honey', 'jam', 'pickle'][i], tag: null }); hold(p, j, 1.35, 1.2); w.scene.add(p); ks.push({ p, sx: [-12, 12, -14, 14, -16, 16][i], ex: [-3.0, 3.0, -1.8, 1.8, -2.4, 2.4][i] }); }
  const m = MS(); place(m, 0, 0, 3.0, w.scene); const kt = kettle(1); hold(m, kt, 1.1, 1.0);
  const tl = label('HOT WATER', 3.2, .8, { bg: GOLD }); place(tl, 0, 6.3, -.5, w.scene);
  const it = label('WHOLE STREET', 3.2, .7, { bg: CREAM }); place(it, 0, 5.4, -.2, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(tl, t, d * .05); stampIn(it, t, d * .55, .9); st(t, BX.map(x => [x, 1.05, 2.4]));
    ks.forEach((k, i) => { const q = eio(prog(t, d * .1 + i * d * .04, d * .5 + i * d * .04)); k.p.position.set(lerp(k.sx, k.ex, q), 0, i > 3 ? -.4 : .9); k.p.rotation.y = q < 1 ? (k.sx < 0 ? 1.3 : -1.3) : 0;
      const dunk = q >= 1 ? Math.max(0, Math.sin((t - d * .6) * 6 + i)) : 0;
      k.p.pose({ walk: q < 1 ? t * 12 + i : undefined, mood: 'happy', armL: [1.35 - dunk * .4, .1], armR: [1.35 - dunk * .4, .1], lean: q >= 1 ? dunk * .2 : 0 }); });
    m.pose({ mood: 'idea', armL: [1.4, .1], armR: [1.4, .1], head: [Math.sin(t * 2) * .3, -.05, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.2, 20], [0, 4.2, 18.5], [0, 2.6, -.5], [0, 2.6, -.5], eio(t / d)); } };
};

// by noon: every jar is open
F.K2 = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w);
  const js = []; for (let i = 0; i < 4; i++) { const tb = ctable({ s: .6 }); place(tb, -1.35 + (i % 2) * 2.7, 0, i < 2 ? -.8 : 1.6, w.scene); [0, 1, 2].forEach(k => { const j = pjar({ kind: ['pickle', 'jam', 'pb', 'honey'][(i + k) % 4], s: .7, tag: null }); place(j, -.75 + k * .75, 1.52, 0, tb.userData.tl); js.push(j); }); }
  const m = MS(); place(m, 0, 0, 3.4, w.scene); const ok = label('ALL OPEN', 3.0, .75, { bg: GREEN, fg: '#fff' }); place(ok, 0, 6.2, 0, w.scene);
  const ck = label('NOON', 2.0, .6, { bg: CREAM }); place(ck, 0, 7.0, -.5, w.scene);
  return { w, update(t, d) { tickGutter(w, t); popIn(ck, t, .03);
    js.forEach((j, i) => { const a = .05 + i * d * .04, q = clamp((t - a) / .35); const l = j.userData.lid; l.position.set(q * .5, j.userData.h + .05 + Math.sin(q * Math.PI) * .9, q * .1); l.rotation.x = q * 1.4; if (q >= 1) l.position.y = j.userData.h + .3; });
    stampIn(ok, t, d * .6);
    m.pose({ mood: t > d * .6 ? 'happy' : 'smug', armL: t > d * .6 ? [2.4, .5] : [.3, .2], armR: t > d * .6 ? [2.4, .5] : [.3, .2], head: [0, -.05, 0], lift: t > d * .6 ? Math.abs(Math.sin(t * 7)) * .12 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 16], [0, 4.8, 17.5], [0, 3.0, -.5], [0, 3.2, -.5], t / d); } };
};

// Marble Grips: gold rings that pop any lid
F.M = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); w.houses[3].userData.sign.visible = false;
  const m = MS(); place(m, -.2, 0, .6, w.scene); const j = pjar({ s: 1.15 }); hold(m, j, 1.3, 1.2);
  const gp = grip(.95); w.scene.add(gp);
  const shine = new THREE.PointLight(0xffd36b, 0, 6); place(shine, -.2, 2.6, 3.2, w.scene);
  const tl = label('MARBLE GRIPS', 3.4, .8, { bg: GOLD }); place(tl, -.2, 4.6, .4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .6); stampIn(tl, t, .08); const sw = d * .35, pp = d * .62;
    const lid = j.userData.lid; const lq = clamp((t - pp) / .45);
    lid.position.set(lq * .3, j.userData.h + .05 + Math.sin(lq * Math.PI) * 1.2, lq * .2); if (lq >= 1) lid.position.y = j.userData.h + .5;
    w.scene.updateMatrixWorld(); lid.getWorldPosition(V); const q = eo(prog(t, sw - .3, sw));
    gp.position.set(lerp(1.8, V.x, q), lerp(4.6, V.y + .12, q), lerp(1.9, V.z, q)); gp.rotation.set(-Math.PI / 2 * q, 0, t > sw ? (t - sw) * 4 : 0);
    shine.intensity = t > pp ? 14 * Math.exp(-(t - pp) * 2) + 3 : 0;
    m.pose({ mood: t > pp ? 'happy' : 'idea', armL: [1.35, .1], armR: t > sw ? [1.9, .1] : [1.35, .1], head: [0, .1, 0], look: [0, -.5], blink: blinkAt(t) });
    camTo(w, [-.1, 4.6, 12.0], [-.1, 4.3, 11.2], [-.1, 2.4, .8], [-.1, 2.4, .8], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .66, 'POP!', 1560, GREEN, 150); } };
};

F.M2 = () => {
  const w = street({ signs: SHOP, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$1', 2.2, 1.1, { bg: CREAM }), b = label('$5', 2.6, 1.3, { bg: GOLD }), fr = label('EACH', 3.0, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = grip(.45); s.rotation.y = 1.57; hold(p, s, 1.5, 1.0); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => s.rotation.x = t * 3 + i); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot jar openers
F.N = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); const X = HX(4);
  const rbs = [0, 1].map(i => { const rb = robot(); place(rb, X - 1.6 + i * 2.6, 0, -.6, w.scene); rb.scale.setScalar(1.3); const j = pjar({ kind: i ? 'jam' : 'pickle', s: .8, tag: null }); place(j, 0, 1.05, .75, rb); return rb; });
  const m = MS(); place(m, X - 3.6, 0, 2.4, w.scene); m.rotation.y = .9; const pr = label('ROBOT JAR OPENERS', 4.6, .8, { bg: RED, fg: '#fff' }); place(pr, X - .4, 6.9, -1.0, w.scene);
  const ph = label('MEGASOCK', 2.6, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - .3, 5.8, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t); rbs.forEach((rb, k) => rb.userData.arms.forEach((a, i) => a.rotation.x = -1.4 - Math.sin(t * 20 + i * 3 + k) * .2));
    stampIn(pr, t, d * .05); popIn(ph, t, d * .4);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.1, 0], look: [.6, .3], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - .8, 4.4, 18.5], [X - .8, 4.4, 17.3], [X - .8, 3.2, -.5], [X - .8, 3.2, -.5], t / d); } };
};

// day one: the robots crush every jar
F.N2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w);
  const RX = [-3.2, 0, 3.2];
  const rs = [0, 1, 2].map(i => { const rb = robot(); place(rb, RX[i], 0, -.2, w.scene); rb.scale.setScalar(1.2); const j = pjar({ kind: ['pickle', 'jam', 'pb'][i], s: .8, tag: null }); place(j, 0, 1.05, .75, rb); return { rb, j }; });
  const sh = shards(w, 30, 7); const pk = []; for (let i = 0; i < 9; i++) { const p = pickle(1.3); w.scene.add(p); pk.push(p); }
  const pds = [0, 1, 2].map(i => { const p = puddle(.8, [BRINE, JAM, PB][i]); p.position.set(RX[i], .1, 1.2); w.scene.add(p); return p; });
  return { w, update(t, d) { tickGutter(w, t); const b = d * .25;
    rs.forEach((o, i) => { const on = t > b; o.rb.userData.bad(on); o.rb.userData.arms.forEach((a, k) => a.rotation.x = on ? -1.4 - Math.abs(Math.sin(t * 25 + k)) * .6 : -1.4); o.j.visible = !on; o.rb.rotation.z = on ? Math.sin(t * 30 + i) * .03 : 0; pds[i].visible = on; if (on) pds[i].scale.set(1.12 * eo(clamp((t - b) / .3)), 1, .8 * eo(clamp((t - b) / .3))); });
    const lt = t - b; sh.D.forEach((p, i) => { const q = lt > 0 ? clamp(lt / .6) : 0; const cx = RX[i % 3]; setI(sh.m, i, cx + p[0] * q * 1.5, lt > 0 ? .05 + Math.max(0, Math.sin(q * Math.PI) * p[1]) + 1.4 * (1 - q) : -5, 1.0 + p[2] * q, 1, p[3] + t * 4 * (1 - q), p[3]); }); doneI(sh.m);
    pk.forEach((p, i) => { const r = fly(p, lt - (i % 3) * .05, [RX[i % 3], 1.6, 1.0], [((i % 3) - 1) * .8 + (Math.floor(i / 3) - 1) * 1.2, 2.5 + (i % 2), 1.2], .12); p.visible = lt > 0; p.rotation.set(lt * 6 + i, 0, r.landed ? Math.PI / 2 : lt * 8); });
    camTo(w, [0, 4.2, 16.5], [0, 4.4, 17.5], [0, 2.8, .5], [0, 2.8, .5], t / d, t > b && t < b + .5 ? .05 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .3, 'CRUNCH!', 1560, RED, 130); } };
};

F.O = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w); const m = MS(); place(m, -.9, 0, -2.6, w.scene); m.rotation.y = .6;
  const ws = [0, 1, 2, 3, 4, 5].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.75, .56, p); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t); const q = eio(prog(t, 0, d * .65));
    ws.forEach((p, i) => { p.position.set(lerp(9 + i * 1.6, .9 + i * 1.45, q), 0, -2.2); p.rotation.y = -1.57; p.pose({ walk: q < .98 ? t * 9 + i : undefined, mood: 'sad', armL: [.3, .1], armR: [.3, .1], head: [0, .1, 0] }); });
    lb.position.set(ws[1].position.x, 4.3, -2.0); popIn(lb, t, .15);
    m.pose({ mood: 'smug', ...crossed, head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [1.4, 4.2, 16.5], [1.3, 4, 15.2], [1.4, 3.0, -1.8], [1.3, 3.0, -1.8], t / d); } };
};

F.Q = () => {
  const w = street({ signs: ALL, sh: 40, far: 150 }); lift(w);
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 16; for (let i = 0; i < n; i++) { const p = townsperson(i + 2); place(p, 2 + i * 1.55, 0, -.9, w.scene); p.rotation.y = -1.57; const j = pjar({ kind: ['pickle', 'jam', 'pb', 'honey'][i % 4], s: .7, tag: null }); hold(p, j, 1.35, 1.2); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1], head: [0, 0, 0] }); }
  const wl = label('WAITING LIST: 10,000 KITCHENS', 7.0, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// last week: the same pickle jar (R); same jar, same lid (S); one twist, pop (S2)
function home(final) {
  return () => {
    const w = street({ ...SUN, signs: SHOP }); lift(w);
    const m = MS(); w.scene.add(m); const j = pjar(); hold(m, j, 1.35, 1.2);
    const dt = label('LAST WEEK', 2.4, .65, { bg: CREAM }); place(dt, 0, 6.2, -1, w.scene);
    const pk = pickle(1.6); w.scene.add(pk); pk.visible = false;
    let sw = 1;
    return { w, update(t, d, P) { tickGutter(w, t * .4);
      if (!final) { popIn(dt, t, .05); const q = eio(prog(t, 0, d * .7)); m.position.set(lerp(-7, 0, q), 0, -.4); m.rotation.y = q < 1 ? 1.4 : 0;
        m.pose({ walk: q < 1 ? t * 10 : undefined, mood: 'smug', armL: [1.35, .1], armR: [1.35, .1], blink: blinkAt(t) });
        camTo(w, [-1.5, 3.9, 14.5], [0, 3.8, 13.0], [-1.5, 2.8, 0], [0, 2.8, 0], eio(t / d)); }
      else { dt.visible = false; sw = P ? P('S2', 0) + .8 : d * .7; m.position.set(0, 0, -.4); m.rotation.y = 0;
        const q = clamp((t - sw) / .45), lid = j.userData.lid; lid.rotation.y = t < sw ? 0 : q * 3; lid.position.set(q * .4, j.userData.h + .05 + Math.sin(q * Math.PI) * 1.3, q * .2); if (q >= 1) lid.position.y = j.userData.h + .6;
        pk.visible = t > sw; if (t > sw) { pk.position.set(.7, 2.4 + Math.sin(clamp((t - sw) / .6) * Math.PI / 2) * 1.5, 1.5); pk.rotation.z = (t - sw) * 3; }
        const pop = t > sw;
        m.pose({ mood: pop ? 'happy' : 'smug', armL: [1.35, .1], armR: pop ? [2.2, .3] : [1.45, .1], head: [0, pop ? -.1 : .2, 0], look: pop ? [0, .6] : [0, -1], blink: blinkAt(t), lift: pop ? Math.abs(Math.sin((t - sw) * 6)) * .1 : 0 });
        camTo(w, [.2, 3.6, 10.5], [.2, 3.6, 9.5], [.2, 2.6, -.2], [.2, 2.7, -.2], eio(t / d)); } },
      overlay(g, t, d) { if (final) { if (t < sw - .5) { stamp2d(g, t, .05, 'SAME JAR', 420, INK, 90); stamp2d(g, t, Math.min(sw - .9, .55), 'SAME LID', 600, RED, 90); } sticky(g, t, sw + .05, ['ONE TWIST', 'POP!'], 700, 'POP SHOP'); } } };
  };
}
F.R = home(false); F.S = home(true);

F.Z = recap(['STUCK JAR LID', 'JAR OPENING, $1', '$1,000,000'], ALL);
