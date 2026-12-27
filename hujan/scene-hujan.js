// SCENE v2: Hujan Naik ke Atas — Part 1 (88.62s)
// Model PERSIS skill Roblox lava (makeKid/POSES kit sampel), bukan tiruan studio.
// Semua skill digabung: story_hook, voice_acting (timing VO), subtitle per kata,
// facial_acting (ekspresi di kata pemicu), camera + shock-shake, editing_pacing,
// vfx hujan naik deterministik, lighting per adegan, world/building/texture blok.
const stage = makeStage({ sky: '#a8c4d8', sun: 1.9, hemi: 1.05, shadow: [-34, 34, 40, -30] });
const { scene, camera } = stage;
const T0 = SPEC.t0 || 0;
const WORDS = SPEC.words || [];
const caps = WORDS.map(([w, a, b, dg]) => caption(w, { t0: a, t1: b, y: 1420, size: w.length > 9 ? 92 : 118, color: dg ? '#ffd23e' : '#ffffff' }));
const R = rng(2712);
try {
const clamp01 = v => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => smooth(a, b, t);
const easeOut = u => 1 - Math.pow(1 - clamp01(u), 3);
const backOut = u => { u = clamp01(u); return 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2); };
function keys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const [a, va] = ks[i - 1], [b, vb] = ks[i];
    return lerp(va, vb, smooth(a, b, t));
  }
  return ks[ks.length - 1][1];
}
// ---------- papan huruf blok (terbaca penuh) ----------
const FONT = {
H:['#.#','#.#','###','#.#','#.#'],U:['#.#','#.#','#.#','#.#','###'],J:['..#','..#','..#','#.#','.#.'],
A:['.#.','#.#','###','#.#','#.#'],N:['#.#','##.#','#..#','#..#','#..#'],G:['.##','#..','#.#','#.#','.##'],
L:['#..','#..','#..','#..','###'],O:['.#.','#.#','#.#','#.#','.#.'],P:['##.','#.#','##.','#..','#..'],
E:['###','#..','##.','#..','###'],T:['###','.#.','.#.','.#.','.#.'],I:['###','.#.','.#.','.#.','###'],
R:['##.','#.#','##.','#.#','#.#'],M:['#.#','###','###','#.#','#.#'],D:['##.','#.#','#.#','#.#','##.'],
C:['.##','#..','#..','#..','.##'],S:['.##','#..','.#.','..#','##.'],W:['#.#','#.#','###','###','#.#'],
K:['#.#','#.#','##.','#.#','#.#'],B:['##.','#.#','##.','#.#','##.'],Y:['#.#','#.#','.#.','.#.','.#.'],
'?':['##.','..#','.#.','...','.#.'],'2':['##.','..#','.#.','#..','###'],' ':['...','...','...','...','...']};
function signText(parent, word, x, y, z, col = '#2a2a33', cell = .15) {
  const w = word.length * 4 - 1;
  [...word].forEach((ch, ci) => {
    (FONT[ch] || FONT[' ']).forEach((row, ry) => [...row].forEach((px, rx) => {
      if (px === '#') add(parent, block(cell * .92, cell * .92, cell * .5), col,
        x + (ci * 4 + rx - w / 2) * cell, y + (2 - ry) * cell, z);
    }));
  });
}
function board(parent, x, y, z, lines, s = 1, bg = '#fff6e0', fg = '#c92a3a') {
  const g = group(parent, x, y, z);
  const wdt = Math.max(...lines.map(l => l.length)) * 4 * .17 * s + .8;
  add(g, block(wdt + .35, lines.length * 1.15 * s + .5, .18), '#4a2e18', 0, 0, -.08);
  add(g, block(wdt, lines.length * 1.15 * s + .3, .2, { r: .06 }), bg, 0, 0, 0);
  lines.forEach((ln, i) => signText(g, ln, 0, (lines.length - 1) * .575 * s - i * 1.15 * s, .16, fg, .17 * s));
  return g;
}
// ---------- dunia kampung (building/world/texture blok) ----------
function house(x, z, w, h, wall, roof, sign) {
  const g = group(scene, x, 0, z);
  add(g, block(w, h, 5, { r: .08 }), wall, 0, h / 2, 0);
  for (let i = 0; i < 4; i++)
    add(g, block(w + 1.2 - i * .9, .42, 6.4 - i * 1.15, { r: .06 }), roof, 0, h + .25 + i * .48, 0);
  add(g, block(1.7, 3.4, .18), '#6b4a2f', -w / 4, 1.7, 2.55);
  add(g, ball(.11), '#ffd76a', -w / 4 + .6, 1.7, 2.68);
  for (const wx of [w / 4, w / 4 - 2.4]) {
    if (Math.abs(wx + w / 4) < 1.7) continue;
    add(g, block(1.5, 1.5, .14), '#bfe6f7', wx, h * .62, 2.55);
    add(g, block(1.66, .14, .18), '#ffffff', wx, h * .62 + .8, 2.56);
    add(g, block(1.66, .14, .18), '#ffffff', wx, h * .62 - .8, 2.56);
    add(g, block(.12, 1.5, .16), '#ffffff', wx, h * .62, 2.57);
  }
  // tekstur plester/papan: garis horizontal tipis
  for (let i = 1; i < 4; i++) add(g, block(w - .4, .09, .06), wall, 0, i * h / 4, 2.53);
  if (sign) board(g, 0, h - 1.15, 2.62, [sign], .95, '#c0392b', '#ffffff');
  return g;
}
add(scene, block(160, .4, 90, { r: .1 }), '#7fae5c', 0, -.22, -6);            // tanah
add(scene, block(160, .18, 9, { r: .04 }), '#8d9299', 0, -.05, 4.5);          // jalan aspal
for (let i = -8; i < 9; i++) add(scene, block(2.2, .06, .34), '#f5f2ea', i * 6, .06, 4.5);
add(scene, block(160, .14, 3.4, { r: .04 }), '#c9c2b4', 0, -.02, -1.6);       // trotoar
for (let i = -12; i < 13; i++) add(scene, block(.09, .05, 3.2), '#a89f8d', i * 3.2, .06, -1.6); // nat keramik
house(-15, -9, 10, 8.5, '#9db8cc', '#5d6d7e', null);
house(-4.5, -10, 9, 7.5, '#a8c69f', '#7a4a2f', null);
house(5.5, -9.5, 11, 9, '#f2c14e', '#c0392b', 'WARUNG BU RUM');
house(16, -10, 9, 8, '#f0b8c8', '#8a4a6b', 'TOKO BERKAH');
house(25, -9, 10, 9.5, '#b8a8d8', '#5d4a7a', null);
house(-25, -10, 10, 9, '#f2d8a8', '#a8673a', null);
// teras Mbut (interior dollhouse ringan: lantai, tiang, atap, kursi, meja)
const teras = group(scene, -15, 0, -4.6);
add(teras, block(8, .35, 4.4, { r: .05 }), '#d8cfc0', 0, .17, 0);
for (const s of [-1, 1]) add(teras, tube(.14, 4.6), '#6b4a2f', s * 3.6, 2.5, 1.9);
add(teras, block(8.6, .22, 5, { r: .04 }), '#5d6d7e', 0, 4.9, .2, 8);
PROPS.chair(scene, -17.5, -4.2, 30, '#2aa7a0'); PROPS.chair(scene, -12.8, -4.4, -25, '#e84a5f');
add(scene, block(2.2, .18, 1.4, { r: .04 }), '#a8673a', -15.2, 1.15, -4.3);
add(scene, tube(.09, 1.1), '#6b4a2f', -15.9, .55, -4.3); add(scene, tube(.09, 1.1), '#6b4a2f', -14.5, .55, -4.3);
PROPS.tree(scene, -9.5, -3.5, 1.1); PROPS.tree(scene, 12.5, -3.8, .95);
PROPS.tree(scene, 21, -3.4, 1.15); PROPS.tree(scene, -20, -3.6, 1);
PROPS.cloud(scene, -14, 24, -34, 1.3); PROPS.cloud(scene, 16, 27, -40, 1.6);
// tiang + kabel layangan
const poles = [-18, -2, 14, 30];
for (const px of poles) {
  add(scene, tube(.16, 17, { top: .12 }), '#7a7f87', px, 8.5, -2.2);
  add(scene, block(3.4, .18, .18), '#7a7f87', px, 16.2, -2.2);
}
for (let i = 0; i < poles.length - 1; i++) for (const dz of [-.9, .9])
  for (let j = 0; j < 16; j++) {
    const u0 = j / 16, u1 = (j + 1) / 16;
    const x0 = lerp(poles[i], poles[i + 1], u0), x1 = lerp(poles[i], poles[i + 1], u1);
    const y0 = 16.2 - Math.sin(u0 * Math.PI) * 1.1, y1 = 16.2 - Math.sin(u1 * Math.PI) * 1.1;
    const segm = add(scene, block(Math.hypot(x1 - x0, y1 - y0), .06, .06), '#2b2b33',
      (x0 + x1) / 2, (y0 + y1) / 2, -2.2 + dz);
    segm.rotation.z = Math.atan2(y1 - y0, x1 - x0); segm.castShadow = false;
  }
// ---------- karakter PERSIS kit Roblox lava ----------
const mbut = makeKid({ skin: '#c98a5a', shirt: '#d92b2b', stripe: '#ffffff', pants: '#1c1c22', shoes: '#1c1c22', sole: '#333333', hat: ['beanie', '#141414'], hair: ['short', '#141414'] });
const burum = makeKid({ skin: '#d9a878', shirt: '#7a3fa0', pants: '#7a3fa0', skirt: '#5d2f7d', shoes: '#8a5a35', sole: '#6b4226', hair: ['buns', '#141414'], face: { blush: true } });
const bapak = makeKid({ skin: '#b87a4e', shirt: '#2e7d5b', pants: '#5a4632', shoes: '#3a2a20', sole: '#222222', hat: ['beanie', '#1c1c22'], hair: ['short', '#141414'], face: { brow: true } });
const ibu = makeKid({ skin: '#e0b088', shirt: '#e84a7a', pants: '#8a3a5d', skirt: '#8a3a5d', shoes: '#5d2f7d', sole: '#3a2438', hair: ['buns', '#3a2a20'], face: { blush: true } });
scene.add(mbut.root, burum.root, bapak.root, ibu.root);
const P = (K, base, x, z, yaw = 0, y = 0) => pose(K, { ...base, x, z, yaw, y });
const hide = K => pose(K, { x: 0, y: -80, z: 0 });
// celemek Bu Rum + kumis bapak mengikuti badan (follow-through lag)
const apron = group(scene, 0, -80, 0);
add(apron, block(1.5, 1.7, .12, { r: .05 }), '#f7ead2', 0, 0, 0);
add(apron, block(.7, .5, .08), '#e3d2ae', 0, -.45, .08);
add(apron, block(1.55, .16, .06), '#c96f4a', 0, .8, .05);
const mustache = group(scene, 0, -80, 0);
add(mustache, block(.72, .16, .1, { r: .05 }), '#141414', 0, 0, 0);
// ---------- prop ----------
function gorengan(s = 1) {
  const g = group(scene, 0, -80, 0);
  add(g, ball(.36), '#e8a33c', 0, 0, 0).scale.y = .62;
  add(g, ball(.23), '#f6b73c', .2, .14, .1).scale.y = .6;
  g.scale.setScalar(s); return g;
}
const cartG = group(scene, 3.2, 0, 0);
add(cartG, block(6.4, 2.2, 2.6, { r: .1 }), '#c98850', 0, 1.6, 0);
add(cartG, block(6.9, .28, 3.1, { r: .06 }), '#a8673a', 0, 2.85, 0);
add(cartG, block(5.6, 1.2, .14, { r: .04 }), '#bfefff', 0, 1.85, 1.34);
for (let i = 0; i < 4; i++) {
  add(cartG, tube(.5, .34, { top: .6, seg: 16 }), '#ffffff', .9 + i * .95, 3.2, .55);
  add(cartG, ball(.38), '#f6b73c', .9 + i * .95, 3.45, .55).scale.y = .55;
}
add(cartG, tube(1.15, .5, { top: 1.35, seg: 20 }), '#333333', -1.9, 3.25, .2);
const fryOil = add(cartG, tube(1.18, .16, { seg: 20 }), '#f6b73c', -1.9, 3.52, .2);
for (let i = 0; i < 5; i++) add(cartG, ball(.32), '#e8a33c', -2.5 + (i % 3) * .62, 3.7, -.15 + Math.floor(i / 3) * .65).scale.y = .6;
for (const s of [-1, 1]) {
  add(cartG, tube(.1, 4.6), '#8a5a35', s * 3.1, 2.3, 1.15);
  const wh = add(cartG, tube(.85, .3, { seg: 24 }), '#2b2b33', s * 2.6, .85, 0); wh.rotation.z = Math.PI / 2;
  const hub = add(cartG, tube(.28, .38, { seg: 16 }), '#f2b705', s * 2.6, .85, 0); hub.rotation.z = Math.PI / 2;
}
add(cartG, block(7.6, .2, 4.2, { r: .05 }), '#ff5040', 0, 5.75, .1, 12);
board(cartG, 0, 4.35, 1.72, ['GORENGAN', 'BU RUM'], .72);   // plang terbaca penuh
const umbrellaG = group(scene, 0, -80, 0);
{
  const cone = add(umbrellaG, tube(1.55, .9, { top: .08, seg: 10 }), '#2f7be0', 0, .45, 0);
  cone.material.side = 2;
  add(umbrellaG, tube(.06, 1.9), '#8a5a35', 0, -.55, 0);
  add(umbrellaG, ball(.14), '#f2b705', 0, .98, 0);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    add(umbrellaG, ball(.11), '#1f5fb8', Math.cos(a) * 1.5, .02, Math.sin(a) * 1.5);
  }
}
const galonG = group(scene, 0, -80, 0);
{
  const b = add(galonG, tube(1.0, 2.5, { top: .95, seg: 24 }), '#7ec8f2', 0, 1.25, 0);
  b.material.transparent = true; b.material.opacity = .82;
  for (const y of [.7, 1.5, 2.25]) add(galonG, tube(1.04, .14, { seg: 24 }), '#5aa8dd', 0, y, 0);
  add(galonG, tube(.92, .6, { top: .34, seg: 24 }), '#7ec8f2', 0, 2.8, 0).material.transparent = true;
  add(galonG, tube(.34, .45, { seg: 18 }), '#7ec8f2', 0, 3.3, 0);
  add(galonG, tube(.42, .3, { seg: 18 }), '#2f7be0', 0, 3.62, 0);
  const w = add(galonG, tube(.9, 1.9, { seg: 24 }), '#3d9be0', 0, 1.0, 0);
  w.material.transparent = true; w.material.opacity = .75;
  galonG.scale.setScalar(.8);
}
const spatula = group(scene, 0, -80, 0);
add(spatula, tube(.05, 1.1), '#8a5a35', 0, .55, 0);
add(spatula, block(.55, .7, .07, { r: .03 }), '#c8ccd4', 0, 1.4, 0);
const heroGorengan = gorengan(1.15);
const floaters = []; for (let i = 0; i < 5; i++) floaters.push(gorengan(.95));
// awan hitam raksasa kosong
const cloudG = group(scene, 14, 34, -3);
{
  const cm = '#4a4258';
  for (const [x, y, z, r] of [[0,0,0,1.9],[-1.7,-.25,0,1.35],[1.7,-.25,0,1.4],[-.9,.75,-.2,1.3],[.95,.8,-.15,1.35],[0,-.65,.35,1.55]]) {
    const p = add(cloudG, ball(r), cm, x, y, z); p.scale.set(1, .78, .82);
  }
  for (const ex of [-.75, .75]) {  // mata tutup: dua garis miring
    const e1 = add(cloudG, block(.62, .13, .1, { r: .05 }), '#17141f', ex, .42, 1.58); e1.rotation.z = .5;
    const e2 = add(cloudG, block(.62, .13, .1, { r: .05 }), '#17141f', ex, .42, 1.58); e2.rotation.z = -.5;
  }
  add(cloudG, ball(.4), '#17141f', 0, -.55, 1.5).scale.set(.8, 1.1, .4);  // mulut O kosong
  add(cloudG, ball(.24), '#241f31', 0, -.55, 1.62).scale.set(.8, 1.1, .4);
  cloudG.scale.setScalar(2.6);
}
// prop beterbangan + jemuran + celana
const sandal = group(scene, 0, -80, 0);
for (const s of [-1, 1]) {
  const sd = add(sandal, block(.5, .12, 1.25, { r: .05 }), '#2f7be0', s * .45, 0, 0); sd.rotation.y = s * .4;
  add(sandal, block(.44, .1, .3), '#f2b705', s * .45, .14, .25).rotation.y = s * .4;
}
const ember = group(scene, 0, -80, 0);
add(ember, tube(.68, 1.3, { top: .88, seg: 20 }), '#e84a7a', 0, 0, 0);
add(ember, tube(.9, .14, { seg: 20 }), '#c23a64', 0, .65, 0);
const jemuran = group(scene, 0, -80, 0);
{
  for (let j = 0; j < 12; j++) {
    const u0 = j / 12, u1 = (j + 1) / 12;
    const x0 = lerp(-4.5, 4.5, u0), x1 = lerp(-4.5, 4.5, u1);
    const y0 = -Math.sin(u0 * Math.PI) * .5, y1 = -Math.sin(u1 * Math.PI) * .5;
    const s = add(jemuran, block(Math.hypot(x1 - x0, y1 - y0), .05, .05), '#2b2b33', (x0 + x1) / 2, (y0 + y1) / 2, 0);
    s.rotation.z = Math.atan2(y1 - y0, x1 - x0);
  }
  ['#e84a7a', '#2f7be0', '#f2b705', '#4e8a4a'].forEach((c, i) => {
    const x = -3.4 + i * 2.2, y = -.28 + Math.abs(i - 1.5) * .1;
    const cloth = add(jemuran, block(1.5, 1.7, .1, { r: .04 }), c, x, y - .85, 0);
    cloth.userData.ph = i * 1.7;
    add(jemuran, block(.12, .4, .12), '#f5f2ea', x - .5, y + .1, 0);
    add(jemuran, block(.12, .4, .12), '#f5f2ea', x + .5, y + .1, 0);
  });
}
const celana = group(scene, 0, -80, 0);
add(celana, block(1.3, .5, .16, { r: .04 }), '#3a5a8a', 0, .9, 0);
add(celana, block(.55, 1.8, .16, { r: .04 }), '#3a5a8a', -.34, 0, 0);
add(celana, block(.55, 1.8, .16, { r: .04 }), '#46679c', .34, 0, 0);
celana.scale.setScalar(1.25);
// layangan + burung terbalik
const layangan = group(scene, 6.3, 14.6, 2.6);
{
  const k = add(layangan, block(1.7, 2.4, .07, { r: .03 }), '#e83a3a', 0, 0, 0); k.rotation.z = Math.PI / 4;
  add(layangan, block(.08, 3.1, .05), '#8a5a35', 0, -.1, .05);
  add(layangan, block(2.1, .08, .05), '#8a5a35', 0, 0, .05);
  for (let i = 0; i < 5; i++) {
    const bow = add(layangan, block(.34, .16, .04), i % 2 ? '#f2b705' : '#2f7be0', Math.sin(i * 1.7) * .3, -1.9 - i * .55, 0);
    bow.rotation.z = i * .7; bow.userData.ph = i;
  }
  layangan.scale.setScalar(1.35);
}
const birds = [];
for (let i = 0; i < 6; i++) {
  const b = group(scene, 0, -80, 0);
  add(b, ball(.42), i % 2 ? '#5aa8dd' : '#f2f2f2', 0, 0, 0).scale.set(1.25, .8, .8);
  add(b, ball(.28), i % 2 ? '#3d8ac2' : '#d8d8d8', .55, .18, 0);
  const beak = add(b, tube(.12, .4, { top: .02, seg: 8 }), '#f2b705', .95, .18, 0); beak.rotation.z = -Math.PI / 2;
  const w1 = add(b, block(1.15, .07, .55, { r: .03 }), i % 2 ? '#3d8ac2' : '#c8c8c8', -.05, .22, .6);
  const w2 = add(b, block(1.15, .07, .55, { r: .03 }), i % 2 ? '#3d8ac2' : '#c8c8c8', -.05, .22, -.6);
  b.userData = { w1, w2 }; b.scale.setScalar(1.7); birds.push(b);
}
// tetes hero + tanda tanya
const heroDrop = group(scene, 0, -80, 0);
add(heroDrop, tube(.17, .6, { top: .02, seg: 12 }), '#4db2f0', 0, .28, 0);
add(heroDrop, ball(.18), '#4db2f0', 0, -.05, 0).scale.y = 1.2;
const qmark = group(scene, 0, -80, 0);
signText(qmark, '?', 0, 0, 0, '#f2b705', .42);
// hujan naik/turun deterministik (vfx_particles)
const rainDrops = [];
for (let i = 0; i < 240; i++) {
  const d = add(scene, block(.07, .62, .07, { r: .03 }), '#8cc8f5', 0, -80, 0);
  d.castShadow = false; d.material.transparent = true; d.material.opacity = .72;
  rainDrops.push({ d, x: (R() - .5) * 42, y: R() * 36, z: -10 + R() * 20, sp: 11 + R() * 7 });
}
const sprayDrops = [];
for (let i = 0; i < 90; i++) {
  const d = add(scene, ball(.13), '#6fc4f5', 0, -80, 0);
  d.castShadow = false; sprayDrops.push({ d, ph: R(), ox: (R() - .5), oy: (R() - .5) });
}
// cipratan mendarat
const splashes = [];
for (let i = 0; i < 16; i++) {
  const s = add(scene, ball(.16), '#a8dcf7', 0, -80, 0);
  s.castShadow = false; splashes.push({ s, a: i / 16 * Math.PI * 2, r: 1 + R() * 2.4 });
}
// ---------- lintasan ----------
const cartY = t => keys(t, [[0,0],[13.614,0],[15.7,.9],[17.466,1.7],[20.214,3.6],[23.821,6.8],
  [26.628,9.6],[29.422,11.8],[32.096,13.4],[34.861,14.8],[38.68,16.2],[41.662,17.2],
  [66.736,17.2],[69.484,13.5],[71.756,6.5],[72.5,0],[89,0]]);
const cartX = t => keys(t, [[0,3.2],[41.662,3.2],[45.668,1.2],[66.736,1.2],[72.5,3.2],[89,3.2]]);
const cloudPos = t => ({
  x: keys(t, [[0,14],[41.662,10.5],[66.736,10],[71.456,9],[89,9]]),
  y: keys(t, [[0,34],[41.662,23.5],[58.996,23.2],[63.42,22.9],[66.736,22.6],[69.134,19.5],[71.456,17],[89,21]])});
const faceAt = (sched, t) => { let f = 'smile'; for (const [tt, ff] of sched) if (t >= tt) f = ff; return f; };
// facial_acting: berubah persis di kata pemicu, ditahan satu beat
const FACE_M = [[0,'smile'],[1.926,'shock'],[3.4,'smile'],[4.581,'shock'],[6.2,'scared'],
  [17.678,'scared'],[24.675,'shock'],[25.69,'happy'],[27.615,'awkward'],[30.362,'awkward'],
  [33.466,'scared'],[35.856,'shock'],[40.515,'happy'],[42.744,'shock'],[46.573,'awkward'],
  [51.43,'awkward'],[54.528,'shock'],[58.996,'focus'],[62.046,'worry'],[65.825,'awkward'],
  [67.455,'happy'],[75.657,'happy'],[79.214,'shock'],[81.0,'awkward']];
const FACE_B = [[0,'smile'],[10.853,'worry'],[13.614,'shock'],[16.341,'scared'],[25.316,'focus'],
  [42.744,'shock'],[48.798,'awkward'],[51.43,'shock'],[62.046,'worry'],[67.455,'happy'],[74.421,'happy']];
const FACE_W = [[0,'smile'],[7.105,'shock'],[8.884,'scared'],[73.428,'happy']];
// gerakan hidup: bob napas + lean + kepala mendahului + lengan lag
const bob = (t, f = 2.6, a = .07) => Math.sin(t * f) * a;
const lagArm = (base, t, ph = 0) => [base[0] + Math.sin(t * 3.1 + ph) * 7, base[1], base[2] + Math.sin(t * 2.7 + ph + .8) * 6];

function renderAt(tc) {
  const t = tc + T0;
  const cy = cartY(t), cx = cartX(t), cp = cloudPos(t);
  // lighting_color per adegan
  const skyStops = [[0,'#a8c4d8'],[5.806,'#9db8a8'],[20.214,'#a8cde8'],[41.662,'#5a4a72'],
    [52.32,'#6b5a82'],[66.736,'#8fb8d8'],[71.756,'#f7d9a0'],[77.387,'#f2c98f'],[83.415,'#7a6a92'],[86.636,'#241f38']];
  let sky = new THREE.Color(skyStops[0][1]);
  for (let i = 1; i < skyStops.length; i++)
    if (t >= skyStops[i][0]) sky = new THREE.Color(skyStops[i - 1][1]).lerp(new THREE.Color(skyStops[i][1]), clamp01((t - skyStops[i][0]) / 1.6));
  scene.background.copy(sky);
  stage.sun.intensity = (t >= 41.662 && t < 66.736) ? 1.35 : 1.9;
  stage.hemi.intensity = (t >= 41.662 && t < 66.736) ? .8 : 1.05;
  fryOil.position.y = 3.52 + Math.sin(t * 9) * .03;
  // gerobak: tilt lag + settle mendarat (squash)
  const landSq = (t >= 72.5 && t < 73.3) ? Math.sin((t - 72.5) / .8 * Math.PI) * .1 : 0;
  cartG.position.set(cx, cy + Math.sin(t * 2.2) * .06 * (cy > 0 && cy < 17 ? 1 : .2), 0);
  cartG.rotation.z = Math.sin(t * 1.7 - .6) * .022 * (cy > 0 ? 1 : .3);
  cartG.rotation.y = -.12 + Math.sin(t * .9) * .02;
  cartG.scale.set(1 + landSq, 1 - landSq, 1 + landSq);
  // awan: napas squash, gluduk goyang decay
  cloudG.visible = t > 38;
  cloudG.position.set(cp.x, cp.y + bob(t, 1.4, .18), -3);
  cloudG.rotation.y = -.32 + Math.sin(t * .8) * .04;
  const swell = 1 + seg(t, 58.996, 63.42) * .13;
  const breathe = 1 + Math.sin(t * 2.1) * .015;
  cloudG.scale.set(2.6 * swell * breathe, 2.6 * swell / breathe, 2.6 * swell);
  cloudG.rotation.z = (t > 67.455 && t < 69.134) ? Math.sin((t - 67.455) * 22) * .035 * Math.exp(-(t - 67.455) * 2.2) : Math.sin(t * 1.1) * .012;

  // ===== Bu Rum =====
  let bx, by, bz, byaw;
  if (t < 14.691) {
    bx = cx - 4.4; by = bob(t); bz = 1.6; byaw = 48;
    P(burum, { ...POSES.stand(t), face: faceAt(FACE_B, t), lean: 6 + Math.sin(t * 2.4) * 3,
      armR: lagArm([72, 12, 20], t), armL: lagArm([38, 20, 26], t, 2),
      head: [4, -18 + Math.sin(t * 1.8) * 10, Math.sin(t * 2.2) * 4] }, bx, bz, byaw, by);
  } else if (t < 41.662) {
    bx = cx - 3.9; by = cy + 1.1 + Math.sin(t * 2.6) * .14; bz = 1.7; byaw = 40;
    P(burum, { ...POSES.flail(t, 1), face: faceAt(FACE_B, t), air: true,
      armL: [168 + Math.sin(t * 7) * 14, 18, 12], armR: lagArm([80, 14, 22], t, 1),
      head: [-10, Math.sin(t * 2.1) * 16, Math.sin(t * 3.3) * 7] }, bx, bz, byaw + Math.sin(t * 2.3) * 6, by);
  } else if (t < 72.5) {
    bx = cx - 1.9; by = cy + 2.95 + bob(t, 2.9, .05); bz = .9; byaw = 32;
    if (t >= 48.798 && t < 52.32) {  // ketuk awan: ancang-ancang + follow-through
      const tap = Math.sin((t - 48.798) * 9);
      P(burum, { ...POSES.stand(t), face: faceAt(FACE_B, t), lean: 8 + tap * 5,
        armR: [128 + tap * 34, 16, 14 + tap * 10], armL: lagArm([30, 22, 30], t, 2),
        head: [-16, 14, tap * 4] }, bx, bz, byaw, by);
    } else if (t >= 56.303 && t < 66.736) {
      P(burum, { ...POSES.stand(t), face: faceAt(FACE_B, t), lean: 10,
        armR: lagArm([66, 30, 18], t), armL: lagArm([66, 30, 18], t, 1.5),
        head: [-8, 20, 0] }, bx, bz, byaw, by);
    } else {
      P(burum, { ...POSES.stand(t), face: faceAt(FACE_B, t),
        armR: lagArm([34, 18, 24], t), armL: lagArm([34, 18, 24], t, 2),
        head: [2, Math.sin(t * 1.6) * 18, Math.sin(t * 2) * 4] }, bx, bz, byaw, by);
    }
  } else {
    bx = cx - 4.2; by = Math.abs(Math.sin(t * 5)) * .12; bz = 1.8; byaw = 46;
    P(burum, { ...(t < 74.421 ? POSES.cheer(t) : POSES.stand(t)), face: faceAt(FACE_B, t),
      armR: t > 74.421 ? lagArm([82, 10, 16], t) : undefined,
      head: [2, -14 + Math.sin(t * 2) * 8, 0] }, bx, bz, byaw, by);
  }
  // celemek + spatula lag sepersekian detik
  const apronLag = Math.sin(t * 3.4 - .9) * .14;
  apron.position.set(bx + Math.sin(byaw * D) * .5, by + 2.0 + bob(t - .18, 2.6, .05), bz + Math.cos(byaw * D) * .62);
  apron.rotation.set(apronLag, byaw * D, Math.sin(t * 2.8 - .7) * .1);
  spatula.visible = t >= 41.662 && t < 56.303;
  if (spatula.visible) {
    const tap = (t >= 48.798 && t < 52.32) ? Math.max(0, Math.sin((t - 48.798) * 9 - .5)) * .6 : 0;
    spatula.position.set(bx + 1.85, by + 3.55 + tap * .5, bz + .45);
    spatula.rotation.z = -.95 + tap + Math.sin(t * 3 - .8) * .08;
  }

  // ===== Mbut =====
  let mx = -13.2, my = 0, mz = -1.2;
  umbrellaG.visible = true;
  if (t < 5.806) {  // teras: buka payung, kebalik (antisipasi jongkok kecil)
    const open = seg(t, 3.167, 3.82), flip = seg(t, 4.581, 5.071);
    const antic = seg(t, 2.9, 3.167) * (1 - seg(t, 3.167, 3.5));
    mx = -13.2; my = bob(t) - antic * .22; mz = -1.2;
    mbut.root.scale.set(1 + antic * .08, 1 - antic * .12, 1 + antic * .08);
    P(mbut, { ...POSES.stand(t), face: faceAt(FACE_M, t), lean: flip * 7 - antic * 6,
      armR: [132 + flip * 26 + Math.sin(t * 3.2) * 6, 12, 18], armL: lagArm([26, 20, 28], t, 2),
      head: [-14 - flip * 16, Math.sin(t * 1.7) * 14, flip * 8] }, mx, mz, 14, my);
    umbrellaG.position.set(-11.2, 5.1 + flip * 1.5 + bob(t - .22, 3, .09), -.4);
    umbrellaG.rotation.set(flip * Math.PI + Math.sin(t * 2.6 - .8) * .07, 0, -.15 + Math.sin(t * 2.2 - .6) * .09);
    umbrellaG.scale.setScalar(.3 + backOut(open) * .95);
  } else if (t < 11.706) {  // lari: ayunan berlawanan POSES.run + kepala duluan
    const run = seg(t, 8.884, 11.406);
    mx = lerp(-8.5, -1.5, run); mz = 2.6;
    my = Math.abs(Math.sin(t * 9)) * .24 * run + bob(t) * (1 - run);
    mbut.root.scale.setScalar(1);
    P(mbut, { ...(run > .02 && run < .98 ? POSES.run(t * 9.5) : POSES.stand(t)),
      face: faceAt(FACE_M, t), lean: run * 12,
      head: [-6, lerp(-24, 18, seg(t, 8.4, 9.2)), Math.sin(t * 9) * 4 * run] },
      mx, mz, lerp(17, 72, run), my);
    umbrellaG.position.set(mx + .95, 3.3 + my + Math.sin(t * 9 - 1.1) * .16, 2.15);
    umbrellaG.rotation.set(Math.PI + Math.sin(t * 4.4 - .9) * .14, 0, -.3 + Math.sin(t * 3.8 - .7) * .16);
    umbrellaG.scale.setScalar(1.2);
  } else if (t < 17.466) {  // ancang-ancang lompat: jongkok squash
    mx = cx + 3.6; mz = 3.1;
    const crouch = seg(t, 16.341, 17.166);
    my = bob(t) - crouch * .3;
    mbut.root.scale.set(1 + crouch * .13, 1 - crouch * .2, 1 + crouch * .13);
    P(mbut, { ...(crouch > .4 ? POSES.crouch(t) : POSES.stand(t)), face: faceAt(FACE_M, t),
      lean: crouch * 16, armR: lagArm([24 + crouch * 40, 34, 20], t), armL: lagArm([24 + crouch * 40, 34, 20], t, 2),
      head: [-18, Math.sin(t * 2) * 12, 0] }, mx, mz, -32, my);
    umbrellaG.position.set(cx + 5.2, .35 + bob(t - .3, 2.4, .04), 4.6);
    umbrellaG.rotation.set(Math.PI, 0, .4 + Math.sin(t * 2.4 - .8) * .06);
    umbrellaG.scale.setScalar(1.2);
  } else if (t < 20.214) {  // LOMPAT stretch -> pegang kaki gerobak
    const j = easeOut((t - 17.678) / 1.1);
    const stretch = Math.sin(clamp01((t - 17.678) / 1.1) * Math.PI);
    mx = lerp(cx + 3.6, cx + .4, j); mz = lerp(3.1, 1.9, j);
    my = lerp(0, cy - 2.85, j) + Math.sin(j * Math.PI) * .9;
    mbut.root.scale.set(1 - stretch * .1, 1 + stretch * .16, 1 - stretch * .1);
    P(mbut, { ...POSES.flail(t), face: faceAt(FACE_M, t), air: true, lean: -10 + j * 14,
      armL: [172, 14, 8], armR: [172, 14, 8], head: [-20, 0, Math.sin(t * 6) * 6] }, mx, mz, -9, my);
    umbrellaG.visible = false;
  } else if (t < 41.662) {  // bergelantungan pemberat: ayun pendulum + lag
    const slip = (t >= 23.821 && t < 25.69) ? seg(t, 24.2, 24.675) * .85 : 0;
    const catchSq = (t >= 25.69 && t < 26.5) ? Math.sin((t - 25.69) / .81 * Math.PI) : 0;
    mx = cx + .4 + Math.sin(t * 2.6 - .5) * .22; mz = 1.9;
    my = cy - 2.85 - slip + Math.sin(t * 2.6) * .16;
    mbut.root.scale.set(1 + catchSq * .1, 1 - catchSq * .13, 1 + catchSq * .1);
    if (t >= 34.861) {
      P(mbut, { ...POSES.flail(t, 2), face: faceAt(FACE_M, t), air: true,
        lean: Math.sin(t * 2.6 - .4) * 9, armL: [172, 14, 8],
        armR: [140 + Math.sin(t * 4.2) * 16, 30, 16],
        head: [-14, 22 + Math.sin(t * 3) * 12, Math.sin(t * 3.6) * 6] },
        mx, mz, -9 + Math.sin(t * 2.6 - .5) * 8, my);
      umbrellaG.visible = t >= 36.468;
      umbrellaG.position.set(cx + 2.3 + Math.sin(t * 2.6 - 1) * .18, cy - 1.15 + Math.sin(t * 3.4 - .9) * .14, 2.3);
      umbrellaG.rotation.set(Math.PI + Math.sin(t * 3.2 - .9) * .13, 0, -.25 + Math.sin(t * 2.8 - .8) * .15);
      umbrellaG.scale.setScalar(1.25);
    } else {
      P(mbut, { ...POSES.flail(t), face: faceAt(FACE_M, t), air: true,
        lean: Math.sin(t * 2.6 - .4) * 10,
        armL: [170 + Math.sin(t * 7) * 8, 14, 8], armR: [170 - Math.sin(t * 7) * 8, 14, 8],
        head: [-12, Math.sin(t * 2.4) * 20, Math.sin(t * 3.4) * 7] },
        mx, mz, -9 + Math.sin(t * 2.6 - .5) * 9, my);
      umbrellaG.visible = false;
    }
  } else if (t < 72.5) {  // di gerobak: awan, galon, semprot, goyang
    mx = cx + 1.7; mz = .9; my = cy + 2.95 + bob(t, 3, .05);
    mbut.root.scale.setScalar(1);
    umbrellaG.visible = t < 45.668;
    umbrellaG.position.set(cx + 3.1, cy + 3.55 + bob(t - .25, 3, .08), 1.6);
    umbrellaG.rotation.set(Math.PI, 0, .5 + Math.sin(t * 2.6 - .8) * .1);
    umbrellaG.scale.setScalar(1.2);
    if (t >= 56.303 && t < 58.563) {  // ancang angkat galon
      const lift = seg(t, 56.303, 58.563), antic = seg(t, 56.303, 56.9) * (1 - seg(t, 56.9, 57.6));
      mbut.root.scale.set(1 + antic * .1, 1 - antic * .15, 1 + antic * .1);
      P(mbut, { ...POSES.crouch(t), face: faceAt(FACE_M, t), lean: 14 - lift * 8,
        armR: [60 + lift * 100, 26, 14], armL: [60 + lift * 100, 26, 14],
        head: [-10, 16, 0] }, mx, mz, 20, my - antic * .25);
    } else if (t >= 58.563 && t < 63.72) {  // semprot: badan melawan tekanan
      P(mbut, { ...POSES.stand(t), face: faceAt(FACE_M, t), lean: -9 + Math.sin(t * 11) * 2.4,
        armL: [166 + Math.sin(t * 9) * 5, 20, 10], armR: [166 - Math.sin(t * 9) * 5, 20, 10],
        head: [-20, 12, Math.sin(t * 8) * 3] }, mx, mz, 20, my + Math.sin(t * 11) * .04);
    } else if (t >= 63.72 && t < 66.736) {  // goyang galon
      const g = Math.sin((t - 63.72) * 11);
      P(mbut, { ...POSES.stand(t), face: faceAt(FACE_M, t), lean: g * 9,
        armL: [162 + g * 18, 24, 12], armR: [162 - g * 18, 24, 12],
        head: [-14, g * 12, g * 7] }, mx, mz, 20 + g * 7, my + Math.abs(g) * .07);
    } else if (t >= 66.736) {  // sorak turun
      P(mbut, { ...POSES.cheer(t), face: faceAt(FACE_M, t), y: Math.abs(Math.sin(t * 5.4)) * .34,
        head: [-12, Math.sin(t * 3) * 16, 0] }, mx, mz, 14, my);
    } else {
      P(mbut, { ...POSES.stand(t), face: faceAt(FACE_M, t), lean: Math.sin(t * 2.2) * 4,
        armR: lagArm([40, 24, 22], t), armL: lagArm([40, 24, 22], t, 2),
        head: [-12, 24 + Math.sin(t * 1.9) * 12, Math.sin(t * 2.3) * 4] }, mx, mz, 20, my);
    }
  } else {  // mendarat: squash settle, terima gorengan, tetes
    mx = cx - 1.6; mz = 2.6;
    const land = (t >= 72.5 && t < 73.4) ? Math.sin((t - 72.5) / .9 * Math.PI) : 0;
    my = Math.abs(Math.sin(t * 5)) * (t < 74.421 ? .16 : .05);
    mbut.root.scale.set(1 + land * .14, 1 - land * .18, 1 + land * .14);
    if (t < 74.421) P(mbut, { ...POSES.cheer(t), face: faceAt(FACE_M, t),
      head: [-8, Math.sin(t * 3.2) * 18, 0] }, mx, mz, -32, my);
    else if (t < 77.387) P(mbut, { ...POSES.stand(t), face: faceAt(FACE_M, t), lean: 7,
      armR: lagArm([76, 12, 16], t), armL: lagArm([52, 20, 24], t, 2),
      head: [4, -16 + Math.sin(t * 2) * 7, Math.sin(t * 2.6) * 4] }, mx, mz, -32, my);
    else {  // kepala menoleh duluan ke tetes, badan menyusul
      const look = seg(t, 78.484, 80.395);
      P(mbut, { ...POSES.stand(t), face: faceAt(FACE_M, t), lean: look * 5,
        armR: lagArm([28, 20, 26], t), armL: lagArm([28, 20, 26], t, 2),
        head: [-10 * look, -34 * look + Math.sin(t * 2.2) * 5, 9 * look] },
        mx, mz, -32 + seg(t, 79.6, 81) * 22, my + bob(t));
    }
    umbrellaG.visible = t < 77.387;
    umbrellaG.position.set(cx + .8, .35 + bob(t - .3, 2.4, .04), 3.6);
    umbrellaG.rotation.set(Math.PI, 0, .45 + Math.sin(t * 2.4 - .8) * .07);
    umbrellaG.scale.setScalar(1.2);
  }
  // ===== warga =====
  const cheer = t >= 72.159;
  if (t < 26.628 || cheer) {
    if (cheer) {
      P(bapak, { ...POSES.cheer(t), face: faceAt(FACE_W, t), y: Math.abs(Math.sin(t * 6.2)) * .3,
        head: [-8, Math.sin(t * 3.4) * 16, 0] }, -5.6, 4.6, -28, 0);
      P(ibu, { ...POSES.cheer(t, 2), face: faceAt(FACE_W, t), y: Math.abs(Math.sin(t * 6.8 + 1.4)) * .3,
        head: [-8, Math.sin(t * 3.1 + 1) * 16, 0] }, -8.4, 4.2, -40, 0);
      mustache.position.set(-5.6 + Math.sin(-28 * D) * .62, 4.08 + Math.abs(Math.sin(t * 6.2)) * .3, 4.6 + Math.cos(-28 * D) * .62);
      mustache.rotation.y = -28 * D;
    } else {
      // pegangan atap/tiang, badan terayun angin hujan naik
      P(bapak, { ...POSES.flail(t, 3), face: faceAt(FACE_W, t), air: true,
        armL: [170 + Math.sin(t * 6.4) * 9, 16, 8], armR: [170 - Math.sin(t * 6.4) * 9, 16, 8],
        lean: Math.sin(t * 2.9) * 8, head: [-14, Math.sin(t * 2.6) * 18, Math.sin(t * 3.8) * 6] },
        -4.5, -5.6, 20, 6.9 + Math.sin(t * 2.9) * .18);
      P(ibu, { ...POSES.flail(t, 5), face: faceAt(FACE_W, t), air: true,
        armL: [168 + Math.sin(t * 7.1 + 2) * 10, 16, 8], armR: [150 - Math.sin(t * 7.1 + 2) * 12, 22, 12],
        lean: Math.sin(t * 3.3 + 1) * 9, head: [-12, Math.sin(t * 2.8 + 1) * 18, Math.sin(t * 4.1) * 6] },
        14.5, -1.2, -23, Math.abs(Math.sin(t * 4.4)) * .35);
      mustache.position.set(-4.5 + Math.sin(20 * D) * .62, 6.9 + 4.08 + Math.sin(t * 2.9) * .18, -5.6 + Math.cos(20 * D) * .58);
      mustache.rotation.y = 20 * D;
    }
  } else { hide(bapak); hide(ibu); mustache.position.y = -80; }
  // ===== prop hidup =====
  const fly = seg(t, 5.806, 8.534);
  sandal.visible = ember.visible = t >= 5.5 && t < 11.706;
  sandal.position.set(lerp(-6, -3, fly), lerp(.3, 7.6, fly) + Math.sin(t * 5) * .2, 1.5);
  sandal.rotation.set(t * 2.2, t * 1.7, t * 2.8);
  const ef = seg(t, 6.196, 8.534);
  ember.position.set(lerp(0, 2.5, ef), lerp(.7, 8.8, ef) + Math.sin(t * 4.4 + 1) * .22, .5);
  ember.rotation.set(t * 1.8, 0, t * 2.4);
  jemuran.visible = (t >= 6.521 && t < 14.691) || (t >= 29.422 && t < 34.861);
  if (jemuran.visible) {
    if (t < 14.691) {
      const u = seg(t, 6.521, 11.406);
      jemuran.position.set(lerp(-2, 4, u), lerp(3.4, 10.5, u), -1);
    } else jemuran.position.set(cx - 7.5 + seg(t, 29.422, 34.561) * 6, cy + 3.4 + Math.sin(t * 2.4) * .16, -1.5);
    jemuran.rotation.z = Math.sin(t * 1.9 - .6) * .15;
    jemuran.rotation.x = Math.sin(t * 2.7 - .9) * .1;
    jemuran.children.forEach(c => { if (c.userData.ph !== undefined) c.rotation.x = Math.sin(t * 4.6 + c.userData.ph - .8) * .22; });
  }
  celana.visible = t >= 32.096 && t < 36.468;
  if (celana.visible) {
    const on = seg(t, 33.137, 33.794), off = seg(t, 34.561, 35.856);
    celana.position.set(lerp(cx - 6.5, mx, on) + off * 7,
      lerp(cy + 3.6, my + 4.55, on) + off * 4.5 + Math.sin(t * 5 - .7) * .08, lerp(-.5, mz, on));
    celana.rotation.set(on * .5 + off * 3, 0, on * .25 + off * 2 + Math.sin(t * 4 - .8) * .12);
  }
  floaters.forEach((f, i) => {
    f.visible = t >= 34.861 && t < 45.668;
    if (!f.visible) return;
    const rise = seg(t, 35.856 + i * .55, 37.921 + i * .3);
    const catchU = seg(t, 38.896, 40.515);
    const sx = cx - 1.9 + (i % 3) * .62, sy = cy + 3.8, sz = 2.35 + Math.floor(i / 3) * .5;
    const ux = cx + 2.3 + (i % 3 - 1) * .55, uy = cy - .3, uz = 2.3 + (Math.floor(i / 3) - .5) * .6;
    const settle = catchU > .9 ? Math.sin((t - 40.2) * 9 + i) * .06 * Math.exp(-(t - 40.2) * 2) : 0;
    f.position.set(lerp(sx, ux, catchU), lerp(sy + rise * 2.6, uy, catchU) + Math.sin(t * 3 + i * 2) * .1 * (1 - catchU) + settle,
      lerp(sz, uz, catchU));
    f.rotation.set(t * (1 + i * .3) * (1 - catchU), t * 1.4 * (1 - catchU), 0);
  });
  layangan.visible = t >= 23.821 && t < 34.861;
  layangan.rotation.z = .5 + Math.sin(t * 2.4 - .5) * .18;
  layangan.position.y = 14.6 + Math.sin(t * 2.1) * .25;
  layangan.children.forEach(c => { if (c.userData.ph !== undefined) c.position.x = Math.sin(t * 4 + c.userData.ph * 1.3 - .8) * .34; });
  birds.forEach((b, i) => {
    b.visible = t >= 26.628 && t < 34.861;
    if (!b.visible) return;
    const u = ((t - 26.628) / 12 + i * .16) % 1;
    b.position.set(lerp(-20, 22, u), cy + 5.2 + Math.sin(i * 2.1) * 1.4 + Math.sin(t * 3 + i) * .32, 2.5 - i * 1.1);
    b.rotation.z = Math.PI + Math.sin(t * 4 + i) * .16;   // terbang terbalik
    const flap = Math.sin(t * 13 + i * 1.7) * .65;
    b.userData.w1.rotation.x = flap; b.userData.w2.rotation.x = -flap;
  });
  galonG.visible = t >= 41.662 && t < 72.5;
  if (galonG.visible) {
    if (t < 56.303 || t >= 66.736) {
      galonG.position.set(cx + 2.6, cy + 2.95 + bob(t - .2, 2.8, .04), -.7);
      galonG.rotation.set(Math.sin(t * 2.6 - .8) * .04, 0, Math.sin(t * 2.2 - .7) * .05);
    } else {
      const lift = seg(t, 56.9, 58.563);
      const shake = (t >= 63.72 && t < 66.736) ? Math.sin((t - 63.72) * 11 - .6) * .15 : 0;
      galonG.position.set(lerp(cx + 2.6, cx + 3.1, lift), lerp(cy + 2.95, cy + 6.1, lift) + Math.sin(t * 9 - .7) * .05, lerp(-.7, 1.3, lift));
      galonG.rotation.set(lerp(0, 2.35, lift) + shake, 0, lerp(0, -.5, lift) + shake);
    }
  }
  const spraying = t >= 58.996 && t < 66.736;
  sprayDrops.forEach((s, i) => {
    s.d.visible = spraying;
    if (!spraying) return;
    const weak = t >= 62.046 ? Math.max(.18, 1 - (t - 62.046) / 2.6) : 1;
    const u = ((s.ph + t * 1.35) % 1);
    const spread = (1 - u) * .25 + u * .95;
    s.d.position.set(lerp(cx + 2.75, cp.x - 2.5, u) + s.ox * spread * 1.15,
      lerp(cy + 7.1, cp.y - 2.2, u) + Math.sin(u * Math.PI) * 1.6 * weak + s.oy * spread,
      lerp(1.5, -1.6, u) + Math.sin(i * 91.1) * spread * .4);
    s.d.scale.setScalar(.7 + u * .9);
  });
  heroGorengan.visible = t >= 74.421 && t < 77.387;
  if (heroGorengan.visible) {
    heroGorengan.position.set(cx - 2.9, 3.3 + Math.sin(t * 3.4 - .6) * .09, 2.7);
    heroGorengan.rotation.y = t * 1.2;
  }
  heroDrop.visible = t < 2.949 || (t >= 77.387 && t < 86.636);
  qmark.visible = t >= 84.76;
  if (t < 2.949) {
    const u = seg(t, .3, 2.649);
    heroDrop.position.set(-12.1 + Math.sin(t * 3) * .15, lerp(.4, 7.5, u), -.2);
    heroDrop.scale.setScalar(1.4);
  } else if (t >= 77.387) {
    const rise = seg(t, 78.484, 80.395);
    const hx = mx - .9, hy = my + 3.95, hz = mz + 1.15;
    heroDrop.position.set(lerp(cx - .6, hx, rise), lerp(3.2, hy, rise) + Math.sin(t * 2.6) * .08 * seg(t, 81, 82), lerp(3, hz, rise));
    heroDrop.scale.setScalar(1.4 + seg(t, 83.415, 84.76) * .9);
    const qp = backOut(seg(t, 84.76, 85.6));
    qmark.position.set(hx + 2.3, hy + 2.1, hz + .9);
    qmark.scale.setScalar(Math.max(.01, qp));
    qmark.rotation.z = Math.sin(t * 2.2 - .6) * .08;
  }
  // hujan: naik, lalu jatuh normal di kata "jatuh" 70.311
  const rainDir = t < 70.311 ? 1 : -1;
  const rainAmt = t >= 86.636 ? 0 : (t >= 41.662 && t < 45.668 ? .5 : 1);
  rainDrops.forEach(r => {
    r.d.visible = rainAmt > 0;
    if (!r.d.visible) return;
    let y = (r.y + rainDir * t * r.sp) % 36; if (y < 0) y += 36;
    r.d.position.set(cx + r.x, cy - 4 + y, r.z);
    r.d.rotation.z = rainDir > 0 ? .06 : -.06;
    r.d.material.opacity = .72 * rainAmt;
  });
  // cipratan saat gerobak mendarat
  splashes.forEach(s => {
    const u = (t - 72.5) / .9;
    s.s.visible = u >= 0 && u <= 1;
    if (!s.s.visible) return;
    s.s.position.set(cx + Math.cos(s.a) * s.r * easeOut(u) * 2.2,
      Math.sin(u * Math.PI) * (1.1 + s.r * .35), Math.sin(s.a) * s.r * easeOut(u) * 1.4 + 1.5);
    s.s.scale.setScalar(1 - u * .5);
  });

  // ===== kamera: shot per baris, skala bergantian, selalu bergerak =====
  const anchor = name => {
    switch (name) {
      case 'mbut': return [mx, my + 2.5, mz];
      case 'mbutFace': return [mx, my + 3.9, mz];
      case 'cart': return [cx, cy + 2.6, 0];
      case 'wheel': return [cx - 2.6, cy + .85, 0];
      case 'wok': return [cx - 1.9, cy + 3.6, .2];
      case 'street': return [-2, 3, 0];
      case 'warung': return [3.5, 3.2, 0];
      case 'cloud': return [(cx + cp.x) / 2, (cy + cp.y) / 2, -1];
      case 'buRum': return [bx, by + 2.6, bz];
      case 'drop': return [mx - .45, my + 3.95, mz + .6];
      default: return [cx, cy + 2.6, 0];
    }
  };
  const SHOTS = [
    [0,2.949,'mbut',[-6.5,2.6,16],[-4.5,2.3,13.5],[0,.4,0]],
    [2.949,5.806,'mbut',[5,2.2,11],[2.5,2,10],[0,.5,0]],
    [5.806,8.884,'street',[0,10,21],[0,6.5,18],[0,1,0]],
    [8.884,11.706,'warung',[-10,3.6,18],[-7,3.2,17],[0,.3,0]],
    [11.706,14.691,'wheel',[3.4,.7,8.2],[2.7,.55,7.1],[0,0,0]],
    [14.691,17.466,'cart',[-8.5,1.6,14.5],[-7.5,3.2,13.5],[0,.4,0]],
    [17.466,20.214,'cart',[8.5,2.6,16],[5.5,3,15],[0,0,0]],
    [20.214,23.821,'cart',[-10.5,6.5,18.5],[-8.5,4.5,16.5],[0,.2,0]],
    [23.821,26.628,'mbut',[4.2,1.2,8.5],[3.4,1,7.4],[0,.5,0]],
    [26.628,29.422,'cart',[-11,3.6,20],[-8,4,18],[0,.4,0]],
    [29.422,32.096,'cart',[7.5,4.5,15],[5.5,4,14],[0,1.2,0]],
    [32.096,34.861,'mbut',[-4.6,1.6,9.5],[-3.6,1.4,8.4],[0,.6,0]],
    [34.861,38.68,'wok',[4.6,.7,8.6],[3.7,.6,7.4],[0,.5,0]],
    [38.68,41.662,'mbut',[6,2,12],[4.6,1.8,11],[0,.5,0]],
    [41.662,45.668,'cloud',[0,3.5,16.5],[0,4.5,22.5],[0,0,0]],
    [45.668,48.798,'cloud',[-8.5,2.6,15.5],[-6.5,3,14.5],[0,0,0]],
    [48.798,52.32,'buRum',[5.2,2.6,10.5],[4.2,2.4,9.4],[.6,.6,0]],
    [52.32,56.303,'mbutFace',[2.9,1,6.6],[2.3,.9,5.9],[0,0,0]],
    [56.303,58.563,'cart',[-6.5,2.6,12.5],[-5.5,2.4,11.5],[0,.4,0]],
    [58.563,61.031,'cloud',[9.5,4.5,18.5],[7.5,4.5,16.5],[0,0,0]],
    [61.031,63.72,'mbut',[-4.6,2.2,9.5],[-3.9,2,8.6],[0,.6,0]],
    [63.72,66.736,'mbut',[6.2,2.6,12.5],[5.2,2.4,11.5],[0,.7,0]],
    [66.736,69.484,'cloud',[-9.5,5.5,19.5],[-7.5,4.5,17.5],[0,0,0]],
    [69.484,71.756,'cart',[0,7.5,20.5],[0,4.5,18.5],[0,.3,0]],
    [71.756,74.421,'warung',[-9.5,3.6,18.5],[-7.5,3.2,16.5],[0,.3,0]],
    [74.421,77.387,'mbut',[5.6,2.2,11.5],[4.6,2,10.5],[-.6,.5,0]],
    [77.387,80.395,'mbut',[-4.2,1.7,9],[-3.5,1.6,8.1],[0,.7,0]],
    [80.395,83.415,'drop',[2.3,1,5.6],[1.9,.95,5.1],[0,0,0]],
    [83.415,86.636,'drop',[.4,1.2,6.2],[.2,1.15,5.7],[0,.1,0]],
    [86.636,89,'drop',[0,1.3,7.5],[0,1.3,6.8],[0,.2,0]],
  ];
  let sh = SHOTS[SHOTS.length - 1];
  for (const s of SHOTS) if (t >= s[0] && t < s[1]) { sh = s; break; }
  const [t0, t1, anch, offA, offB, aimOff] = sh;
  const u = smooth(t0, t1, t);
  const a = anchor(anch);
  let px = a[0] + lerp(offA[0], offB[0], u), py = a[1] + lerp(offA[1], offB[1], u), pz = a[2] + lerp(offA[2], offB[2], u);
  let ax = a[0] + aimOff[0], ay = a[1] + aimOff[1], az = a[2] + aimOff[2];
  // shock-shake terkunci: 3 momen, getar decay + punch zoom (dolly kecil)
  let roll = 0;
  for (const s of [{ at: 13.614, dur: .55, amp: .028, freq: 9, zoom: .1, seed: 3 },
                   { at: 24.675, dur: .5, amp: .026, freq: 10, zoom: .12, seed: 7 },
                   { at: 67.455, dur: .7, amp: .034, freq: 8, zoom: .08, seed: 11 }]) {
    const tau = t - s.at; if (tau < 0 || tau > s.dur + .25) continue;
    const env = Math.exp(-tau * 5.5) * clamp01(tau / .03);
    const dist = Math.hypot(px - ax, py - ay, pz - az);
    const amp = s.amp * dist * env;
    const n1 = Math.sin(tau * s.freq * 6.283 + s.seed) * amp;
    const n2 = Math.cos(tau * s.freq * 5.1 + s.seed * 2) * amp * .8;
    px += n1; py += n2; ax += n1 * .7; ay += n2 * .7;
    const punch = clamp01(tau / .06) * Math.exp(-Math.max(0, tau - .18) * 3) * s.zoom;
    px = lerp(px, ax, punch); py = lerp(py, ay, punch); pz = lerp(pz, az, punch);
    roll = Math.sin(tau * s.freq * 4.4 + s.seed) * .02 * env;
  }
  camera.position.set(px, py, pz);
  camera.lookAt(ax, ay, az);
  camera.rotation.z += roll;
  stage.render();
  for (const c of caps) c(t);
}
window.addEventListener('hf-seek', e => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);

} catch (e) {
  const msg = String((e && e.message) || e).slice(0, 70);
  const c1 = caption('ERR ' + msg, { t0: 0, t1: 999, y: 700, size: 52, color: '#ff3b30' });
  stage.render(); c1(1);
  window.addEventListener('hf-seek', ev => { stage.render(); c1(ev.detail.time + T0); });
}
