// SCENE film: Setiap Mbut Bohong, Badannya Mengecil — Part 1 (77.2 dtk)
// Model PERSIS kit Roblox lava. SPEC.t0 = offset chunk, SPEC.words = subtitle per kata.
const stage = makeStage({ sky: '#bfe3f2', sun: 1.9, hemi: 1.05, shadow: [-30, 30, 34, -26] });
const { scene, camera } = stage;
const bmT0 = SPEC.t0 || 0;
const bmCaps = (SPEC.words || []).map(([w, a, b, dg]) =>
  caption(w, { t0: a, t1: b, y: 1450, size: w.length > 9 ? 92 : 118, color: dg ? '#ffd23e' : '#ffffff' }));
const bmEnd1 = caption('PART 2', { t0: 75.7, t1: 77.2, y: 250, size: 104, color: '#ffd23e' });
const bmEnd2 = caption('MBUT KEGEDEAN?', { t0: 75.7, t1: 77.2, y: 395, size: 72, color: '#ffffff' });
const bmClamp = v => Math.max(0, Math.min(1, v));
const bmSeg = (t, a, b) => smooth(a, b, t);
function bmKeys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const [a, va] = ks[i - 1], [b, vb] = ks[i];
    return lerp(va, vb, smooth(a, b, t));
  }
  return ks[ks.length - 1][1];
}

// ---------- set warung ----------
add(scene, block(52, .4, 38, { r: .06 }), '#d9c9a8', 0, -.22, -2);
for (let i = -6; i <= 6; i++) for (let j = -2; j <= 4; j++)
  add(scene, block(3.5, .12, 3.5, { r: .03 }), (i + j) % 2 ? '#efe3c8' : '#e2d2ae', i * 3.65, .02, j * 3.65 - 3);
add(scene, block(52, 16, .6, { r: .06 }), '#f6e7cb', 0, 8, -9.6);
add(scene, block(52, .8, 6.5, { r: .08 }), '#8c3b3b', 0, 16.2, -7.2, 10);
add(scene, block(9, 2.1, .3, { r: .08 }), '#a8673a', 1.8, 9.6, -9.2);
add(scene, block(8.4, 1.55, .14, { r: .05 }), '#fff3d6', 1.8, 9.6, -9.0);

// plang huruf piksel terbaca: WARUNG / BU RUM
const bmFont = { W:['10001','10001','10001','10101','01010'], A:['01110','10001','11111','10001','10001'],
 R:['11110','10001','11110','10100','10010'], U:['10001','10001','10001','10001','01110'],
 N:['10001','11001','10101','10011','10001'], G:['01110','10000','10111','10001','01111'],
 B:['11110','10001','11110','10001','11110'], M:['10001','11011','10101','10001','10001'], ' ':['00000','00000','00000','00000','00000'] };
function bmSignText(txt, cx, cy, px) {
  const w = txt.length * 6 * px - px;
  [...txt].forEach((ch, ci) => {
    bmFont[ch].forEach((row, ry) => [...row].forEach((bit, rx) => {
      if (bit === '1') add(scene, block(px * .92, px * .92, .1), '#b3231b',
        cx - w / 2 + (ci * 6 + rx) * px, cy + (2 - ry) * px, -8.88);
    }));
  });
}
bmSignText('WARUNG', 1.8, 10.05, .17);
bmSignText('BU RUM', 1.8, 9.05, .17);
// zona warung padat: rak botol, jendela, lampu gantung, kompor+wajan, galon, krat, bangku foreground
add(scene, block(7.5, .22, .8), '#8a5a35', -6.8, 6.4, -9.0);
add(scene, block(7.5, .22, .8), '#8a5a35', -6.8, 7.7, -9.0);
for (let i = 0; i < 9; i++) {
  add(scene, tube(.3, .95, { seg: 12 }), ['#e84a7a','#2fbf71','#f2b705','#2f7be0'][i % 4], -9.9 + i * .78, 7.0, -9.0);
  add(scene, tube(.34, .8, { seg: 12 }), ['#fff3d6','#c96f4a','#7ec850'][i % 3], -9.9 + i * .78, 8.3, -9.0);
}
for (const wx of [7.6, 11.2]) {
  add(scene, block(2.7, 3.4, .18), '#7ec8e8', wx, 6.6, -9.25);
  add(scene, block(3.0, .28, .24), '#8a5a35', wx, 8.42, -9.2);
  add(scene, block(3.0, .28, .24), '#8a5a35', wx, 4.78, -9.2);
  add(scene, block(.22, 3.4, .24), '#8a5a35', wx, 6.6, -9.2);
}
for (const lx of [-4.5, .5, 5.5]) {
  add(scene, tube(.05, 2.2, { seg: 8 }), '#333333', lx, 8.6, -4.6);
  add(scene, tube(.28, .55, { top: .62, seg: 14 }), '#ffd23e', lx, 7.35, -4.6);
  add(scene, ball(.3), '#fff3b0', lx, 7.05, -4.6);
}
add(scene, block(3.2, 1.5, 2.2, { r: .06 }), '#5a5a66', 7.4, .78, -3.4);           // kompor
add(scene, tube(1.25, .35, { top: 1.5, seg: 22 }), '#2b2b33', 7.4, 1.75, -3.4);   // wajan
add(scene, ball(.75), '#f6b73c', 7.4, 1.95, -3.4).scale.y = .35;                 // minyak/gorengan
add(scene, tube(.85, 1.9, { seg: 18 }), '#7ec8e8', 9.6, .98, -1.6);              // galon
add(scene, tube(.34, .55, { seg: 12 }), '#2f7be0', 9.6, 2.15, -1.6);
for (let i = 0; i < 3; i++) add(scene, block(1.7, .8, 1.7, { r: .05 }), ['#c96f4a','#2e9e4f','#f2b705'][i], -8.6, .42 + i * .82, -2.6);
for (const sx of [-6.4, 6.6]) {  // bangku foreground tepi frame
  add(scene, tube(1.05, .28, { seg: 18 }), '#2f7be0', sx, 1.45, 5.6);
  add(scene, tube(.22, 1.35, { seg: 10 }), '#8a5a35', sx, .68, 5.6);
}
for (let i = 0; i < 7; i++)  // bunting tepi kanopi
  add(scene, block(.62, .8, .08), ['#e84a7a','#ffd23e','#2fbf71','#2f7be0'][i % 4], -2.6 + i * 1.35, 6.35, -2.75);
add(scene, block(52, 2.6, .2), '#e8b98a', 0, 1.3, -9.28);  // pita dinding bawah anti-pucat

PROPS.cloud(scene, -12, 14, -17, 1.1); PROPS.cloud(scene, 13, 15.5, -19, 1.3);
PROPS.tree(scene, -10.5, -5, 1.05); PROPS.tree(scene, 11, -4.5, .95);
// jam dinding
const bmClock = group(scene, -6.4, 7.6, -9.2);
add(bmClock, tube(1.05, .18, { seg: 28 }), '#ffffff', 0, 0, 0).rotation.x = Math.PI / 2;
add(bmClock, tube(1.12, .12, { seg: 28 }), '#8a5a35', 0, 0, -.06).rotation.x = Math.PI / 2;
const bmHour = add(bmClock, block(.14, .62, .06), '#1c1c22', 0, .28, .14);
const bmMin = add(bmClock, block(.1, .9, .06), '#d92b2b', .3, .18, .15); bmMin.rotation.z = -.9;

// ---------- karakter persis kit ----------
const bmMbutPreset = { skin: '#c98a5a', shirt: '#d92b2b', stripe: '#ffffff', pants: '#1c1c22', shoes: '#1c1c22', sole: '#333333', hat: ['beanie', '#141414'], hair: ['short', '#141414'] };
const bmBurumPreset = { skin: '#d9a878', shirt: '#7a3fa0', pants: '#7a3fa0', skirt: '#5d2f7d', shoes: '#8a5a35', sole: '#6b4226', hair: ['buns', '#141414'], face: { blush: true } };
const bmMbut = makeKid(bmMbutPreset);
const bmBurum = makeKid(bmBurumPreset);
scene.add(bmMbut.root, bmBurum.root);
const bmWarga1 = makeKid({ skin: '#a86a42', shirt: '#2e9e4f', stripe: '#2e9e4f', pants: '#5a4632', shoes: '#333333', sole: '#222222', hair: ['short', '#141414'] });
const bmWarga2 = makeKid({ skin: '#d9a878', shirt: '#f2b705', stripe: '#f2b705', pants: '#7a3fa0', skirt: '#5d2f7d', shoes: '#8a5a35', sole: '#6b4226', hair: ['buns', '#141414'] });
scene.add(bmWarga1.root, bmWarga2.root);
const bmApron = group(scene, 1.6, 2.75, -3.4);
add(bmApron, block(1.55, 1.8, .12, { r: .05 }), '#f7ead2', 0, 0, 0);
add(bmApron, block(.72, .52, .08), '#e3d2ae', 0, -.48, .08);
add(bmApron, block(1.6, .17, .06), '#c96f4a', 0, .84, .05);

// ---------- prop ----------
const bmH = 4.6, bmScale = { normal: 1, t1: .82, t2: .64, t3: .47, besar: 1.52 };
function bmTiang(x, z) {
  const g = group(scene, x, 0, z);
  add(g, tube(.14, 7.2), '#8a5a35', 0, 3.6, 0);
  add(g, block(1.5, .3, 1.5, { r: .06 }), '#6b4226', 0, .15, 0);
  const lines = [[bmH * bmScale.besar, '#2f7be0'], [bmH, '#2e9e4f'], [bmH * bmScale.t1, '#f2b705'],
                 [bmH * bmScale.t2, '#f07d1a'], [bmH * bmScale.t3, '#e83c3c']];
  for (const [y, col] of lines) {
    add(g, block(1.7, .16, .16, { r: .04 }), col, .55, y, 0);
    add(g, ball(.17), col, 1.48, y, 0);
  }
  return g;
}
bmTiang(-4.7, -.6);
const bmMejaG = group(scene, 1.8, 0, -2.2);
add(bmMejaG, block(6.2, .3, 2.7, { r: .07 }), '#c98850', 0, 2.62, 0);
add(bmMejaG, block(5.7, 1.7, .16, { r: .04 }), '#bfefff', 0, 1.55, 1.28);
add(bmMejaG, block(5.7, .5, .14, { r: .04 }), '#a8673a', 0, .45, 1.3);
for (const a of [-1, 1]) for (const b of [-1, 1])
  add(bmMejaG, tube(.12, 2.5), '#8a5a35', a * 2.85, 1.25, b * 1.1);
// kanopi + tiang
add(scene, block(11, .22, 3.4, { r: .05 }), '#ff5040', 1.4, 6.85, -4.4, 6);
for (const s of [-1, 1]) add(scene, tube(.13, 6.75), '#8a5a35', 1.4 + s * 5.2, 3.37, -2.9);
function bmGorengan(parent, x, y, z, s = 1) {
  const g = group(parent, x, y, z);
  add(g, ball(.38), '#e8a33c', 0, 0, 0).scale.y = .62;
  add(g, ball(.24), '#f6b73c', .22, .15, .1).scale.y = .6;
  g.scale.setScalar(s); return g;
}
// nampan di meja
const bmNampan = group(scene, -.3, 2.77, -1.35);
add(bmNampan, tube(1.3, .14, { seg: 28 }), '#c8ccd4', 0, .07, 0);
add(bmNampan, tube(1.38, .3, { top: 1.46, seg: 28 }), '#aab0ba', 0, .18, 0);
bmGorengan(bmNampan, -1.0, .42, .55); bmGorengan(bmNampan, .95, .42, .45); bmGorengan(bmNampan, 0, .42, -1.0);
// piring Mbut + 3 gorengan
add(scene, tube(.66, .16, { top: .74, seg: 24 }), '#ffffff', -.9, 2.85, -1.45);
const bmPlateFood = [bmGorengan(scene, -1.15, 3.02, -1.55), bmGorengan(scene, -.62, 3.02, -1.35), bmGorengan(scene, -.9, 3.05, -1.65)];
const bmHandFood = bmGorengan(scene, 0, -30, 0, 1.05);
const bmFreeFood = bmGorengan(scene, 0, -30, 0, 1.05);
// mangkuk sambal kosong
const bmMangkuk = group(scene, 3.7, 2.77, -2.0);
add(bmMangkuk, tube(.52, .5, { top: .82, seg: 22 }), '#ffffff', 0, .25, 0);
add(bmMangkuk, tube(.84, .13, { seg: 22 }), '#d92b2b', 0, .52, 0);
add(bmMangkuk, tube(.68, .06, { seg: 22 }), '#7a1f1f', 0, .3, 0);
// uang + penjepit + piring cuci + bak
const bmUang = group(scene, 0, -30, 0);
add(bmUang, block(.95, .55, .05, { r: .02 }), '#7ec850', 0, 0, 0);
add(bmUang, block(.5, .26, .06), '#a8e07a', 0, 0, .01);
const bmJepit = group(scene, 0, -30, 0);
for (const s of [-1, 1]) { const j = add(bmJepit, tube(.045, 1.15, { seg: 8 }), '#c8ccd4', s * .12, .5, 0); j.rotation.z = s * .14; }
const bmBak = group(scene, -4.7, 0, 1.3); bmBak.scale.setScalar(.82);
add(bmBak, tube(1.05, 1.15, { top: 1.25, seg: 22 }), '#2f7be0', 0, .58, 0);
add(bmBak, tube(1.14, .14, { seg: 22 }), '#bfefff', 0, 1.12, 0);
const bmPiring = group(scene, 0, -30, 0);
add(bmPiring, tube(.8, .14, { top: .9, seg: 24 }), '#ffffff', 0, 0, 0);
// celana kedodoran (mengikuti Mbut saat tingkat 3)
const bmCelana = group(scene, 0, -30, 0);
for (const s of [-1, 1]) {
  add(bmCelana, tube(.35, 1.02, { top: .38, seg: 18 }), '#1c1c22', s * .5, .51, 0);
  add(bmCelana, tube(.4, .2, { seg: 18 }), '#26262e', s * .5, .1, 0);
}
add(bmCelana, block(1.6, .3, .14, { r: .05 }), '#26262e', 0, 1.1, .54);
add(bmCelana, block(1.6, .3, .14, { r: .05 }), '#26262e', 0, 1.1, -.54);
add(bmCelana, block(.14, .3, 1.1, { r: .05 }), '#26262e', -.8, 1.1, 0);
add(bmCelana, block(.14, .3, 1.1, { r: .05 }), '#26262e', .8, 1.1, 0);
// kucing warung
const bmKucing = group(scene, 3.6, 0, 1.7);
{
  const fur = '#f08c2e', cream = '#fff3e0';
  add(bmKucing, ball(.78), fur, 0, .82, 0).scale.set(1, 1.12, .92);
  add(bmKucing, ball(.55), cream, 0, .72, .42).scale.set(.82, 1.05, .6);
  add(bmKucing, ball(.62), fur, 0, 1.98, .05);
  for (const s of [-1, 1]) {
    const ear = add(bmKucing, tube(.05, .5, { top: .3, seg: 4 }), fur, s * .4, 2.62, 0);
    ear.rotation.z = s * -.18;
    add(bmKucing, ball(.11), '#1c1c22', s * .24, 2.05, .58);
    add(bmKucing, tube(.15, .85, { seg: 12 }), fur, s * .34, .42, .55);
    add(bmKucing, ball(.2), cream, s * .34, .12, .72).scale.set(1, .55, 1.3);
  }
  add(bmKucing, ball(.1), '#e84a7a', 0, 1.86, .64).scale.set(1.25, .7, .6);
  const tail = add(bmKucing, tube(.13, 1.7, { seg: 12 }), fur, .95, .55, -.25);
  tail.rotation.z = -1.15; tail.rotation.x = .35;
  add(bmKucing, ball(.17), cream, 1.72, 1.28, -.55);
  bmKucing.scale.setScalar(.78);
}

// ---------- garis waktu ukuran badan ----------
function bmBodyScale(t) {
  if (t < 2.255) return bmKeys(t, [[0, 1], [1.68, 1], [2.05, bmScale.t1], [2.255, bmScale.t1]]);
  return bmKeys(t, [
    [2.255, 1], [12.40, 1], [12.90, bmScale.t1], [21.59, bmScale.t1], [22.05, bmScale.t2],
    [29.59, bmScale.t2], [30.05, bmScale.t3], [52.36, bmScale.t3], [53.30, bmScale.t2],
    [55.63, bmScale.t2], [56.50, bmScale.t1], [58.24, bmScale.t1], [59.30, 1],
    [69.78, 1], [70.90, bmScale.besar], [77.2, bmScale.besar]]);
}
function bmSquash(t) {
  let q = 1;
  for (const c of [12.65, 21.82, 29.82, 52.83, 56.06, 58.77, 70.34]) {
    const u = (t - c) / .28;
    if (Math.abs(u) < 1) q -= .16 * Math.cos(u * Math.PI / 2) ** 2 * (c < 40 ? 1 : -.7);
  }
  return q;
}
// posisi Mbut per beat [t, x, z, yaw, y]
const bmMbutPath = [
  [0, -1.7, .9, 14, 0], [4.0, -1.7, .9, 14, 0], [5.2, -.9, -.1, -8, 0], [9.9, -.9, -.1, -8, 0],
  [13.2, -1.9, .7, 10, 0], [15.8, -1.9, .7, 10, 0], [18.7, -1.6, .7, 34, 0], [21.2, -1.6, .7, 20, 0],
  [24.0, -1.5, .8, 6, 0], [26.9, -1.5, .8, 6, 0], [29.3, -1.3, .9, -30, 0], [35.4, -1.3, .9, 8, 0],
  [38.5, -.4, 1.5, 55, 0], [40.8, 1.6, 1.9, 95, 0], [42.0, 2.6, .9, 150, 0], [43.6, -1.1, .15, -95, 0],
  [44.8, -1.05, .1, -20, 1.5], [45.6, -.55, -.7, 0, 3.3], [46.4, -.3, -1.35, 0, 3.12], [59.6, -.3, -1.35, 0, 3.12],
  [60.25, -1.2, .9, 18, 0], [61.6, -1.2, .9, 18, 0], [62.2, -2.65, 1.2, -35, 0],
  [63.0, -2.65, 1.2, -20, 0], [63.8, -2.55, .85, 8, 0], [68.6, -2.2, .7, 8, 0],
  [71.5, -1.2, .35, 8, 0], [73.0, -.85, .1, 8, 0], [77.2, -.85, .1, 8, 0]];
function bmMbutPos(t) {
  const col = i => bmKeys(t, bmMbutPath.map(p => [p[0], p[i]]));
  return { x: col(1), z: col(2), yaw: col(3), y: col(4) };
}
const bmTalkMbut = [[9.60, 9.97, 'happy', 'awkward'], [20.26, 20.88, 'happy', 'awkward'],
  [27.64, 28.37, 'yell', 'scared'], [43.30, 43.64, 'yell', 'scared'],
  [51.83, 52.70, 'happy', 'awkward'], [54.86, 56.40, 'happy', 'awkward'],
  [57.52, 58.71, 'happy', 'awkward'], [66.97, 67.96, 'happy', 'smile']];
const bmTalkBurum = [[7.75, 8.49, 'yell', 'focus'], [17.01, 18.42, 'yell', 'focus'],
  [47.67, 48.63, 'yell', 'focus']];
function bmTalkFace(t, spans) {
  for (const [a, b, open, shut] of spans)
    if (t >= a && t < b) return Math.floor((t - a) / .14) % 2 ? shut : open;
  return null;
}
function bmFaceMbut(t) {
  const talk = bmTalkFace(t, bmTalkMbut); if (talk) return talk;
  if (t < 4.0) return t < .88 ? 'smile' : 'awkward';
  if (t < 6.8) return 'happy';
  if (t < 10.3) return 'awkward';
  if (t < 12.41) return 'worry';
  if (t < 15.8) return 'shock';
  if (t < 18.7) return 'scared';
  if (t < 20.26) return 'worry';
  if (t < 21.6) return 'awkward';
  if (t < 24.0) return 'shock';
  if (t < 26.9) return 'scared';
  if (t < 29.6) return 'scared';
  if (t < 32.2) return 'shock';
  if (t < 35.5) return 'wince';
  if (t < 38.5) return 'scared';
  if (t < 44.0) return 'scared';
  if (t < 47.7) return 'shock';
  if (t < 50.54) return 'awkward';
  if (t < 54.9) return 'wince';
  if (t < 57.5) return 'wince';
  if (t < 63.0) return 'happy';
  if (t < 65.8) return 'happy';
  if (t < 68.6) return 'yell';
  return 'shock';
}
function bmFaceBurum(t) {
  const talk = bmTalkFace(t, bmTalkBurum); if (talk) return talk;
  if (t < 6.8) return 'smile';
  if (t < 15.8) return 'sideeye';
  if (t < 18.05) return 'focus';
  if (t < 21.2) return 'yell';
  if (t < 26.9) return 'focus';
  if (t < 35.5) return 'sideeye';
  if (t < 44.0) return 'focus';
  if (t < 47.7) return 'focus';
  if (t < 54.9) return 'focus';
  if (t < 57.5) return 'shock';
  if (t < 63.0) return 'happy';
  if (t < 68.6) return 'happy';
  return 'shock';
}
// kamera v3: HARD CUT per baris VO (+sub-cut dialog), lompat skala, drift kecil dalam shot
// [tMulai, camX,camY,camZ, lookX,lookY,lookZ, camAkhirX,camAkhirY,camAkhirZ]
const bmShots = [
  [0,      .2,4.2,5.8,   -2.0,3.5,0,     -.2,4.1,5.2],    // L1a ECU hook menyusut+tiang
  [2.255,  6.5,6.2,20,    .5,3.6,-2,     5.5,5.8,18.5],  // L1b wide eksterior plang terbaca
  [4.049,  1.8,4.7,5.4,  -1.0,3.3,-.8,   1.4,4.5,4.8],   // L2 close makan+piring
  [6.795,  2.5,4.5,.6,    2.5,4.0,-4.75, 2.3,4.4,0],     // L3a ECU Bu Rum dialog
  [8.491, -.9,4.3,4.4,   -.9,3.95,-.1,  -1.1,4.2,3.9],   // L3b ECU Mbut senyum kaku dialog
  [10.266, .9,3.1,5.0,   -.9,2.1,0,      .6,3.0,4.5],     // L4a close saku/uang
  [12.406,-1.9,3.9,4.6,  -1.9,3.35,.7,  -1.9,3.8,4.1],   // L4b ECU shock menyusut
  [13.25,  2.6,3.7,7.2,  -3.3,3.1,0,     2.2,3.6,6.6],   // L5 tiang ukur garis pertama
  [15.79,  1.0,4.7,.9,    2.0,4.0,-4.2,  .8,4.6,.3],     // L6 ECU Bu Rum+mangkuk samping wajah
  [18.72, -5.8,3.3,7.6,    .6,1.9,.9,   -5.2,3.2,7.0],   // L7 Mbut tunjuk kucing
  [21.18,  5.2,5.2,15,   -.6,2.2,-1,     4.6,4.9,14],    // L8 wide menyusut setinggi meja
  [24.03, -1.6,1.1,5.6,   1.3,3.9,-3,   -1.4,1.3,5.0],   // L9 low angle Bu Rum raksasa
  [26.91,  1.8,3.9,6.2,  -2.6,3.5,-1,    1.4,3.8,5.6],   // L10 close panik+jam latar
  [29.59,  3.0,2.7,7.2,  -1.3,1.45,.9,   2.6,2.6,6.6],   // L11 medium celana kedodoran
  [32.25,  .7,2.3,4.7,   -1.3,1.55,.9,   .4,2.2,4.2],    // L12 ECU tangan pegang celana
  [35.46,  2.7,1.9,7.6,  -.1,1.35,1.2,   2.3,1.8,7.0],   // L13 low two-shot kucing sama besar
  [38.53, -6.5,5.2,13,     .6,1.5,.4,    6.5,5.2,13],    // L14 tracking wide kejar keliling meja
  [40.87,  7.5,3.6,9.5,    .2,1.6,.8,   -5.5,3.6,10.5],  // L15 tracking medium arah berlawanan
  [43.99, -7.2,4.3,8.2,  -.9,2.7,-.6,   -6.6,4.2,7.6],   // L16 samping: angkat ke nampan
  [47.67,  2.5,4.5,.6,    2.5,4.0,-4.75, 2.3,4.4,0],     // L17a ECU Bu Rum 'Sekarang jujur'
  [48.63, -.3,5.2,2.7,   -.3,4.95,-1.35,-.3,5.1,2.3],    // L17b ECU wajah Mbut di nampan
  [51.83,  4.6,4.9,9.2,  -1.3,3.7,-1,    4.2,4.8,8.6],   // L18 medium tumbuh di nampan+tiang
  [54.86,  5.0,5.3,3.2,  -.3,4.3,-1.6,   4.6,5.2,2.7],   // L19 over-shoulder Bu Rum
  [57.52, -6.2,5.6,15,     .2,2.9,-1,   -5.6,5.3,14],    // L20 wide kembali normal
  [60.49,  2.0,3.9,5.2,  -.3,3.0,-.9,    1.7,3.8,4.7],   // L21a close serah uang
  [61.60, -1.6,3.3,6.8,  -4.3,1.7,1.3,  -1.9,3.2,6.2],   // L21b zona bak cuci
  [63.03,  4.0,4.5,7.6,  -.7,3.3,-.6,    3.6,4.4,7.0],   // L22 two-shot penjepit gorengan gratis
  [65.77, -2.2,4.3,4.5,  -2.2,3.95,.7,  -2.2,4.2,4.0],   // L23 ECU gigit enak
  [68.61,  6.2,5.2,16,   -1.6,3.5,-.5,   5.6,5.0,15],    // L24 wide melewati garis normal
  [72.48,   .2,2.1,17,   -.2,4.3,-1,      .2,2.4,16],     // L25 low wide kepala sentuh kanopi
];
function bmShotCam(t) {
  let i = 0;
  for (let k = 0; k < bmShots.length; k++) if (t >= bmShots[k][0]) i = k;
  const sh = bmShots[i], tEnd = i + 1 < bmShots.length ? bmShots[i + 1][0] : 77.2;
  const u = bmClamp((t - sh[0]) / Math.max(.01, tEnd - sh[0]));
  const e = u * u * (3 - 2 * u);
  return { x: lerp(sh[1], sh[7], e), y: lerp(sh[2], sh[8], e), z: lerp(sh[3], sh[9], e),
           lx: sh[4], ly: sh[5], lz: sh[6] };
}

function bmRenderAt(tc) {
  const t = tc + bmT0;
  const sc = bmBodyScale(t), sq = bmSquash(t);
  const mp = bmMbutPos(t);
  const bob = Math.abs(Math.sin(t * 3.4)) * .05 * sc;
  const running = t > 38.5 && t < 43.9;
  const eating = t > 4.6 && t < 6.7;
  const holdPants = sc < .55 && t < 52.4;
  let base;
  if (running) base = { ...POSES.run(t * 9), armL: [34, 26, 38], armR: [34, 26, 38], head: [-6, 0, 0] };
  else if (eating) base = { ...POSES.stand(t), armR: [58 + Math.sin(t * 6) * 26, 10, 16], armL: [24, 14, 20], head: [8, -8, 0] };
  else if (holdPants) base = { ...POSES.stand(t), armL: [34, 26, 38], armR: [34, 26, 38], head: [10, 0, 0] };
  else if (t > 44 && t < 47.7) base = { ...POSES.flail(t), head: [-10, 0, 0] };
  else if (t > 47.7 && t < 59.3) base = { ...POSES.stand(t), head: [t < 52.4 ? 16 : 6, 0, 0], armL: [28, 18, 30], armR: [28, 18, 30] };
  else if (t > 60.4 && t < 62.8) base = { ...POSES.stand(t), armR: [64 + Math.sin(t * 9) * 14, 12, 14], armL: [40, 16, 24], head: [10, 10, 0] };
  else if (t > 65.8 && t < 68.6) base = { ...POSES.stand(t), armR: [72, 8, 18], armL: [30, 14, 22], head: [-8, 0, 0] };
  else if (t >= 68.6) base = { ...POSES.stand(t), armL: [70, 24, 30], armR: [70, 24, 30], head: [-12, 0, 0] };
  else base = { ...POSES.stand(t), armL: [22, 12, 18], armR: [22, 12, 18], head: [2, Math.sin(t * 1.3) * 10, 0] };
  if (t > 18.7 && t < 20.9) base = { ...POSES.point(t), armR: [88, 6, 6], head: [4, 24, 0] };   // menunjuk kucing
  if (t > 24.0 && t < 26.9) base = { ...base, head: [-26, 8, 0] };                              // mendongak
  if (t > 26.9 && t < 29.3) base = { ...POSES.panic(t), head: [-8, -20, 0] };                   // buru-buru
  pose(bmMbut, { ...base, face: bmFaceMbut(t), x: mp.x, z: mp.z, yaw: mp.yaw, y: mp.y + bob });
  bmMbut.root.scale.set(sc * (2 - sq) ** .5, sc * sq, sc * (2 - sq) ** .5);
  bmMbut.root.position.y = mp.y + bob;
  // celana kedodoran mengikuti saat tingkat 3
  if (sc < .56 && t > 29.6 && t < 52.4) {
    bmCelana.position.set(mp.x, mp.y, mp.z);
    bmCelana.rotation.y = mp.yaw * D;
    bmCelana.visible = true;
  } else bmCelana.visible = false;
  // Bu Rum di belakang meja, condong saat curiga, tangan angkat saat mengangkat Mbut
  const lift = bmSeg(t, 43.9, 44.8) - bmSeg(t, 46.4, 47.3);
  const lean = (t > 6.8 && t < 21.2) ? 10 : 3;
  const pointLine = (t > 13.2 && t < 15.8) ? 1 : 0;
  const bowlArm = (t > 15.9 && t < 18.6) ? 1 : 0;
  const giveArm = bmSeg(t, 63.2, 63.8) - bmSeg(t, 65.4, 66.0);
  const brPath = [[0, 2.5, -4.75, -12], [43.8, 2.5, -4.75, -12], [44.6, -2.5, -2.6, 35],
    [45.4, -2.35, -.55, 62], [46.4, -2.35, -.55, 62], [46.9, -2.5, -2.6, 35], [47.6, 2.5, -4.75, -12], [68.6, 2.5, -4.75, -12], [71.0, 3.6, -4.75, -20], [77.2, 3.6, -4.75, -20]];
  const brc = i => bmKeys(t, brPath.map(p => [p[0], p[i]]));
  const brX = brc(1), brZ = brc(2), brYaw = brc(3);
  pose(bmBurum, { ...POSES.stand(t), face: bmFaceBurum(t),
    armR: [30 + lift * 52 + pointLine * 55 + bowlArm * 48 + giveArm * 58, 14 + giveArm * 14, 18 - pointLine * 10],
    armL: [30 + lift * 52, 18, 24],
    head: [lean * .5, Math.sin(t * 1.1) * 8 - 6, 0], lean: lean + lift * 10,
    x: brX, z: brZ, yaw: brYaw, y: Math.abs(Math.sin(t * 3.1)) * .04 });
  bmBurum.root.scale.setScalar(1);
  bmApron.position.set(brX + Math.sin(brYaw * D) * .82, 3.0, brZ + Math.cos(brYaw * D) * .82);
  bmApron.rotation.y = brYaw * D;
  // mangkuk sambal: di meja, diangkat ke samping wajah Bu Rum line 6, kembali
  const bowlUp = bmSeg(t, 15.9, 16.6) - bmSeg(t, 18.6, 19.3);
  bmMangkuk.position.set(lerp(3.7, .55, bowlUp), lerp(2.77, 3.95, bowlUp), lerp(-2.0, -3.4, bowlUp));
  // gorengan piring berkurang + di tangan saat makan / gigitan gratis
  bmPlateFood[0].visible = t < 5.3; bmPlateFood[1].visible = t < 5.9; bmPlateFood[2].visible = t < 6.5;
  if (eating) {
    bmHandFood.visible = true;
    bmHandFood.position.set(mp.x + .62, 3.75 + Math.sin(t * 6) * .3, mp.z + .72);
  } else if (t > 65.8 && t < 68.6) {
    bmHandFood.visible = true;
    const take = bmSeg(t, 65.8, 66.5);
    bmHandFood.position.set(lerp(.15, mp.x + .42, take), lerp(3.45, 4.28, take), lerp(.55, mp.z + .78, take));
  } else bmHandFood.visible = false;
  // gorengan gratis: penjepit Bu Rum -> piring Mbut line 22
  const give = bmSeg(t, 63.6, 65.15);
  if (t > 63.0 && t < 65.8) {
    bmFreeFood.visible = true; bmJepit.visible = true;
    const fx = lerp(1.7, .15, give), fy = lerp(3.9, 3.45, give), fz = lerp(-3.2, .55, give);
    bmFreeFood.position.set(fx, fy, fz);
    bmJepit.position.set(fx, fy + .3, fz); bmJepit.rotation.z = .5; bmJepit.scale.setScalar(1.5);
  } else { bmFreeFood.visible = false; bmJepit.visible = false; }
  // uang: keluar saku line 4, diserahkan line 21
  if (t > 10.5 && t < 13.1) {
    bmUang.visible = true;
    bmUang.position.set(mp.x + .95 * sc, 1.9 * sc + .4, mp.z + .7);
    bmUang.rotation.set(-.4, .3, .2);
  } else if (t > 60.5 && t < 61.6) {
    bmUang.visible = true;
    bmUang.position.set(lerp(mp.x + .95, .4, bmSeg(t, 60.7, 61.3)), 3.05, lerp(mp.z + .65, -1.6, bmSeg(t, 60.7, 61.3)));
    bmUang.rotation.set(-.3, 0, 0);
  } else bmUang.visible = false;
  // cuci piring line 21 akhir
  if (t > 61.6 && t < 63.0) {
    bmPiring.visible = true;
    bmPiring.position.set(-4.3 + Math.sin(t * 9) * .2, 1.25, 1.5);
    bmPiring.rotation.x = .5;
  } else bmPiring.visible = false;
  // kucing: duduk terlihat -> menatap -> mendekat samping -> mengejar di belakang Mbut
  let kx, kz, kyaw;
  if (t < 35.5) { kx = 3.6; kz = 1.7; kyaw = -28; bmKucing.position.y = 0; }
  else if (t < 38.5) { const k = bmSeg(t, 35.5, 38.3); kx = lerp(3.6, 1.2, k); kz = lerp(1.7, 1.45, k); kyaw = -55; bmKucing.position.y = Math.abs(Math.sin(t * 8)) * .12; }
  else if (t < 43.9) {
    const cp = bmMbutPos(Math.max(36.8, t - 1.7));
    kx = cp.x - 1.15; kz = cp.z + 1.15; kyaw = cp.yaw + 35;
    bmKucing.position.y = Math.abs(Math.sin(t * 11)) * .22;
  } else {
    const k = bmSeg(t, 43.9, 47.7);
    kx = lerp(2.4, 3.9, k); kz = lerp(1.55, 1.9, k); kyaw = -35; bmKucing.position.y = 0;
  }
  bmKucing.position.x = kx; bmKucing.position.z = kz; bmKucing.rotation.y = kyaw * D;
  // warga latar hidup, jauh dari subjek, siluet terpisah
  pose(bmWarga1, { ...POSES.stand(t + 2), face: t > 68.6 ? 'shock' : 'smile', armL: [26, 14, 20], armR: [26, 14, 20], x: -8.4, z: -4.6, yaw: 24, y: Math.abs(Math.sin(t * 2.6)) * .05 });
  pose(bmWarga2, { ...POSES.stand(t + 5), face: t > 68.6 ? 'shock' : 'happy', armL: [30, 16, 22], armR: [30, 16, 22], x: 8.8, z: -5.2, yaw: -26, y: Math.abs(Math.sin(t * 2.9 + 1)) * .05 });
  // kamera hard cut per baris + shock-shake 3 momen menyusut
  const sc3 = bmShotCam(t);
  let shake = 0;
  for (const c of [12.65, 21.82, 29.82]) {
    const u = t - c;
    if (u > 0 && u < .45) shake += Math.sin(u * 62) * .14 * (1 - u / .45);
  }
  camera.position.set(sc3.x + shake, sc3.y + shake * .6, sc3.z);
  camera.lookAt(sc3.lx, sc3.ly, sc3.lz);
  stage.render();
  for (const c of bmCaps) c(t);
  bmEnd1(t); bmEnd2(t);
}
window.addEventListener('hf-seek', (e) => bmRenderAt(e.detail.time));
bmRenderAt(window.__hfThreeTime || 0);
