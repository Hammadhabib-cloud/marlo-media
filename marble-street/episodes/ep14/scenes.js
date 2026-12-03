import * as THREE from 'three';
import { recap } from './recap.js';
import { C, M, W, H, world, box, cyl, sph, mesh, place, prog, eio, eo, back, lerp, clamp, camTo, label, setI, doneI, rand } from './world.js';
import { marlo, person } from './marlo.js';
import { jar, marble, street, tickGutter, townsperson, washer, PAT } from './sets.js';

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
const NIGHT = { bg: 0x1d2b4f, sun: .6, env: .36 };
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


// ---------- props: tables, pizza, wedges, marble feet
const WOOD = 0xc98f55, LEG = 0x8a5a35, CORK = 0xd6a46a, CRUST = 0xe0a24a, CHEESE = 0xffd166, PEP = 0xc8261b, TEA = 0xc77d3a;
// a cafe table; everything sits in a tilt group so it can wobble
export function ctable(o = {}) {
  const g = new THREE.Group(), tl = new THREE.Group(); g.add(tl); const w = o.w ?? 2.2, dd = o.d ?? 1.4, h = o.h ?? 1.45;
  const top = box(w, .14, dd, o.c ?? WOOD, .04); place(top, 0, h, 0, tl);
  const legs = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz]) => place(box(.12, h, .12, o.leg ?? LEG, .03), sx * (w / 2 - .15), h / 2, sz * (dd / 2 - .15), tl));
  if (o.board) { const b = board(); b.scale.set(w * .62, 1, dd * .8); place(b, 0, h + .075, 0, tl); }
  if (o.feet) legs.forEach(l => { const f = foot(.8); place(f, l.position.x, 0, l.position.z, tl); });
  g.userData = { tl, top, legs, h, w }; if (o.s) g.scale.setScalar(o.s); return g;
}
const wob = (tb, a) => { tb.userData.tl.rotation.z = a; };
const shake = (t, k = 1, f = 15) => Math.sin(t * f) * .05 * k;
function board() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#14213d' : '#fbf7ee'; x.fillRect(i * 32, j * 32, 32, 32); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: t, roughness: .6 })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
const sliceG = (() => { const s = new THREE.Shape(); s.moveTo(0, -.5); s.lineTo(.36, .32); s.quadraticCurveTo(0, .44, -.36, .32); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }); })();
export function pizza(s = 1) {
  const g = new THREE.Group(); const sl = mesh(sliceG, M(CHEESE, .55)); sl.rotation.x = -Math.PI / 2; g.add(sl);
  const cr = cyl(.06, .06, .78, CRUST, 10); cr.rotation.z = Math.PI / 2; place(cr, 0, .06, -.36, g);
  [[0, -.05], [-.1, .14], [.12, .16], [0, .28]].forEach(([x, z]) => { const p = cyl(.075, .075, .03, PEP, 14); place(p, x, .1, -z + .1, g); });
  g.scale.setScalar(s); return g;
}
function plate(s = 1) { const p = cyl(.55, .45, .06, 0xfbf7ee, 28, .3); p.scale.setScalar(s); return p; }
export function wedge(c = CORK, s = 1) { const g = new THREE.Group(); const sh = new THREE.Shape(); sh.moveTo(-.25, 0); sh.lineTo(.25, 0); sh.lineTo(-.25, .16); sh.closePath(); const m = mesh(new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: false }), M(c, .8)); m.position.z = -.15; g.add(m); g.scale.setScalar(s); return g; }
export function foot(s = 1) { const g = new THREE.Group(); place(cyl(.12, .17, .16, M(C.gold, .25, .5), 20), 0, .08, 0, g); place(sph(.1, M(C.gold, .12, .6)), 0, .02, 0, g); g.scale.setScalar(s); return g; }
function feetBox(s = 1) { const g = new THREE.Group(); place(box(.8, .5, .3, C.ink, .05), 0, 0, 0, g); const l = label('MARBLE FEET', .72, .22, { bg: GOLD, rad: 8 }); place(l, 0, 0, .16, g); g.scale.setScalar(s); return g; }
function teacup(s = 1) { const g = cup(s); return g; }
function cup(s = 1) { const g = new THREE.Group(); place(cyl(.2, .15, .4, 0xfbf7ee, 20), 0, .2, 0, g); place(cyl(.19, .19, .02, TEA, 20), 0, .38, 0, g); const h = mesh(new THREE.TorusGeometry(.1, .03, 8, 16), M(0xfbf7ee, .4)); place(h, .22, .22, 0, g); g.scale.setScalar(s); return g; }
function book(c, s = 1) { const g = new THREE.Group(); place(box(.6, .14, .44, c, .02), 0, 0, 0, g); place(box(.56, .1, .42, 0xfbf7ee, .01), .03, 0, 0, g); g.scale.setScalar(s); return g; }
function coaster(s = 1) { return cyl(.22, .22, .05, 0x2fa4a8, 20); }
function corkS(s = 1) { const c = cyl(.08, .08, .26, CORK, 12); c.rotation.z = Math.PI / 2; return c; }
function drips(w, n, color) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 8, 6), M(color, .3), n); m.frustumCulled = false; w.scene.add(m); return m; }
function bunting(w, x0, x1, y, z) { const n = Math.round((x1 - x0) / .6); const cs = [0xe4572e, 0xf5b700, 0x2e86ff, 0x2fa36b, 0x7b5fc7]; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.22, .45, 3), M(cs[i % 5], .6)); t.rotation.x = Math.PI; place(t, x0 + i * .6, y - Math.sin(i / (n - 1) * Math.PI) * .5, z, w.scene); } }
function apron(p, c = 0xfbf7ee) { const a = box(.86, 1.0, .06, M(c, .6), .05); place(a, 0, 1.45, .56, p.children[0]); return a; }
const WAITER = { top: 0x14213d, pant: 0x23232b, skin: 0xf3d2b3, hair: 0x8b5a2b, style: 'short', shoe: 0x14213d, sockL: 0x14213d, sockR: 0x14213d };
function waiter() { const p = person(WAITER); apron(p); return p; }
function robotTable() {
  const g = ctable({ c: 0xc9ced8, leg: 0x8d99ae, w: 2.2 }); const em = new THREE.MeshBasicMaterial({ color: 0x37c6ff, toneMapped: false });
  g.userData.legs.forEach(l => { const mo = box(.32, .4, .32, C.ink, .05); place(mo, l.position.x, .35, l.position.z, g.userData.tl); place(mesh(new THREE.SphereGeometry(.07, 8, 6), em), l.position.x, .45, l.position.z + .17, g.userData.tl); });
  const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.2, .71, g.userData.tl);
  g.userData.bad = k => em.color.set(k ? 0xff3b30 : 0x37c6ff); return g;
}
const SHOP = ['', '', '', 'NO WOBBLE', '', '', ''];
const CAFE = ['', '', 'CAFE', '', '', '', ''];
const ALL = ['ODD PAIRS', 'SPOT STOP', 'PLANT HOTEL', 'NO WOBBLE', 'SORRY CAKE', 'WRAP 7', 'UNTANGLED'];

function marbleScene(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? SHOP : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    const tb = ctable({ s: .75, feet: second }); place(tb, -3.3, 0, -1.4, w.scene); const pz = pizza(.8); place(pz, -.2, 1.55, 0, tb.userData.tl);
    const mb = marble(.4); w.scene.add(mb); const j = jar(40); place(j, 2.3, 0, -.6, w.scene); j.scale.setScalar(.95); const glow = new THREE.PointLight(C.gold, 0, 16); place(glow, 0, 5, 1, w.scene);
    return { w, update(t, d) {
      tickGutter(w, t); wob(tb, second ? 0 : shake(t, 1.2)); const hit = Math.min(d - .9, d * hitF), jarT = hit + .6;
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
// the cafe table wobbles; the pizza slides onto the floor
F.A = () => {
  const w = street({ ...SUN, signs: CAFE }); lift(w); const X = HX(2);
  const tb = ctable(); place(tb, X, 0, 1.6, w.scene); const pl = plate(); place(pl, -.2, 1.55, 0, tb.userData.tl);
  const pz = pizza(1); w.scene.add(pz);
  const m = MS(); place(m, X, 0, .3, w.scene);
  const wl = label('WOBBLE', 2.4, .7, { bg: RED, fg: '#fff' }); place(wl, X - 1.0, 4.6, .6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const sp = d * .45; const k = t < sp + .5 ? 1.3 : .4; const a = shake(t, k, 17); wob(tb, a); stampIn(wl, t, d * .12, .9);
    // slice: rides the plate, then slides off the right edge and drops
    const f = prog(t, sp, sp + .45), T = t - sp - .45; let x = X - .2 + f * f * 1.6, y = 1.62 + a * (x - X), rz = a, rx = -Math.PI * 0;
    if (T > 0) { x = X + 1.4 + T * 1.2; y = Math.max(.1, 1.62 - 9 * T * T); rz = -Math.min(1.4, T * 6); }
    pz.position.set(x, y, 1.6); pz.rotation.set(rx, 0, rz);
    const sh = t > sp + .5;
    m.pose({ mood: sh ? 'shock' : 'happy', armL: [.9, .2], armR: sh ? [2.2, .5] : [.9, .2], head: [sh ? .3 : 0, sh ? .3 : .15, 0], look: sh ? [.6, -1] : [0, -.6], blink: blinkAt(t), lift: sh && t < sp + .8 ? .1 : 0 });
    camTo(w, [X + .4, 6.4, 13.6], [X + .4, 6.0, 12.6], [X + .4, 2.0, .6], [X + .4, 2.0, .6], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .45 + .8, 'SPLAT!', 1520, RED, 140); } };
};

// coin rain: tables, pizza, wedges, gold marbles
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, 1.2], [3.8, .4], [-1.8, -2.6], [2.4, -2.8], [-4.6, -1.4], [5, -1.6]].forEach(([x, z], i) => { const tb = ctable({ s: .8, feet: true }); place(tb, x, 0, z, w.scene); tb.rotation.y = (i - 2.5) * .3; });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 3 === 0 ? pizza(1.2) : i % 3 === 1 ? wedge(CORK, 2.2) : foot(2.2); w.scene.add(q); return q; });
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

// napkin under the leg: now it wobbles the other way
F.B = () => {
  const w = street({ ...SUN, signs: CAFE }); lift(w); const X = HX(2);
  const tb = ctable(); place(tb, X, 0, 1.6, w.scene); const pl = plate(); place(pl, 0, 1.55, 0, tb.userData.tl);
  const nk = box(.36, .08, .36, 0xfbf7ee, .02, .9); place(nk, -.95, .04, .55, tb.userData.tl);
  const m = MS(); place(m, X - 1.2, 0, .6, w.scene); m.rotation.y = .5;
  const l1 = label('NAPKIN', 1.6, .5, { bg: CREAM }), l2 = label('OTHER WAY!', 2.4, .6, { bg: RED, fg: '#fff' }); place(l1, X - .6, .7, 2.8, w.scene); place(l2, X + .5, 3.9, 1.8, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const b = d * .45; stampIn(l1, t, d * .05, .85); stampIn(l2, t, b, .85); nk.visible = t > d * .2;
    wob(tb, t < d * .2 ? shake(t, 1.2, 17) : t < b ? 0 : .07 + Math.abs(Math.sin(t * 16)) * .05);
    m.pose({ mood: t > b ? 'shock' : 'idea', armL: [.3, .2], armR: t < b ? [1.2, -.2] : [.4, .2], lean: t < b ? .35 : 0, head: [.2, t < b ? .3 : 0, 0], look: [.4, -.6], blink: blinkAt(t) });
    camTo(w, [X - .3, 3.6, 14.5], [X - .2, 3.5, 13.6], [X - .3, 2.2, 1.2], [X - .2, 2.3, 1.2], eio(t / d)); } };
};

// three more tables: all wobble
F.C = () => {
  const w = street({ ...SUN, signs: CAFE }); lift(w); const X = HX(2);
  const tbs = [-2.8, 0, 2.8].map(dx => { const tb = ctable({ s: .8 }); place(tb, X + dx, 0, 1.0, w.scene); const c = cup(.8); place(c, .3, 1.53, 0, tb.userData.tl); return tb; });
  const ls = [0, 1, 2].map(i => { const l = label('WOBBLE', 1.9, .55, { bg: RED, fg: '#fff' }); place(l, X - 2.8 + i * 2.8, 2.6, 1.6, w.scene); return l; });
  const m = MS(); w.scene.add(m);
  return { w, update(t, d) { tickGutter(w, t * .3);
    const q = clamp(t / (d * .8)) * 2.99, i = Math.floor(q); m.position.set(X - 2.8 + q * 2.8 - .6, 0, 2.6);
    tbs.forEach((tb, k) => wob(tb, k <= i ? shake(t + k, 1.3, 17) : 0)); ls.forEach((l, k) => stampIn(l, t, k * d * .27 + .15, .85));
    m.pose({ walk: t < d * .8 ? t * 10 : undefined, mood: t > d * .6 ? 'sad' : 'stare', armL: [.3, .2], armR: [.3, .2], head: [0, .2, 0], look: [0, -1], blink: blinkAt(t) });
    const cx = m.position.x + .5; camTo(w, [cx, 4.0, 15.5], [cx, 4.0, 15.5], [cx, 2.4, 0], [cx, 2.4, 0], 0); },
    overlay(g, t, d) { stamp2d(g, t, d * .75, '4 / 4', 440, RED, 120); } };
};

// the cafe still charges him $12
F.D = () => {
  const w = street({ ...DUSK, signs: CAFE }); lift(w); doorLight(w, HX(2)); const X = HX(2);
  const tb = ctable(); place(tb, X, 0, .6, w.scene); const pz = pizza(1); place(pz, X + 2.2, .08, 1.4, w.scene); pz.rotation.z = Math.PI;
  const wt = waiter(); place(wt, X + 1.6, 0, -.4, w.scene); wt.rotation.y = -.5; const bill = label('BILL $12', 1.3, .9, { bg: CREAM, rad: 10 }); hold(wt, bill, 1.6, 1.0);
  const m = MS(); place(m, X - 1.3, 0, 1.2, w.scene); m.rotation.y = .5;
  return { w, update(t, d) { tickGutter(w, t * .3); wob(tb, shake(t, .6, 17)); wt.pose({ mood: 'smug', armL: [.3, .1], armR: [1.4, .1], head: [-.3, 0, 0] });
    m.pose({ mood: 'sad', armL: [.3, .2], armR: [.3, .2], head: [.3, .2, 0], look: [.5, 0], blink: blinkAt(t) });
    camTo(w, [X + .1, 3.9, 14.5], [X + .1, 3.7, 13.5], [X + .1, 2.8, 0], [X + .1, 2.8, 0], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, '-$12', 1520, RED, 150); } };
};

// bakery: a lady's tea spills
F.E = () => {
  const w = street({ ...SUN, signs: ['', '', '', '', 'BAKERY', '', ''] }); lift(w); const X = HX(4);
  const tb = ctable({ s: .85 }); place(tb, X, 0, 1.2, w.scene); const c = cup(.9); place(c, .2, 1.53, 0, tb.userData.tl);
  const p = townsperson(5, { top: 0xc9c4ee }); place(p, X + .9, 0, .2, w.scene); p.rotation.y = -.4;
  const dr = drips(w, 10, TEA); const kl = label('WOBBLE!', 2.4, .7, { bg: RED, fg: '#fff' }); place(kl, X, 4.8, 1.0, w.scene);
  const m = MS(); place(m, X - 2.4, 0, 2.4, w.scene); m.rotation.y = .7;
  return { w, update(t, d) { tickGutter(w, t * .5); const a = d * .35; wob(tb, t > a - .3 ? shake(t, 1.5, 18) : 0); stampIn(kl, t, a + .1);
    c.rotation.z = lerp(0, -1.5, eo(prog(t, a, a + .25))); c.position.x = .2 + prog(t, a, a + .25) * .3;
    for (let i = 0; i < 10; i++) { const q = clamp((t - a - .1 - i * .04) / .45); setI(dr, i, X + .7 + (i % 3) * .1 + q * .3, q > 0 && q < 1 ? 1.4 - q * q * 1.3 : -5, 1.2 + (i % 2) * .15); } doneI(dr);
    p.pose({ mood: t > a ? 'shock' : 'happy', armL: t > a ? [2.3, .4] : [.9, .1], armR: t > a ? [2.3, .4] : [.9, .1], head: [0, t > a ? .3 : 0, 0], look: t > a ? [0, -1] : [0, 0] });
    m.pose({ mood: 'stare', head: [.3, 0, 0], look: [.6, 0], blink: blinkAt(t), ...crossed });
    camTo(w, [X - .8, 3.9, 15.5], [X - .8, 3.8, 14.4], [X - .8, 2.5, .3], [X - .8, 2.5, .3], t / d); } };
};

// the whole street: cafes, desks, chess tables, all wobbling
F.E2 = () => {
  const w = street({ ...SUN, sh: 30 });
  const P = [[-2.6, .8], [2.6, .8], [-1.4, -1.2], [1.4, -1.2], [0, -2.6]], LY = [2.4, 2.4, 2.9, 2.9, 3.4];
  const TX = ['CAFE', 'DESK', 'CHESS', 'CAFE', 'DESK'];
  const ns = P.map(([x, z], i) => { const tb = ctable({ s: .7, board: TX[i] === 'CHESS', c: TX[i] === 'DESK' ? 0xf7e2a0 : WOOD }); place(tb, x, 0, z + .9, w.scene); if (TX[i] !== 'CHESS') { const c = cup(.7); place(c, .3, 1.53, 0, tb.userData.tl); }
    const p = townsperson(i + 3); place(p, x, 0, z, w.scene); const l = label(TX[i], 1.8, .5, { bg: RED, fg: '#fff' }); place(l, x, LY[i], z + 1.8, w.scene); return { p, l, tb }; });
  const m = MS(); place(m, 0, 0, 3.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5);
    ns.forEach((n, i) => { const a = .05 + [2, 1, 0, 3, 4][i] * d * .12; stampIn(n.l, t, a, .9); wob(n.tb, t > a ? shake(t + i, 1.4, 16 + i) : 0); n.p.pose({ mood: t > a ? 'sad' : 'neutral', armL: [.9, .3], armR: [.9, .3], head: [0, .3, 0], look: [0, -1] }); });
    m.pose({ mood: 'shock', head: [Math.sin(t * 2.4) * .45, -.1, 0], armL: [.2, .25], armR: [.2, .25] });
    camTo(w, [0, 4.4, 16], [0, 5.4, 20], [0, 2.6, 0], [0, 3.0, -.5], eio(t / d)); } };
};

// every floor is crooked, nobody fixes the table
F.G = () => {
  const w = street(SUN);
  const ps = [0, 1, 2, 3].map(i => { const tb = ctable({ s: .7 }); const x = [-4.2, -2.1, 2.1, 4.2][i], z = [.6, -.6, -.6, .6][i]; place(tb, x, 0, z + .9, w.scene); const p = townsperson(i + 6); place(p, x, 0, z, w.scene); return { p, tb }; });
  const m = MS(); place(m, 0, 0, 2.4, w.scene);
  const a = label('CROOKED FLOORS', 4.0, .72, { bg: GOLD }), b = label('NOBODY FIXES IT', 4.0, .72, { bg: RED, fg: '#fff' }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .5);
    ps.forEach((q, i) => { wob(q.tb, shake(t + i * .7, 1.2, 15)); q.p.pose({ mood: 'neutral', armL: [.4, .6], armR: [.4, .6], head: [0, 0, Math.sin(t * 2 + i) * .15], lift: i % 2 ? .05 : 0 }); });
    m.pose({ mood: t > d * .65 ? 'idea' : 'stare', armR: t > d * .65 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19], [0, 4.4, 17.8], [0, 3.7, 0], [0, 3.8, 0], eio(t / d)); } };
};

// No Wobble opens
F.H = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const sg = w.houses[3].userData.sign;
  const bench = ctable({ c: 0x8a5a35 }); place(bench, .4, 0, .4, w.scene); const m = MS(); place(m, .4, 0, -.9, w.scene);
  const wg = [0, 1, 2, 3, 4].map(i => { const q = wedge(CORK, 1.1); place(q, -.6 + i * .5, 1.52, .1 + (i % 2) * .3, w.scene); return q; });
  const ct = ctable({ s: .75 }); place(ct, 3.6, 0, 1.2, w.scene); const wd = wedge(CORK, .9); place(wd, 3.6 - .95 * .75 + .05, .05, 1.2 + .45 * .75, w.scene);
  const pr = label('$2 / TABLE', 3.0, .8, { bg: GOLD }); place(pr, .4, 1.0, 1.15, w.scene); pr.rotation.z = -.04;
  const tag = label('1 MINUTE', 3.0, .8, { bg: PINK }); place(tag, .4, 6.0, -1.0, w.scene);
  const p = townsperson(2); place(p, 5.2, 0, .6, w.scene); p.rotation.y = -1.0;
  return { w, update(t, d) {
    tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .3); stampIn(pr, t, d * .82);
    wg.forEach((s, i) => popIn(s, t, d * (.3 + i * .06), 1.1)); const fx = d * .55; wd.visible = t > fx; wob(ct, t < fx ? shake(t, 1.3, 17) : 0);
    p.pose({ mood: t > fx ? 'happy' : 'stare', armL: t > fx ? [2.3, .4] : [.4, .1], armR: t > fx ? [2.3, .4] : [.4, .1] });
    m.pose({ mood: 'happy', armL: [1.3 + Math.sin(t * 10) * .15, .2], armR: [1.3 + Math.cos(t * 10) * .15, .2], head: t < d * .1 ? [0, -.28, 0] : [0, .05, 0], look: t < d * .1 ? [0, 1] : [0, -.2], blink: blinkAt(t) });
    camTo(w, [1.2, 4.3, 17.5], [1.2, 4.6, 18.5], [1.2, 3.4, -.5], [1.2, 3.6, -.5], eio(t / d));
  } };
};

// 3,000 tables, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 60, rows = 50, n = cols * rows;
  const tp = new THREE.InstancedMesh(new THREE.CylinderGeometry(.36, .36, .06, 16), new THREE.MeshStandardMaterial({ roughness: .6, color: 0xffffff }), n); tp.castShadow = true; tp.frustumCulled = false; w.scene.add(tp);
  const lg = new THREE.InstancedMesh(new THREE.CylinderGeometry(.05, .05, .6, 6), M(LEG, .6), n); lg.frustumCulled = false; w.scene.add(lg);
  const ft = new THREE.InstancedMesh(new THREE.SphereGeometry(.08, 8, 6), M(C.gold, .2, .5), n); ft.frustumCulled = false; w.scene.add(ft);
  const TC = [0xc98f55, 0xf7e2a0, 0xa7d8c9, 0xf2a9a0, 0x5aa9e6, 0xfbf7ee], col = new THREE.Color(); for (let i = 0; i < n; i++) tp.setColorAt(i, col.set(TC[i % 6])); tp.instanceColor.needsUpdate = true;
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-29.5 + c, -44 + r * .95]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 TABLES', 3.6, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(tp, i, x, .62 * s, z, s); setI(lg, i, x, .3 * s, z, s); setI(ft, i, x, .04, z, f > 0 ? 1 : .0001); }); doneI(tp); doneI(lg); doneI(ft);
    cnt.userData.set((Math.round(Math.min(3000, k) / 10) * 10).toLocaleString('en-US') + ' TABLES'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the chess championship
F.J = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); bunting(w, -7, 7, 6.6, .3);
  const bn = label('CHESS CHAMPIONSHIP', 4.8, .9, { bg: GOLD }); place(bn, 0, 7.0, .8, w.scene);
  const tbs = [[-4.2, .6], [4.2, .6], [-4.2, 3.2], [4.2, 3.2]].map(([x, z]) => { const tb = ctable({ s: .75, board: true }); place(tb, x, 0, z, w.scene); return tb; });
  const ps = [0, 1, 2, 3].map(i => { const p = townsperson(i + 1); place(p, [-5.6, 5.6, -5.6, 5.6][i], 0, [.6, .6, 3.2, 3.2][i], w.scene); p.rotation.y = [1.2, -1.2, 1.2, -1.2][i]; return p; });
  const m = MS(); place(m, 0, 0, 1.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(bn, t, d * .1, .9);
    ps.forEach((p, i) => p.pose({ mood: 'happy', armL: [.9, .2], armR: [.9, .2], head: [0, .25, 0], look: [0, -1] }));
    m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 6)) * .08, blink: blinkAt(t) });
    camTo(w, [0, 4.4, 17], [0, 4.4, 15.8], [0, 3.5, 0], [0, 3.5, 0], t / d); } };
};

// the night before: a storm washes every wedge away, 200 tables wobble
F.J2 = () => {
  const w = street({ ...NIGHT, signs: SHOP, sh: 30 }); lift(w); doorLight(w, 0, 14);
  const tbs = []; for (let i = 0; i < 10; i++) { const tb = ctable({ s: .6, board: true }); place(tb, -6.4 + (i % 5) * 3.2, 0, i < 5 ? -.2 : 2.6, w.scene); tbs.push(tb); }
  const r = rand(9), nr = 220; const rain = new THREE.InstancedMesh(new THREE.BoxGeometry(.03, .5, .03), new THREE.MeshBasicMaterial({ color: 0x9fc4ff, transparent: true, opacity: .6 }), nr); rain.frustumCulled = false; w.scene.add(rain);
  const RD = []; for (let i = 0; i < nr; i++) RD.push([(r() - .5) * 20, r() * 10, (r() - .5) * 8 + 2, 8 + r() * 4]);
  const nw = 30; const wg = new THREE.InstancedMesh(new THREE.BoxGeometry(.4, .14, .3), M(CORK, .8), nw); wg.frustumCulled = false; wg.castShadow = true; w.scene.add(wg);
  const WD = []; for (let i = 0; i < nw; i++) WD.push([-6.4 + (i % 10) * 1.4, i % 2 ? -.2 : 2.6, r() * .5, 4 + r() * 6, 1 + r() * 2]);
  const m = MS(); place(m, -.6, 0, 4.4, w.scene); m.rotation.y = .3;
  const cn = label('200 TABLES', 3.0, .8, { bg: CREAM }); place(cn, 0, 6.8, 0, w.scene);
  return { w, update(t, d) { const s0 = d * .1;
    RD.forEach((p, i) => setI(rain, i, p[0] - (t * 2) % 1, ((p[1] - t * p[3]) % 10 + 10) % 10, p[2])); doneI(rain);
    WD.forEach((p, i) => { const T = t - s0 - p[2] * d * .4; const x = T > 0 ? p[0] + T * p[3] : p[0], y = T > 0 ? .08 + Math.max(0, Math.sin(Math.min(T * 3, Math.PI)) * p[4]) : .08; setI(wg, i, x, y, p[1] + .5, 1, T > 0 ? T * 8 : 0, T > 0 ? T * 5 : 0); }); doneI(wg);
    tbs.forEach((tb, i) => wob(tb, t > s0 + .3 + i * .05 ? shake(t + i, 1.4, 16 + i % 3) : 0)); popIn(cn, t, d * .55);
    m.pose({ mood: 'shock', armL: [2.5, .4], armR: [2.5, .4], head: [.2, -.1, 0], lift: Math.abs(Math.sin(t * 8)) * .06 });
    camTo(w, [0, 5.4, 21], [0, 5.8, 23], [0, 3.0, 0], [0, 3.2, 0], t / d, t > s0 && t < s0 + .5 ? .05 : 0, t); },
    overlay(g, t, d) { const fl = (Math.sin(t * 3.1) > .97 || (t > d * .1 && t < d * .1 + .08)) ? .35 : 0; if (fl) { g.fillStyle = `rgba(220,235,255,${fl})`; g.fillRect(0, 0, W, H); } stamp2d(g, t, d * .7, 'WOBBLING', 1520, RED, 120); } };
};

// knock on every door: neighbours bring corks, coasters, old books
F.K = () => {
  const w = street({ ...DAWN, signs: SHOP }); lift(w);
  const tbs = [-4.8, -1.6, 1.6, 4.8].map(x => { const tb = ctable({ s: .6, board: true }); place(tb, x, 0, -.8, w.scene); return tb; });
  const ITEMS = [() => corkS(), () => coaster(), () => book(0x2e86ff, .9), () => corkS(), () => book(0xe4572e, .9), () => coaster()];
  const ks = []; for (let i = 0; i < 6; i++) { const p = townsperson(i + 1); const it = ITEMS[i](); it.scale.multiplyScalar(1.6); hold(p, it, 1.6, .9); w.scene.add(p); ks.push({ p, sx: [-12, 12, -14, 14, -16, 16][i], ex: [-4.8, 4.8, -1.6, 1.6, -3.2, 3.2][i] }); }
  const m = MS(); place(m, 0, 0, 2.8, w.scene);
  const tl = label('EVERY DOOR', 3.2, .8, { bg: GOLD }); place(tl, 0, 6.3, -.5, w.scene);
  const it = ['CORKS', 'COASTERS', 'OLD BOOKS'].map((s, i) => { const l = label(s, 2.3, .6, { bg: CREAM }); place(l, -2.6 + i * 2.6, 5.3, -.2, w.scene); return l; });
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(tl, t, d * .05); it.forEach((l, i) => stampIn(l, t, d * (.55 + i * .1), .9));
    tbs.forEach((tb, i) => wob(tb, shake(t + i, .9, 16) * (1 - prog(t, d * .6, d * .9))));
    ks.forEach((k, i) => { const q = eio(prog(t, d * .1 + i * d * .04, d * .55 + i * d * .04)); k.p.position.set(lerp(k.sx, k.ex, q), 0, .6); k.p.rotation.y = q < 1 ? (k.sx < 0 ? 1.3 : -1.3) : 0; k.p.pose({ walk: q < 1 ? t * 12 + i : undefined, mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); });
    m.pose({ mood: 'idea', armL: [2.4, .3], armR: [.3, .2], head: [Math.sin(t * 2) * .3, -.05, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.2, 20], [0, 4.2, 18.5], [0, 2.6, -.5], [0, 2.6, -.5], eio(t / d)); } };
};

// morning: every table stands still
F.K2 = () => {
  const w = street({ ...DAWN, signs: SHOP }); lift(w);
  const tbs = []; for (let i = 0; i < 10; i++) { const tb = ctable({ s: .6, board: true }); place(tb, -6.4 + (i % 5) * 3.2, 0, i < 5 ? -.4 : 2.0, w.scene); tbs.push(tb); }
  const m = MS(); place(m, 0, 0, 3.6, w.scene); const ok = label('ALL STILL', 3.0, .75, { bg: GREEN, fg: '#fff' }); place(ok, 0, 6.2, 0, w.scene);
  const ck = label('MORNING', 2.4, .6, { bg: CREAM }); place(ck, -2.6, 7.1, 0, w.scene);
  return { w, update(t, d) { tickGutter(w, t); popIn(ck, t, .03); tbs.forEach((tb, i) => wob(tb, shake(t + i, .5) * (1 - prog(t, i * d * .05, i * d * .05 + .2)))); stampIn(ok, t, d * .6);
    m.pose({ mood: t > d * .6 ? 'happy' : 'smug', armL: t > d * .6 ? [2.4, .5] : [.3, .2], armR: t > d * .6 ? [2.4, .5] : [.3, .2], head: [0, -.05, 0], lift: t > d * .6 ? Math.abs(Math.sin(t * 7)) * .12 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 19], [0, 4.8, 21], [0, 3.2, -.5], [0, 3.4, -.5], t / d); } };
};

// Marble Feet: a table on a slope levels itself
F.M = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w);
  const tb = ctable({ s: .8 }); place(tb, .75, 0, 1.4, w.scene); const pz = pizza(.8); place(pz, 0, 1.56, 0, tb.userData.tl);
  const ft = tb.userData.legs.map(l => { const f = foot(1.1); place(f, l.position.x, 0, l.position.z, tb.userData.tl); return f; });
  const m = MS(); place(m, -1.25, 0, .5, w.scene); m.rotation.y = .6; const fh = foot(2.2); hold(m, fh, 1.6, 1.0);
  const shine = new THREE.PointLight(0xffd36b, 0, 6); place(shine, .75, 1.0, 3.0, w.scene);
  const tl = label('MARBLE FEET', 3.2, .8, { bg: GOLD }); place(tl, .5, 4.9, 0, w.scene); w.houses[3].userData.sign.visible = false;
  return { w, update(t, d) { tickGutter(w, t * .6); const sw = d * .4; stampIn(tl, t, .08);
    ft.forEach((f, i) => popIn(f, t, sw + i * .06, 1.1)); fh.visible = t < sw;
    wob(tb, t < sw ? shake(t, 1.4, 17) : .06 * (1 - eo(prog(t, sw + .2, sw + .6))));
    shine.intensity = t > sw ? 14 * Math.exp(-(t - sw) * 2) + 3 : 0;
    m.pose({ mood: t > sw ? 'smug' : 'idea', armL: [.3, .2], armR: t < sw ? [1.35, .1] : [.3, .2], head: [.3, -.05, 0], look: [.5, -.3], blink: blinkAt(t) });
    camTo(w, [-.1, 6.0, 13.0], [-.1, 5.7, 12.2], [-.1, 1.7, .6], [-.1, 1.7, .6], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .72, 'LEVEL', 1520, GREEN, 130); } };
};

F.M2 = () => {
  const w = street({ signs: SHOP, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$2', 2.2, 1.1, { bg: CREAM }), b = label('$10', 2.6, 1.3, { bg: GOLD }), fr = label('A SET', 3.0, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = feetBox(1); hold(p, s, 1.5, .85); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => s.rotation.y = Math.sin(t * 3 + i) * .3); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot table
F.N = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); const X = HX(4); const rb = robot(); place(rb, X - 1.8, 0, -.8, w.scene); rb.scale.setScalar(1.2);
  const rt = robotTable(); place(rt, X + 1.2, 0, .4, w.scene);
  const m = MS(); place(m, X - 3.1, 0, 2.4, w.scene); m.rotation.y = .9; const pr = label('ROBOT TABLE', 4.0, .8, { bg: RED, fg: '#fff' }); place(pr, X - .4, 6.8, -1.0, w.scene);
  const ph = label('MOTOR LEGS', 2.8, .8, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X + 1.2, 3.2, 1.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t); rb.userData.arms.forEach((a, i) => a.rotation.x = -1.4 - Math.sin(t * 20 + i * 3) * .2);
    rt.userData.tl.position.y = Math.abs(Math.sin(t * 9)) * .04; stampIn(pr, t, d * .05); popIn(ph, t, d * .45);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - .8, 4.4, 18.5], [X - .8, 4.4, 17.3], [X - .8, 3.2, -.5], [X - .8, 3.2, -.5], t / d); } };
};

// the motors shake so hard the tables dance out the door
F.N2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w);
  const rts = [0, 1, 2, 3].map(i => { const r = robotTable(); r.scale.setScalar(.75); place(r, -3.3 + i * 2.2, 0, .2 + (i % 2) * 1.4, w.scene); return r; });
  const cups = rts.map(r => { const c = cup(.8); place(c, 0, 1.53, 0, r.userData.tl); return c; });
  const ps = [0, 1].map(i => { const p = townsperson(i + 5); place(p, [-3.4, 3.6][i], 0, 3.6, w.scene); p.rotation.y = [.5, -.5][i]; return p; });
  return { w, update(t, d) { tickGutter(w, t); const b = d * .2;
    rts.forEach((r, i) => { const on = t > b; r.userData.bad(on); const T = Math.max(0, t - b - i * .08); const hop = on ? Math.abs(Math.sin(t * 14 + i)) * .5 : 0;
      r.position.set(-3.3 + i * 2.2 + T * T * 2.2, hop, .2 + (i % 2) * 1.4); r.rotation.y = on ? Math.sin(t * 8 + i) * .5 : 0; wob(r, on ? Math.sin(t * 22 + i) * .15 : 0);
      cups[i].visible = T < .4; });
    ps.forEach((p, i) => p.pose({ mood: t > b ? 'shock' : 'neutral', armL: t > b ? [2.5, .4] : [.2, .1], armR: t > b ? [2.5, .4] : [.2, .1], lift: t > b ? Math.abs(Math.sin(t * 8 + i)) * .08 : 0 }));
    camTo(w, [-.5, 4.0, 15.5], [1.5, 4.2, 17], [-.5, 2.4, .5], [1.5, 2.5, .5], t / d, t > b && t < b + .4 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, 'DANCING', 1520, RED, 130); } };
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
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 16; for (let i = 0; i < n; i++) { const p = townsperson(i + 2); place(p, 2 + i * 1.55, 0, -.9, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.4, .1], armR: [.4, .1], head: [0, 0, 0] }); }
  const wl = label('WAITING LIST: 10,000 CAFES', 6.4, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// last week: back to the first cafe (R); same table, same pizza (S); it doesn't move an inch (S2)
function home(final) {
  return () => {
    const w = street({ ...SUN, signs: ['', '', 'CAFE', '', '', '', ''] }); lift(w); const X = HX(2);
    const tb = ctable({ feet: true }); place(tb, X, 0, 1.6, w.scene); const pl = plate(); place(pl, -.2, 1.55, 0, tb.userData.tl); const pz = pizza(1); place(pz, -.2, 1.62, 0, tb.userData.tl);
    const wt = waiter(); place(wt, X + 2.0, 0, .2, w.scene); wt.rotation.y = -.6;
    const m = MS(); w.scene.add(m);
    const dt = label('LAST WEEK', 2.4, .65, { bg: CREAM }); place(dt, X, 5.9, 0, w.scene);
    let sw = 1;
    return { w, update(t, d, P) { tickGutter(w, t * .4);
      if (!final) { popIn(dt, t, .05); const q = eio(prog(t, 0, d * .7)); m.position.set(lerp(X - 7, X, q), 0, .3); m.rotation.y = q < 1 ? 1.4 : 0;
        m.pose({ walk: q < 1 ? t * 10 : undefined, mood: 'happy', armL: [.3, .2], armR: [.3, .2], blink: blinkAt(t) });
        wt.pose({ mood: 'happy', armL: [.3, .1], armR: [.3, .1], head: [-.4, 0, 0] });
        camTo(w, [X - 1.5, 3.9, 15.5], [X, 3.8, 14.2], [X - 1.5, 2.8, 0], [X, 2.8, 0], eio(t / d)); }
      else { dt.visible = false; sw = P ? P('S2', 0) : d * .55; m.position.set(X, 0, .3); m.rotation.y = 0; const still = t > sw;
        m.pose({ mood: still ? 'happy' : 'stare', armL: still ? [2.3, .4] : [.9, .2], armR: still ? [2.3, .4] : [1.2, .2], head: [0, still ? -.05 : .3, 0], look: still ? [0, 0] : [0, -1], blink: blinkAt(t), lift: still ? Math.abs(Math.sin((t - sw) * 6)) * .1 : 0 });
        wt.pose({ mood: still ? 'happy' : 'neutral', armL: still ? [2.3, .4] : [.3, .1], armR: [.3, .1], head: [-.4, 0, 0] });
        camTo(w, [X + .2, 3.3, 10.5], [X + .2, 3.2, 9.5], [X + .2, 2.2, 1.0], [X + .2, 2.2, 1.0], eio(t / d)); } },
      overlay(g, t, d) { if (final) { if (t < sw) { stamp2d(g, t, .05, 'SAME TABLE', 420, INK, 90); stamp2d(g, t, Math.min(sw - .3, .65), 'SAME PIZZA', 600, RED, 90); } sticky(g, t, sw + .05, ['NOT ONE', 'INCH'], 700, 'NO WOBBLE'); } } };
  };
}
F.R = home(false); F.S = home(true);

F.Z = recap(['WOBBLY CAFE TABLE', 'TABLES FIXED, $2', '$1,000,000'], ALL);
