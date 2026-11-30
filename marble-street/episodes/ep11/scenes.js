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
const SHOP = ['', '', '', 'BUILT RIGHT', '', '', ''];
const ALL = ['ODD PAIRS', 'STANDING ROOM', 'PLANT HOTEL', 'BUILT RIGHT', 'SORRY CAKE', 'PEDAL POWER', 'UNTANGLED'];
const crossed = { armL: [1.25, -.32], armR: [1.25, -.32] };
const carry = { armL: [1.35, .1], armR: [1.35, .1] };
const DUSK = { bg: 0x34477d, sun: 1.25, env: .62 };
const NIGHT = { bg: 0x1d2b4f, sun: .6, env: .36 };
const DAWN = { bg: 0xf9c98a, sun: 2.0, env: .8 };
const doorLight = (w, x = 0, i = 22) => { const l = new THREE.PointLight(0xffc47a, i, 14); place(l, x + 1.2, 4.6, -1.2, w.scene); return l; };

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
function marbleScene(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? SHOP : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    if (second) [-4.6, -2.6, 4.6].forEach((x, i) => { const e = shelf(.8, { books: 1, seed: i }); place(e, x, 0, -2.2, w.scene); });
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

// ---------- props: flat-pack furniture
const WOOD = 0xe2b47a, WOOD2 = 0xc98f55, CARD = 0xc49a6c, STEEL = 0xb9c0cc;
const BOOKC = [0xe4572e, 0x2e86ff, 0x2fa36b, 0xf5b700, 0x7b5fc7];
// a bookshelf made of parts. build(k): 0..1 parts slide in. crash(c): 0..1 everything falls flat.
export function shelf(s = 1, o = {}) {
  const g = new THREE.Group(); const Wd = 2.0, Hh = 3.2, Dd = .7, T = .12; const parts = [];
  const add = (w, h, d, x, y, z, c = WOOD) => { const b = box(w, h, d, c, .03, .6); g.add(b); parts.push({ b, p: [x, y, z] }); };
  add(Wd, Hh, .05, 0, Hh / 2, -Dd / 2 + .03, WOOD2); // back
  add(T, Hh, Dd, -Wd / 2 + T / 2, Hh / 2, 0); add(T, Hh, Dd, Wd / 2 - T / 2, Hh / 2, 0);
  [T / 2 + .05, 1.1, 2.15, Hh - T / 2].forEach(y => add(Wd - T * 2 + .02, T, Dd - .04, 0, y, .02));
  if (o.books) [[1.1, 5], [2.15, 4]].forEach(([y, n]) => { for (let i = 0; i < n; i++) { const b = box(.22, .7 + (i % 3) * .08, .5, BOOKC[(i + y * 3) % 5], .03); g.add(b); parts.push({ b, p: [-.6 + i * .28, y + T / 2 + .37 + (i % 3) * .04, .05], book: 1 }); } });
  const r = rand(o.seed ?? 4); parts.forEach((q, i) => { q.off = [(r() - .5) * 4, 2.5 + r() * 2, 1 + r() * 1.5]; q.fall = [(i % 2 ? 1 : -1) * (.6 + r() * 1.4), .08 + (i % 4) * .1, .4 + r() * 1.2, (r() - .5) * 2.6]; });
  const n = parts.length;
  g.userData = {
    parts, build(k) { parts.forEach((q, i) => { const f = eo(clamp(k * n - i)); q.b.visible = f > 0; q.b.position.set(q.p[0] + q.off[0] * (1 - f), q.p[1] + q.off[1] * (1 - f), q.p[2] + q.off[2] * (1 - f)); q.b.rotation.set(0, 0, (1 - f) * .8); }); },
    crash(c) { parts.forEach((q, i) => { const f = eio(clamp(c * 1.3 - (i % 3) * .1)); q.b.visible = true; const fl = q.fall; q.b.position.set(lerp(q.p[0], q.p[0] + fl[0], f), lerp(q.p[1], fl[1], f), lerp(q.p[2], fl[2], f)); q.b.rotation.set(0, fl[3] * f, (q.p[1] > .5 ? 1.5 : 0) * f * (fl[0] > 0 ? -1 : 1)); }); },
    wobble(t, a) { g.rotation.z = Math.sin(t * 14) * a; },
  };
  g.userData.build(o.k ?? 1); g.scale.setScalar(s); return g;
}
export function screw(s = 1) {
  const g = new THREE.Group(); const sm = M(STEEL, .25, .85);
  place(cyl(.05, .03, .55, sm, 12), 0, 0, 0, g); place(cyl(.13, .13, .06, sm, 20), 0, .3, 0, g);
  for (let i = 0; i < 5; i++) place(mesh(new THREE.TorusGeometry(.055, .012, 6, 14), sm), 0, -.2 + i * .09, 0, g).rotation.x = Math.PI / 2;
  g.scale.setScalar(s); return g;
}
function flatBox(txt = 'FLAT PACK', s = 1, c = CARD) {
  const g = new THREE.Group(); place(box(2.2, 1.5, .35, c, .04, .85), 0, .75, 0, g);
  place(box(2.22, .14, .36, 0xa77d50, .02), 0, 1.0, 0, g);
  if (txt) { const l = label(txt, 1.5, .42, { bg: CREAM, rad: 10 }); place(l, 0, .55, .19, g); }
  g.scale.setScalar(s); return g;
}
function allen(s = 1) { const g = new THREE.Group(); const m = M(0x2b2f3a, .3, .7); place(box(.09, .6, .09, m, .02), 0, 0, 0, g); place(box(.3, .09, .09, m, .02), .1, .28, 0, g); g.scale.setScalar(s); return g; }
function table(s = 1, o = {}) {
  const g = new THREE.Group(); place(box(2.2, .14, 1.2, WOOD, .03), 0, 1.4, 0, g); g.userData.legs = [];
  if (!o.noLegs) [[-.95, -.48], [.95, -.48], [-.95, .48], [.95, .48]].forEach(([x, z]) => g.userData.legs.push(place(box(.12, 1.35, .12, WOOD2, .03), x, .68, z, g)));
  g.scale.setScalar(s); return g;
}
function wardrobe(s = 1) {
  const g = new THREE.Group(); place(box(2.2, 4.0, 1.0, WOOD, .04), 0, 2.0, 0, g);
  const dl = box(1.0, 3.6, .08, WOOD2, .03), dr = box(1.0, 3.6, .08, WOOD2, .03); place(dl, -.53, 2.05, .52, g); place(dr, .53, 2.05, .52, g);
  g.userData = { dl, dr }; g.scale.setScalar(s); return g;
}
function book(c = 0xe4572e) { return box(.3, 1.0, .75, c, .04); }
// a paper picture guide: three little drawings, 1 2 3
function guideTex() {
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#fbf7ee'; g.beginPath(); g.roundRect(0, 0, 768, 512, 30); g.fill(); g.strokeStyle = '#14213d'; g.lineWidth = 10;
  g.font = '64px "Archivo Black"'; g.fillStyle = '#e4572e'; g.textAlign = 'center';
  [0, 1, 2].forEach(i => { const x = 128 + i * 256; g.fillText(String(i + 1), x, 100); g.strokeStyle = '#14213d'; g.lineWidth = 12;
    g.strokeRect(x - 60, 150, 20, 260); if (i > 0) g.strokeRect(x + 40, 150, 20, 260); if (i > 1) { [180, 280, 380].forEach(y => g.strokeRect(x - 40, y, 80, 12)); } else if (i === 1) g.strokeRect(x - 40, 380, 80, 12); });
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; return tx;
}
let GT = null;
function guide(s = 1) { GT = GT || guideTex(); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.0), new THREE.MeshStandardMaterial({ map: GT, roughness: .7, side: THREE.DoubleSide })); p.scale.setScalar(s); return p; }
const SUN = { bg: 0xbfe6ea };

// ================= SCENES
// six hours: Marlo on the sidewalk building one bookshelf
F.A = () => {
  const w = street(DUSK); doorLight(w); const sh = shelf(1, { k: 0 }); place(sh, 1.0, 0, .6, w.scene); sh.rotation.y = -.3;
  const m = MS(); place(m, -1.0, 0, 1.4, w.scene); m.rotation.y = .5; const ak = allen(1.2); hold(m, ak, 1.95, 1.0);
  const bx = flatBox('BOOKSHELF', .9); place(bx, -2.8, 0, -.4, w.scene); bx.rotation.set(0, .3, -.25);
  const ck = label('1 PM', 1.8, .7, { bg: CREAM }); place(ck, -1.15, 5.9, 0, w.scene);
  const hr = label('6 HOURS', 2.6, .75, { bg: RED, fg: '#fff' }); place(hr, 1.0, 5.0, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); popIn(ck, t, .04); ck.userData.set((1 + Math.min(6, Math.floor(prog(t, .2, d * .55) * 7))) + ' PM'); const b = d * .5; stampIn(hr, t, b);
    sh.userData.build(prog(t, 0, d * .9) * .75); ak.rotation.z = Math.sin(t * 12) * .5;
    m.pose({ mood: t > b ? 'sad' : 'stare', armL: [.3, .2], armR: [1.4 + Math.sin(t * 12) * .2, .1], head: [.35, .2, 0], look: [.6, -.4], blink: blinkAt(t) });
    camTo(w, [0, 3.7, 15], [0, 3.5, 13.6], [0, 2.9, 0], [0, 2.8, 0], eio(t / d)); } };
};

// coin rain: Marlo floats in a storm of boards, screws and gold marbles
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  const pn = 60, pl = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, .12, .45), M(WOOD, .6), pn); pl.frustumCulled = false; pl.castShadow = true; w.scene.add(pl);
  const PD = []; for (let i = 0; i < pn; i++) { const a = r() * 6.28, ra = 2.5 + r() * 6; PD.push([Math.cos(a) * ra, r() * 1.2 + .1, Math.sin(a) * ra - 1, r() * 6]); }
  for (let i = 0; i < pn; i++) setI(pl, i, PD[i][0], PD[i][1], PD[i][2], 1, 0, PD[i][3] * .1); doneI(pl);
  [[-3.6, 0, 1.2, .8], [3.8, 0, .4, .9], [-1.6, 0, -2.8, .8], [2.2, 0, -3, .85]].forEach(([x, y, z, s], i) => { const b = shelf(s, { books: 1, seed: i }); place(b, x, y, z, w.scene); b.rotation.y = (i - 1.5) * .3; });
  const sc = [0, 1, 2, 3, 4, 5].map(i => { const q = screw(1.4); w.scene.add(q); return q; });
  const m = MS(); place(m, 0, 3.7, 0, w.scene);
  const N = 46, ms = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 18, 12), M(C.gold, .14, .55), N); ms.castShadow = true; ms.frustumCulled = false; w.scene.add(ms);
  const Dd = []; for (let i = 0; i < N; i++) Dd.push({ x: (r() - .5) * 7, z: (r() - .5) * 3 - 1.5, o: r() * 1.5, sp: 6 + r() * 4 });
  return { w, update(t, d) {
    Dd.forEach((p, i) => { const y = 16 - ((t + p.o) % 2.2) * p.sp; setI(ms, i, p.x, y < .3 ? -9 : y, p.z); }); doneI(ms);
    sc.forEach((q, i) => { const a = t * 1.3 + i * 1.05; q.position.set(Math.cos(a) * 2.6, 6 + Math.sin(a * 1.4) * 1.3, Math.sin(a) * 1.4); q.rotation.set(t * 3 + i, t * 2, i); });
    m.pose({ mood: 'happy', armL: [2.4, .55 + Math.sin(t * 9) * .12], armR: [2.4, .55 - Math.sin(t * 9) * .12], lift: Math.abs(Math.sin(t * 7)) * .22, head: [0, -.08, 0] });
    camTo(w, [0, 6, 21], [0, 6.8, 16.5], [0, 6.2, 0], [0, 7.1, 0], eo(t / d));
  } };
};

// close-up: 40 screws, 12 boards, instructions with no words
F.B = () => {
  const w = street(DUSK); doorLight(w); const r = rand(11);
  const sn = 40, sm = new THREE.InstancedMesh(new THREE.CylinderGeometry(.05, .03, .5, 8), M(STEEL, .25, .85), sn); sm.frustumCulled = false; w.scene.add(sm);
  for (let i = 0; i < sn; i++) setI(sm, i, -2.4 + r() * 1.8, .12, 1.4 + r() * 1.6, 1, Math.PI / 2, r() * 3); doneI(sm);
  const bs = []; for (let i = 0; i < 12; i++) { const b = box(2.0 + (i % 3) * .3, .1, .5, i % 4 ? WOOD : WOOD2, .02); place(b, .3 + (i % 3) * .5, .1 + Math.floor(i / 3) * .12, 1.2 + (i % 2) * .6, w.scene); b.rotation.y = (r() - .5) * .6; bs.push(b); }
  const pg = label('?', .9, 1.2, { bg: '#fbf7ee', fg: '#e4572e', rad: 14 }); place(pg, 1.05, 2.3, 2.8, w.scene); pg.rotation.z = -.12;
  const l1 = label('40 SCREWS', 2.2, .6, { bg: GOLD }), l2 = label('12 BOARDS', 2.2, .6, { bg: PINK }); place(l1, -.7, 5.3, 1.6, w.scene); place(l2, .7, 4.6, 1.7, w.scene); l1.scale.setScalar(.85); l2.scale.setScalar(.85);
  const m = MS(); place(m, -.2, 0, -.3, w.scene);
  return { w, update(t, d) { const a = d * .04, b = d * .3, c = d * .58; stampIn(l1, t, a); stampIn(l2, t, b); popIn(pg, t, c);
    m.pose({ mood: t > c ? 'shock' : 'stare', armL: t > c ? [1.5, .3] : [.3, .2], armR: t > c ? [1.5, .3] : [.3, .2], head: [0, .25, 0], look: [0, -.4], blink: blinkAt(t) });
    camTo(w, [0, 3.9, 13.2], [0, 3.7, 12.4], [0, 2.7, 1.2], [0, 2.7, 1.2], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .66, 'NO WORDS', 1520, RED, 130); } };
};

// finished shelf, and one screw left over
F.C = () => {
  const w = street(DUSK); doorLight(w); const sh = shelf(1); place(sh, 1.0, 0, .6, w.scene); sh.rotation.y = -.3;
  const m = MS(); place(m, -1.1, 0, 1.4, w.scene); m.rotation.y = .3; const sc = screw(1.0); w.scene.add(sc);
  const gl = new THREE.PointLight(0xfff0b0, 0, 6); w.scene.add(gl);
  return { w, update(t, d) { tickGutter(w, t * .3); const b = d * .35; const on = t > b;
    sc.visible = on; sc.position.set(.45, 3.1 + Math.sin(t * 3) * .05, 2.6); sc.rotation.set(.3, t * 2, .5); sc.scale.setScalar(on ? back(prog(t, b, b + .35)) * 1.6 : .001);
    gl.position.set(.45, 3.1, 3.2); gl.intensity = on ? 18 : 0;
    m.pose({ mood: on ? 'shock' : 'happy', armR: on ? [1.5, .2] : [2.3, .4], armL: on ? [.3, .2] : [2.3, .4], head: [0, .05, 0], look: [.3, .2], lift: on ? Math.exp(-(t - b) * 6) * .2 : 0, blink: blinkAt(t) });
    camTo(w, [0, 3.6, 14.2], [0, 3.5, 13.4], [0, 2.6, 1.0], [0, 2.6, 1.0], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, '1 LEFT OVER', 420, RED, 104); } };
};

// one book: crash
F.D = () => {
  const w = street(DUSK); doorLight(w); const sh = shelf(1); place(sh, .7, 0, .6, w.scene); sh.rotation.y = -.25;
  const bk = book(0x2e86ff); w.scene.add(bk);
  const m = MS(); place(m, -1.4, 0, 1.6, w.scene); m.rotation.y = .4;
  return { w, update(t, d) { tickGutter(w, t * .3); const a = d * .12, c = d * .32;
    const q = eo(prog(t, a, c)); if (t < c + .05) { bk.position.set(lerp(-.6, .9, q), lerp(1.9, 2.3 + .5, q), lerp(2.2, 1.0, q)); bk.rotation.set(0, 0, 0); }
    const cr = prog(t, c + .05, c + .7); sh.userData.crash(cr); if (t > c + .05) { bk.position.set(.9 + cr * 1.2, lerp(2.8, .2, cr), 1.0 + cr); bk.rotation.set(0, 0, -cr * 1.5); }
    m.pose({ mood: t > c ? 'shock' : 'happy', armR: t < c ? [1.7, .2] : [2.5, .4], armL: t < c ? [.3, .2] : [2.5, .4], head: [.2, .05, 0], look: [.5, 0], lift: t > c ? Math.exp(-(t - c) * 5) * .25 : 0, blink: blinkAt(t) });
    camTo(w, [-.2, 3.9, 16.5], [-.2, 3.7, 15.6], [-.2, 2.6, .8], [-.2, 2.6, .8], t / d, t > c + .1 && t < c + .5 ? .05 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .36, 'CRASH', 420, RED, 140); stamp2d(g, t, d * .7, '-$80', 1520, RED, 150); } };
};

// neighbour stuck on a wardrobe
function stuck(w, x, k, o = {}) {
  const wd = wardrobe(o.s ?? .9); place(wd, x + 1.3, 0, o.z ?? -1.6, w.scene); wd.rotation.z = .08; wd.userData.dl.rotation.y = -.6;
  const p = townsperson(k + 3); place(p, x - .6, 0, (o.z ?? -1.6) + 1.0, w.scene); p.rotation.y = .5; const ak = allen(1.1); hold(p, ak, 1.75, .85);
  const bx = flatBox('', .7); place(bx, x - 2.0, 0, (o.z ?? -1.6) - .3, w.scene); bx.rotation.z = -.2;
  const l = label('STUCK', 1.8, .6, { bg: RED, fg: '#fff' }); place(l, x - .6, o.ly ?? 4.3, (o.z ?? -1.6) + 1.2, w.scene); return { p, ak, l, wd };
}
F.E = () => {
  const w = street(DUSK); doorLight(w, HX(4)); const nb = stuck(w, HX(4), 1);
  const m = MS(); place(m, HX(4) - 3.6, 0, 2.6, w.scene); m.rotation.y = .8;
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(nb.l, t, d * .45); nb.ak.rotation.z = Math.sin(t * 10) * .6; nb.wd.userData.dl.rotation.y = -.6 + Math.sin(t * 4) * .15;
    nb.p.pose({ mood: 'sad', armL: [.3, .2], armR: [1.5 + Math.sin(t * 10) * .2, .2], head: [-.3, .1, 0] });
    m.pose({ mood: 'stare', head: [.3, 0, 0], look: [.6, 0], blink: blinkAt(t), ...crossed });
    camTo(w, [HX(4) - 1.4, 3.9, 17], [HX(4) - 1.3, 3.8, 15.8], [HX(4) - 1.3, 2.6, -.5], [HX(4) - 1.3, 2.6, -.5], t / d); } };
};

// the whole street: boxes on every porch
F.E2 = () => {
  const w = street({ ...DUSK, sh: 30 }); const r = rand(5);
  [-3, -2, -1, 1, 2, 3].forEach((k, j) => { for (let i = 0; i < 3; i++) { const b = flatBox('', .75); place(b, k * 6.55 - 1.6 + i * .9, 0, -2.0 + (i % 2) * .4, w.scene); b.rotation.set(0, (r() - .5) * .5, (r() - .5) * .3); } });
  const P = [[-2.4, .8], [2.4, .8], [-1.4, -1.0], [1.4, -1.0], [0, -2.2]], LY = [3.9, 3.9, 5.0, 5.0, 6.1], LX = [-2.0, 2.0, -1.3, 1.3, 0];
  const ns = P.map(([x, z], i) => { const p = townsperson(i + 3); place(p, x, 0, z, w.scene); const b = i % 2 ? allen(1.1) : screw(.9); hold(p, b, 1.75, .85); const l = label('STUCK', 1.5, .5, { bg: RED, fg: '#fff' }); place(l, LX[i], LY[i], z + .2, w.scene); return { p, b, l }; });
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); ns.forEach((n, i) => { const a = .05 + [2, 1, 0, 3, 4][i] * d * .12; stampIn(n.l, t, a); n.p.pose({ mood: 'sad', armL: [.3, .2], armR: [1.5 + Math.sin(t * 10 + i) * .25, .2], head: [0, .2, 0] }); n.b.rotation.z = Math.sin(t * 9 + i) * .5; });
    m.pose({ mood: 'shock', head: [Math.sin(t * 2.4) * .45, -.1, 0], armL: [.2, .25], armR: [.2, .25] });
    camTo(w, [0, 4.2, 16], [0, 5.4, 21], [0, 3.0, 0], [0, 3.4, -.5], eio(t / d)); } };
};

// everyone loves new furniture, nobody wants to build it
F.G = () => {
  const w = street(DUSK); const bx = [0, 1, 2].map(i => { const b = flatBox(['SOFA', 'TABLE', 'BED'][i], .85); place(b, -2.2 + i * 2.2, 0, -1.2, w.scene); return b; });
  const ps = [0, 1].map(i => { const p = townsperson(i + 6); place(p, [-3.2, 3.2][i], 0, .8, w.scene); p.rotation.y = [.5, -.5][i]; return p; });
  const m = MS(); place(m, 0, 0, 2.2, w.scene);
  const a = label('EVERYONE LOVES IT', 4.0, .72, { bg: GOLD }), b = label('NOBODY BUILDS IT', 4.0, .72, { bg: RED, fg: '#fff' }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .55);
    ps.forEach((p, i) => p.pose(t < d * .55 ? { mood: 'happy', armL: [2.2, .4], armR: [2.2, .4] } : { mood: 'sad', ...crossed, head: [i ? .3 : -.3, .1, 0] }));
    m.pose({ mood: t > d * .6 ? 'idea' : 'stare', armR: t > d * .6 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19], [0, 4.4, 17.8], [0, 3.7, 0], [0, 3.8, 0], eio(t / d)); } };
};

// Built Right opens
F.H = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const sg = w.houses[3].userData.sign; const m = MS(); place(m, -1.6, 0, -.4, w.scene); m.rotation.y = .4;
  const ak = allen(1.2); hold(m, ak, 1.95, 1.0);
  const items = [shelf(.8, { books: 1, k: 0 }), shelf(.8, { k: 0, seed: 7 })]; place(items[0], 1.6, 0, -1.4, w.scene); place(items[1], 3.6, 0, -1.4, w.scene);
  const tb = table(.8); place(tb, 3.0, 0, .9, w.scene);
  const pr = label('$20 / PIECE', 3.2, .8, { bg: GOLD }); place(pr, 1.6, 2.4, 1.6, w.scene); pr.rotation.z = -.06;
  const tag = label('BUILT IN 1 HOUR', 4.2, .8, { bg: PINK }); place(tag, .3, 6.0, -1.0, w.scene);
  return { w, update(t, d) {
    tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .3); stampIn(pr, t, d * .8);
    items.forEach((s, i) => s.userData.build(prog(t, d * (.32 + i * .15), d * (.55 + i * .15)))); popIn(tb, t, d * .65, .8); ak.rotation.z = Math.sin(t * 12) * .4;
    m.pose({ mood: 'happy', armL: [.3, .2], armR: [1.4 + Math.sin(t * 12) * .15, .1], head: t < d * .1 ? [0, -.28, 0] : [.25, 0, 0], look: t < d * .1 ? [0, 1] : [.5, 0], blink: blinkAt(t) });
    camTo(w, [.6, 4.3, 17.5], [.6, 4.6, 18.5], [.6, 4.0, -.5], [.6, 4.2, -.5], eio(t / d));
  } };
};

// 300 pieces, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 20, rows = 15, n = cols * rows;
  const it = new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 1.4, .5), M(WOOD, .6), n); it.castShadow = true; it.frustumCulled = false; w.scene.add(it);
  const sh = new THREE.InstancedMesh(new THREE.BoxGeometry(.86, .08, .52), M(WOOD2, .6), n * 2); sh.frustumCulled = false; w.scene.add(sh);
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-19 + c * 2, -22 + r * 1.7]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 PIECES', 3.6, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; setI(it, i, pos[i][0], .7 * s, pos[i][1], s); setI(sh, i * 2, pos[i][0], .5 * s, pos[i][1] + .02, s); setI(sh, i * 2 + 1, pos[i][0], 1.0 * s, pos[i][1] + .02, s); }); doneI(it); doneI(sh);
    cnt.userData.set(k + ' PIECES'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the store's biggest sale: a delivery truck
function truck() {
  const g = new THREE.Group(); place(box(6.5, 3.6, 2.6, 0xfbf7ee, .15), -1, 2.3, 0, g); place(box(2.2, 2.6, 2.5, 0x2e86ff, .2), 3.4, 1.8, 0, g); place(box(1.2, 1.0, 2.52, 0x9fd3ff, .1), 3.9, 2.5, 0, g);
  [-3, .6, 3.4].forEach(x => [-1.3, 1.3].forEach(z => { const wh = cyl(.6, .6, .3, C.ink, 24); wh.rotation.x = Math.PI / 2; place(wh, x, .6, z, g); }));
  const l = label('BIG SALE', 4.6, 1.3, { bg: RED, fg: '#fff' }); place(l, -1, 2.4, 1.32, g); return g;
}
F.J = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const tr = truck(); tr.scale.setScalar(.62); w.scene.add(tr);
  const m = MS(); place(m, 2.3, 0, 2.4, w.scene); m.rotation.y = -.5;
  const pc = label('-70%', 2.0, 1.0, { bg: GOLD, rad: 40 }); place(pc, 2.0, 6.4, 1.0, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); const q = eo(prog(t, 0, d * .45)); tr.position.set(lerp(-20, -1.0, q), 0, -1.6); stampIn(pc, t, d * .5);
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', head: [-.4, -.1, 0], look: [-.7, 0], armL: t > d * .5 ? [2.4, .4] : [.3, .2], armR: t > d * .5 ? [2.4, .4] : [.3, .2], lift: t > d * .5 ? Math.exp(-(t - d * .5) * 6) * .25 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 22], [0, 4.6, 20.6], [0, 3.4, 0], [0, 3.4, 0], t / d, t > d * .4 && t < d * .5 ? .03 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, 'SALE', 1520, RED, 150); } };
};

// 200 boxes rain down on one Saturday
F.J2 = () => {
  const w = street({ ...SUN, signs: SHOP, sh: 30 }); lift(w); const n = 200, r = rand(9);
  const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 1.1, .3), M(CARD, .85), n); bm.castShadow = true; bm.frustumCulled = false; w.scene.add(bm);
  const D = []; for (let i = 0; i < n; i++) { const c = i % 20, l = Math.floor(i / 20); D.push({ x: -10 + c * 1.05 + (r() - .5) * .3, y: .55 + l * .5, z: -1.5 + (l % 3) * .9 + (r() - .5) * .4, ry: (r() - .5) * .8, rz: (r() - .5) * .3, a: r() }); }
  const m = MS(); place(m, -.4, 0, 3.6, w.scene);
  const cn = label('0 BOXES', 3.0, .8, { bg: CREAM }); place(cn, 0, 6.4, 3.0, w.scene);
  return { w, update(t, d) { let k = 0; const dd = new THREE.Object3D();
    D.forEach((p, i) => { const a = .05 + p.a * d * .55, f = clamp((t - a) / .35); if (f > 0) k++; dd.position.set(p.x, f > 0 ? lerp(14, p.y, f * f) : -20, p.z); dd.rotation.set(0, p.ry, p.rz); dd.scale.setScalar(1); dd.updateMatrix(); bm.setMatrixAt(i, dd.matrix); }); doneI(bm);
    cn.userData.set(k + ' BOXES'); popIn(cn, t, .05);
    m.pose({ mood: 'shock', armL: [2.5, .4], armR: [2.5, .4], head: [Math.sin(t * 3) * .3, -.1, 0], lift: Math.abs(Math.sin(t * 8)) * .06 });
    camTo(w, [0, 5.4, 22], [0, 5.8, 24], [0, 4.0, 0], [0, 4.2, 0], t / d, t < d * .6 ? .02 : 0, t); } };
};

// picture guides: ten neighbours become builders
F.K = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w); const m = MS(); place(m, 0, 0, 1.6, w.scene);
  const gd = guide(1.1); hold(m, gd, 1.85, 1.1);
  const r = rand(4); const ps = []; for (let i = 0; i < 10; i++) { const p = townsperson(i + 2); const x = (i % 5 - 2) * 2.0 + (i > 4 ? 1 : 0), z = i > 4 ? -1.6 : .2; place(p, x + (x >= 0 ? 1.2 : -1.2), 0, z, w.scene); const gg = guide(.7); hold(p, gg, 1.85, .85); gg.visible = false; ps.push({ p, gg }); }
  const tl = label('PICTURE GUIDES', 3.8, .8, { bg: GOLD }); place(tl, 0, 6.4, 0, w.scene);
  const bl = label('10 BUILDERS', 3.0, .7, { bg: GREEN, fg: '#fff' }); place(bl, 0, 5.5, .1, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(tl, t, d * .05); stampIn(bl, t, d * .7);
    ps.forEach((q, i) => { const a = d * (.3 + i * .04); q.gg.visible = t > a; q.p.pose({ mood: t > a ? 'happy' : 'neutral', armL: t > a ? [1.4, .1] : [.2, .1], armR: t > a ? [1.4, .1] : [.2, .1], lift: t > a ? Math.exp(-(t - a) * 6) * .15 : 0 }); });
    m.pose({ mood: 'happy', armL: [1.6, .1], armR: [1.6, .1], head: [0, -.05, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.6, 19], [0, 4.6, 17.5], [0, 3.4, -.2], [0, 3.4, -.2], eio(t / d)); } };
};

// Sunday night: every box built
F.K2 = () => {
  const w = street({ ...NIGHT, signs: SHOP }); lift(w); doorLight(w); [-1, 4, 9, -6].forEach(x => { const p = new THREE.PointLight(0xffc47a, 12, 12); place(p, x, 4.4, 1, w.scene); });
  const its = []; for (let i = 0; i < 10; i++) { const s = i % 3 === 2 ? table(.7) : shelf(.7, { books: i % 2, k: 0, seed: i }); place(s, -8 + i * 1.8, 0, -1.6 + (i % 2) * .5, w.scene); its.push(s); }
  const m = MS(); place(m, 0, 0, 1.4, w.scene); const ok = label('ALL BUILT', 2.6, .75, { bg: GREEN, fg: '#fff' }); place(ok, 0, 6.0, 0, w.scene);
  const ck = label('SUN 9 PM', 2.2, .6, { bg: CREAM }); place(ck, -2.6, 6.8, 0, w.scene);
  return { w, update(t, d) { tickGutter(w, t); popIn(ck, t, .03); its.forEach((s, i) => { if (s.userData.build) s.userData.build(prog(t, i * d * .045, i * d * .045 + d * .25)); else popIn(s, t, i * d * .045, .7); }); stampIn(ok, t, d * .6);
    m.pose({ mood: t > d * .6 ? 'happy' : 'smug', armL: t > d * .6 ? [2.4, .5] : [.3, .2], armR: t > d * .6 ? [2.4, .5] : [.3, .2], head: [0, -.05, 0], lift: t > d * .6 ? Math.abs(Math.sin(t * 7)) * .12 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 19], [0, 4.8, 21], [0, 3.6, -.5], [0, 3.8, -.5], t / d); } };
};

// Wobble Patrol: Marlo fixes a wobbly table
F.M = () => {
  const w = street({ ...DAWN, signs: SHOP }); lift(w); const tb = table(1); place(tb, 1.6, 0, .4, w.scene);
  const m = MS(); w.scene.add(m); const ak = allen(1.2); hold(m, ak, 1.95, 1.0);
  const tl = label('WOBBLE PATROL', 3.8, .8, { bg: GOLD }), ny = label('WE COME BACK', 3.4, .7, { bg: PINK }); place(tl, .8, 6.3, -1, w.scene); place(ny, .8, 5.35, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .6); const arr = d * .45, fx = d * .7; tb.rotation.z = t < fx ? Math.sin(t * 18) * .05 : 0;
    const x = lerp(-4, -.4, eio(prog(t, 0, arr))); m.position.set(x, 0, .6); m.rotation.y = t < arr ? 1.3 : .7; ak.rotation.z = t > arr ? Math.sin(t * 14) * .5 : 0;
    m.pose({ walk: t < arr ? t * 11 : undefined, mood: t > fx ? 'happy' : 'neutral', armL: [.3, .2], armR: t > arr ? [1.5, .1] : [.3, .2], head: [.2, 0, 0], blink: blinkAt(t) });
    stampIn(tl, t, .08); popIn(ny, t, d * .5);
    camTo(w, [.6, 4.0, 15.5], [.6, 3.9, 14.3], [.6, 3.1, -.2], [.6, 3.1, -.2], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .75, 'FIXED', 1520, GREEN, 140); } };
};

F.M2 = () => {
  const w = street({ signs: SHOP, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$20', 2.2, 1.1, { bg: CREAM }), b = label('$5', 2.6, 1.3, { bg: GOLD }), fr = label('A MONTH', 3.2, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = allen(1.0); hold(p, s, 1.75, .85); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => s.rotation.z = Math.sin(t * 3 + i) * .3); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot builder
F.N = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); const X = HX(4); const rb = robot(); place(rb, X - 1.4, 0, -.8, w.scene); rb.scale.setScalar(1.3);
  const bx = flatBox('', .9); place(bx, X + 1.4, 0, -1.2, w.scene); const sh = shelf(.95, { k: 0 }); place(sh, X + 1.2, 0, -.6, w.scene);
  const m = MS(); place(m, X - 3.7, 0, 2.2, w.scene); m.rotation.y = .9; const pr = label('ROBOT BUILDER', 4.0, .8, { bg: RED, fg: '#fff' }); place(pr, X - .8, 7.0, -1.0, w.scene);
  const ph = label('10 MIN', 2.0, 1.0, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - 3.2, 5.0, 2.2, w.scene);
  return { w, update(t, d) { tickGutter(w, t); rb.userData.arms.forEach((a, i) => a.rotation.x = -1.2 - Math.sin(t * 20 + i * 3) * .5);
    bx.visible = t < d * .3; sh.userData.build(prog(t, d * .3, d * .7)); stampIn(pr, t, d * .05); popIn(ph, t, d * .6);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - 1.4, 4.6, 19], [X - 1.4, 4.6, 17.8], [X - 1.4, 3.6, -.5], [X - 1.4, 3.6, -.5], t / d); } };
};

// robots build tables upside down and shelves with no backs
F.N2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w);
  const rs = [-4.5, 0, 4.5].map(x => { const r = robot(); place(r, x - 1.4, 0, -1.4, w.scene); return r; });
  const t1 = table(.9); place(t1, -3.6, 1.36 * .9 + .07, .6, w.scene); t1.rotation.z = Math.PI;
  const s1 = shelf(.95, { seed: 3 }); place(s1, .6, 0, .3, w.scene); s1.userData.parts[0].b.visible = false;
  const t2 = table(.9); place(t2, 5.2, 1.36 * .9 + .07, .6, w.scene); t2.rotation.z = Math.PI;
  const bk = [0, 1, 2].map(i => { const b = book(BOOKC[i]); w.scene.add(b); return b; });
  const ps = [0, 1].map(i => { const p = townsperson(i + 5); place(p, [-6.6, 7.2][i], 0, 1.6, w.scene); return p; });
  return { w, update(t, d) { tickGutter(w, t); const b = d * .35, off = t > b;
    rs.forEach((r, i) => { r.userData.bad(off); r.rotation.z = off ? Math.sin(t * 30 + i) * .08 : 0; r.userData.arms.forEach((a, j) => a.rotation.x = off ? -2.4 + Math.sin(t * 25 + j) * .4 : -1.2); });
    bk.forEach((q, i) => { const f = prog(t, b + .2 + i * .12, b + .7 + i * .12); q.position.set(.6 - .4 + i * .4, lerp(2.4, .5, f * f), lerp(.3, 1.2 + i * .2, f)); q.rotation.set(f * 1.4, 0, i * .3 * f); });
    ps.forEach((p, i) => p.pose({ mood: off ? 'shock' : 'neutral', armL: off ? [2.5, .4] : [.2, .1], armR: off ? [2.5, .4] : [.2, .1], lift: off ? Math.abs(Math.sin(t * 8 + i)) * .08 : 0 }));
    camTo(w, [0, 4.8, 24], [0, 5.0, 26], [0, 3.4, -.5], [0, 3.5, -.5], t / d, t > b + .3 && t < b + .7 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'WRONG', 1520, RED, 140); } };
};

F.O = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w); const m = MS(); place(m, -.9, 0, -2.6, w.scene); m.rotation.y = .6;
  const ws = [0, 1, 2, 3, 4, 5].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.75, .56, p); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t); const q = eio(prog(t, 0, d * .65));
    ws.forEach((p, i) => { p.position.set(lerp(9 + i * 1.6, .9 + i * 1.45, q), 0, -2.2); p.rotation.y = -1.57; p.pose({ walk: q < .98 ? t * 9 + i : undefined, mood: 'sad', armL: [.2, .1], armR: [.2, .1], head: [0, .1, 0] }); });
    lb.position.set(ws[1].position.x, 4.3, -2.0); popIn(lb, t, .15);
    m.pose({ mood: 'smug', ...crossed, head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [1.4, 4.2, 16.5], [1.3, 4, 15.2], [1.4, 3.0, -1.8], [1.3, 3.0, -1.8], t / d); } };
};

F.Q = () => {
  const w = street({ signs: ALL, sh: 40, far: 150 }); lift(w);
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 16; for (let i = 0; i < n; i++) { const p = townsperson(i + 2); place(p, 2 + i * 1.55, 0, -.9, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1], head: [0, 0, 0] }); if (i % 2 === 0) { const b = flatBox('', .45); hold(p, b, 1.2, .8); } }
  const wl = label('WAITING LIST', 4.2, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// last week: a new bookshelf box arrives (R); his team builds it in ten minutes (S + S2)
function home(final) {
  return () => {
    const w = street({ ...SUN, signs: SHOP }); lift(w);
    const bx = flatBox('BOOKSHELF', .9); place(bx, 1.8, 0, .6, w.scene); bx.rotation.y = -.2;
    const sh = shelf(1, { books: 1, k: 0 }); place(sh, 1.6, 0, .2, w.scene); sh.rotation.y = -.25;
    const bs = [0, 1, 2].map(i => { const p = townsperson(i + 4); place(p, [3.8, 4.6, 0.2][i], 0, [1.6, -.4, -.6][i], w.scene); p.rotation.y = [-.9, -.6, .5][i]; const a = allen(1.0); hold(p, a, 1.75, .85); p.visible = final; return { p, a }; });
    const m = MS(); place(m, -1.6, 0, 1.6, w.scene); m.rotation.y = .4; const dt = label('LAST WEEK', 2.4, .65, { bg: CREAM }); place(dt, -1.6, 5.7, 0, w.scene);
    const ck = label('10 MIN', 2.0, .7, { bg: GREEN, fg: '#fff' }); place(ck, -1.6, 5.7, 0, w.scene);
    let sw = 1;
    return { w, update(t, d, P) { tickGutter(w, t * .4);
      if (!final) { popIn(dt, t, .05); ck.visible = false; sh.userData.build(0); const q = eo(prog(t, 0, d * .4)); bx.position.set(lerp(9, 1.8, q), lerp(2, 0, q), .6);
        m.pose({ mood: t > d * .5 ? 'smug' : 'neutral', ...crossed, head: [.4, .1, 0], look: [.6, -.2], blink: blinkAt(t) }); }
      else { dt.visible = false; sw = P ? P('S2', 0) : d * .55; bx.visible = t < .2; sh.userData.build(prog(t, .1, sw - .1)); popIn(ck, t, sw - .3);
        bs.forEach((b, i) => { b.a.rotation.z = t < sw ? Math.sin(t * 14 + i) * .6 : 0; b.p.pose(t < sw ? { mood: 'happy', armL: [.3, .2], armR: [1.5, .1] } : { mood: 'happy', armL: [2.3, .5], armR: [2.3, .5] }); });
        m.pose({ mood: 'happy', ...(t < sw ? crossed : { armL: [2.3, .5], armR: [2.3, .5] }), head: [.2, -.05, 0], look: [.4, 0], lift: t > sw ? Math.abs(Math.sin((t - sw) * 6)) * .12 : 0, blink: blinkAt(t) }); }
      camTo(w, [.6, 3.9, 16.5], [.6, 3.8, 15.2], [.6, 3.0, 0], [.6, 3.0, 0], eio(t / d)); },
      overlay(g, t, d) { if (final) sticky(g, t, sw + .1, ['0 SCREWS', 'LEFT OVER'], 680, 'BUILT RIGHT'); } };
  };
}
F.R = home(false); F.S = home(true);

F.Z = recap(['6 HOURS, 1 SCREW LEFT', 'WE BUILD IT, $20', '$1,000,000'], ALL);
