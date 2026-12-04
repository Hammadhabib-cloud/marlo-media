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

const GROCER = { top: 0x2f5a57, pant: 0x23232b, skin: 0xd8a077, hair: 0x1b1b1f, style: 'short', shoe: 0x14213d, sockL: 0x14213d, sockR: 0x14213d };
function apron(p, c = 0xfbf7ee) { const a = box(.86, 1.0, .06, M(c, .6), .05); place(a, 0, 1.45, .56, p.children[0]); return a; }
function grocer() { const p = person(GROCER); apron(p, 0x3fae5a); return p; }
function bunting(w, x0, x1, y, z) { const n = Math.round((x1 - x0) / .6); const cs = [0xe4572e, 0xf5b700, 0x2e86ff, 0x2fa36b, 0x7b5fc7]; for (let i = 0; i < n; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(.22, .45, 3), M(cs[i % 5], .6)); t.rotation.x = Math.PI; place(t, x0 + i * .6, y - Math.sin(i / (n - 1) * Math.PI) * .5, z, w.scene); } }
function drips(w, n, color, r = .07) { const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 8, 6), M(color, .3), n); m.frustumCulled = false; w.scene.add(m); return m; }

// ---------- props: bags, eggs, oranges, jeans, sewing machine, drones
const KRAFT = 0xc9a06b, KRAFT2 = 0xe2c08d, DENIM = 0x3b5f99, DENIM2 = 0x2c4a7a, ORANGE = 0xf59a23, EGG = 0xfbf1dc, YOLK = 0xffc21a, MILK = 0xfbf7ee;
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
function apple(s = 1) { const g = new THREE.Group(); place(sph(.22, 0xd8352a, .4), 0, 0, 0, g); place(cyl(.02, .02, .12, LEG, 6), 0, .25, 0, g); g.scale.setScalar(s); return g; }
function can(s = 1) { const g = new THREE.Group(); place(cyl(.18, .18, .44, 0xc9ced8, 18, .3), 0, 0, 0, g); place(cyl(.185, .185, .26, RED_N(), 18, .6), 0, 0, 0, g); g.scale.setScalar(s); return g; }
function RED_N() { return 0xe4572e; }
function cake(s = 1) { const g = new THREE.Group(); place(cyl(.4, .4, .36, 0xf2a9a0, 24, .6), 0, 0, 0, g); place(cyl(.41, .41, .08, 0xfbf7ee, 24, .6), 0, .2, 0, g); place(cyl(.03, .03, .22, 0x2e86ff, 8), 0, .34, 0, g); place(sph(.04, 0xffb000), 0, .47, 0, g); g.scale.setScalar(s); return g; }
function milk(s = 1) { const g = new THREE.Group(); place(box(.36, .62, .36, MILK, .03, .5), 0, 0, 0, g); const r = box(.36, .16, .3, MILK, .02); r.rotation.x = .5; place(r, 0, .36, 0, g); const b = box(.37, .2, .37, 0x2e86ff, .02); place(b, 0, -.05, 0, g); g.scale.setScalar(s); return g; }
export function splat(s = 1, c = EGG) { const g = new THREE.Group(); const a = cyl(.36, .36, .02, c, 20, .2); a.scale.set(1, 1, .75); place(a, 0, .015, 0, g); place(cyl(.13, .13, .045, YOLK, 18, .2), .04, .03, 0, g);
  [[.3, .15], [-.28, -.1], [.1, -.3]].forEach(([x, z]) => { const p = box(.12, .05, .08, EGG, .02); p.rotation.y = x * 5; place(p, x, .03, z, g); }); g.scale.setScalar(s); return g; }
function milkSplat(s = 1) { const a = cyl(.6, .6, .02, MILK, 24, .15); a.scale.set(1.4 * s, 1, s); return a; }
// a shopping bag; contents poke out of the top
export function bag(o = {}) {
  const g = new THREE.Group(); const c = o.c ?? KRAFT, w = o.w ?? 1.0, h = o.h ?? 1.15, d = o.d ?? .62;
  const body = box(w, h, d, c, .05, .85); place(body, 0, h / 2, 0, g);
  place(box(w * .9, .03, d * .84, o.in ?? 0x6e5030, .01), 0, h - .01, 0, g);
  const hm = o.gold ? M(C.gold, .18, .55) : M(o.hc ?? c, .7);
  [-1, 1].forEach(s => place(mesh(new THREE.TorusGeometry(w * .26, o.gold ? .05 : .035, 8, 20, Math.PI), hm), 0, h, s * d * .3, g));
  if (o.denim) { [h * .9, h * .12].forEach(y => place(box(w * 1.01, .03, d * 1.01, 0xf5b700, .01, .6), 0, y, 0, g)); }
  if (o.tag) { const l = label(o.tag, w * .78, h * .24, { bg: o.tagBg ?? GOLD, rad: 10 }); place(l, 0, h * .55, d / 2 + .012, g); }
  if (o.gold) place(sph(.08, M(C.gold, .14, .55)), w * .32, h * .82, d / 2 + .03, g);
  const fill = new THREE.Group(); g.add(fill);
  const f = o.fill;
  if (f === 'eggs') [[-.22, 0], [0, .1], [.22, -.05], [.1, -.15]].forEach(([x, z]) => place(egg(.9), x * w, h + .02, z, fill));
  if (f === 'oranges') [[-.2, 0], [.18, .05], [0, -.1]].forEach(([x, z]) => place(orange(.85), x * w, h + .05, z, fill));
  if (f === 'milk') { place(milk(.9), -.15 * w, h - .05, 0, fill); place(sph(.13, 0xf5d34a), .25 * w, h, .05, fill); }
  if (f === 'mix') { place(milk(.8), -.2 * w, h - .1, 0, fill); place(apple(.9), .22 * w, h + .02, 0, fill); place(egg(.8), .05, h + .03, -.12, fill); }
  g.userData = { body, fill, h }; if (o.s) g.scale.setScalar(o.s); return g;
}
const denimBag = (o = {}) => bag({ c: DENIM, in: 0x1c2f52, denim: true, tag: 'HOLD UP', ...o });
const goldBag = (o = {}) => bag({ c: DENIM, in: 0x1c2f52, denim: true, gold: true, tag: 'MARBLE BAG', ...o });
function jeans(s = 1) { const g = new THREE.Group(); place(box(.9, .26, .12, DENIM, .03, .8), 0, .6, 0, g); [-1, 1].forEach(k => { const l = box(.4, 1.15, .12, DENIM, .03, .8); l.rotation.z = k * .06; place(l, k * .22, -.12, 0, g); });
  place(box(.92, .05, .13, 0xf5b700, .01), 0, .72, 0, g); g.scale.setScalar(s); return g; }
function spool(c = RED, s = 1) { const g = new THREE.Group(); place(cyl(.16, .16, .3, typeof c === 'string' ? new THREE.Color(c).getHex() : c, 18, .7), 0, 0, 0, g); [-.17, .17].forEach(y => place(cyl(.22, .22, .05, WOOD, 18), 0, y, 0, g)); g.scale.setScalar(s); return g; }
function sewing(s = 1) {
  const g = new THREE.Group(); const b = 0xe4572e;
  place(box(1.7, .18, .8, 0xfbf7ee, .05), 0, .09, 0, g); place(box(.38, 1.0, .55, b, .08, .4), .55, .6, 0, g); place(box(1.5, .36, .55, b, .1, .4), -.05, 1.15, 0, g);
  place(box(.26, .3, .5, b, .06, .4), -.62, .9, 0, g); const nd = cyl(.025, .025, .4, 0xc9ced8, 8); place(nd, -.62, .55, .05, g);
  const wh = cyl(.26, .26, .1, C.ink, 20); wh.rotation.z = Math.PI / 2; place(wh, .8, 1.15, 0, g);
  const lg = label('SEW 7', .7, .22, { bg: CREAM, rad: 8 }); place(lg, -.05, 1.15, .28, g);
  g.userData = { wh, nd }; g.scale.setScalar(s); return g;
}
function weight(s = 1) { const g = new THREE.Group(); place(box(.8, .55, .55, C.ink, .08, .4), 0, 0, 0, g); place(mesh(new THREE.TorusGeometry(.18, .05, 8, 16, Math.PI), M(0x8d99ae, .4)), 0, .27, 0, g); const l = label('100 LB', .64, .3, { bg: GOLD, rad: 8 }); place(l, 0, 0, .28, g); g.scale.setScalar(s); return g; }
function drone() {
  const g = new THREE.Group(); const bm = new THREE.MeshStandardMaterial({ color: 0xc9ced8, roughness: .35 });
  place(box(1.0, .32, 1.0, bm, .12), 0, 0, 0, g); const em = new THREE.MeshBasicMaterial({ color: 0x37c6ff, toneMapped: false }); place(mesh(new THREE.SphereGeometry(.09, 10, 8), em), 0, 0, .52, g);
  const lg = label('MEGA', .6, .22, { bg: RED, fg: '#fff', rad: 12 }); place(lg, 0, .17, .3, g); lg.rotation.x = -Math.PI / 2;
  const rot = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => { const a = box(.7, .06, .08, C.grey, .02); a.rotation.y = Math.atan2(z, x); place(a, x * .45, 0, z * .45, g);
    const r = box(.8, .02, .1, C.ink, .01); place(r, x * .75, .12, z * .75, g); return r; });
  const cl = cyl(.02, .02, .7, C.ink, 6); place(cl, 0, -.5, 0, g);
  g.userData = { em, rot, bad: k => em.color.set(k ? 0xff3b30 : 0x37c6ff), spin: t => rot.forEach((r, i) => r.rotation.y = t * 30 + i) }; return g;
}
// ballistic flight: returns the landing state; g is strong so it reads fast
function fly(o, T, p0, v, fy = .1, G = 16) {
  if (T <= 0) { o.position.set(p0[0], p0[1], p0[2]); return { landed: false }; }
  const tl = (v[1] + Math.sqrt(v[1] * v[1] + 2 * G * (p0[1] - fy))) / G; const tt = Math.min(T, tl);
  o.position.set(p0[0] + v[0] * tt, p0[1] + v[1] * tt - .5 * G * tt * tt, p0[2] + v[2] * tt); return { landed: T >= tl, x: o.position.x, z: o.position.z, after: T - tl };
}

const SHOP = ['', '', '', 'HOLD UP', '', '', ''];
const STORE = ['', '', 'SHOP', '', '', '', ''];
const ALL = ['ODD PAIRS', 'SPOT STOP', 'PLANT HOTEL', 'HOLD UP', 'NO WOBBLE', 'WRAP 7', 'UNTANGLED'];

function marbleScene(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? SHOP : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    let bg;
    if (second) { const tb = ctable({ s: .75 }); place(tb, -3.3, 0, -1.4, w.scene); bg = denimBag({ fill: 'eggs', s: .9 }); place(bg, 0, 1.52, 0, tb.userData.tl); }
    else { bg = bag({ s: .9 }); bg.rotation.z = 1.35; place(bg, -3.0, .45, -1.0, w.scene); [[-3.6, -.2], [-2.6, .2], [-3.2, .5]].forEach(([x, z]) => place(splat(.9), x, .09, z, w.scene)); }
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
// the grocery bag rips; twelve eggs smash on the street
F.A = () => {
  const w = street({ ...SUN, signs: STORE }); lift(w); const X = HX(2);
  const m = MS(); place(m, X, 0, .3, w.scene); const bg = bag({ fill: 'eggs' }); hold(m, bg, .9, .95);
  const es = [], ss = []; for (let i = 0; i < 7; i++) { const e = egg(1); w.scene.add(e); es.push(e); const s = splat(.85); w.scene.add(s); ss.push(s); }
  const rl = label('RIP!', 1.6, .7, { bg: RED, fg: '#fff' }); place(rl, X + .9, 3.5, 1.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const sp = d * .38; stampIn(rl, t, sp, .9);
    bg.userData.fill.visible = t < sp; bg.rotation.z = t > sp ? Math.sin((t - sp) * 20) * .08 * Math.exp(-(t - sp) * 4) : 0;
    es.forEach((e, i) => { const r = fly(e, t - sp - i * .03, [X + (i - 3) * .1, 1.0 + (i % 2) * .15, 1.25], [(i - 3) * .9, .6 + (i % 3) * .5, .4 + (i % 3) * .35]); e.visible = !r.landed;
      ss[i].visible = r.landed; if (r.landed) { ss[i].position.set(r.x, .09, r.z); ss[i].scale.setScalar(.85 * back(clamp(r.after / .15))); ss[i].rotation.y = i; } });
    const sh = t > sp;
    m.pose({ mood: sh ? 'shock' : 'happy', armL: sh ? [2.3, .45] : [1.35, .1], armR: [1.35, .1], head: [0, sh ? .3 : 0, 0], look: sh ? [0, -1] : [0, 0], blink: blinkAt(t), lift: sh && t < sp + .3 ? .1 : 0 });
    camTo(w, [X + .3, 4.4, 11.6], [X + .3, 4.0, 10.6], [X + .2, 1.4, .9], [X + .2, 1.3, .9], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .38 + .45, 'SPLAT!', 1730, RED, 120); } };
};

// coin rain: bags, eggs, oranges, gold marbles
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, 1.2], [3.8, .4], [-1.8, -2.6], [2.4, -2.8], [-4.6, -1.4], [5, -1.6]].forEach(([x, z], i) => { const b = denimBag({ s: 1.1, gold: i % 2 === 0, tag: i % 2 ? 'HOLD UP' : 'MARBLE BAG', fill: i % 2 ? 'eggs' : 'oranges' }); place(b, x, 0, z, w.scene); b.rotation.y = (i - 2.5) * .3; });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 3 === 0 ? egg(2.4) : i % 3 === 1 ? orange(2.0) : bag({ s: .8 }); w.scene.add(q); return q; });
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

// two bags: both rip, oranges fall out
F.B = () => {
  const w = street({ ...SUN, signs: STORE }); lift(w); const X = HX(2);
  const m = MS(); place(m, X - .4, 0, .4, w.scene); m.rotation.y = .25;
  const b1 = bag({ c: KRAFT2, w: .92, h: 1.3, fill: 'oranges' }), b2 = bag({ w: 1.04, h: 1.05 }); hold(m, b1, .9, .95); hold(m, b2, .88, .95);
  const os = []; for (let i = 0; i < 6; i++) { const o = orange(1); w.scene.add(o); os.push(o); }
  const l1 = label('2 BAGS', 1.9, .6, { bg: CREAM }); place(l1, X - .6, 3.9, 1.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const rp = d * .55; stampIn(l1, t, d * .05, .9);
    b1.userData.fill.visible = t < rp; [b1, b2].forEach((b, k) => b.rotation.z = t > rp ? Math.sin((t - rp) * 22 + k) * .1 * Math.exp(-(t - rp) * 4) : 0);
    os.forEach((o, i) => { const r = fly(o, t - rp - i * .04, [X - .4 + (i - 2.5) * .1, 1.0, 1.4], [(i - 2.5) * 1.1 + 1, .8, .6 + (i % 2) * .5], .24); if (r.landed) { o.position.x += r.after * (2 + i * .3); o.rotation.z = -r.after * 8; } });
    const sh = t > rp; m.pose({ mood: sh ? 'shock' : 'smug', armL: sh ? [2.3, .5] : [1.35, .1], armR: sh ? [2.3, .5] : [1.35, .1], head: [0, sh ? .25 : 0, 0], look: sh ? [.3, -1] : [0, 0], blink: blinkAt(t) });
    camTo(w, [X - .3, 4.0, 12.6], [X - .1, 3.8, 11.8], [X - .3, 1.9, .8], [X - .1, 1.9, .8], eio(t / d)); },
    overlay(g, t, d) { stamp2d(g, t, d * .55 + .05, 'RIP! RIP!', 1520, RED, 130); } };
};

// the oranges roll all the way down Marble Street; Marlo chases them
F.C = () => {
  const w = street({ ...SUN, signs: STORE }); lift(w); const X = HX(2);
  const os = []; for (let i = 0; i < 6; i++) { const o = orange(1); w.scene.add(o); os.push(o); }
  const m = MS(); w.scene.add(m); const cb = label('COME BACK!', 2.6, .7, { bg: RED, fg: '#fff' }); w.scene.add(cb);
  return { w, update(t, d) { tickGutter(w, t * .3);
    os.forEach((o, i) => { const x = X + .6 + i * .45 + t * (4.6 + (i % 3) * .25); o.position.set(x, .24 + Math.abs(Math.sin(t * 9 + i)) * .1, 2.2 + (i % 3) * .4); o.rotation.z = -x / .24; });
    const mx = X - 1 + t * 4.3; m.position.set(mx, 0, 1.6); m.rotation.y = Math.PI / 2; cb.position.set(mx + 1.0, 4.3, 1.6); stampIn(cb, t, d * .3, .9);
    m.pose({ walk: t * 16, mood: 'shock', armL: [2.4, .3], armR: [1.6, .2], head: [0, -.05, 0], blink: blinkAt(t) });
    const cx = mx + .9; camTo(w, [cx, 3.6, 13.0], [cx, 3.6, 13.0], [cx, 1.9, 1.4], [cx, 1.9, 1.4], 0); } };
};

// he still pays $11 for new eggs
F.D = () => {
  const w = street({ ...DUSK, signs: STORE }); lift(w); doorLight(w, HX(2)); const X = HX(2);
  const gr = grocer(); place(gr, X + 1.3, 0, -.3, w.scene); gr.rotation.y = -.45; const bill = label('EGGS $11', 1.5, .9, { bg: CREAM, rad: 10 }); hold(gr, bill, 1.6, 1.0);
  const m = MS(); place(m, X - 1.1, 0, .9, w.scene); m.rotation.y = .45; const bg = bag({ fill: null }); bg.rotation.z = 1.4; place(bg, X - 2.6, .45, 1.6, w.scene);
  [[-.4, 2.0], [.4, 2.4], [1.0, 1.8]].forEach(([x, z]) => place(splat(.9), X + x, .09, z, w.scene));
  return { w, update(t, d) { tickGutter(w, t * .3); gr.pose({ mood: 'smug', armL: [.3, .1], armR: [1.4, .1], head: [-.3, 0, 0] });
    m.pose({ mood: 'sad', armL: [.3, .2], armR: [.3, .2], head: [.3, .2, 0], look: [.5, 0], blink: blinkAt(t) });
    camTo(w, [X + .1, 3.9, 13.2], [X + .1, 3.7, 12.3], [X + .1, 2.4, .2], [X + .1, 2.4, .2], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, '-$11', 1520, RED, 150); } };
};

// next day: a man's bag rips outside the shop, milk everywhere
F.E = () => {
  const w = street({ ...SUN, signs: STORE }); lift(w); const X = HX(2);
  const p = townsperson(5, { top: 0xc9c4ee }); place(p, X + .8, 0, .4, w.scene); p.rotation.y = -.3; const bg = bag({ fill: 'milk' }); hold(p, bg, .9, .95);
  const mk = milk(1.1); w.scene.add(mk); const ms = milkSplat(1); ms.position.set(X + .6, .1, 2.0); w.scene.add(ms);
  const dr = drips(w, 14, MILK, .09); const kl = label('RIP!', 1.6, .7, { bg: RED, fg: '#fff' }); place(kl, X + .9, 4.2, 1.4, w.scene);
  const m = MS(); place(m, X - 2.2, 0, 1.6, w.scene); m.rotation.y = .7;
  return { w, update(t, d) { tickGutter(w, t * .5); const a = d * .4; stampIn(kl, t, a, .9); bg.userData.fill.visible = t < a;
    const r = fly(mk, t - a, [X + .55, 1.1, 1.3], [-.2, .3, .6], .3); mk.rotation.z = r.landed ? 1.45 : clamp(t - a) * 4; mk.visible = t > a;
    ms.visible = r.landed; if (r.landed) ms.scale.set(1.4 * eo(clamp(r.after / .3)), 1, eo(clamp(r.after / .3)));
    for (let i = 0; i < 14; i++) { const q = r.landed ? clamp((r.after - i * .015) / .35) : 0; const an = i / 14 * 6.28; setI(dr, i, X + .6 + Math.cos(an) * q * 1.3, q > 0 && q < 1 ? .1 + Math.sin(q * Math.PI) * .8 : -5, 2.0 + Math.sin(an) * q * .7); } doneI(dr);
    p.pose({ mood: t > a ? 'shock' : 'happy', armL: t > a ? [2.3, .4] : [1.35, .1], armR: t > a ? [2.3, .4] : [1.35, .1], head: [0, t > a ? .3 : 0, 0], look: t > a ? [0, -1] : [0, 0] });
    m.pose({ mood: 'stare', head: [.3, 0, 0], look: [.6, 0], blink: blinkAt(t), ...crossed });
    camTo(w, [X - .4, 3.9, 13.8], [X - .4, 3.8, 12.8], [X - .4, 2.2, .6], [X - .4, 2.2, .6], t / d); } };
};

// the whole street: apples, cans, birthday cakes
F.E2 = () => {
  const w = street({ ...SUN, sh: 30 });
  const P = [[-2.6, .8], [2.6, .8], [-1.4, -1.2], [1.4, -1.2], [0, -2.6]], LY = [3.9, 3.9, 4.6, 4.6, 5.3];
  const TX = ['APPLES', 'CANS', 'CAKE', 'APPLES', 'CANS'], MK = { APPLES: apple, CANS: can, CAKE: cake };
  const ns = P.map(([x, z], i) => { const p = townsperson(i + 3); place(p, x, 0, z, w.scene); const b = bag({ s: .85 }); hold(p, b, .9, .95);
    const it = [0, 1, 2].map(k => { const o = MK[TX[i]](TX[i] === 'CAKE' ? (k ? .0001 : .9) : 1); w.scene.add(o); return o; });
    const l = label(TX[i], 1.9, .5, { bg: RED, fg: '#fff' }); place(l, x, LY[i], z + 1.2, w.scene); return { p, l, it, x, z }; });
  const m = MS(); place(m, 0, 0, 3.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5);
    ns.forEach((n, i) => { const a = .05 + [2, 1, 0, 3, 4][i] * d * .12; stampIn(n.l, t, a, .9);
      n.it.forEach((o, k) => { const r = fly(o, t - a - k * .05, [n.x + (k - 1) * .15, 1.0, n.z + .85], [(k - 1) * 1.2, .5, .6], .2); if (r.landed && TX[i] !== 'CAKE') o.rotation.z = r.after * 6; });
      n.p.pose({ mood: t > a ? 'shock' : 'neutral', armL: t > a ? [2.3, .4] : [1.35, .1], armR: t > a ? [2.3, .4] : [1.35, .1], head: [0, t > a ? .3 : 0, 0], look: t > a ? [0, -1] : [0, 0] }); });
    m.pose({ mood: 'shock', head: [Math.sin(t * 2.4) * .45, -.1, 0], armL: [.2, .25], armR: [.2, .25] });
    camTo(w, [0, 4.4, 16], [0, 5.4, 20], [0, 2.6, 0], [0, 3.0, -.5], eio(t / d)); } };
};

// shop bags are paper thin; nobody makes them stronger
F.G = () => {
  const w = street(SUN);
  const ps = [0, 1, 2, 3].map(i => { const x = [-4.2, -2.1, 2.1, 4.2][i], z = [.6, -.6, -.6, .6][i]; const p = townsperson(i + 6); place(p, x, 0, z, w.scene); const b = bag({ s: .8, fill: ['eggs', 'milk', 'oranges', 'mix'][i] }); hold(p, b, .9, .95); return { p, b }; });
  const m = MS(); place(m, 0, 0, 2.4, w.scene);
  const a = label('PAPER THIN', 4.0, .72, { bg: GOLD }), b = label('NOBODY FIXES IT', 4.0, .72, { bg: RED, fg: '#fff' }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .5);
    ps.forEach((q, i) => { q.b.rotation.z = Math.sin(t * 14 + i) * .06; q.b.children[0].scale.y = 1 - Math.abs(Math.sin(t * 7 + i)) * .05; q.p.pose({ mood: 'sad', armL: [1.35, .1], armR: [1.35, .1], head: [0, .25, Math.sin(t * 2 + i) * .1], look: [0, -1] }); });
    m.pose({ mood: t > d * .65 ? 'idea' : 'stare', armR: t > d * .65 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19], [0, 4.4, 17.8], [0, 3.7, 0], [0, 3.8, 0], eio(t / d)); } };
};

// Hold Up opens: bags sewn from old jeans, $3
F.H = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const sg = w.houses[3].userData.sign;
  const bench = ctable({ c: 0x8a5a35, w: 3.2 }); place(bench, .4, 0, .4, w.scene); const m = MS(); place(m, .4, 0, -.9, w.scene);
  const js = [0, 1].map(i => { const j = jeans(.8); j.rotation.x = -Math.PI / 2; j.rotation.z = (i - .5) * .5; place(j, -.7 + i * .5, 1.55, .5, w.scene); return j; });
  const bs = [0, 1, 2].map(i => { const b = denimBag({ s: .6 }); place(b, .7 + i * .65, 1.52, .3, w.scene); return b; });
  const pr = label('$3 / BAG', 3.0, .8, { bg: GOLD }); place(pr, .4, 1.0, 1.15, w.scene); pr.rotation.z = -.04;
  const tag = label('OLD JEANS', 3.0, .8, { bg: PINK }); place(tag, .4, 6.0, -1.0, w.scene);
  const p = townsperson(2); place(p, 4.6, 0, 1.2, w.scene); p.rotation.y = -.6; const cb = denimBag({ fill: 'mix', s: .85 }); hold(p, cb, .9, .95);
  return { w, update(t, d) {
    tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .3); stampIn(pr, t, d * .78);
    js.forEach((j, i) => popIn(j, t, d * (.3 + i * .06), .8)); bs.forEach((b, i) => popIn(b, t, d * (.45 + i * .07), .6));
    const fx = d * .55; cb.visible = t > fx; cb.position.y = .9 + Math.abs(Math.sin(t * 8)) * .05;
    p.pose({ mood: t > fx ? 'happy' : 'stare', armL: [1.35, .1], armR: [1.35, .1] });
    m.pose({ mood: 'happy', armL: [1.3 + Math.sin(t * 10) * .15, .2], armR: [1.3 + Math.cos(t * 10) * .15, .2], head: t < d * .1 ? [0, -.28, 0] : [0, .05, 0], look: t < d * .1 ? [0, 1] : [0, -.2], blink: blinkAt(t) });
    camTo(w, [1.2, 4.3, 17.5], [1.2, 4.6, 18.5], [1.2, 3.4, -.5], [1.2, 3.6, -.5], eio(t / d));
  } };
};

// 5,000 bags, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 70, rows = 72, n = cols * rows;
  const bd = new THREE.InstancedMesh(new THREE.BoxGeometry(.5, .6, .32), new THREE.MeshStandardMaterial({ roughness: .8, color: 0xffffff }), n); bd.castShadow = true; bd.frustumCulled = false; w.scene.add(bd);
  const hd = new THREE.InstancedMesh(new THREE.BoxGeometry(.3, .04, .04), M(C.gold, .2, .5), n); hd.frustumCulled = false; w.scene.add(hd);
  const TC = [DENIM, DENIM2, 0x5aa9e6, DENIM, 0x7b8fb0, DENIM2], col = new THREE.Color(); for (let i = 0; i < n; i++) bd.setColorAt(i, col.set(TC[i % 6])); bd.instanceColor.needsUpdate = true;
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-34.5 + c, -64 + r * .95]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 BAGS', 3.6, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(bd, i, x, .3 * s, z, s); setI(hd, i, x, .62 * s, z, s); }); doneI(bd); doneI(hd);
    cnt.userData.set((Math.round(Math.min(5000, k) / 10) * 10).toLocaleString('en-US') + ' BAGS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// the winter market
function snow(w, n = 120, seed = 4) { const r = rand(seed); const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), n); m.frustumCulled = false; w.scene.add(m);
  const D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 22, r() * 10, (r() - .5) * 8 + 2, .8 + r() * .8]); return t => { D.forEach((p, i) => setI(m, i, p[0] + Math.sin(t + i) * .3, ((p[1] - t * p[3]) % 10 + 10) % 10, p[2])); doneI(m); }; }
F.J = () => {
  const w = street({ ...SUN, bg: 0xcfe3ef, signs: SHOP }); lift(w); bunting(w, -7, 7, 6.6, .3); const sn = snow(w);
  const bn = label('WINTER MARKET', 4.8, .9, { bg: GOLD }); place(bn, 0, 7.0, .8, w.scene);
  [[-4.2, .6], [4.2, .6]].forEach(([x, z], k) => { const tb = ctable({ s: .8 }); place(tb, x, 0, z, w.scene); [0, 1].forEach(i => { const b = denimBag({ s: .55, fill: k ? 'oranges' : 'eggs' }); place(b, -.5 + i * 1.0, 1.52, 0, tb.userData.tl); }); });
  const ps = [0, 1, 2, 3].map(i => { const p = townsperson(i + 1); place(p, [-5.8, 5.8, -2.6, 2.6][i], 0, [1.8, 1.8, 3.2, 3.2][i], w.scene); p.rotation.y = [.8, -.8, .4, -.4][i]; return p; });
  const m = MS(); place(m, 0, 0, 1.6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5); sn(t); stampIn(bn, t, d * .1, .9);
    ps.forEach((p, i) => p.pose({ mood: 'happy', armL: [.9, .2], armR: [.9, .2], head: [0, .1, 0] }));
    m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 6)) * .08, blink: blinkAt(t) });
    camTo(w, [0, 4.4, 17], [0, 4.4, 15.8], [0, 3.5, 0], [0, 3.5, 0], t / d); } };
};

// the night before: the sewing machine breaks; 500 bags not finished
F.J2 = () => {
  const w = street({ ...NIGHT, signs: SHOP, sh: 30 }); lift(w); doorLight(w, 0, 14);
  const tb = ctable({ w: 3.0, d: 1.6 }); place(tb, 0, 0, .6, w.scene); const sw = sewing(1); place(sw, -.3, 1.52, 0, tb.userData.tl);
  const r = rand(9), np = 40; const pc = new THREE.InstancedMesh(new THREE.BoxGeometry(.7, .06, .5), new THREE.MeshStandardMaterial({ roughness: .85, color: 0xffffff }), np); pc.castShadow = true; pc.frustumCulled = false; w.scene.add(pc);
  const col = new THREE.Color(); for (let i = 0; i < np; i++) pc.setColorAt(i, col.set([DENIM, DENIM2, 0x5aa9e6][i % 3])); pc.instanceColor.needsUpdate = true;
  const PD = []; for (let i = 0; i < np; i++) { const a = r() * 6.28, rr = 1.8 + r() * 3.2; PD.push([Math.cos(a) * rr, Math.sin(a) * rr * .45 + 1.6, Math.floor(r() * 4), r() * 3]); }
  const sp = drips(w, 16, 0xffd23a, .06); const sm = drips(w, 10, 0x8d99ae, .3);
  const m = MS(); place(m, 1.8, 0, 2.2, w.scene); m.rotation.y = -.3;
  const cn = label('500 BAGS', 3.0, .8, { bg: CREAM }); place(cn, .3, 4.0, 1.8, w.scene);
  return { w, update(t, d) { const s0 = d * .12;
    PD.forEach((p, i) => setI(pc, i, p[0], .04 + p[2] * .07, p[1], 1, 0, p[3])); doneI(pc);
    const br = t > s0; sw.userData.wh.rotation.x = br ? 0 : t * 12; sw.rotation.z = br && t < s0 + .4 ? Math.sin(t * 60) * .03 : 0;
    for (let i = 0; i < 16; i++) { const q = br ? ((t - s0) * 2.2 + i / 16) % 1 : -1; const a = i * 2.4; setI(sp, i, -.9 + Math.cos(a) * q * 1.2, q >= 0 ? 2.4 + Math.sin(q * Math.PI) * 1.2 - q * .8 : -5, .6 + Math.sin(a) * q * .8, 1 - q * .7); } doneI(sp);
    for (let i = 0; i < 10; i++) { const q = br ? ((t - s0) * .7 + i / 10) % 1 : -1; setI(sm, i, -.2 + Math.sin(i * 3 + q * 4) * .4, q >= 0 ? 2.8 + q * 3.5 : -5, .5, q >= 0 ? .4 + q * 1.4 : .001); } doneI(sm);
    popIn(cn, t, d * .55);
    m.pose({ mood: br ? 'shock' : 'happy', armL: br ? [2.5, .4] : [.9, .2], armR: br ? [2.5, .4] : [.9, .2], head: [.2, -.1, 0], lift: br ? Math.abs(Math.sin(t * 8)) * .06 : 0 });
    camTo(w, [.3, 4.4, 13.5], [.3, 4.8, 15], [.3, 2.5, .5], [.3, 2.7, .5], t / d, t > s0 && t < s0 + .5 ? .05 : 0, t); },
    overlay(g, t, d) { if (t > d * .12 && t < d * .12 + .08) { g.fillStyle = 'rgba(255,235,170,.35)'; g.fillRect(0, 0, W, H); } stamp2d(g, t, d * .14, 'BROKEN', 1520, RED, 130); } };
};

// knock on every door: neighbours sew by hand all night
F.K = () => {
  const w = street({ ...NIGHT, sun: .9, env: .5, signs: SHOP }); lift(w); doorLight(w, 0, 14);
  const tbs = [-4.8, -1.6, 1.6, 4.8].map(x => { const tb = ctable({ s: .6 }); place(tb, x, 0, -.8, w.scene); const j = jeans(.9); j.rotation.x = -Math.PI / 2; place(j, 0, 1.53, 0, tb.userData.tl); return tb; });
  const ITEMS = [() => spool(0xe4572e), () => jeans(.5), () => spool(0x2e86ff), () => spool(0xf5b700), () => jeans(.5), () => spool(0x2fa36b)];
  const ks = []; for (let i = 0; i < 6; i++) { const p = townsperson(i + 1); const it = ITEMS[i](); it.scale.multiplyScalar(1.5); hold(p, it, 1.6, .9); w.scene.add(p); ks.push({ p, sx: [-12, 12, -14, 14, -16, 16][i], ex: [-4.8, 4.8, -1.6, 1.6, -3.2, 3.2][i] }); }
  const m = MS(); place(m, 0, 0, 2.8, w.scene);
  const tl = label('EVERY DOOR', 3.2, .8, { bg: GOLD }); place(tl, 0, 6.3, -.5, w.scene);
  const it = ['BY HAND', 'ALL NIGHT'].map((s, i) => { const l = label(s, 2.5, .6, { bg: CREAM }); place(l, -1.5 + i * 3, 5.3, -.2, w.scene); return l; });
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(tl, t, d * .05); it.forEach((l, i) => stampIn(l, t, d * (.55 + i * .12), .9));
    ks.forEach((k, i) => { const q = eio(prog(t, d * .1 + i * d * .04, d * .55 + i * d * .04)); k.p.position.set(lerp(k.sx, k.ex, q), 0, .6); k.p.rotation.y = q < 1 ? (k.sx < 0 ? 1.3 : -1.3) : 0;
      k.p.pose({ walk: q < 1 ? t * 12 + i : undefined, mood: 'happy', armL: q < 1 ? [1.35, .1] : [1.2 + Math.sin(t * 12 + i) * .25, .1], armR: [1.35, .1] }); });
    m.pose({ mood: 'idea', armL: [2.4, .3], armR: [.3, .2], head: [Math.sin(t * 2) * .3, -.05, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.2, 20], [0, 4.2, 18.5], [0, 2.6, -.5], [0, 2.6, -.5], eio(t / d)); } };
};

// morning: every bag is ready
F.K2 = () => {
  const w = street({ ...DAWN, signs: SHOP }); lift(w);
  const bs = []; for (let i = 0; i < 10; i++) { const tb = ctable({ s: .6 }); place(tb, -6.4 + (i % 5) * 3.2, 0, i < 5 ? -.4 : 2.0, w.scene); [0, 1, 2].forEach(k => { const b = denimBag({ s: .4, tag: null }); place(b, -.75 + k * .75, 1.52, 0, tb.userData.tl); bs.push(b); }); }
  const m = MS(); place(m, 0, 0, 3.6, w.scene); const ok = label('ALL READY', 3.0, .75, { bg: GREEN, fg: '#fff' }); place(ok, 0, 6.2, 0, w.scene);
  const ck = label('MORNING', 2.4, .6, { bg: CREAM }); place(ck, -2.6, 7.1, 0, w.scene);
  return { w, update(t, d) { tickGutter(w, t); popIn(ck, t, .03); bs.forEach((b, i) => popIn(b, t, .05 + i * d * .016, .4)); stampIn(ok, t, d * .6);
    m.pose({ mood: t > d * .6 ? 'happy' : 'smug', armL: t > d * .6 ? [2.4, .5] : [.3, .2], armR: t > d * .6 ? [2.4, .5] : [.3, .2], head: [0, -.05, 0], lift: t > d * .6 ? Math.abs(Math.sin(t * 7)) * .12 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 19], [0, 4.8, 21], [0, 3.2, -.5], [0, 3.4, -.5], t / d); } };
};

// Marble Bags: gold handles that hold 100 pounds
F.M = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); w.houses[3].userData.sign.visible = false;
  const m = MS(); place(m, -.2, 0, .6, w.scene); const bg = goldBag({ w: 1.15, h: 1.2 }); hold(m, bg, .85, .95);
  const wt = weight(1); w.scene.add(wt);
  const shine = new THREE.PointLight(0xffd36b, 0, 6); place(shine, -.2, 1.6, 3.2, w.scene);
  const tl = label('MARBLE BAGS', 3.2, .8, { bg: GOLD }); place(tl, -.2, 4.1, .4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .6); const sw = d * .4; stampIn(tl, t, .08);
    const q = prog(t, sw - .35, sw); wt.position.set(-.2, lerp(7.5, 1.75, q * q), 1.55); wt.rotation.y = .2;
    const dip = t > sw ? Math.sin(clamp((t - sw) / .35) * Math.PI) * .15 : 0; bg.position.y = .85 - dip; wt.position.y -= t > sw ? dip : 0;
    shine.intensity = t > sw + .2 ? 14 * Math.exp(-(t - sw - .2) * 2) + 3 : 0;
    m.pose({ mood: t > sw + .3 ? 'smug' : (t > sw ? 'shock' : 'idea'), armL: [1.35, .1], armR: [1.35, .1], head: [0, -.05, 0], lift: -dip * .5, blink: blinkAt(t) });
    camTo(w, [-.1, 4.6, 12.0], [-.1, 4.3, 11.2], [-.1, 2.1, .8], [-.1, 2.1, .8], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .72, 'HOLDS!', 1520, GREEN, 130); } };
};

F.M2 = () => {
  const w = street({ signs: SHOP, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$3', 2.2, 1.1, { bg: CREAM }), b = label('$10', 2.6, 1.3, { bg: GOLD }), fr = label('A BAG', 3.0, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = goldBag({ s: .6, tag: null }); hold(p, s, 1.0, .9); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => s.rotation.y = Math.sin(t * 3 + i) * .3); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot drones carry your shopping
F.N = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); const X = HX(4); const rb = robot(); place(rb, X - 1.8, 0, -.8, w.scene); rb.scale.setScalar(1.2);
  const dr = drone(); w.scene.add(dr); const db = bag({ fill: 'mix', s: .8 }); place(db, 0, -1.85, 0, dr);
  const m = MS(); place(m, X - 3.1, 0, 2.4, w.scene); m.rotation.y = .9; const pr = label('ROBOT DRONES', 4.0, .8, { bg: RED, fg: '#fff' }); place(pr, X - .4, 6.9, -1.0, w.scene);
  const ph = label('CARRIES SHOPPING', 3.4, .7, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - .2, 1.0, 2.2, w.scene);
  return { w, update(t, d) { tickGutter(w, t); rb.userData.arms.forEach((a, i) => a.rotation.x = -1.4 - Math.sin(t * 20 + i * 3) * .2);
    dr.userData.spin(t); dr.position.set(X + 1.2 + Math.sin(t * 1.5) * .3, 4.2 + Math.sin(t * 3) * .15, .6); stampIn(pr, t, d * .05); popIn(ph, t, d * .45);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.2, 0], look: [.6, .5], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - .8, 4.4, 18.5], [X - .8, 4.4, 17.3], [X - .8, 3.2, -.5], [X - .8, 3.2, -.5], t / d); } };
};

// day one: the drones drop eggs on the whole street
F.N2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w);
  const ds = [0, 1, 2].map(i => { const d = drone(); w.scene.add(d); const b = bag({ fill: 'eggs', s: .7 }); place(b, 0, -1.7, 0, d); return { d, b }; });
  const ps = [0, 1, 2].map(i => { const p = townsperson(i + 5); place(p, [-3.2, 0, 3.2][i], 0, 1.6, w.scene); return p; });
  const es = [], ss = []; for (let i = 0; i < 12; i++) { const e = egg(1); w.scene.add(e); es.push(e); const s = splat(.8); w.scene.add(s); ss.push(s); }
  return { w, update(t, d) { tickGutter(w, t); const b = d * .2;
    ds.forEach((o, i) => { const on = t > b; o.d.userData.bad(on); o.d.userData.spin(t); o.d.position.set([-3.2, 0, 3.2][i] + (on ? Math.sin(t * 9 + i) * .5 : 0), 6.2 + Math.sin(t * 4 + i) * .2, 1.4); o.d.rotation.z = on ? Math.sin(t * 14 + i) * .25 : 0; o.b.userData.fill.visible = t < b; });
    es.forEach((e, i) => { const k = i % 3, D = ds[k].d; const r = fly(e, t - b - Math.floor(i / 3) * .12, [D.position.x + (i % 2 - .5) * .3, 4.4, 1.4], [(i % 4 - 1.5) * .8, 0, .5 + (i % 3) * .3]);
      e.visible = t > b && !r.landed; ss[i].visible = r.landed; if (r.landed) { ss[i].position.set(r.x, .09, r.z); ss[i].scale.setScalar(.8 * back(clamp(r.after / .15))); ss[i].rotation.y = i; } });
    ps.forEach((p, i) => p.pose({ mood: t > b + .3 ? 'shock' : 'neutral', armL: t > b + .3 ? [2.8, .3] : [.2, .1], armR: t > b + .3 ? [2.8, .3] : [.2, .1], head: [0, -.1, 0], lift: t > b ? Math.abs(Math.sin(t * 8 + i)) * .08 : 0 }));
    camTo(w, [0, 4.2, 16.5], [0, 4.4, 17.5], [0, 3.4, .5], [0, 3.4, .5], t / d, t > b + .4 && t < b + .8 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, 'SPLAT!', 1730, RED, 120); } };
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
  const wl = label('WAITING LIST: 10,000 SHOPS', 6.4, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// last week: back to the same shop (R); same street, same eggs (S); not one cracked (S2)
function home(final) {
  return () => {
    const w = street({ ...SUN, signs: STORE }); lift(w); const X = HX(2);
    const gr = grocer(); place(gr, X + 2.0, 0, .2, w.scene); gr.rotation.y = -.6;
    const m = MS(); w.scene.add(m); const bg = goldBag({ fill: 'eggs' }); hold(m, bg, .9, .95);
    const dt = label('LAST WEEK', 2.4, .65, { bg: CREAM }); place(dt, X, 5.9, 0, w.scene);
    let sw = 1;
    return { w, update(t, d, P) { tickGutter(w, t * .4);
      if (!final) { popIn(dt, t, .05); const q = eio(prog(t, 0, d * .7)); m.position.set(lerp(X - 7, X, q), 0, .3); m.rotation.y = q < 1 ? 1.4 : 0;
        m.pose({ walk: q < 1 ? t * 10 : undefined, mood: 'happy', armL: [1.35, .1], armR: [1.35, .1], blink: blinkAt(t) });
        gr.pose({ mood: 'happy', armL: [.3, .1], armR: [2.4, .3], head: [-.4, 0, 0] });
        camTo(w, [X - 1.5, 3.9, 15.5], [X, 3.8, 14.2], [X - 1.5, 2.8, 0], [X, 2.8, 0], eio(t / d)); }
      else { dt.visible = false; sw = P ? P('S2', 0) : d * .55; m.position.set(X, 0, .3); m.rotation.y = 0; const still = t > sw;
        bg.rotation.z = still ? Math.sin((t - sw) * 9) * .35 : Math.sin(t * 5) * .1;
        m.pose({ mood: still ? 'happy' : 'stare', armL: [1.35, .1], armR: [1.35, .1], head: [0, still ? -.05 : .3, 0], look: still ? [0, 0] : [0, -1], blink: blinkAt(t), lift: still ? Math.abs(Math.sin((t - sw) * 6)) * .1 : 0 });
        gr.pose({ mood: still ? 'happy' : 'neutral', armL: still ? [2.3, .4] : [.3, .1], armR: [.3, .1], head: [-.4, 0, 0] });
        camTo(w, [X + .2, 3.4, 10.5], [X + .2, 3.3, 9.5], [X + .2, 2.1, 1.0], [X + .2, 2.1, 1.0], eio(t / d)); } },
      overlay(g, t, d) { if (final) { if (t < sw) { stamp2d(g, t, .05, 'SAME STREET', 420, INK, 90); stamp2d(g, t, Math.min(sw - .3, .55), 'SAME EGGS', 600, RED, 90); } sticky(g, t, sw + .05, ['NOT ONE', 'CRACKED'], 700, 'HOLD UP'); } } };
  };
}
F.R = home(false); F.S = home(true);

F.Z = recap(['RIPPED GROCERY BAG', 'JEANS BAGS, $3', '$1,000,000'], ALL);
