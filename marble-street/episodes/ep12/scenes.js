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
const SIS = { top: 0x7b5fc7, pant: 0x2f5a57, skin: 0xa86a3f, hair: 0x1f172e, style: 'bun', sockL: 0xf5b700, sockR: 0xf5b700 };
const sister = () => person(SIS);
const hold = (p, o, y = 1.3, z = 1.0) => { place(o, 0, y, z, p); return o; };
const HX = i => (i - 3) * 6.55; // 3 = Marlo's house
const lift = (w, y = 4.8) => w.houses.forEach(h => { if (h.userData.sign) h.userData.sign.position.y = y; });
const SHOP = ['', '', '', 'WRAP 7', '', '', ''];
const ALL = ['ODD PAIRS', 'BUILT RIGHT', 'PLANT HOTEL', 'WRAP 7', 'SORRY CAKE', 'PEDAL POWER', 'UNTANGLED'];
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

// ---------- props: gift wrapping
const cvTex = (wd, ht, draw, rep = 1) => { const c = document.createElement('canvas'); c.width = wd; c.height = ht; draw(c.getContext('2d'), wd, ht); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; };
const star = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.5708, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
const PAPERS = {
  candy: g => { g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e4572e'; for (let x = -256; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 32, 0); g.lineTo(x + 288, 256); g.lineTo(x + 256, 256); g.fill(); } },
  green: g => { g.fillStyle = '#2fa36b'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fbf7ee'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 12, 0, 7); g.fill(); } },
  blue: g => { g.fillStyle = '#2e86ff'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f5b700'; [[60, 60], [190, 80], [110, 170], [220, 210], [30, 210]].forEach(([x, y]) => star(g, x, y, 26)); },
  gold: g => { g.fillStyle = '#f5b700'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fbf7ee'; for (let y = 0; y < 256; y += 64) g.fillRect(0, y, 256, 18); },
  plum: g => { g.fillStyle = '#7b5fc7'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#f2a9a0'; [[64, 64], [192, 64], [64, 192], [192, 192]].forEach(([x, y]) => star(g, x, y, 30)); },
};
const PK = ['candy', 'green', 'blue', 'gold', 'plum'];
const PM = {};
const paper = (k, rep = 1, flat = false) => PM[k + rep + flat] ??= new THREE.MeshStandardMaterial({ map: cvTex(256, 256, PAPERS[k], rep), roughness: .7, flatShading: flat });
// kids' drawings: crayon pictures on cream paper
const KIDC = ['#e4572e', '#2e86ff', '#2fa36b', '#f5b700', '#7b5fc7', '#ff7aa8'];
function drawKid(g, wd, ht, i) {
  const r = rand(20 + i); g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, wd, ht); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 14;
  const c = k => KIDC[(i + k) % 6];
  const sun = (x, y) => { g.fillStyle = '#f5b700'; g.beginPath(); g.arc(x, y, 50, 0, 7); g.fill(); g.strokeStyle = '#f5b700'; for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(x + Math.cos(a * .785) * 64, y + Math.sin(a * .785) * 64); g.lineTo(x + Math.cos(a * .785) * 96, y + Math.sin(a * .785) * 96); g.stroke(); } };
  const kind = i % 4;
  if (kind === 0) { sun(110, 110); g.fillStyle = c(1); g.fillRect(230, 250, 200, 170); g.fillStyle = c(0); g.beginPath(); g.moveTo(210, 255); g.lineTo(330, 150); g.lineTo(450, 255); g.fill(); g.fillStyle = '#14213d'; g.fillRect(310, 330, 44, 90); }
  else if (kind === 1) { g.fillStyle = '#2fa36b'; g.beginPath(); g.moveTo(256, 60); g.lineTo(400, 400); g.lineTo(112, 400); g.fill(); g.fillStyle = '#8a5a35'; g.fillRect(226, 400, 60, 70); g.fillStyle = '#f5b700'; star(g, 256, 70, 46); KIDC.forEach((k, j) => { g.fillStyle = k; g.beginPath(); g.arc(170 + (j % 3) * 85, 220 + Math.floor(j / 3) * 110, 18, 0, 7); g.fill(); }); }
  else if (kind === 2) { [0, 1, 2, 3, 4].forEach(j => { g.strokeStyle = KIDC[j]; g.lineWidth = 26; g.beginPath(); g.arc(256, 400, 260 - j * 30, Math.PI, 0); g.stroke(); }); g.fillStyle = '#5aa9e6'; for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(80 + j * 110, 450, 40, 0, 7); g.fill(); } }
  else { sun(400, 100); g.strokeStyle = '#14213d'; g.lineWidth = 12; [150, 330].forEach(x => { g.beginPath(); g.arc(x, 210, 40, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x, 250); g.lineTo(x, 360); g.moveTo(x - 60, 290); g.lineTo(x + 60, 290); g.moveTo(x, 360); g.lineTo(x - 45, 450); g.moveTo(x, 360); g.lineTo(x + 45, 450); g.stroke(); }); g.fillStyle = '#e4572e'; g.beginPath(); g.moveTo(240, 180); g.bezierCurveTo(200, 140, 170, 200, 240, 240); g.bezierCurveTo(310, 200, 280, 140, 240, 180); g.fill(); }
  g.strokeStyle = c(3); g.lineWidth = 8; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(30 + r() * 450, 40 + r() * 430); g.stroke();
}
const KT = {}, KM = {};
const kidTex = i => KT[i] ??= cvTex(512, 512, (g, w, h) => drawKid(g, w, h, i));
const kidMat = i => KM[i % 8] ??= new THREE.MeshStandardMaterial({ map: kidTex(i % 8), roughness: .75, side: THREE.DoubleSide });
export const drawing = (i, s = 1) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), kidMat(i)); p.scale.setScalar(s); return p; };
// a neat gift: paper box, ribbon cross, bow
const RIB = [0xf5b700, 0xe4572e, 0xfbf7ee, 0x2e86ff];
export function gift(s = 1, o = {}) {
  const g = new THREE.Group(); const wd = o.w ?? 1, ht = o.h ?? .8, dp = o.d ?? 1;
  const mat = o.kid !== undefined ? kidMat(o.kid) : paper(o.p ?? 'candy');
  place(box(wd, ht, dp, mat, .04, .7), 0, ht / 2, 0, g);
  const rc = o.rib ?? (o.kid !== undefined ? 0xe4572e : RIB[(PK.indexOf(o.p ?? 'candy') + 1) % 4]), rm = M(rc, .35, .1);
  place(box(wd + .03, ht + .03, .14, rm, .02), 0, ht / 2, 0, g); place(box(.14, ht + .03, dp + .03, rm, .02), 0, ht / 2, 0, g);
  [-1, 1].forEach(k => { const b = mesh(new THREE.TorusGeometry(.17, .055, 10, 20), rm); b.scale.set(1, .7, 1); b.rotation.set(0, k * .5, k * .5); place(b, k * .14, ht + .1, 0, g); });
  place(sph(.07, rm), 0, ht + .06, 0, g);
  g.scale.setScalar(s); return g;
}
// the crumpled potato: lumpy paper ball covered in tape
export function potato(s = 1, o = {}) {
  const g = new THREE.Group(); const geo = new THREE.IcosahedronGeometry(.75, 3); const ps = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < ps.count; i++) { v.fromBufferAttribute(ps, i); const n = v.clone().normalize(); const k = 1 + .13 * Math.sin(n.x * 7.1 + n.y * 3.3) * Math.cos(n.z * 6.2 - n.y * 4.1) + .07 * Math.sin(n.x * 17 + n.z * 13 + n.y * 9); v.copy(n.multiplyScalar(.75 * k)); ps.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals(); const body = mesh(geo, paper(o.p ?? 'candy', 1.4, true)); body.scale.set(1.25, .82, 1); place(body, 0, .62, 0, g);
  const tm = M(0xeef6ff, .15, 0, { transparent: true, opacity: .72 }); const r = rand(o.seed ?? 3), tapes = [];
  for (let i = 0; i < (o.n ?? 14); i++) { const tp = box(.95, .02, .2, tm, .01); const a = r() * 6.28, b = (r() - .3) * 1.4; const n = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); tp.position.set(n.x * .9, .62 + n.y * .62, n.z * .76); tp.lookAt(tp.position.clone().add(n)); tp.rotateX(Math.PI / 2); tp.rotateY(r() * 3); g.add(tp); tapes.push(tp); }
  const bw = mesh(new THREE.TorusGeometry(.16, .05, 8, 16), M(0xf5b700, .35)); bw.rotation.set(.4, .3, 1.1); place(bw, .25, 1.25, .1, g);
  g.userData = { tapes, bow: bw, setTape(k) { tapes.forEach((t, i) => t.visible = i < k * tapes.length); } };
  g.scale.setScalar(s); return g;
}
export function tapeRoll(s = 1) {
  const g = new THREE.Group(); const t = mesh(new THREE.TorusGeometry(.32, .12, 14, 32), M(0xe8f2ff, .12, 0, { transparent: true, opacity: .82 })); g.add(t);
  const core = cyl(.21, .21, .24, 0xc49a6c, 24); core.rotation.x = Math.PI / 2; g.add(core); g.userData.t = t; g.scale.setScalar(s); return g;
}
function paperRoll(k = 'candy', len = 2.2, s = 1) { const g = new THREE.Group(); const r = cyl(.22, .22, len, paper(k, 1), 28); r.rotation.z = Math.PI / 2; g.add(r); g.scale.setScalar(s); return g; }
function emptyRoll(len = 2.2) { const r = cyl(.1, .1, len, 0xc49a6c, 18); r.rotation.z = Math.PI / 2; return r; }
function table(s = 1, c = 0xc98f55) {
  const g = new THREE.Group(); place(box(2.8, .14, 1.4, c, .04), 0, 1.45, 0, g);
  [[-1.25, -.55], [1.25, -.55], [-1.25, .55], [1.25, .55]].forEach(([x, z]) => place(box(.12, 1.4, .12, 0x8a5a35, .03), x, .7, z, g));
  g.scale.setScalar(s); return g;
}
function sheet(k, s = 1) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshStandardMaterial({ map: paper(k).map, roughness: .7, side: THREE.DoubleSide })); p.castShadow = true; p.scale.setScalar(s); return p; }
function snow(w, n = 160, seed = 2) {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), n); m.frustumCulled = false; w.scene.add(m); const r = rand(seed);
  const D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 26, r() * 12, (r() - .5) * 10 + 2, .8 + r() * .8, r() * 6]);
  return t => { D.forEach((p, i) => setI(m, i, p[0] + Math.sin(t + p[4]) * .3, ((p[1] - t * p[3]) % 12 + 12) % 12, p[2])); doneI(m); };
}

function marbleScene(second, hitF = .44) {
  return () => {
    const w = street({ bg: second ? 0xf9d7a0 : 0xa9bde0, env: .75, signs: second ? SHOP : [] }); lift(w); const m = MS(); place(m, 0, 0, -1, w.scene);
    if (second) [-4.4, -2.9, 4.4].forEach((x, i) => { const e = gift(.9, { kid: i + 1 }); place(e, x, 0, -2.0, w.scene); e.rotation.y = .3 * i; });
    else { const p = potato(.8); place(p, -3.4, 0, -1.6, w.scene); }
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
// two hours: Marlo at a table on the sidewalk, wrapping one present
F.A = () => {
  const w = street(DUSK); doorLight(w); const tb = table(1); place(tb, .8, 0, 1.0, w.scene);
  const po = potato(.85, { n: 16 }); place(po, 1.2, 1.52, 1.0, w.scene);
  const tr = tapeRoll(.8); place(tr, -.2, 1.75, 1.3, w.scene); tr.rotation.y = .4;
  const rl = paperRoll('candy', 2.0, .9); place(rl, .9, 1.75, .45, w.scene); rl.rotation.y = .15;
  const m = MS(); place(m, -1.0, 0, 1.4, w.scene); m.rotation.y = .6;
  const ck = label('1 PM', 1.8, .7, { bg: CREAM }); place(ck, -1.2, 5.9, 0, w.scene);
  const hr = label('2 HOURS', 2.6, .75, { bg: RED, fg: '#fff' }); place(hr, 1.0, 5.0, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); popIn(ck, t, .04); ck.userData.set((1 + Math.min(2, Math.floor(prog(t, .2, d * .6) * 3))) + ' PM'); const b = d * .5; stampIn(hr, t, b);
    po.userData.setTape(prog(t, 0, d * .85)); tr.position.y = 1.75 + Math.abs(Math.sin(t * 9)) * .15;
    m.pose({ mood: t > b ? 'sad' : 'stare', armL: [1.2 + Math.sin(t * 9) * .15, .1], armR: [1.4 + Math.cos(t * 9) * .2, .1], head: [.35, .25, 0], look: [.5, -.5], blink: blinkAt(t) });
    camTo(w, [0, 3.7, 15], [0, 3.5, 13.6], [0, 2.9, 0], [0, 2.8, 0], eio(t / d)); } };
};

// coin rain: Marlo floats in a storm of gifts, tape and gold marbles
F.A2 = () => {
  const w = world(0x27406e, { floor: 0x33548a, env: .7, sun: 2.5, sh: 16 }); const r = rand(6);
  [[-3.6, 0, 1.2, .9], [3.8, 0, .4, 1.0], [-1.8, 0, -2.6, .85], [2.4, 0, -2.8, .95], [-4.6, 0, -1.4, .8], [5, 0, -1.6, .8]].forEach(([x, y, z, s], i) => { const b = gift(s * 1.3, { p: PK[i % 5], h: .7 + (i % 3) * .3 }); place(b, x, y, z, w.scene); b.rotation.y = (i - 2.5) * .3; });
  const fl = [0, 1, 2, 3, 4, 5].map(i => { const q = i % 3 === 2 ? tapeRoll(1.1) : gift(.75, { p: PK[(i + 2) % 5] }); w.scene.add(q); return q; });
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

// close-up: half a roll of tape, three torn sheets
F.B = () => {
  const w = street(DUSK); doorLight(w); const tb = table(1); place(tb, 0, 0, 1.4, w.scene);
  const tr = tapeRoll(1.3); place(tr, -.7, 1.95, 1.6, w.scene); tr.rotation.x = -.3;
  const sh = [0, 1, 2].map(i => { const s = sheet(['candy', 'green', 'blue'][i], .7); place(s, .3 + i * .6, 1.85, 2.3, w.scene); s.rotation.set(-.5, (i - 1) * .3, (i - 1) * .35); return s; });
  sh.forEach(s => { const q = new THREE.Mesh(new THREE.PlaneGeometry(.07, 1.05), M(0x14213d, .9, 0, { side: THREE.DoubleSide })); q.position.z = .01; q.rotation.z = .2; s.add(q); });
  const l1 = label('HALF A ROLL', 2.4, .6, { bg: GOLD }), l2 = label('3 TORN', 2.0, .6, { bg: PINK }); place(l1, -.9, 5.3, 1.6, w.scene); place(l2, .9, 4.6, 1.7, w.scene); l1.scale.setScalar(.85); l2.scale.setScalar(.85);
  const m = MS(); place(m, -.2, 0, -.3, w.scene);
  return { w, update(t, d) { const a = d * .04, b = d * .45; stampIn(l1, t, a); stampIn(l2, t, b);
    tr.userData.t.scale.setScalar(lerp(1, .78, prog(t, 0, d * .4))); tr.rotation.z = -t * 3;
    sh.forEach((s, i) => popIn(s, t, b + .1 + i * .12, .7));
    m.pose({ mood: t > b ? 'shock' : 'stare', armL: t > b ? [1.5, .3] : [.3, .2], armR: t > b ? [1.5, .3] : [.3, .2], head: [0, .25, 0], look: [0, -.4], blink: blinkAt(t) });
    camTo(w, [0, 3.9, 13.2], [0, 3.7, 12.4], [0, 2.8, 1.2], [0, 2.8, 1.2], eio(t / d)); } };
};

// the result: a crumpled potato
F.C = () => {
  const w = street(DUSK); doorLight(w); const tb = table(1); place(tb, .9, 0, 1.0, w.scene);
  const po = potato(1.05, { n: 18 }); place(po, 1.0, 1.52, 1.0, w.scene); po.userData.setTape(1);
  const m = MS(); place(m, -1.4, 0, 1.4, w.scene); m.rotation.y = .35;
  const gl = new THREE.PointLight(0xfff0b0, 0, 7); place(gl, 1.0, 3.4, 3.0, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const b = d * .4, on = t > b;
    po.rotation.y = Math.sin(t * 2) * .2; gl.intensity = on ? 16 : 0;
    m.pose({ mood: on ? 'sad' : 'happy', armR: on ? [.4, .2] : [2.3, .4], armL: on ? [.4, .2] : [2.3, .4], head: [.25, .1, 0], look: [.4, -.2], blink: blinkAt(t) });
    camTo(w, [.2, 3.6, 13.6], [.2, 3.4, 12.6], [.2, 2.4, 1.0], [.2, 2.4, 1.0], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .45, 'POTATO?', 420, RED, 130); } };
};

// his sister laughs; $20 of paper gone
F.D = () => {
  const w = street(DUSK); doorLight(w); const s = sister(); place(s, 1.4, 0, .8, w.scene); s.rotation.y = -.45;
  const po = potato(.62, { n: 14 }); hold(s, po, 1.35, .95); po.userData.setTape(1);
  const m = MS(); place(m, -1.5, 0, 1.2, w.scene); m.rotation.y = .45;
  const bin = cyl(.55, .45, 1.1, 0x8d99ae, 24); place(bin, -3.2, .55, 1.4, w.scene);
  const scraps = [0, 1, 2].map(i => { const q = sheet(PK[i], .5); w.scene.add(q); return q; });
  const ha = label('HA HA HA', 2.6, .7, { bg: GOLD }); place(ha, 1.6, 5.5, .6, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .3); const a = d * .08, c = d * .6; stampIn(ha, t, a); ha.rotation.z = Math.sin(t * 14) * .06;
    s.pose({ mood: 'happy', armL: [.9, .3], armR: [1.4, .1], head: [0, -.15 + Math.sin(t * 16) * .06, 0], lift: Math.abs(Math.sin(t * 9)) * .12 });
    scraps.forEach((q, i) => { const f = prog(t, c + i * .1, c + .45 + i * .1); q.visible = f > 0; q.position.set(lerp(-1.2, -3.2, f), lerp(2.4, 1.0, f) + Math.sin(f * Math.PI) * 1.2, lerp(1.6, 1.4, f)); q.rotation.set(f * 4, f * 3, i); });
    m.pose({ mood: t > c ? 'sad' : 'stare', armL: [.3, .2], armR: t > c ? [.9, .5] : [.3, .2], head: [.3, .1, 0], look: [.5, 0], blink: blinkAt(t) });
    camTo(w, [-.1, 3.9, 15.5], [-.1, 3.7, 14.6], [-.1, 2.7, .8], [-.1, 2.7, .8], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, '-$20', 1520, RED, 150); } };
};

// neighbour taped to a box
function tapedGuy(w, x, k, z = -1.0) {
  const p = townsperson(k + 3); place(p, x, 0, z, w.scene); p.rotation.y = .2;
  const bx = box(1.5, 1.1, 1.0, 0xc49a6c, .04, .85); place(bx, x + .25, .75, z + .75, w.scene); bx.rotation.y = .2;
  const tm = M(0xeef6ff, .15, 0, { transparent: true, opacity: .75 }); const tp = [];
  [[.1, 1.35, .3], [.45, 1.15, -.2], [-.2, 1.0, .5], [.2, 1.55, -.6]].forEach(([dx, y, r]) => { const q = box(2.0, .2, .03, tm, .01); q.rotation.set(0, .2, r); place(q, x + .1 + dx, y, z + .62, w.scene); tp.push(q); });
  const tr = tapeRoll(.5); place(tr, x + 1.2, 1.9, z + .7, w.scene);
  const l = label('STUCK', 1.8, .6, { bg: RED, fg: '#fff' }); place(l, x + .1, 4.5, z + .3, w.scene); return { p, l, tp, tr };
}
F.E = () => {
  const w = street(DUSK); doorLight(w, HX(4)); const X = HX(4) - 1.4; const nb = tapedGuy(w, X + 1.4, 1);
  const m = MS(); place(m, X - 1.5, 0, 2.4, w.scene); m.rotation.y = .7;
  return { w, update(t, d) { tickGutter(w, t * .5); stampIn(nb.l, t, d * .45); nb.tr.rotation.z = t * 6;
    nb.p.pose({ mood: 'shock', armL: [1.2, .1], armR: [1.2 + Math.sin(t * 12) * .15, .1], head: [Math.sin(t * 5) * .25, 0, 0], lift: Math.abs(Math.sin(t * 7)) * .05 });
    m.pose({ mood: 'stare', head: [.3, 0, 0], look: [.6, 0], blink: blinkAt(t), ...crossed });
    camTo(w, [X, 3.9, 16.5], [X, 3.8, 15.3], [X, 2.6, -.2], [X, 2.6, -.2], t / d); } };
};

// the whole street: paper everywhere
F.E2 = () => {
  const w = street({ ...DUSK, sh: 30 }); const r = rand(5);
  const n = 90, pm = new THREE.InstancedMesh(new THREE.PlaneGeometry(.9, .65), new THREE.MeshStandardMaterial({ roughness: .7, side: THREE.DoubleSide, color: 0xffffff }), n); pm.frustumCulled = false; w.scene.add(pm);
  const cs = [0xe4572e, 0x2fa36b, 0x2e86ff, 0xf5b700, 0x7b5fc7, 0xfbf7ee, 0xf2a9a0], col = new THREE.Color(); for (let i = 0; i < n; i++) pm.setColorAt(i, col.set(cs[i % 7])); pm.instanceColor.needsUpdate = true;
  const D = []; for (let i = 0; i < n; i++) D.push([(r() - .5) * 22, r() * 8, (r() - .5) * 6 + 1, r() * 6, .5 + r()]);
  const P = [[-2.4, .8], [2.4, .8], [-1.4, -1.0], [1.4, -1.0], [0, -2.2]], LY = [3.9, 3.9, 5.0, 5.0, 6.1], LX = [-2.0, 2.0, -1.3, 1.3, 0];
  const ns = P.map(([x, z], i) => { const p = townsperson(i + 3); place(p, x, 0, z, w.scene); const b = i % 2 ? potato(.5, { p: PK[i], seed: i }) : tapeRoll(.6); hold(p, b, 1.6, .85); const l = label('HELP', 1.4, .5, { bg: RED, fg: '#fff' }); place(l, LX[i], LY[i], z + .2, w.scene); return { p, b, l }; });
  const m = MS(); place(m, 0, 0, 3.4, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .5);
    D.forEach((p, i) => setI(pm, i, p[0] + Math.sin(t * p[4] + p[3]) * .8, ((p[1] - t * 1.6 * p[4]) % 8 + 8) % 8 + .2, p[2], 1, t * p[4] * 2 + p[3], Math.sin(t + p[3]))); doneI(pm);
    ns.forEach((n, i) => { const a = .05 + [2, 1, 0, 3, 4][i] * d * .12; stampIn(n.l, t, a); n.p.pose({ mood: 'sad', armL: [1.3, .1], armR: [1.3 + Math.sin(t * 10 + i) * .2, .1], head: [0, .2, 0] }); n.b.rotation.z = Math.sin(t * 9 + i) * .3; });
    m.pose({ mood: 'shock', head: [Math.sin(t * 2.4) * .45, -.1, 0], armL: [.2, .25], armR: [.2, .25] });
    camTo(w, [0, 4.2, 16], [0, 5.4, 21], [0, 3.0, 0], [0, 3.4, -.5], eio(t / d)); } };
};

// everyone loves giving gifts, nobody can wrap them
F.G = () => {
  const w = street(DUSK); const pts = [0, 1, 2].map(i => { const p = potato(.8, { p: PK[i + 1], seed: i + 4 }); p.userData.setTape(1); place(p, -2.2 + i * 2.2, 0, -1.2, w.scene); return p; });
  const ps = [0, 1].map(i => { const p = townsperson(i + 6); place(p, [-3.2, 3.2][i], 0, .8, w.scene); p.rotation.y = [.5, -.5][i]; const g = gift(.55, { p: PK[i * 2] }); hold(p, g, 1.45, .9); return { p, g }; });
  const m = MS(); place(m, 0, 0, 2.2, w.scene);
  const a = label('EVERYONE GIVES', 4.0, .72, { bg: GOLD }), b = label('NOBODY CAN WRAP', 4.0, .72, { bg: RED, fg: '#fff' }); place(a, 0, 6.6, 1.2, w.scene); place(b, 0, 5.75, 1.3, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); stampIn(a, t, d * .06); stampIn(b, t, d * .55); const late = t > d * .55;
    ps.forEach((q, i) => { q.g.visible = !late; q.p.pose(!late ? { mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] } : { mood: 'sad', ...crossed, head: [i ? .3 : -.3, .1, 0] }); });
    pts.forEach((p, i) => popIn(p, t, d * .58 + i * .08, .8));
    m.pose({ mood: t > d * .65 ? 'idea' : 'stare', armR: t > d * .65 ? [2.6, .1] : [.3, .2], armL: [.3, .2], head: [0, -.1, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19], [0, 4.4, 17.8], [0, 3.7, 0], [0, 3.8, 0], eio(t / d)); } };
};

// Wrap 7 opens
F.H = () => {
  const w = street({ ...SUN, signs: SHOP }); lift(w); const sg = w.houses[3].userData.sign;
  const tb = table(1); place(tb, .4, 0, .4, w.scene); const m = MS(); place(m, .4, 0, -.9, w.scene);
  const rl = paperRoll('green', 2.2, .9); place(rl, -1.6, 1.75, .1, w.scene); rl.rotation.y = 1.2;
  const gs = [0, 1, 2, 3].map(i => { const g = gift(.62, { p: PK[i], h: .7 + (i % 2) * .3 }); place(g, -.6 + i * .7, 1.52, .5, w.scene); return g; });
  const pr = label('$5 / GIFT', 3.0, .8, { bg: GOLD }); place(pr, .4, 1.0, 1.15, w.scene); pr.rotation.z = -.04;
  const tag = label('2 MINUTES', 3.4, .8, { bg: PINK }); place(tag, .4, 6.0, -1.0, w.scene);
  const ps = [0, 1].map(i => { const p = townsperson(i + 2); place(p, [3.6, 5.0][i], 0, 1.4, w.scene); p.rotation.y = -1.2; const q = potato(.42, { p: PK[i + 2], seed: i }); hold(p, q, 1.45, .85); return p; });
  return { w, update(t, d) {
    tickGutter(w, t); stampIn(sg, t, d * .05); popIn(tag, t, d * .3); stampIn(pr, t, d * .82);
    gs.forEach((g, i) => popIn(g, t, d * (.35 + i * .1), .62));
    ps.forEach(p => p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }));
    m.pose({ mood: 'happy', armL: [1.3 + Math.sin(t * 10) * .15, .2], armR: [1.3 + Math.cos(t * 10) * .15, .2], head: t < d * .1 ? [0, -.28, 0] : [0, .05, 0], look: t < d * .1 ? [0, 1] : [0, -.2], blink: blinkAt(t) });
    camTo(w, [.6, 4.3, 17.5], [.6, 4.6, 18.5], [.6, 3.6, -.5], [.6, 3.8, -.5], eio(t / d));
  } };
};

// 2,000 gifts, seen from above
F.I = () => {
  const w = world(0xbfe6ea, { floor: 0xd8cfb9, env: .8, sun: 2.2, sh: 30, far: 140 }); const cols = 50, rows = 40, n = cols * rows;
  const it = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, .5, .6), new THREE.MeshStandardMaterial({ roughness: .6, color: 0xffffff }), n); it.castShadow = true; it.frustumCulled = false; w.scene.add(it);
  const rb = new THREE.InstancedMesh(new THREE.BoxGeometry(.62, .52, .1), M(0xf5b700, .35, .1), n * 2); rb.frustumCulled = false; w.scene.add(rb);
  const cs = [0xe4572e, 0x2fa36b, 0x2e86ff, 0x7b5fc7, 0xf2a9a0], col = new THREE.Color(); for (let i = 0; i < n; i++) it.setColorAt(i, col.set(cs[i % 5])); it.instanceColor.needsUpdate = true;
  const pos = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pos.push([-24.5 + c, -34 + r * .95]);
  const ord = pos.map((p, i) => i).sort((a, b) => (pos[b][1] - pos[a][1]) || (Math.abs(pos[a][0]) - Math.abs(pos[b][0])));
  const cnt = label('0 GIFTS', 3.6, 1, { bg: CREAM }); place(cnt, 0, 7.4, -2, w.scene);
  const m = MS(); place(m, 0, 0, 3.4, w.scene); const d0 = new THREE.Object3D();
  return { w, update(t, d) { let k = 0; ord.forEach((i, j) => { const a = .05 + j * (d * .8 / n); const f = clamp((t - a) / .15); if (f > 0) k++; const s = f > 0 ? back(f) : .0001; const [x, z] = pos[i];
      setI(it, i, x, .25 * s, z, s); d0.position.set(x, .25 * s, z); d0.scale.setScalar(s); d0.rotation.set(0, 0, 0); d0.updateMatrix(); rb.setMatrixAt(i * 2, d0.matrix); d0.rotation.set(0, Math.PI / 2, 0); d0.updateMatrix(); rb.setMatrixAt(i * 2 + 1, d0.matrix); }); doneI(it); doneI(rb);
    cnt.userData.set((Math.round(k / 10) * 10).toLocaleString('en-US') + ' GIFTS'); m.pose({ mood: 'happy', armL: [2.3, .5], armR: [2.3, .5], lift: Math.abs(Math.sin(t * 6)) * .1 });
    camTo(w, [0, 9.5, 17], [0, 10.5, 16], [0, 2.5, -4], [0, 2.5, -5], t / d); } };
};

// Christmas Eve: snow, lights, a calendar
F.J = () => {
  const w = street({ ...NIGHT, signs: SHOP }); lift(w); doorLight(w); const sn = snow(w);
  const lights = []; for (let i = 0; i < 18; i++) { const b = mesh(new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshBasicMaterial({ color: [0xff3b30, 0xf5b700, 0x37c6ff, 0x3fae5a][i % 4], toneMapped: false })); place(b, -3.4 + i * .4, 6.0 - Math.sin(i / 17 * Math.PI) * .5, -.3, w.scene); lights.push(b); }
  const cal = label('DEC 24', 2.4, 1.2, { bg: CREAM, border: '#e4572e' }); place(cal, 1.3, 6.3, 1.5, w.scene);
  const m = MS(); place(m, .6, 0, .8, w.scene); m.rotation.y = -.2;
  return { w, update(t, d) { tickGutter(w, t * .5); sn(t); lights.forEach((b, i) => b.visible = Math.sin(t * 8 + i) > -.3); stampIn(cal, t, d * .1, .7);
    m.pose({ mood: t > d * .5 ? 'shock' : 'stare', armL: [.3, .2], armR: [.3, .2], head: [-.3, -.1, 0], look: [-.5, .3], blink: blinkAt(t) });
    camTo(w, [0, 4.0, 15], [0, 4.0, 13.8], [0, 3.4, 0], [0, 3.4, 0], t / d); } };
};

// 500 gifts, and the paper runs out
F.J2 = () => {
  const w = street({ ...NIGHT, signs: SHOP, sh: 30 }); lift(w); doorLight(w); const sn = snow(w, 120, 4); const n = 500, r = rand(9);
  const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(.9, .7, .9), new THREE.MeshStandardMaterial({ roughness: .85, color: 0xc49a6c }), n); bm.castShadow = true; bm.frustumCulled = false; w.scene.add(bm);
  const D = []; for (let i = 0; i < n; i++) { const c = i % 25, l = Math.floor(i / 25); D.push({ x: -12 + c * .95 + (r() - .5) * .3, y: .35 + l * .45, z: -2.2 + (l % 3) * .7 + (r() - .5) * .3, ry: (r() - .5) * .8, rz: (r() - .5) * .2, a: r() }); }
  const tb = table(1); place(tb, 0, 0, 2.2, w.scene); const er = emptyRoll(2.4); place(er, 0, 1.65, 2.2, w.scene);
  const m = MS(); place(m, -.4, 0, 3.4, w.scene); m.rotation.y = .1;
  const cn = label('0 GIFTS', 3.0, .8, { bg: CREAM }); place(cn, 0, 7.0, 2.0, w.scene); const dd = new THREE.Object3D();
  return { w, update(t, d) { sn(t); let k = 0;
    D.forEach((p, i) => { const a = .05 + p.a * d * .5, f = clamp((t - a) / .35); if (f > 0) k++; dd.position.set(p.x, f > 0 ? lerp(14, p.y, f * f) : -20, p.z); dd.rotation.set(0, p.ry, p.rz); dd.scale.setScalar(1); dd.updateMatrix(); bm.setMatrixAt(i, dd.matrix); }); doneI(bm);
    cn.userData.set(k + ' GIFTS'); popIn(cn, t, .05); er.rotation.x = t > d * .55 ? Math.sin(t * 6) * .1 : 0;
    m.pose({ mood: 'shock', armL: [2.5, .4], armR: [2.5, .4], head: [Math.sin(t * 3) * .3, -.1, 0], lift: Math.abs(Math.sin(t * 8)) * .06 });
    camTo(w, [0, 5.4, 22], [0, 5.8, 24], [0, 4.0, 0], [0, 4.2, 0], t / d, t < d * .5 ? .02 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, 'NO PAPER', 1520, RED, 130); } };
};

// the street's kids bring their drawings
F.K = () => {
  const w = street({ ...NIGHT, signs: SHOP }); lift(w); doorLight(w); const sn = snow(w, 100, 7); const m = MS(); place(m, 0, 0, 1.4, w.scene);
  const hg = gift(.75, { kid: 0, h: .9 }); hold(m, hg, 1.5, 1.0);
  const ks = []; for (let i = 0; i < 6; i++) { const p = townsperson(i + 1); p.scale.setScalar(.68); const dr = drawing(i + 1, .85); hold(p, dr, 2.0, .9); w.scene.add(p); ks.push({ p, sx: [-9, 9, -11, 11, -13, 13][i], ex: [-2.2, 2.2, -3.6, 3.6, -5.0, 5.0][i], z: [.4, .4, -.6, -.6, .2, .2][i] }); }
  const tl = label("KIDS' ART", 3.2, .8, { bg: GOLD }); place(tl, 0, 6.3, 0, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .4); sn(t); stampIn(tl, t, d * .05); popIn(hg, t, d * .65, .75);
    ks.forEach((k, i) => { const q = eio(prog(t, i * d * .05, d * .55 + i * d * .04)); k.p.position.set(lerp(k.sx, k.ex, q), 0, k.z); k.p.rotation.y = q < 1 ? (k.sx < 0 ? 1.3 : -1.3) : (k.sx < 0 ? .4 : -.4); k.p.pose({ walk: q < 1 ? t * 12 + i : undefined, mood: 'happy', armL: [2.2, .3], armR: [2.2, .3] }); });
    m.pose({ mood: t > d * .65 ? 'happy' : 'idea', armL: [1.35, .1], armR: [1.35, .1], head: [0, -.05, 0], blink: blinkAt(t) });
    camTo(w, [0, 4.4, 19], [0, 4.4, 17.5], [0, 3.2, -.2], [0, 3.2, -.2], eio(t / d)); } };
};

// midnight: every gift wrapped
F.K2 = () => {
  const w = street({ ...NIGHT, signs: SHOP }); lift(w); doorLight(w); [-1, 4, 9, -6].forEach(x => { const p = new THREE.PointLight(0xffc47a, 12, 12); place(p, x, 4.4, 1, w.scene); }); const sn = snow(w, 100, 9);
  const its = []; for (let i = 0; i < 16; i++) { const g = gift(.85, { kid: i, h: .7 + (i % 3) * .25 }); place(g, -7 + (i % 8) * 2.0, 0, -1.8 + Math.floor(i / 8) * 1.3, w.scene); g.rotation.y = (i % 3 - 1) * .2; its.push(g); }
  const m = MS(); place(m, 0, 0, 1.6, w.scene); const ok = label('ALL WRAPPED', 3.0, .75, { bg: GREEN, fg: '#fff' }); place(ok, 0, 6.0, 0, w.scene);
  const ck = label('MIDNIGHT', 2.4, .6, { bg: CREAM }); place(ck, -2.6, 6.9, 0, w.scene);
  return { w, update(t, d) { tickGutter(w, t); sn(t); popIn(ck, t, .03); its.forEach((g, i) => popIn(g, t, i * d * .03, .85)); stampIn(ok, t, d * .6);
    m.pose({ mood: t > d * .6 ? 'happy' : 'smug', armL: t > d * .6 ? [2.4, .5] : [.3, .2], armR: t > d * .6 ? [2.4, .5] : [.3, .2], head: [0, -.05, 0], lift: t > d * .6 ? Math.abs(Math.sin(t * 7)) * .12 : 0, blink: blinkAt(t) });
    camTo(w, [0, 4.6, 19], [0, 4.8, 21], [0, 3.6, -.5], [0, 3.8, -.5], t / d); } };
};

// Gift Art: Marlo draws, then wraps the gift in it
F.M = () => {
  const w = street({ ...DAWN, signs: SHOP }); lift(w); const tb = table(1); place(tb, .6, 0, .6, w.scene);
  const m = MS(); place(m, -1.6, 0, .9, w.scene); m.rotation.y = .5;
  const dr = drawing(3, 2.2); place(dr, .9, 3.6, .8, w.scene); dr.rotation.x = -.1;
  const pen = cyl(.05, .05, .7, 0xe4572e, 10); w.scene.add(pen);
  const gf = gift(1.0, { kid: 3, h: .9 }); place(gf, .9, 1.52, .7, w.scene);
  const tl = label('GIFT ART', 3.0, .8, { bg: GOLD }), ny = label('MADE FOR YOU', 3.4, .7, { bg: PINK }); place(tl, .2, 6.6, -1, w.scene); place(ny, .2, 5.7, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * .6); const sw = d * .58;
    const rv = prog(t, .05, sw - .1); dr.visible = t < sw; dr.scale.set(2.2 * Math.max(.02, rv), 2.2, 1); dr.position.x = .9 - 1.32 * (1 - rv);
    pen.visible = t < sw; pen.position.set(.9 - 1.32 + 2.64 * rv, 3.6 + Math.sin(t * 20) * .5, 1.0); pen.rotation.z = .5;
    popIn(gf, t, sw, 1.0);
    m.pose({ mood: t > sw ? 'happy' : 'idea', armL: [.3, .2], armR: t < sw ? [2.0 + Math.sin(t * 20) * .15, .3] : [2.3, .4], head: [.3, -.05, 0], look: [.5, 0], blink: blinkAt(t) });
    stampIn(tl, t, .08); popIn(ny, t, d * .45);
    camTo(w, [.2, 4.2, 15.5], [.2, 4.1, 14.3], [.2, 3.3, -.2], [.2, 3.3, -.2], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .75, '1 OF A KIND', 1520, GREEN, 120); } };
};

F.M2 = () => {
  const w = street({ signs: SHOP, sh: 26 }); lift(w); const m = MS(); place(m, -1.2, 0, -.8, w.scene);
  const a = label('$5', 2.2, 1.1, { bg: CREAM }), b = label('$10', 2.6, 1.3, { bg: GOLD }), fr = label('A GIFT', 3.0, .8, { bg: RED, fg: '#fff' }); place(a, 1.6, 6.2, -.8, w.scene); place(b, 1.6, 6.2, -.7, w.scene); place(fr, 1.6, 5.05, -.7, w.scene);
  const ps = [0, 1, 2, 3, 4].map(i => { const p = townsperson(i + 3); place(p, 3 + i * 1.8, 0, -.4, w.scene); p.rotation.y = -1.57; const s = gift(.55, { kid: i + 2 }); hold(p, s, 1.4, .85); p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] }); return s; });
  return { w, update(t, d) { tickGutter(w, t); ps.forEach((s, i) => s.rotation.y = Math.sin(t * 3 + i) * .3); popIn(a, t, .05); const sw = d * .28; a.visible = t < sw; stampIn(b, t, sw); popIn(fr, t, d * .4); m.pose({ mood: t > d * .5 ? 'smug' : 'happy', armL: [.2, .35], armR: [.2, .35], head: [0, -.08, 0], blink: blinkAt(t) }); camTo(w, [1.6, 4.4, 17], [1.6, 4.4, 15.5], [1.6, 3.8, -1], [1.6, 3.8, -1], t / d); },
    overlay(g, t, d) { stamp2d(g, t, d * .5, 'SOLD OUT', 900); } };
};

// MegaSock's robot wrapper
F.N = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); const X = HX(4); const rb = robot(); place(rb, X - 1.4, 0, -.8, w.scene); rb.scale.setScalar(1.3);
  const bx = box(1.1, .9, 1.1, 0xc49a6c, .04, .85); place(bx, X + 1.2, .45, -.4, w.scene); const gf = gift(1.1, { p: 'blue', h: .9 }); place(gf, X + 1.2, 0, -.4, w.scene);
  const m = MS(); place(m, X - 3.7, 0, 2.2, w.scene); m.rotation.y = .9; const pr = label('ROBOT WRAPPER', 4.0, .8, { bg: RED, fg: '#fff' }); place(pr, X - .8, 7.0, -1.0, w.scene);
  const ph = label('10 SEC', 2.0, 1.0, { bg: INK, fg: '#fff', rad: 30, border: '#e4572e' }); place(ph, X - 3.2, 5.0, 2.2, w.scene);
  return { w, update(t, d) { tickGutter(w, t); rb.userData.arms.forEach((a, i) => a.rotation.x = -1.2 - Math.sin(t * 20 + i * 3) * .5);
    bx.visible = t < d * .45; popIn(gf, t, d * .45, 1.1); stampIn(pr, t, d * .05); popIn(ph, t, d * .6);
    m.pose({ mood: t > d * .5 ? 'stare' : 'neutral', head: [.4, -.1, 0], look: [.6, .2], armL: [.2, .2], armR: [.2, .2], blink: blinkAt(t) });
    camTo(w, [X - 1.4, 4.6, 19], [X - 1.4, 4.6, 17.8], [X - 1.4, 3.6, -.5], [X - 1.4, 3.6, -.5], t / d); } };
};

// robots wrap a mailbox, a bench, and each other
function wrapShell(wd, ht, dp, k) { const g = new THREE.Group(); place(box(wd, ht, dp, paper(k, 2), .05, .7), 0, ht / 2, 0, g); const rm = M(0xf5b700, .35, .1); place(box(wd + .04, ht + .04, .16, rm, .02), 0, ht / 2, 0, g); place(box(.16, ht + .04, dp + .04, rm, .02), 0, ht / 2, 0, g); [-1, 1].forEach(s => { const b = mesh(new THREE.TorusGeometry(.26, .08, 10, 20), rm); b.rotation.set(0, s * .5, s * .5); place(b, s * .2, ht + .15, 0, g); }); return g; }
F.N2 = () => {
  const w = street({ ...DUSK, signs: SHOP, sh: 30 }); lift(w);
  const mb = new THREE.Group(); place(cyl(.08, .08, 1.3, C.ink, 10), 0, .65, 0, mb); place(box(.7, .6, 1.0, 0x2e86ff, .2), 0, 1.5, 0, mb); place(mb, -3.2, 0, .6, w.scene);
  const bench = new THREE.Group(); place(box(2.6, .14, .8, 0xc98f55, .03), 0, .9, 0, bench); place(box(2.6, .6, .12, 0xc98f55, .03), 0, 1.3, -.35, bench); [-1.1, 1.1].forEach(x => place(box(.14, .9, .7, C.ink, .03), x, .45, 0, bench)); place(bench, 0, 0, .3, w.scene); bench.scale.setScalar(.85);
  const s1 = wrapShell(1.0, 2.1, 1.3, 'candy'); place(s1, -3.2, 0, .6, w.scene); const s2 = wrapShell(2.5, 1.6, 1.0, 'green'); place(s2, 0, 0, .2, w.scene);
  const rs = [2.5, 3.6].map(x => { const r = robot(); place(r, x, 0, -.2, w.scene); return r; }); const rr = robot(); place(rr, -1.6, 0, -1.8, w.scene);
  const s3 = wrapShell(2.5, 2.8, 1.3, 'blue'); place(s3, 3.05, 0, -.2, w.scene);
  const ps = [0, 1].map(i => { const p = townsperson(i + 5); place(p, [-3.4, 3.6][i], 0, 2.6, w.scene); p.rotation.y = [.5, -.5][i]; return p; });
  return { w, update(t, d) { tickGutter(w, t); const b = d * .25, off = t > b;
    [rr, ...rs].forEach((r, i) => { r.userData.bad(off); r.rotation.z = off ? Math.sin(t * 30 + i) * .08 : 0; r.userData.arms.forEach((a, j) => a.rotation.x = off ? -2.4 + Math.sin(t * 25 + j) * .4 : -1.2); });
    popIn(s1, t, b + .15); popIn(s2, t, b + .45); popIn(s3, t, b + .85); rs.forEach(r => r.visible = t < b + .95);
    ps.forEach((p, i) => p.pose({ mood: off ? 'shock' : 'neutral', armL: off ? [2.5, .4] : [.2, .1], armR: off ? [2.5, .4] : [.2, .1], lift: off ? Math.abs(Math.sin(t * 8 + i)) * .08 : 0 }));
    camTo(w, [0, 4.8, 24], [0, 5.0, 26], [0, 3.2, -.5], [0, 3.3, -.5], t / d, t > b && t < b + .4 ? .04 : 0, t); },
    overlay(g, t, d) { stamp2d(g, t, d * .62, 'WRONG', 1520, RED, 140); } };
};

F.O = () => {
  const w = street({ ...DUSK, signs: SHOP }); lift(w); doorLight(w); const m = MS(); place(m, -.9, 0, -2.6, w.scene); m.rotation.y = .6;
  const ws = [0, 1, 2, 3, 4, 5].map(i => { const p = i === 0 ? person(BOSS) : townsperson(i + 1, { top: 0x3a3a48 }); w.scene.add(p); const lg = label('MEGA', .8, .3, { bg: RED, fg: '#fff', rad: 14 }); place(lg, 0, 1.75, .56, p); const q = potato(.38, { p: PK[i % 5], seed: i + 2 }); q.userData.setTape(1); hold(p, q, 1.3, .8); return p; });
  const lb = label('MEGASOCK STAFF', 3.2, .7, { bg: RED, fg: '#fff' }); w.scene.add(lb);
  return { w, update(t, d) { tickGutter(w, t); const q = eio(prog(t, 0, d * .65));
    ws.forEach((p, i) => { p.position.set(lerp(9 + i * 1.6, .9 + i * 1.45, q), 0, -2.2); p.rotation.y = -1.57; p.pose({ walk: q < .98 ? t * 9 + i : undefined, mood: 'sad', armL: [1.3, .1], armR: [1.3, .1], head: [0, .1, 0] }); });
    lb.position.set(ws[1].position.x, 4.3, -2.0); popIn(lb, t, .15);
    m.pose({ mood: 'smug', ...crossed, head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); camTo(w, [1.4, 4.2, 16.5], [1.3, 4, 15.2], [1.4, 3.0, -1.8], [1.3, 3.0, -1.8], t / d); } };
};

F.Q = () => {
  const w = street({ signs: ALL, sh: 40, far: 150 }); lift(w);
  const m = MS(); place(m, 0, 0, -2.6, w.scene); const n = 16; for (let i = 0; i < n; i++) { const p = townsperson(i + 2); place(p, 2 + i * 1.55, 0, -.9, w.scene); p.rotation.y = -1.57; p.pose({ mood: 'happy', armL: [1.35, .1], armR: [1.35, .1], head: [0, 0, 0] }); const b = i % 2 ? gift(.45, { kid: i }) : potato(.36, { p: PK[i % 5], seed: i }); if (b.userData.setTape) b.userData.setTape(1); hold(p, b, 1.3, .8); }
  const wl = label('LINE AROUND THE BLOCK', 5.4, .9, { bg: GOLD }); place(wl, 13, 5.6, -.9, w.scene);
  return { w, update(t, d) { tickGutter(w, t * 2); popIn(wl, t, d * .35); m.pose({ mood: 'happy', armL: [2.3, .55], armR: [2.3, .55], head: [0, -.05, 0], lift: Math.abs(Math.sin(t * 5)) * .15 }); camTo(w, [0, 3.6, 13], [6, 10, 38], [0, 3.6, -2], [6, 4.5, -2], eio(t / d)); } };
};

// last week: his sister brings a present (R); she wrapped it herself, a crumpled potato (S + S2)
function home(final) {
  return () => {
    const w = street({ ...SUN, signs: SHOP }); lift(w);
    const s = sister(); w.scene.add(s); const po = potato(.62, { n: 16, p: 'plum', seed: 8 }); po.userData.setTape(1); hold(s, po, 1.35, .95);
    const m = MS(); place(m, -1.4, 0, 1.2, w.scene); m.rotation.y = .5;
    const dt = label('LAST WEEK', 2.4, .65, { bg: CREAM }); place(dt, -1.4, 5.7, 0, w.scene);
    const ht = mesh(new THREE.SphereGeometry(.3, 16, 12), M(0xe4572e, .4)); ht.visible = false; w.scene.add(ht);
    let sw = 1;
    return { w, update(t, d, P) { tickGutter(w, t * .4);
      if (!final) { popIn(dt, t, .05); const q = eio(prog(t, 0, d * .6)); s.position.set(lerp(8, 1.4, q), 0, 1.0); s.rotation.y = q < 1 ? -1.4 : -.5;
        s.pose({ walk: q < 1 ? t * 10 : undefined, mood: 'happy', armL: [1.35, .1], armR: [1.35, .1] });
        m.pose({ mood: t > d * .6 ? 'happy' : 'neutral', armL: [.3, .2], armR: [.3, .2], head: [.4, 0, 0], look: [.6, 0], blink: blinkAt(t) }); }
      else { dt.visible = false; sw = P ? P('S2', 0) : d * .45; s.position.set(1.4, 0, 1.0); s.rotation.y = -.5;
        const give = t > sw * .5; if (give && po.parent !== m) hold(m, po, 1.35, 1.0); else if (!give && po.parent !== s) hold(s, po, 1.35, .95);
        s.pose({ mood: 'happy', armL: give ? [.3, .2] : [1.35, .1], armR: give ? [.3, .2] : [1.35, .1], head: [-.3, -.05, 0] });
        m.pose({ mood: t > sw ? 'happy' : 'stare', armL: give ? [1.35, .1] : [.3, .2], armR: give ? [1.35, .1] : [.3, .2], head: [.2, .15, 0], look: [.2, -.4], lift: t > sw ? Math.abs(Math.sin((t - sw) * 6)) * .1 : 0, blink: blinkAt(t) });
        ht.visible = false; ht.position.set(-1.4 + Math.sin(t * 3) * .2, 5.0 + (t - sw) * .6, 1.2); ht.scale.setScalar(1 + Math.sin(t * 10) * .1); }
      camTo(w, [0, 3.9, 15.5], [0, 3.8, 14.2], [0, 2.8, 0], [0, 2.8, 0], eio(t / d)); },
      overlay(g, t, d) { if (final) sticky(g, t, sw + .1, ['STILL A', 'POTATO'], 640, 'BEST GIFT EVER'); } };
  };
}
F.R = home(false); F.S = home(true);

F.Z = recap(['2 HOURS, 1 UGLY GIFT', 'WE WRAP IT, $5', '$1,000,000'], ALL);
