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
const SHOP = ['', '', '', 'SPOT STOP', '', '', ''];
const ALL = ['ODD PAIRS', 'BUILT RIGHT', 'PLANT HOTEL', 'SPOT STOP', 'SORRY CAKE', 'WRAP 7', 'UNTANGLED'];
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

// ---------- props: stains, shirts, sprays
export const BROWN = 0x8a5530, KETCH = 0xc8261b, ICE = 0xff8fc0, TOM = 0xd8261e, HOLE = 0x0b1224;
const STC = [BROWN, KETCH, ICE];
function blob(color, r = .22, seed = 1) {
  const geo = new THREE.CircleGeometry(r, 28); const p = geo.attributes.position;
  for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); const k = 1 + .18 * Math.sin(a * 3 + seed) + .1 * Math.sin(a * 7 + seed * 2.3); p.setXY(i, p.getX(i) * k, p.getY(i) * k); }
  const o = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: .35, side: THREE.DoubleSide })); return o;
}
// a stain on someone's chest (added to the body group, so it moves with them)
export function stainOn(p, color = BROWN, s = 1, seed = 1, x = -.12, y = 1.68) { const b = blob(color, .22, seed); b.scale.setScalar(s); b.rotation.y = x < 0 ? -.2 : .2; place(b, x, y, .545, p.children[0]); return b; }
function tieOn(p, color = C.red) { const t = box(.16, .62, .04, color, .02); place(t, 0, 1.72, .54, p.children[0]); return t; }
const shirtG = (() => { const s = new THREE.Shape(); s.moveTo(-.45, -.6); s.lineTo(.45, -.6); s.lineTo(.45, .22); s.lineTo(.72, .06); s.lineTo(.9, .36); s.lineTo(.42, .62); s.quadraticCurveTo(0, .42, -.42, .62); s.lineTo(-.9, .36); s.lineTo(-.72, .06); s.lineTo(-.45, .22); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .06, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1 }); })();
const SHC = [0xfbf7ee, 0x5aa9e6, 0xf7e2a0, 0xa7d8c9, 0xf2a9a0, 0xc9c4ee];
export function shirt(c = 0xfbf7ee, stain = null, s = 1, seed = 2) {
  const g = new THREE.Group(); const b = mesh(shirtG, M(c, .75)); g.add(b); let st = null;
  if (stain !== null) { st = blob(stain, .2, seed); place(st, .06, .02, .1, g); }
  g.userData.stain = st; g.scale.setScalar(s); return g;
}
export function cup(s = 1) {
  const g = new THREE.Group(); place(cyl(.2, .15, .5, 0xfbf7ee, 20), 0, .25, 0, g); place(cyl(.205, .19, .18, 0xc49a6c, 20), 0, .27, 0, g);
  place(cyl(.22, .22, .06, 0x2b2b3a, 20), 0, .52, 0, g); g.scale.setScalar(s); return g;
}
function spray(s = 1, c = 0x2fa4a8) {
  const g = new THREE.Group(); place(cyl(.2, .22, .7, M(c, .3), 20), 0, .35, 0, g); place(cyl(.1, .14, .16, C.white, 14), 0, .78, 0, g);
  place(box(.18, .2, .36, C.white, .04), 0, .94, .08, g); place(box(.06, .26, .06, C.white, .02), 0, .78, .25, g);
  const lb = label('SPOT', .36, .2, { bg: GOLD, rad: 10 }); place(lb, 0, .38, .225, g); g.scale.setScalar(s); return g;
}
function napkin() { return box(.42, .06, .42, 0xfbf7ee, .02, .9); }
function table(s = 1, c = 0xc98f55) {
  const g = new THREE.Group(); place(box(2.8, .14, 1.4, c, .04), 0, 1.45, 0, g);
  [[-1.25, -.55], [1.25, -.55], [-1.25, .55], [1.25, .55]].forEach(([x, z]) => place(box(.12, 1.4, .12, 0x8a5a35, .03), x, .7, z, g));
  g.scale.setScalar(s); return g;
}
// a shirt on a pole (mannequin stand)
function stand(c = 0xfbf7ee, stain = null) { const g = new THREE.Group(); place(cyl(.05, .05, 2.2, C.ink, 10), 0, 1.1, -.1, g); place(cyl(.4, .4, .08, C.ink, 20), 0, .04, -.1, g); const s = shirt(c, stain, 1.25); place(s, 0, 2.4, 0, g); g.userData.s = s; return g; }
// clothesline with shirts
function line(w, x0, x1, y, z, n, opt = {}) {
  [x0, x1].forEach(x => place(cyl(.06, .06, y + .3, C.ink, 10), x, (y + .3) / 2, z, w.scene));
  const r = cyl(.02, .02, x1 - x0, 0xfbf7ee, 6); r.rotation.z = Math.PI / 2; place(r, (x0 + x1) / 2, y, z, w.scene);
  const sh = []; for (let i = 0; i < n; i++) { const s = shirt(opt.c ? opt.c(i) : SHC[i % 6], opt.st ? opt.st(i) : null, opt.s ?? .8, i + 1); place(s, x0 + (i + .5) * (x1 - x0) / n, y - .45 * (opt.s ?? .8), z + .02, w.scene); sh.push(s); }
  return sh;
}
// the interviewer: white shirt, red tie
const IV = { top: 0xfbf7ee, pant: 0x23232b, skin: 0xf3d2b3, hair: 0x8b5a2b, style: 'short', shoe: 0x14213d, sockL: 0x14213d, sockR: 0x14213d };
function interviewer() { const p = person(IV); tieOn(p); return p; }
function drips(w, n, color) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.07, 8, 6), M(color, .3), n); m.frustumCulled = false; w.scene.add(m); return m; }
function stall(w, x, z, c, txt) { const g = new THREE.Group(); place(box(2.4, 1.3, 1.2, 0xfbf7ee, .05), 0, .65, 0, g); place(box(2.7, .16, 1.6, c, .04), 0, 2.9, .1, g); [-1.15, 1.15].forEach(x2 => place(cyl(.05, .05, 1.6, C.ink, 8), x2, 2.1, .5, g)); const l = label(txt, 2.2, .5, { bg: c === 0xf5b700 ? INK : '#fff', fg: c === 0xf5b700 ? '#fff' : INK }); place(l, 0, 1.0, .62, g); place(g, x, 0, z, w.scene); return g; }
function bunting(w, x0, x1, y, z) { const n = Math.round((x1 - x0) / .6); const cs = [0xe4572e, 0xf5b700, 0x2e86ff, 0x2fa36b, 0x7b5fc7]; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.22, .45, 3), M(cs[i % 5], .6)); t.rotation.x = Math.PI; place(t, x0 + i * .6, y - Math.sin(i / (n - 1) * Math.PI) * .5, z, w.scene); } }
function truck() {
  const g = new THREE.Group(); place(box(4.2, 2.4, 2.2, TOM, .12, .5), -.6, 1.75, 0, g); place(box(1.6, 1.8, 2.1, 0xfbf7ee, .2, .4), 2.35, 1.45, 0, g);
  place(box(.1, .8, 1.6, 0x9bd2f0, .04, .1), 3.15, 1.85, 0, g);
  [-2, .6, 2.4].forEach(x => [-1.1, 1.1].forEach(z => { const wh = cyl(.5, .5, .3, C.ink, 20); wh.rotation.x = Math.PI / 2; place(wh, x, .5, z, g); }));
  const l = label('TOMATOES', 3.6, .9, { bg: '#fbf7ee', fg: '#d8261e' }); place(l, -.6, 1.9, 1.11, g); return g;
}

function marbleScene(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? SHOP : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    if (second) line(w, -6.2, -2.4, 3.0, -2.2, 4, { s: .75 });
    else { const s = stand(0xfbf7ee, BROWN); place(s, -3.4, 0, -1.6, w.scene); const c = cup(1.4); place(c, -2.4, 0, -1.0, w.scene); c.rotation.z = 1.4; }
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
// coffee spills on his hoodie, 9:55, interview at 10
F.A = () => {
  const w = street(SUN); const m = MS(); place(m, 0, 0, 1.4, w.scene);
  const c = cup(1.1); hold(m, c, 1.55, 1.05); const st = stainOn(m, BROWN, 1.4, 2); const dr = drips(w, 8, BROWN);
  const ck = label('9:55', 1.8, .7, { bg: CREAM }); place(ck, -1.6, 5.6, 0, w.scene);
  const iv = label('INTERVIEW 10:00', 3.6, .7, { bg: RED, fg: '#fff' }); place(iv, .6, 4.9, .4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); popIn(ck, t, .05); stampIn(iv, t, d * .5); const sp = d * .2, f = prog(t, sp, sp + .3);
    const f2 = prog(t, sp + .35, sp + .65); c.rotation.x = lerp(0, 1.6, eo(f)) + f2 * .8; c.position.y = 1.55 + f * .25 - (1.75 - .15) * f2 * f2; c.position.z = 1.05 + f2 * .5;
    for (let i = 0; i < 8; i++) { const q = clamp((t - sp - i * .03) / .35); setI(dr, i, (i % 4 - 1.5) * .12, q > 0 && q < 1 ? lerp(3.4, 3.1, q) - q * q * 1.4 : -5, 1.4 + .9 - q * .3); } doneI(dr);
    st.visible = t > sp + .25; st.scale.setScalar(lerp(.4, 1.4, eo(prog(t, sp + .25, sp + .6))));
    m.pose({ mood: t > sp + .2 ? 'shock' : 'happy', armL: [.3, .2], armR: [1.35, .1], head: [0, t > sp + .2 ? .3 : 0, 0], look: t > sp + .2 ? [0, -1] : [0, 0], blink: blinkAt(t), lift: t > sp + .2 && t < sp + .5 ? .1 : 0 });
    camTo(w, [0, 3.8, 15.5], [0, 3.6, 14.2], [0, 3.1, 0], [0, 3.1, 0], eio(t / d)); } };
};

// coin rain: cups, shirts and gold marbles
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, 1.2], [3.8, .4], [-1.8, -2.6], [2.4, -2.8], [-4.6, -1.4], [5, -1.6]].forEach(([x, z], i) => { const s = stand(SHC[i % 6], i % 2 ? null : STC[i % 3]); place(s, x, 0, z, w.scene); s.rotation.y = (i - 2.5) * .2; });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 3 === 0 ? cup(1.3) : i % 3 === 1 ? spray(1.1) : shirt(SHC[i], null, .8); w.scene.add(q); return q; });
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

// scrubbing with a napkin: the stain grows
F.B = () => {
  const w = street(SUN); const m = MS(); place(m, 0, 0, 1.4, w.scene); const st = stainOn(m, BROWN, 1, 2);
  const nk = napkin(); w.scene.add(nk);
  const l1 = label('NAPKIN', 2.0, .6, { bg: CREAM }), l2 = label('BIGGER!', 2.4, .75, { bg: RED, fg: '#fff' }); place(l1, -1.3, 5.2, 1.2, w.scene); place(l2, 1.2, 4.6, 1.4, w.scene);
  return { w, update(t, d) { const b = d * .5; stampIn(l1, t, d * .05, .85); stampIn(l2, t, b, .85);
    st.scale.setScalar(lerp(1, 2.1, eo(prog(t, d * .25, d * .75))));
    nk.position.set(-.12 + Math.sin(t * 22) * .25, 3.1 + Math.cos(t * 22) * .12, 1.4 + .75); nk.rotation.set(1.4, 0, Math.sin(t * 22) * .3);
    m.pose({ mood: t > b ? 'shock' : 'stare', armL: [.3, .2], armR: [1.1 + Math.sin(t * 22) * .12, -.55], head: [0, .3, 0], look: [0, -1], blink: blinkAt(t) });
    camTo(w, [0, 3.8, 15.2], [0, 3.7, 14.2], [0, 3.1, 1.4], [0, 3.1, 1.4], eio(t / d)); } };
};

// interview: he only looks at the stain
function office() {
  const w = world(0xe9dcc0, { floor: 0xc9b48f, env: .8, sun: 2.0 }); place(box(16, 8, .3, 0xa7d8c9, .05, .8), 0, 4, -3, w.scene);
  place(box(2.4, 1.6, .1, 0xfbf7ee, .05), -3.2, 4.6, -2.8, w.scene); place(box(2.0, 1.2, .12, 0x5aa9e6, .05), -3.2, 4.6, -2.75, w.scene);
  const tb = table(1, 0x8a5a35); place(tb, 0, 0, 0, w.scene); return w;
}
F.C = () => {
  const w = office(); const iv = interviewer(); place(iv, 1.7, 0, -.3, w.scene); iv.rotation.y = -1.1;
  const m = MS(); place(m, -1.7, 0, .2, w.scene); m.rotation.y = 1.0; const st = stainOn(m, BROWN, 2.1, 2);
  const pp = box(.8, .03, 1.0, 0xfbf7ee, .01); place(pp, .6, 1.54, 0, w.scene);
  const sg = label('JOB INTERVIEW', 3.4, .7, { bg: INK, fg: '#fff' }); place(sg, 0, 5.6, -2.8, w.scene);
  return { w, update(t, d) { popIn(sg, t, .05);
    iv.pose({ mood: t > d * .3 ? 'stare' : 'neutral', head: [-.15, .45, 0], look: [0, -1], armL: [1.0, .1], armR: [1.0, .1], blink: blinkAt(t + 1) });
    m.pose({ mood: t > d * .5 ? 'sad' : 'happy', armL: [.9, .1], armR: [.9, .1], head: [.2, t > d * .5 ? .3 : 0, 0], look: t > d * .5 ? [0, -1] : [.4, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.0, 18.5], [0, 3.9, 17.4], [0, 2.9, 0], [0, 2.9, 0], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'STARING...', 440, RED, 110); } };
};

// no job, and the dry cleaner wants $40
F.D = () => {
  const w = street(DUSK); doorLight(w, HX(2)); const X = HX(2);
  const ct = box(3.0, 1.4, 1.0, 0x7b5fc7, .05); place(ct, X + .8, .7, -.8, w.scene); const cl = townsperson(5); place(cl, X + .8, 0, -1.8, w.scene);
  const rack = line(w, X - .6, X + 2.4, 4.3, -2.6, 4, { s: .55 });
  const pr = label('$40 / 3 DAYS', 2.8, .7, { bg: GOLD }); place(pr, X + .8, 6.4, -1.2, w.scene);
  const m = MS(); place(m, X - 1.6, 0, .6, w.scene); m.rotation.y = .6; stainOn(m, BROWN, 2.1, 2);
  return { w, update(t, d) { tickGutter(w, t * .3); stampIn(pr, t, d * .4); cl.pose({ mood: 'smug', armL: [1.3, .1], armR: [.3, .1] });
    m.pose({ mood: 'sad', armL: [.3, .2], armR: [.3, .2], head: [.3, .2, 0], look: [.5, 0], blink: blinkAt(t) });
    camTo(w, [X - .2, 3.9, 15], [X - .2, 3.7, 14], [X - .2, 2.9, -.5], [X - .2, 2.9, -.5], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .05, 'NO JOB', 440, RED, 130); stamp2d(g, t, d * .62, '-$40', 1520, RED, 150); } };
};

// bus stop: ketchup on a tie
F.E = () => {
  const w = street(SUN); const X = HX(4) - 1.4;
  place(cyl(.06, .06, 4.2, C.ink, 10), X + 2.2, 2.1, 1.0, w.scene); const bs = label('BUS', 1.0, .6, { bg: BLUE, fg: '#fff' }); place(bs, X + 2.2, 4.3, 1.05, w.scene);
  const p = townsperson(4, { top: 0x3d5a80 }); place(p, X + 1.0, 0, .6, w.scene); p.rotation.y = -.3; tieOn(p, 0xfbf7ee); const k = blob(KETCH, .2, 4); place(k, .02, 1.7, .6, p.children[0]);
  const hd = new THREE.Group(); place(cyl(.12, .12, .8, 0xd9a35c, 12), 0, 0, 0, hd).rotation.z = Math.PI / 2; place(cyl(.08, .08, .86, 0x9b3d24, 10), 0, .08, 0, hd).rotation.z = Math.PI / 2; hold(p, hd, 1.4, 1.0);
  const kl = label('KETCHUP!', 2.4, .7, { bg: RED, fg: '#fff' }); place(kl, X + 1.0, 5.2, .6, w.scene);
  const m = MS(); place(m, X - 1.1, 0, 2.2, w.scene); m.rotation.y = .7;
  return { w, update(t, d) { tickGutter(w, t * .5); const a = d * .35; k.visible = t > a; k.scale.setScalar(lerp(.2, 1, eo(prog(t, a, a + .3)))); stampIn(kl, t, a + .1);
    p.pose({ mood: t > a ? 'shock' : 'happy', armL: [1.35, .1], armR: [1.35, .1], head: [0, t > a ? .3 : 0, 0], look: t > a ? [0, -1] : [0, 0] });
    m.pose({ mood: 'stare', head: [.3, 0, 0], look: [.6, 0], blink: blinkAt(t), ...crossed });
    camTo(w, [X, 3.9, 15.5], [X, 3.8, 14.4], [X, 2.7, .3], [X, 2.7, .3], t / d); } };
};

// the whole street: stains everywhere
F.E2 = () => {
  const w = street({ ...SUN, sh: 30 }); const r = rand(5); const n = 70, dr = drips(w, n, 0xffffff);
  const cs = [BROWN, KETCH, ICE], col = new THREE.Color(); for (let i = 0; i < n; i++) dr.setColorAt(i, col.set(cs[i % 3])); dr.instanceColor.needsUpdate = true;
  const D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 14, r() * 6, (r() - .5) * 4, r() * 6, .8 + r()]);
  const P = [[-2.4, .8], [2.4, .8], [-1.4, -1.0], [1.4, -1.0], [0, -2.2]], LY = [4.0, 4.0, 5.1, 5.1, 6.2], LX = [-2.0, 2.0, -1.3, 1.3, 0];
  const TX = ['COFFEE', 'KETCHUP', 'ICE CREAM', 'COFFEE', 'KETCHUP'];
  const ns = P.map(([x, z], i) => { const p = townsperson(i + 3, { top: SHC[i % 6] }); place(p, x, 0, z, w.scene); const s = stainOn(p, cs[[0, 1, 2, 0, 1][i]], 1.5, i + 1); const l = label(TX[i], 2.0, .5, { bg: RED, fg: '#fff' }); place(l, LX[i], LY[i], z + .2, w.scene); return { p, s, l }; });
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5);
    D.forEach((p, i) => setI(dr, i, p[0] + Math.sin(t * p[4] + p[3]) * .6, ((p[1] - t * 3 * p[4]) % 6 + 6) % 6 + .2, p[2])); doneI(dr);
    ns.forEach((n, i) => { const a = .05 + [2, 1, 0, 3, 4][i] * d * .12; stampIn(n.l, t, a); n.s.visible = t > a; n.p.pose({ mood: 'sad', armL: [.6, .3], armR: [.6, .3], head: [0, .3, 0], look: [0, -1] }); });
    m.pose({ mood: 'shock', head: [Math.sin(t * 2.4) * .45, -.1, 0], armL: [.2, .25], armR: [.2, .25] });
    camTo(w, [0, 4.2, 16], [0, 5.4, 21], [0, 3.0, 0], [0, 3.4, -.5], eio(t / d)); } };
};

// everyone spills, nobody has time to change
F.G = () => {
  const w = street(SUN);
  const ps = [0, 1, 2, 3].map(i => { const p = townsperson(i + 6, { top: SHC[(i + 1) % 6] }); place(p, [-4.2, -2.2, 2.2, 4.2][i], 0, [.6, -.6, -.6, .6][i], w.scene); p.rotation.y = [.5, .2, -.2, -.5][i]; const c = cup(.9); hold(p, c, 1.45, .95); const s = stainOn(p, STC[i % 3], 1.4, i + 3); return { p, c, s }; });
  const m = MS(); place(m, 0, 0, 2.2, w.scene);
  const ck = label('8:58', 1.6, .6, { bg: CREAM }); place(ck, 0, 7.4, 1.0, w.scene);
  const a = label('EVERYONE SPILLS', 4.0, .72, { bg: GOLD }), b = label('NO TIME TO CHANGE', 4.0, .72, { bg: RED, fg: '#fff' }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .5); popIn(ck, t, d * .5, .9); const late = t > d * .25;
    ps.forEach((q, i) => { q.s.visible = late; q.c.rotation.x = late ? 1.2 : 0; q.p.pose(late ? { mood: 'sad', armL: [.9, .1], armR: [1.35, .1], head: [0, .3, 0], look: [0, -1] } : { mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); });
    m.pose({ mood: t > d * .65 ? 'idea' : 'stare', armR: t > d * .65 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19], [0, 4.4, 17.8], [0, 3.7, 0], [0, 3.8, 0], eio(t / d)); } };
};

// Spot Stop opens
F.H = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const sg = w.houses[3].userData.sign;
  const tb = table(1); place(tb, .4, 0, .4, w.scene); const m = MS(); place(m, .4, 0, -.9, w.scene);
  const sps = [0, 1, 2].map(i => { const s = spray(.75, [0x2fa4a8, 0x2e86ff, 0x7b5fc7][i]); place(s, -.5 + i * .6, 1.52, .5, w.scene); return s; });
  const tub = cyl(.5, .42, .5, 0x5aa9e6, 24); place(tub, 1.7, 1.77, .4, w.scene);
  const pr = label('$5 / SPOT', 3.0, .8, { bg: GOLD }); place(pr, .4, 1.0, 1.15, w.scene); pr.rotation.z = -.04;
  const tag = label('3 MINUTES', 3.4, .8, { bg: PINK }); place(tag, .4, 6.0, -1.0, w.scene);
  const ps = [0, 1].map(i => { const p = townsperson(i + 2, { top: SHC[i * 2] }); place(p, [3.6, 5.0][i], 0, 1.4, w.scene); p.rotation.y = -1.2; stainOn(p, STC[i], 1.4, i); return p; });
  return { w, update(t, d) {
    tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .3); stampIn(pr, t, d * .82);
    sps.forEach((s, i) => popIn(s, t, d * (.35 + i * .1), .75)); popIn(tub, t, d * .65);
    ps.forEach(p => p.pose({ mood: 'happy', armL: [.4, .1], armR: [.4, .1] }));
    m.pose({ mood: 'happy', armL: [1.3 + Math.sin(t * 10) * .15, .2], armR: [1.3 + Math.cos(t * 10) * .15, .2], head: t < d * .1 ? [0, -.28, 0] : [0, .05, 0], look: t < d * .1 ? [0, 1] : [0, -.2], blink: blinkAt(t) });
    camTo(w, [.6, 4.3, 17.5], [.6, 4.6, 18.5], [.6, 3.6, -.5], [.6, 3.8, -.5], eio(t / d));
  } };
};

// 2,000 shirts, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 50, rows = 40, n = cols * rows;
  const it = new THREE.InstancedMesh(shirtG, new THREE.MeshStandardMaterial({ roughness: .7, color: 0xffffff }), n); it.castShadow = true; it.frustumCulled = false; w.scene.add(it);
  const col = new THREE.Color(); for (let i = 0; i < n; i++) it.setColorAt(i, col.set(SHC[i % 6])); it.instanceColor.needsUpdate = true;
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24.5 + c, -34 + r * .95]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 SHIRTS', 3.6, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) * .5 : .0001; const [x, z] = pos[i];
      setI(it, i, x, .05, z, s, -Math.PI / 2, 0); }); doneI(it);
    cnt.userData.set((Math.round(k / 10) * 10).toLocaleString('en-US') + ' SHIRTS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the food festival
F.J = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); bunting(w, -7, 7, 6.6, .3);
  stall(w, -4.2, .2, 0xe4572e, 'TACOS'); stall(w, 4.2, .2, 0xf5b700, 'PIE');
  const bn = label('FOOD FESTIVAL', 4.2, .9, { bg: GOLD }); place(bn, 0, 7.0, .8, w.scene);
  const ps = [0, 1, 2, 3].map(i => { const p = townsperson(i + 1, { top: SHC[i % 6] }); place(p, [-2.4, 2.4, -6.2, 6.4][i], 0, [1.6, 1.6, 2.2, 2.2][i], w.scene); p.rotation.y = [.4, -.4, .6, -.6][i]; return p; });
  const m = MS(); place(m, 0, 0, 1.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(bn, t, d * .1, .9);
    ps.forEach((p, i) => p.pose({ mood: 'happy', armL: [.4, .2], armR: [1.8, .3], lift: Math.abs(Math.sin(t * 6 + i)) * .08 }));
    m.pose({ mood: t > d * .6 ? 'shock' : 'happy', armL: [.3, .2], armR: [.3, .2], head: [t > d * .6 ? .5 : 0, -.05, 0], look: t > d * .6 ? [.8, 0] : [0, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 17], [0, 4.4, 15.8], [0, 3.8, 0], [0, 3.8, 0], t / d); } };
};

// the tomato truck tips: 300 shirts splattered
F.J2 = () => {
  const w = street({ ...SUN, signs: SHOP, sh: 30 }); lift(w); const tr = truck(); place(tr, 3.5, 0, 4.0, w.scene); tr.rotation.y = .25;
  const n = 140, r = rand(9); const tm = new THREE.InstancedMesh(new THREE.SphereGeometry(.2, 12, 9), M(TOM, .35), n); tm.castShadow = true; tm.frustumCulled = false; w.scene.add(tm);
  const D = []; for (let i = 0; i < n; i++) D.push({ vx: -2 - r() * 9, vy: 4 + r() * 6, vz: -1.5 - r() * 3.5, a: r() * .5 });
  const ps = []; for (let i = 0; i < 9; i++) { const p = townsperson(i + 1, { top: SHC[i % 6] }); place(p, -7 + (i % 5) * 2.6 + (i > 4 ? 1.3 : 0), 0, i > 4 ? -1.6 : .2, w.scene); p.rotation.y = .4; const s = stainOn(p, TOM, 1.9, i); ps.push({ p, s }); }
  const m = MS(); place(m, -1.6, 0, 2.0, w.scene); m.rotation.y = .4;
  const cn = label('0 SHIRTS', 3.0, .8, { bg: CREAM }); place(cn, -1, 7.2, 0, w.scene);
  return { w, update(t, d) { const tip = d * .15, f = eio(prog(t, 0, tip)); tr.rotation.x = lerp(0, -1.45, f); tr.position.y = f * .3; let k = 0;
    D.forEach((p, i) => { const T = t - tip - p.a * d * .4; if (T > 0) k++; const y = T > 0 ? 3 + p.vy * T - 9 * T * T : -9; setI(tm, i, 3.5 + p.vx * Math.min(T, 1.4), Math.max(.2, y), 4.0 + p.vz * Math.min(T, 1.4)); }); doneI(tm);
    ps.forEach((q, i) => { const a = tip + .2 + i * d * .045; q.s.visible = t > a; q.p.pose({ mood: t > a ? 'shock' : 'happy', armL: t > a ? [2.4, .4] : [.3, .2], armR: t > a ? [2.4, .4] : [.3, .2], lift: t > a ? Math.abs(Math.sin(t * 8 + i)) * .06 : 0 }); });
    cn.userData.set(Math.min(300, Math.round(k / n * 340 / 10) * 10) + ' SHIRTS'); popIn(cn, t, tip);
    m.pose({ mood: 'shock', armL: [2.5, .4], armR: [2.5, .4], head: [.4, -.1, 0], lift: Math.abs(Math.sin(t * 8)) * .06 });
    camTo(w, [0, 5.4, 22], [0, 5.8, 24], [0, 3.6, 0], [0, 3.8, 0], t / d, t > tip && t < tip + .5 ? .05 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, 'SPLAT!', 1520, RED, 140); } };
};

// every washing machine on the street, neighbours scrubbing side by side
F.K = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w);
  const ws = [-6, -3.6, -1.2, 1.2, 3.6, 6].map((x, i) => { const g = washer(); g.scale.setScalar(.55); place(g, x, 0, -1.6, w.scene); return g; });
  const ks = []; for (let i = 0; i < 6; i++) { const p = townsperson(i + 1); const sh = shirt(0xfbf7ee, TOM, .55, i); hold(p, sh, 1.6, .9); w.scene.add(p); ks.push({ p, sh, sx: [-12, 12, -14, 14, -16, 16][i], ex: [-6, 6, -3.6, 3.6, -1.2, 1.2][i] }); }
  const m = MS(); place(m, 0, 0, 2.6, w.scene);
  const tl = label('EVERY WASHER', 3.4, .8, { bg: GOLD }); place(tl, 0, 6.3, -.5, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(tl, t, d * .05); ws.forEach((g, i) => { popIn(g, t, i * d * .05, .55); g.userData.drum.rotation.z = -t * 8; });
    ks.forEach((k, i) => { const q = eio(prog(t, d * .15 + i * d * .04, d * .6 + i * d * .04)); k.p.position.set(lerp(k.sx, k.ex, q), 0, .2); k.p.rotation.y = q < 1 ? (k.sx < 0 ? 1.3 : -1.3) : Math.PI * 0 + (k.ex < 0 ? .2 : -.2); k.p.pose({ walk: q < 1 ? t * 12 + i : undefined, mood: 'happy', armL: [1.35, .1], armR: [1.35 + (q >= 1 ? Math.sin(t * 16 + i) * .2 : 0), .1] }); });
    m.pose({ mood: 'idea', armL: [2.4, .3], armR: [.3, .2], head: [Math.sin(t * 2) * .3, -.05, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.2, 20], [0, 4.2, 18.5], [0, 2.2, -.5], [0, 2.2, -.5], eio(t / d)); } };
};

// sunset: every shirt clean
F.K2 = () => {
  const w = street({ ...DAWN, signs: SHOP }); lift(w); const sh = line(w, -7, 7, 4.2, -.6, 12);
  const m = MS(); place(m, 0, 0, 1.8, w.scene); const ok = label('ALL CLEAN', 3.0, .75, { bg: GREEN, fg: '#fff' }); place(ok, 0, 6.2, 0, w.scene);
  const ck = label('SUNSET', 2.4, .6, { bg: CREAM }); place(ck, -2.6, 7.1, 0, w.scene);
  return { w, update(t, d) { tickGutter(w, t); popIn(ck, t, .03); sh.forEach((s, i) => { popIn(s, t, i * d * .035, .8); s.rotation.y = Math.sin(t * 2 + i) * .15; }); stampIn(ok, t, d * .6);
    m.pose({ mood: t > d * .6 ? 'happy' : 'smug', armL: t > d * .6 ? [2.4, .5] : [.3, .2], armR: t > d * .6 ? [2.4, .5] : [.3, .2], head: [0, -.05, 0], lift: t > d * .6 ? Math.abs(Math.sin(t * 7)) * .12 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19], [0, 4.6, 21], [0, 3.6, -.5], [0, 3.8, -.5], t / d); } };
};

// Spill Proof: one spray, coffee rolls off
F.M = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const st = stand(0x5aa9e6); place(st, 1.0, 0, .8, w.scene);
  const m = MS(); place(m, -1.6, 0, 1.0, w.scene); m.rotation.y = .7; const sp = spray(.6); hold(m, sp, 1.6, 1.0);
  const mist = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xd8f4ff, transparent: true, opacity: .8 }), 30); mist.frustumCulled = false; w.scene.add(mist);
  const cf = drips(w, 10, BROWN); const shine = new THREE.PointLight(0xffffff, 0, 5); place(shine, 1.0, 2.8, 2.2, w.scene);
  const tl = label('SPILL PROOF', 3.2, .8, { bg: GOLD }); place(tl, 0, 6.0, 0, w.scene); w.houses[3].userData.sign.visible = false;
  return { w, update(t, d) { tickGutter(w, t * .6); const sw = d * .45; stampIn(tl, t, .08);
    for (let i = 0; i < 30; i++) { const q = ((t * 2 + i / 30) % 1); setI(mist, i, lerp(-.8, .9, q), 2.7 + Math.sin(i * 7) * .4 * q, 1.6 + Math.cos(i * 5) * .3 * q, t < sw ? 1 : .0001); } doneI(mist);
    shine.intensity = t > sw ? 6 + Math.sin(t * 10) * 2 : 0;
    for (let i = 0; i < 10; i++) { const T = t - sw - .1 - i * .06; let x = 1.0 + (i % 3 - 1) * .3, y = -5, z = 1.4; if (T > 0) { if (T < .3) y = lerp(5.5, 2.9, T / .3); else { const u = T - .3; y = 2.9 + 2.5 * u - 12 * u * u; x += (i % 2 ? 1 : -1) * u * 3; z += u * 2; } } setI(cf, i, x, Math.max(y, .1), z); } doneI(cf);
    m.pose({ mood: t > sw ? 'smug' : 'idea', armL: [.3, .2], armR: [1.35, .1], head: [.3, -.05, 0], look: [.5, 0], blink: blinkAt(t) });
    camTo(w, [.2, 4.0, 14.5], [.2, 3.9, 13.3], [.2, 3.0, .5], [.2, 3.0, .5], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .72, 'ROLLS OFF', 1520, GREEN, 120); } };
};

F.M2 = () => {
  const w = street({ signs: SHOP, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$5', 2.2, 1.1, { bg: CREAM }), b = label('$10', 2.6, 1.3, { bg: GOLD }), fr = label('A SHIRT', 3.0, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3, { top: SHC[i % 6] }); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = spray(.5, [0x2fa4a8, 0x2e86ff, 0x7b5fc7][i % 3]); hold(p, s, 1.4, .85); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => s.rotation.y = Math.sin(t * 3 + i) * .3); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot stain zapper
function beam() { const b = cyl(.05, .05, 1, new THREE.MeshBasicMaterial({ color: 0xff3b30, toneMapped: false }), 8); b.castShadow = false; return b; }
const aim = (b, a, c) => { const v = new THREE.Vector3().subVectors(c, a); b.position.copy(a).addScaledVector(v, .5); b.scale.set(1, v.length(), 1); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); };
F.N = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); const X = HX(4); const rb = robot(); place(rb, X - 1.4, 0, -.8, w.scene); rb.scale.setScalar(1.3);
  const st = stand(0xfbf7ee, KETCH); place(st, X + 1.6, 0, -.4, w.scene); const bm = beam(); w.scene.add(bm);
  const m = MS(); place(m, X - 3.1, 0, 2.2, w.scene); m.rotation.y = .9; const pr = label('STAIN ZAPPER', 4.0, .8, { bg: RED, fg: '#fff' }); place(pr, X - .8, 7.0, -1.0, w.scene);
  const ph = label('5 SEC', 2.0, 1.0, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - 2.2, 5.2, 2.2, w.scene);
  return { w, update(t, d) { tickGutter(w, t); rb.userData.arms.forEach((a, i) => a.rotation.x = -1.4 - Math.sin(t * 20 + i * 3) * .2);
    const on = t > d * .35 && t < d * .6; bm.visible = on; aim(bm, new THREE.Vector3(X - .5, 2.6, -.2), new THREE.Vector3(X + 1.6, 2.4, -.2)); st.userData.s.userData.stain.visible = t < d * .6;
    stampIn(pr, t, d * .05); popIn(ph, t, d * .6);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - 1.0, 4.6, 19], [X - 1.0, 4.6, 17.8], [X - 1.0, 3.6, -.5], [X - 1.0, 3.6, -.5], t / d); } };
};

// robots zap right through the shirts
F.N2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w);
  const sh = line(w, -5, 5, 4.4, -1.4, 6, { st: i => STC[i % 3], s: 1.0 });
  const holes = sh.map((s, i) => { const h = blob(HOLE, .3, i + 5); place(h, .06, .02, .12, s); h.visible = false; return h; });
  const rs = [-3, 0, 3].map(x => { const r = robot(); place(r, x, 0, 1.2, w.scene); r.rotation.y = Math.PI; return r; });
  const bms = rs.map(() => { const b = beam(); w.scene.add(b); return b; });
  const ps = [0, 1].map(i => { const p = townsperson(i + 5); place(p, [-4.6, 4.6][i], 0, 3.4, w.scene); p.rotation.y = [.5, -.5][i]; return p; });
  return { w, update(t, d) { tickGutter(w, t); const b = d * .2;
    rs.forEach((r, i) => { const off = t > b; r.userData.bad(off); r.rotation.z = off ? Math.sin(t * 30 + i) * .06 : 0; r.userData.arms.forEach(a => a.rotation.x = -1.6); });
    sh.forEach((s, i) => { const a = b + i * d * .08; const z = t > a; holes[i].visible = z; if (s.userData.stain) s.userData.stain.visible = !z; });
    bms.forEach((bm, i) => { const k = Math.floor(clamp((t - b) / (d * .08), 0, 5.99)); bm.visible = t > b && t < b + d * .5 && (k % 3 === i || k >= 3 && (k - 3) === i); const s = sh[Math.min(5, k)]; aim(bm, new THREE.Vector3(rs[i].position.x, 2.6, 1.0), s.position.clone().add(new THREE.Vector3(0, 0, .1))); });
    ps.forEach((p, i) => p.pose({ mood: t > b ? 'shock' : 'neutral', armL: t > b ? [2.5, .4] : [.2, .1], armR: t > b ? [2.5, .4] : [.2, .1], lift: t > b ? Math.abs(Math.sin(t * 8 + i)) * .08 : 0 }));
    camTo(w, [0, 4.8, 20], [0, 5.0, 22], [0, 3.4, -.5], [0, 3.5, -.5], t / d, t > b && t < b + .4 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, 'HOLES', 1520, RED, 140); } };
};

F.O = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w); const m = MS(); place(m, -.9, 0, -2.6, w.scene); m.rotation.y = .6;
  const ws = [0, 1, 2, 3, 4, 5].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.75, .56, p); const s = shirt(SHC[i % 6], null, .55, i); const h = blob(HOLE, .22, i); place(h, .06, .02, .1, s); hold(p, s, 1.5, .8); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t); const q = eio(prog(t, 0, d * .65));
    ws.forEach((p, i) => { p.position.set(lerp(9 + i * 1.6, .9 + i * 1.45, q), 0, -2.2); p.rotation.y = -1.57; p.pose({ walk: q < .98 ? t * 9 + i : undefined, mood: 'sad', armL: [1.3, .1], armR: [1.3, .1], head: [0, .1, 0] }); });
    lb.position.set(ws[1].position.x, 4.3, -2.0); popIn(lb, t, .15);
    m.pose({ mood: 'smug', ...crossed, head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [1.4, 4.2, 16.5], [1.3, 4, 15.2], [1.4, 3.0, -1.8], [1.3, 3.0, -1.8], t / d); } };
};

F.Q = () => {
  const w = street({ signs: ALL, sh: 40, far: 150 }); lift(w);
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 16; for (let i = 0; i < n; i++) { const p = townsperson(i + 2, { top: SHC[i % 6] }); place(p, 2 + i * 1.55, 0, -.9, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [.4, .1], armR: [.4, .1], head: [0, 0, 0] }); stainOn(p, STC[i % 3], 1.4, i); }
  const wl = label('LINE AROUND THE BLOCK', 5.4, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// last week: a man walks in with coffee on his shirt (R); it's the interviewer (S); Marlo hires him (S2)
function home(final) {
  return () => {
    const w = street({ ...SUN, signs: SHOP }); lift(w); const tb = table(1); place(tb, -1.6, 0, -.6, w.scene);
    [0, 1].forEach(i => { const s = spray(.7, [0x2fa4a8, 0x7b5fc7][i]); place(s, -2.4 + i * .6, 1.52, -.4, w.scene); });
    const iv = interviewer(); w.scene.add(iv); const st = stainOn(iv, BROWN, 1.6, 7, .18, 1.6);
    const ap = box(.86, 1.0, .06, M(C.gold, .5), .05); place(ap, 0, 1.45, .56, iv.children[0]); ap.visible = false;
    const m = MS(); place(m, -1.4, 0, 1.2, w.scene); m.rotation.y = .5;
    const dt = label('LAST WEEK', 2.4, .65, { bg: CREAM }); place(dt, -1.4, 5.9, 0, w.scene);
    let sw = 1;
    return { w, update(t, d, P) { tickGutter(w, t * .4);
      if (!final) { popIn(dt, t, .05); const q = eio(prog(t, 0, d * .6)); iv.position.set(lerp(8, 1.4, q), 0, 1.0); iv.rotation.y = q < 1 ? -1.4 : -.5;
        iv.pose({ walk: q < 1 ? t * 10 : undefined, mood: 'sad', armL: [.3, .2], armR: [.3, .2], head: [0, .2, 0] });
        m.pose({ mood: 'happy', armL: [.3, .2], armR: [.3, .2], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) });
        camTo(w, [0, 3.9, 15.5], [0, 3.8, 14.2], [0, 2.8, 0], [0, 2.8, 0], eio(t / d)); }
      else { dt.visible = false; sw = P ? P('S2', 0) : d * .55; iv.position.set(1.4, 0, 1.0); iv.rotation.y = -.5;
        const hired = t > sw; st.visible = !hired; ap.visible = hired;
        iv.pose({ mood: hired ? 'happy' : 'shock', armL: hired ? [2.3, .4] : [.3, .2], armR: hired ? [2.3, .4] : [.3, .2], head: [-.3, -.05, 0], lift: hired ? Math.abs(Math.sin((t - sw) * 6)) * .1 : 0 });
        m.pose({ mood: hired ? 'smug' : 'shock', armL: [.3, .2], armR: hired ? [1.6, .3] : [.3, .2], head: [.3, 0, 0], look: [.5, 0], blink: blinkAt(t) });
        camTo(w, [0, 3.6, 12.5], [0, 3.6, 11.5], [0, 3.0, 0], [0, 3.0, 0], eio(t / d)); } },
      overlay(g, t, d) { if (final) { if (t < sw) stamp2d(g, t, .12, 'THE INTERVIEWER', 420, RED, 90); sticky(g, t, sw + .05, ["YOU'RE", 'HIRED'], 700, 'SPOT STOP'); } } };
  };
}
F.R = home(false); F.S = home(true);

F.Z = recap(['COFFEE ON HIS HOODIE', 'STAINS OUT, $5', '$1,000,000'], ALL);
