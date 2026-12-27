// FILM: DI KOTA INI, ORANG YANG TERLAMBAT BANGUN BISA JADI PRESIDEN (77 dtk)
// Model PERSIS kit Roblox lava makeKid/POSES. Hard cut per baris, dunia hidup tiap zona.
const stage = makeStage({ sky: '#a8dcf2', sun: 2.1, hemi: 1.0, shadow: [-40, 40, 42, -34] });
const { scene, camera } = stage;
const pfT0 = SPEC.t0 || 0;
const pfWORDS = SPEC.words || [];
const pfCaps = pfWORDS.map(([w, a, b, dg]) =>
  caption(w, { t0: a, t1: b, y: 1450, size: w.length > 9 ? 88 : 118, color: dg ? '#ffd23e' : '#ffffff' }));
const pfEndCap = caption('PRESIDEN KESIANGAN', { t0: 75.9, t1: 77.0, y: 230, size: 76, color: '#ffd23e' });
const pfClamp = v => Math.max(0, Math.min(1, v));
const pfSeg = (t, a, b) => smooth(a, b, t);
const pfCyc = (t, p) => ((t % p) + p) % p / p;
function pfKeys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t <= ks[i][0]) {
    const [a, va] = ks[i - 1], [b, vb] = ks[i];
    return lerp(va, vb, smooth(a, b, t));
  }
  return ks[ks.length - 1][1];
}
// flap mengikuti onset kata dialog: mulut buka 60% awal kata, tutup sisanya
function pfFlapFace(t, speaker, open, shut) {
  for (const [w, a, b, dg, spk] of pfWORDS)
    if (spk === speaker && t >= a && t < b) return (t - a) < (b - a) * .62 ? open : shut;
  return null;
}

// ---------- preset ----------
const pfP = {
  pfBudiP: { skin: '#c98a5a', shirt: '#7fb2e5', stripe: '#ffffff', pants: '#5b8fd6', shoes: '#f07d1a', sole: '#c95f10', hair: ['short', '#141414'] },
  pfBudiR: { skin: '#c98a5a', shirt: '#232c4a', stripe: '#232c4a', pants: '#23232e', shoes: '#141414', sole: '#333333', hair: ['short', '#141414'] },
  pfAjudan: { skin: '#d9a878', shirt: '#1c1c22', stripe: '#1c1c22', pants: '#1c1c22', shoes: '#141414', sole: '#333333', hair: ['short', '#2a2a2a'] },
  dewanA: { skin: '#b97a4a', shirt: '#3a3a44', stripe: '#3a3a44', pants: '#3a3a44', shoes: '#141414', sole: '#333333', hair: ['short', '#9a9a9a'] },
  dewanB: { skin: '#d9a878', shirt: '#4a2566', stripe: '#4a2566', pants: '#5d2f7d', skirt: '#4a2566', shoes: '#8a5a35', sole: '#6b4226', hair: ['buns', '#141414'], face: { blush: true } },
  dewanC: { skin: '#8a5a35', shirt: '#6b4226', stripe: '#6b4226', pants: '#6b4226', shoes: '#141414', sole: '#333333', hair: ['short', '#141414'] },
  pfPasukan: { skin: '#c98a5a', shirt: '#5a7038', stripe: '#5a7038', pants: '#44542a', shoes: '#2e2e2e', sole: '#1c1c1c', hair: ['short', '#141414'] },
};
const pfWARGA = [
  { skin: '#d9a878', shirt: '#2e9e4f', stripe: '#ffffff', pants: '#3a5a8c', shoes: '#f7f7f7', sole: '#cccccc', hair: ['short', '#141414'] },
  { skin: '#c98a5a', shirt: '#f2b705', stripe: '#ffffff', pants: '#8c3b3b', skirt: '#a83232', shoes: '#8a5a35', sole: '#6b4226', hair: ['buns', '#3a2410'], face: { blush: true } },
  { skin: '#8a5a35', shirt: '#7a3fa0', stripe: '#ffffff', pants: '#23232e', shoes: '#f07d1a', sole: '#c95f10', hat: ['beanie', '#d92b2b'], hair: ['short', '#141414'] },
  { skin: '#e8b98a', shirt: '#2f7be0', stripe: '#ffffff', pants: '#2e9e4f', shoes: '#f7f7f7', sole: '#cccccc', hair: ['short', '#5a3a1a'] },
  { skin: '#b97a4a', shirt: '#e84a7a', stripe: '#ffffff', pants: '#23232e', skirt: '#7a3fa0', shoes: '#f7f7f7', sole: '#cccccc', hair: ['buns', '#141414'], face: { blush: true } },
  { skin: '#d9a878', shirt: '#f07d1a', stripe: '#ffffff', pants: '#3a3a44', shoes: '#141414', sole: '#333333', hair: ['short', '#141414'] },
];
function pfKid(preset) { const k = makeKid(preset); scene.add(k.root); return k; }
const pfBudiP = pfKid(pfP.pfBudiP), pfBudiR = pfKid(pfP.pfBudiR);
const pfAjudan = pfKid(pfP.pfAjudan), pfAjudan2 = pfKid(pfP.pfAjudan);
const pfDewan = [pfKid(pfP.dewanA), pfKid(pfP.dewanB), pfKid(pfP.dewanC)];
const pfPasukan = [pfKid(pfP.pfPasukan), pfKid(pfP.pfPasukan), pfKid(pfP.pfPasukan)];
const pfWarga = pfWARGA.map(w => pfKid(w));
const pfSlump = t => ({ ...POSES.stand(t), head: [16, 0, 7], armL: [12, 20, 14], armR: [12, 20, 14] });
const pfShrug = t => ({ ...POSES.stand(t), head: [4, 0, -7], armL: [54, 42, 32], armR: [54, 42, 32] });

// ---------- overlay kostum sebagai grup yang mengikuti badan ----------
function pfJasGrup(col, big) {
  const g = group(scene, 0, -60, 0);
  const w = big ? 1.14 : .94, len = big ? 2.75 : 1.95, top = 3.34;
  for (const s of [-1, 1]) {
    add(g, block(1.0, len, .15, { r: .05 }), col, s * (w - .1), top - len / 2, .72);
    add(g, block(.16, len, 1.42, { r: .05 }), col, s * (w + .4), top - len / 2, 0);
    add(g, block(.55, .75, .1, { r: .04 }), col, s * .58, top - .34, .8).rotation.z = s * -.38;
    add(g, block(.62, .18, .08), '#f2b705', s * (w - .1), top - len + .28, .82); // saku emas terbaca kebesaran
  }
  add(g, block(2.72, len, .15, { r: .05 }), col, 0, top - len / 2, -.76);
  add(g, block(1.0, 1.78, .1, { r: .04 }), '#f7f7f7', 0, top - .88, .76);
  if (big) for (const s of [-1, 1]) {
    const tail = add(g, block(.88, 1.5, .13, { r: .05 }), col, s * .58, .28, -.86);
    tail.rotation.x = .16; // ekor jas kebesaran menyapu lantai
  }
  return g;
}
function pfDasiGrup(col, miring) {
  const g = group(scene, 0, -60, 0);
  const t = group(g, miring ? .24 : 0, 3.2, .9); t.rotation.z = miring ? .42 : 0;
  add(t, block(.36, .36, .1, { r: .04 }), col, 0, 0, 0);
  add(t, block(.44, 1.35, .09, { r: .04 }), col, 0, -.84, 0);
  add(t, block(.32, .32, .09, { r: .04 }), col, 0, -1.62, 0).rotation.z = .78;
  return g;
}
function pfMahkotaGrup() {
  const g = group(scene, 0, -60, 0); g.rotation.z = -.24;
  add(g, tube(.8, .52, { top: .88, pfSeg: 24 }), '#f2b705', 0, .26, 0);
  add(g, tube(.9, .15, { pfSeg: 24 }), '#d99a06', 0, .06, 0);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    add(g, tube(.02, .58, { top: .22, pfSeg: 4 }), '#f2b705', Math.cos(a) * .74, .76, Math.sin(a) * .74);
    add(g, ball(.12), i % 2 ? '#d92b2b' : '#2f7be0', Math.cos(a) * .86, .3, Math.sin(a) * .86);
  }
  return g;
}
function pfRambutGrup() {
  const g = group(scene, 0, -60, 0);
  for (const [dx, dy, dz, r, rz] of [[-.52, 4.42, .12, .34, .7], [.02, 4.62, -.18, .4, -.3], [.58, 4.4, .24, .31, -.8], [-.18, 4.52, .52, .3, .4], [.3, 4.56, -.5, .28, .9]]) {
    const b = add(g, ball(r), '#141414', dx, dy, dz); b.scale.set(1.25, .72, 1); b.rotation.z = rz;
  }
  return g;
}
function pfHelmGrup() {
  const g = group(scene, 0, -60, 0);
  add(g, ball(.94), '#4a5c2e', 0, 4.94, 0).scale.set(1, .62, 1);
  add(g, tube(1.02, .12, { pfSeg: 24 }), '#3d4c26', 0, 4.76, 0);
  add(g, block(1.55, 1.75, .52, { r: .12 }), '#5a7038', 0, 2.6, -.98);
  return g;
}
const pfJasBudi = pfJasGrup('#232c4a', true), pfDasiBudi = pfDasiGrup('#d92b2b', true);
const pfMahkota = pfMahkotaGrup(), pfRambutBudi = pfRambutGrup(), pfRambutP = pfRambutGrup();
const pfJasAjudan = pfJasGrup('#1c1c22', false), pfDasiAjudan = pfDasiGrup('#232c4a', false);
const pfJasAjudan2 = pfJasGrup('#1c1c22', false), pfDasiAjudan2 = pfDasiGrup('#232c4a', false);
const pfJasDewan = [pfJasGrup('#3a3a44', false), pfJasGrup('#4a2566', false), pfJasGrup('#6b4226', false)];
const pfHelm = [pfHelmGrup(), pfHelmGrup(), pfHelmGrup()];
function pfFollow(g, x, y, z, yaw) { g.position.set(x, y, z); g.rotation.y = yaw * D; g.visible = true; }
function pfHide(g) { g.visible = false; g.position.y = -60; }

// ---------- prop ----------
function pfJamGrup(pfAlarm) {
  const g = group(scene, 0, -60, 0);
  add(g, tube(1.05, .42, { pfSeg: 32 }), pfAlarm ? '#d92b2b' : '#8a5a35', 0, 0, 0).rotation.x = Math.PI / 2;
  add(g, tube(.92, .1, { pfSeg: 32 }), '#ffffff', 0, 0, .2).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    add(g, ball(i % 3 ? .05 : .09), '#23232e', Math.sin(a) * .74, Math.cos(a) * .74, .27);
  }
  add(g, block(.13, .62, .06), '#23232e', 0, .28, .3);
  add(g, block(.62, .15, .06), '#23232e', .3, 0, .3);
  add(g, ball(.11), '#d92b2b', 0, 0, .32);
  if (pfAlarm) {
    for (const sd of [-1, 1]) {
      const bell = add(g, ball(.44), '#f2b705', sd * .8, .98, 0);
      bell.scale.set(1, .72, 1); bell.rotation.z = sd * (sd < 0 ? 1.0 : .3);
      add(g, tube(.06, .8), '#8a8a8a', sd * .62, .62, 0).rotation.z = sd * .5;
      add(g, tube(.07, .7), '#8a8a8a', sd * .55, -1.25, 0).rotation.z = sd * -.35;
    }
    add(g, tube(.05, .7), '#8a8a8a', 0, 1.18, 0).rotation.z = .55;
    add(g, ball(.14), '#8a8a8a', -.36, 1.44, 0);
    add(g, block(1.15, .5, .08), '#ffffff', 0, -1.72, .25); // papan SENIN kecil di bawah pfAlarm
  }
  return g;
}
function pfBantalGrup(col) {
  const g = group(scene, 0, -60, 0);
  const body = add(g, ball(1), col, 0, 0, 0); body.scale.set(1.05, .42, .72); // empuk membulat
  const seam = add(g, ball(1), '#ffffff', 0, 0, 0); seam.scale.set(1.09, .14, .76);
  for (const s of [-1, 1]) for (const q of [-1, 1]) add(g, ball(.14), col, s * .98, .1, q * .58);
  return g;
}
function pfKursiGrup() {
  const g = group(scene, 0, 0, 0);
  add(g, block(2.6, 3.9, .45, { r: .14 }), '#8c1f2f', 0, 3.25, -1.05);
  add(g, block(2.15, 3.3, .16, { r: .1 }), '#a8263a', 0, 3.25, -.8);
  add(g, block(2.85, .32, .58, { r: .1 }), '#f2b705', 0, 5.28, -1.05);
  add(g, ball(.36), '#f2b705', 0, 5.72, -1.05);
  add(g, block(2.5, .58, 2.2, { r: .18 }), '#a8263a', 0, 1.58, 0);
  for (const s of [-1, 1]) {
    add(g, block(.48, .42, 2.1, { r: .12 }), '#8c1f2f', s * 1.42, 2.42, 0);
    add(g, block(.42, .9, .42, { r: .08 }), '#6b4226', s * 1.42, 1.85, .85);
    add(g, block(.44, 1.32, .44, { r: .08 }), '#6b4226', s * 1.05, .66, .85);
    add(g, block(.44, 1.32, .44, { r: .08 }), '#6b4226', s * 1.05, .66, -.85);
  }
  return g;
}
function pfMobilGrup(col) {
  const g = group(scene, 0, -60, 0);
  add(g, block(7.6, 1.15, 3.1, { r: .32 }), col, 0, 1.15, 0);
  add(g, block(4.3, 1.25, 2.8, { r: .3 }), col, -.3, 2.25, 0);
  add(g, block(4.0, .95, 2.86, { r: .24 }), '#9fd8f2', -.3, 2.3, 0);
  add(g, block(4.4, .22, 2.9, { r: .08 }), col, -.3, 2.95, 0);
  add(g, block(.5, .55, 2.4, { r: .1 }), '#c8ccd4', 3.85, 1.05, 0);
  for (const s of [-1, 1]) {
    add(g, ball(.3), '#fff2b0', 3.95, 1.35, s * 1.05).scale.x = .5;
    add(g, ball(.22), '#d92b2b', -3.85, 1.35, s * 1.05).scale.x = .5;
    add(g, block(5.6, .16, .08), '#f2b705', -.2, 1.62, s * 1.58); // garis emas bodi
    for (const wx of [-2.5, 2.5]) {
      add(g, tube(.78, .5, { pfSeg: 24 }), '#141414', wx, .78, s * 1.55).rotation.x = Math.PI / 2;
      add(g, tube(.36, .54, { pfSeg: 18 }), '#c8ccd4', wx, .78, s * 1.55).rotation.x = Math.PI / 2;
    }
  }
  add(g, tube(.04, 1.5), '#8a8a8a', 3.3, 2.2, 1.35);
  add(g, block(.95, .55, .06), '#d92b2b', 3.82, 2.72, 1.35);
  return g;
}
const pfMobil = [pfMobilGrup('#14141c'), pfMobilGrup('#232c4a'), pfMobilGrup('#1c1c22')];
const pfKursiKota = pfKursiGrup(); pfKursiKota.position.set(0, 0, .4);
const pfKursiRapat = pfKursiGrup(); pfKursiRapat.position.set(240, 0, -2.4);
const pfAlarm = pfJamGrup(true), pfJamKamar = pfJamGrup(false), pfJamRapat = pfJamGrup(false);
const pfBantal = [pfBantalGrup('#7fb2e5'), pfBantalGrup('#f7f7f7'), pfBantalGrup('#f2b705')];
const pfMic = group(scene, 0, -60, 0);
add(pfMic, tube(.55, .16, { pfSeg: 24 }), '#23232e', 0, .08, 0);
add(pfMic, tube(.07, 2.5), '#3a3a44', 0, 1.35, 0);
const pfMicHead = group(pfMic, .18, 2.85, .1); pfMicHead.rotation.z = -.5;
add(pfMicHead, tube(.13, .85), '#23232e', 0, -.3, 0);
add(pfMicHead, ball(.36), '#9aa0aa', 0, .34, 0);
add(pfMicHead, tube(.37, .16, { pfSeg: 20 }), '#d92b2b', 0, .06, 0);

// teks piksel terbaca
const pfFONT = { A:['01110','10001','11111','10001','10001'], B:['11110','10001','11110','10001','11110'],
 D:['11110','10001','10001','10001','11110'], E:['11111','10000','11110','10000','11111'],
 G:['01110','10000','10111','10001','01111'], I:['01110','00100','00100','00100','01110'],
 J:['00111','00010','00010','10010','01100'], K:['10001','10010','11100','10010','10001'],
 M:['10001','11011','10101','10001','10001'], N:['10001','11001','10101','10011','10001'],
 O:['01110','10001','10001','10001','01110'], pfP:['11110','10001','11110','10000','10000'],
 R:['11110','10001','11110','10100','10010'], S:['01111','10000','01110','00001','11110'],
 T:['11111','00100','00100','00100','00100'], U:['10001','10001','10001','10001','01110'],
 W:['10001','10001','10001','10101','01010'], '1':['00100','01100','00100','00100','01110'],
 '7':['11111','00001','00010','00100','00100'], '2':['01110','10001','00010','00100','11111'],
 '0':['01110','10001','10011','10101','01110'], '9':['01110','10001','01111','00001','01110'],
 ' ':['00000','00000','00000','00000','00000'] };
function pfSignText(parent, txt, cx, cy, z, px, col) {
  const w = txt.length * 6 * px - px;
  [...txt].forEach((ch, ci) => {
    (pfFONT[ch] || pfFONT[' ']).forEach((row, ry) => [...row].forEach((bit, rx) => {
      if (bit === '1') add(parent, block(px * .92, px * .92, .1), col,
        cx - w / 2 + (ci * 6 + rx) * px, cy + (2 - ry) * px, z);
    }));
  });
}
function pfShadowDisc(parent, x, z, s) {
  const d = add(parent, ball(1), '#2e2a24', x, .045, z); d.scale.set(s, .035, s * .72); return d;
}
const pfSway = [];   // {g, amp, speed, phase, base}
function pfFlagGrup(parent, x, z, colA, colB, h) {
  const g = group(parent, x, 0, z);
  add(g, tube(.09, h), '#8a8a8a', 0, h / 2, 0);
  add(g, ball(.17), '#f2b705', 0, h + .12, 0);
  const cloth = group(g, .08, h - .5, 0);
  add(cloth, block(2.35, .85, .07), colA, 1.2, -.42, 0);
  add(cloth, block(2.35, .85, .07), colB, 1.2, -1.29, 0);
  pfSway.push({ g: cloth, amp: .16, speed: 2.3, phase: x * .7, axis: 'y' });
  return g;
}
function pfTreeGrup(parent, x, z, s) {
  const g = group(parent, x, 0, z); g.scale.setScalar(s);
  add(g, tube(.32, 2.6), '#6b4226', 0, 1.3, 0);
  const crown = group(g, 0, 2.6, 0);
  add(crown, ball(1.7), '#2e9e4f', 0, 1.3, 0);
  add(crown, ball(1.25), '#37b558', 1.15, .55, .4);
  add(crown, ball(1.1), '#278a43', -1.1, .65, -.3);
  pfSway.push({ g: crown, amp: .05, speed: 1.4, phase: x, axis: 'z' });
  pfShadowDisc(parent, x, z, 1.9 * s);
  return g;
}
function pfBunting(parent, x0, x1, y, z) {
  // tali melengkung + segitiga nempel tali, bergoyang bersama
  const g = group(parent, 0, 0, 0);
  const n = 9;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), x = lerp(x0, x1, u), yy = y - Math.sin(u * Math.PI) * 1.0;
    if (i < n - 1) {
      const u2 = (i + 1) / (n - 1), x2 = lerp(x0, x1, u2), y2 = y - Math.sin(u2 * Math.PI) * 1.0;
      const len = Math.hypot(x2 - x, y2 - yy);
      const rope = add(g, tube(.035, len, { pfSeg: 6 }), '#4a3a28', (x + x2) / 2, (yy + y2) / 2, z);
      rope.rotation.z = Math.atan2(y2 - yy, x2 - x) - Math.PI / 2;
    }
    const flag = add(g, block(.85, 1.15, .06), ['#d92b2b', '#f2b705', '#2e9e4f', '#2f7be0'][i % 4], x, yy - .58, z);
    flag.rotation.z = (i % 2 ? .13 : -.13);
  }
  pfSway.push({ g, amp: .025, speed: 1.8, phase: x0, axis: 'z' });
  return g;
}
// partikel debu/uap deterministik
const pfDust = [];
for (let i = 0; i < 42; i++) {
  const d = add(scene, ball(.09 + (i % 3) * .04), i % 3 ? '#fff3d6' : '#e8dcc0', 0, -60, 0);
  pfDust.push({ m: d, seed: i * 37.7 });
}
function pfDustAt(t, cx, cy, cz, spread, rise) {
  pfDust.forEach((d, i) => {
    const u = pfCyc(t * .14 + d.seed, 1);
    d.m.position.set(cx + Math.sin(d.seed + t * .7) * spread, cy + u * rise, cz + Math.cos(d.seed * 1.3 + t * .5) * spread * .6);
    d.m.visible = true;
  });
}
// kertas beterbangan
const pfPapers = [];
for (let i = 0; i < 10; i++) {
  const p = add(scene, block(.85, .06, 1.15), '#ffffff', 0, -60, 0);
  pfPapers.push({ m: p, seed: i * 51.3 });
}
function pfPapersAt(t, cx, cy, cz, amt) {
  pfPapers.forEach(p => {
    const u = pfCyc(t * .22 + p.seed, 1);
    p.m.position.set(cx + Math.sin(p.seed + t * 1.6) * 4.2 * amt, cy + Math.sin(u * Math.PI) * 2.6, cz + Math.cos(p.seed * 2 + t) * 2.2);
    p.m.rotation.set(t * 2 + p.seed, p.seed, t * 1.4);
    p.m.visible = amt > 0;
  });
}

// ---------- ZONA 0: jalan pfKota (hook + ending mirror) ----------
const pfKota = group(scene, 0, 0, 0);
add(pfKota, block(46, .3, 30, { r: .05 }), '#cbbd9c', 0, -.16, -4);
for (let i = -6; i <= 6; i++) for (let j = 0; j < 3; j++)
  add(pfKota, block(3.3, .1, 2.2, { r: .03 }), (i + j) % 2 ? '#d8c9a6' : '#c4b28a', i * 3.45, .03, -4.6 + j * 2.3);
add(pfKota, block(46, .22, 9.5, { r: .04 }), '#33333e', 0, .08, 3.4);              // aspal bertekstur garis
for (let i = -7; i <= 7; i++) add(pfKota, block(1.9, .06, .42), '#f7f7f7', i * 3.1, .22, 3.4);
for (let i = -7; i <= 7; i++) add(pfKota, block(2.6, .05, .3), '#8a8a96', i * 3.1 + 1.4, .2, .2);
add(pfKota, block(46, .34, 2.8, { r: .04 }), '#b3a37f', 0, .14, -2.6);            // trotoar
function pfRuko(parent, x, z, w, h, col, signCol, txt) {
  const g = group(parent, x, 0, z);
  add(g, block(w, h, 3.6, { r: .08 }), col, 0, h / 2, 0);
  for (let r = 0; r < Math.floor(h / 2.4); r++) add(g, block(w + .12, .14, 3.72), '#d8b96a', 0, 1.2 + r * 2.4, 0);
  add(g, block(w + .6, .55, 4.1, { r: .08 }), '#7a3434', 0, h + .25, 0);
  for (let i = 0; i < 6; i++) add(g, block(w / 6 - .12, .3, 4.15), i % 2 ? '#8c3b3b' : '#a04040', -w / 2 + w / 12 + i * w / 6, h + .62, 0);
  add(g, block(w * .8, 1.25, .18, { r: .05 }), '#fff3d6', 0, h - 1.15, 1.86);
  pfSignText(g, txt, 0, h - 1.15, 1.98, Math.min(.2, w * .72 / (txt.length * 6)), signCol);
  for (let r = 0; r < 2; r++) for (let c = -1; c <= 1; c++) {
    add(g, block(1.25, 1.6, .16, { r: .05 }), '#8a5a35', c * w * .3, h - 3.1 - r * 2.4, 1.84);
    add(g, block(1.05, 1.4, .18, { r: .04 }), r ? '#bfefff' : '#ffe9a8', c * w * .3, h - 3.1 - r * 2.4, 1.86);
  }
  add(g, block(1.8, 3.1, .18, { r: .05 }), '#4a2f1a', -w * .28, 1.55, 1.86);
  add(g, block(w * .44, 2.3, .16, { r: .05 }), '#dff4ff', w * .22, 1.4, 1.86);
  add(g, block(w * .5, .18, 1.5, { r: .04 }), signCol, w * .22, 2.75, 2.4).rotation.x = .28; // awning
  return g;
}
pfRuko(pfKota, -10.5, -8.6, 8, 10.5, '#f2c14e', '#b3231b', 'KOPI');
pfRuko(pfKota, -1.5, -9.2, 8.5, 12.5, '#7fb2e5', '#232c4a', 'TOKO BUDI');
pfRuko(pfKota, 8.2, -8.6, 8, 9.5, '#f2a0a0', '#1f6b3a', 'WARUNG');
pfRuko(pfKota, 16.5, -9.4, 7, 11.5, '#a8d8a8', '#7a3434', 'HOTEL');
pfTreeGrup(pfKota, -6.2, -3.4, 1); pfTreeGrup(pfKota, 6.8, -3.4, 1.15); pfTreeGrup(pfKota, -14.5, -3.2, .9); pfTreeGrup(pfKota, 13.5, -3.2, 1);
pfFlagGrup(pfKota, -4.2, -3.6, '#d92b2b', '#ffffff', 9);
pfFlagGrup(pfKota, 4.6, -3.6, '#d92b2b', '#ffffff', 9);
pfBunting(pfKota, -11, 11, 8.6, -.8);
for (const lx of [-8.5, 9.5]) { // lampu jalan
  add(pfKota, tube(.11, 6.4), '#3a3a44', lx, 3.2, -1.8);
  add(pfKota, ball(.34), '#fff3b0', lx, 6.6, -1.8);
  add(pfKota, tube(.2, .5, { top: .55, pfSeg: 12 }), '#23232e', lx, 6.95, -1.8);
}
for (const bx of [-7.5, 8.8]) { // bangku trotoar
  add(pfKota, block(2.8, .22, .95, { r: .05 }), '#8a5a35', bx, 1.05, -2.9);
  add(pfKota, block(2.8, .8, .16, { r: .05 }), '#a8673a', bx, 1.75, -3.35);
  for (const s of [-1, 1]) add(pfKota, block(.22, 1.0, .8), '#5a4632', bx + s * 1.2, .5, -2.9);
}
pfShadowDisc(pfKota, 0, .4, 2.4);
PROPS.cloud(scene, -13, 15, -20, 1.15); PROPS.cloud(scene, 12, 16.5, -22, 1.35); PROPS.cloud(scene, 70, 15, -20, 1.1);
// pfMotor lewat (dunia hidup)
const pfMotor = group(scene, 0, -60, 0);
add(pfMotor, block(2.5, .55, .8, { r: .2 }), '#d92b2b', 0, .85, 0);
add(pfMotor, block(1.1, .5, .85, { r: .16 }), '#23232e', -.25, 1.25, 0);
for (const wx of [-1.05, 1.05]) add(pfMotor, tube(.52, .3, { pfSeg: 18 }), '#141414', wx, .52, 0).rotation.x = Math.PI / 2;
add(pfMotor, tube(.06, 1.1), '#8a8a8a', 1.05, 1.45, 0).rotation.z = -.4;
add(pfMotor, ball(.2), '#fff2b0', 1.35, 1.25, 0);

// ---------- ZONA 1: pfKamar Budi (x=60) ----------
const pfKamar = group(scene, 60, 0, 0);
add(pfKamar, block(30, .3, 24, { r: .05 }), '#8a5a35', 0, -.16, -2);
for (let i = -4; i <= 4; i++) add(pfKamar, block(3.2, .1, 20), i % 2 ? '#9a6a42' : '#7c4f2c', i * 3.3, .03, -2); // papan lantai
add(pfKamar, block(30, 13, .6, { r: .06 }), '#7fb2d9', 0, 6.5, -7.4);            // dinding biru pfKamar
add(pfKamar, block(30, 2.4, .2), '#5b8fd6', 0, 1.2, -7.05);
add(pfKamar, block(.6, 13, 20, { r: .06 }), '#6ea3cc', -11.5, 6.5, -1);
for (let i = 0; i < 8; i++) add(pfKamar, ball(.34), '#ffffff', -9 + i * 2.6, 10.6 - (i % 2) * .7, -7.0).scale.z = .3; // awan dinding
// jendela cahaya sore + tirai goyang
add(pfKamar, block(5.2, 5.6, .24), '#8a5a35', 6.4, 6.8, -7.05);
add(pfKamar, block(4.7, 5.1, .26), '#ffd98a', 6.4, 6.8, -7.02);
add(pfKamar, block(.24, 5.1, .3), '#8a5a35', 6.4, 6.8, -6.98);
add(pfKamar, block(4.7, .24, .3), '#8a5a35', 6.4, 6.8, -6.98);
const pfTiraiL = group(pfKamar, 3.9, 9.6, -6.7), pfTiraiR = group(pfKamar, 8.9, 9.6, -6.7);
for (const [g, s] of [[pfTiraiL, -1], [pfTiraiR, 1]]) {
  for (let i = 0; i < 4; i++) add(g, block(.42, 5.6, .14, { r: .06 }), i % 2 ? '#e84a7a' : '#f27a9a', s * i * .4, -2.8, 0);
  pfSway.push({ g, amp: .07, speed: 1.6, phase: s * 2, axis: 'z' });
}
// kasur + selimut + pfBantal tidur
add(pfKamar, block(6.4, 1.0, 3.6, { r: .12 }), '#6b4226', -3.4, .75, -3.2);
add(pfKamar, block(6.1, .75, 3.35, { r: .18 }), '#f7f7f7', -3.4, 1.55, -3.2);
add(pfKamar, block(4.3, .5, 3.5, { r: .16 }), '#2f7be0', -2.4, 1.95, -3.2);
for (let i = 0; i < 4; i++) add(pfKamar, block(.5, .56, 3.52), '#7fb2e5', -4.1 + i * 1.15, 1.97, -3.2);
add(pfKamar, block(1.7, .55, 2.4, { r: .2 }), '#ffffff', -5.9, 2.05, -3.2);
// meja samping + lampu
add(pfKamar, block(2.6, .3, 2.2, { r: .06 }), '#8a5a35', 1.6, 1.9, -3.6);
for (const a of [-1, 1]) for (const b of [-1, 1]) add(pfKamar, tube(.1, 1.85), '#6b4226', 1.6 + a * 1.1, .92, -3.6 + b * .9);
add(pfKamar, tube(.09, 1.5), '#3a3a44', 2.5, 2.8, -4.2);
add(pfKamar, tube(.34, .8, { top: .68, pfSeg: 14 }), '#ffd23e', 2.5, 3.8, -4.2);
// lemari + poster + karpet
add(pfKamar, block(3.6, 7.2, 1.5, { r: .08 }), '#a8673a', -9.3, 3.6, -6.2);
add(pfKamar, block(.14, 6.4, .1), '#6b4226', -9.3, 3.6, -5.4);
add(pfKamar, block(3.4, 4.4, .14), '#fff3d6', -1.5, 7.6, -7.0);
pfSignText(pfKamar, 'TIDUR', -1.5, 8.5, -6.9, .17, '#b3231b');
pfSignText(pfKamar, 'JUARA', -1.5, 7.1, -6.9, .17, '#232c4a');
add(pfKamar, tube(3.4, .12, { pfSeg: 28 }), '#e84a7a', -1, .1, 1.6);
add(pfKamar, tube(2.5, .14, { pfSeg: 28 }), '#f7a8c0', -1, .12, 1.6);
// pfKucing tidur di karpet
const pfKucing = group(pfKamar, 3.4, .12, 1.8);
add(pfKucing, ball(.85), '#f08c2e', 0, .42, 0).scale.set(1.25, .55, 1);
add(pfKucing, ball(.52), '#f08c2e', .95, .5, .25);
for (const s of [-1, 1]) add(pfKucing, tube(.04, .42, { top: .26, pfSeg: 4 }), '#f08c2e', .95 + s * .32, 1.0, .25).rotation.z = s * -.2;
add(pfKucing, tube(.12, 1.5, { pfSeg: 10 }), '#f08c2e', -1.15, .3, -.3).rotation.z = 1.25;

// ---------- ZONA 2: depan pfRumah (x=120) ----------
const pfRumah = group(scene, 120, 0, 0);
add(pfRumah, block(46, .3, 30, { r: .05 }), '#a8c686', 0, -.16, -2);              // rumput
for (let i = -6; i <= 6; i++) for (let j = 0; j < 3; j++)
  add(pfRumah, block(3.3, .09, 2.4), (i + j) % 2 ? '#b5d492' : '#98ba76', i * 3.45, .03, -6 + j * 2.5);
add(pfRumah, block(46, .22, 9, { r: .04 }), '#33333e', 0, .08, 5.2);              // jalan depan pfRumah
for (let i = -7; i <= 7; i++) add(pfRumah, block(1.9, .06, .42), '#f7f7f7', i * 3.1, .22, 5.2);
add(pfRumah, block(13, 8.6, 4.5, { r: .1 }), '#ffe3b3', -2, 4.3, -7.6);           // pfRumah Budi
for (let r = 0; r < 4; r++) add(pfRumah, block(13.2, .16, 4.7), '#f2cf96', -2, 1.4 + r * 2.1, -7.6);
const pfAtap = add(pfRumah, block(14.6, .5, 6.4, { r: .1 }), '#b3231b', -2, 9.6, -7.6); pfAtap.rotation.x = .32;
for (let i = 0; i < 8; i++) { const t = add(pfRumah, block(1.6, .34, 6.5), i % 2 ? '#c93a30' : '#a82a22', -8.4 + i * 1.85, 9.85, -7.6); t.rotation.x = .32; }
add(pfRumah, block(2.5, 5.2, .3, { r: .07 }), '#6b4226', -4.6, 2.6, -5.25);       // pintu
add(pfRumah, ball(.17), '#f2b705', -3.8, 2.6, -5.05);
add(pfRumah, block(3.2, .4, 1.8), '#b3a37f', -4.6, .2, -4.4);
for (const wx of [-7.6, .8]) {
  add(pfRumah, block(2.6, 2.8, .22), '#8a5a35', wx, 5.4, -5.3);
  add(pfRumah, block(2.3, 2.5, .24), '#bfefff', wx, 5.4, -5.28);
  add(pfRumah, block(2.9, .5, .3), '#e84a7a', wx, 3.8, -5.15);
  for (let i = 0; i < 4; i++) add(pfRumah, ball(.24), ['#e84a7a', '#ffd23e', '#ffffff'][i % 3], wx - .9 + i * .6, 4.15, -5.1);
}
add(pfRumah, block(4.6, 1.1, .18, { r: .05 }), '#fff3d6', 3.6, 7.6, -5.3);
pfSignText(pfRumah, 'RUMAH BUDI', 3.6, 7.6, -5.18, .105, '#7a3434');
pfTreeGrup(pfRumah, -11.5, -4.2, 1.1); pfTreeGrup(pfRumah, 8.6, -4.6, 1); pfTreeGrup(pfRumah, 13, -3, .85);
for (let i = 0; i < 9; i++) { // pagar
  if (i === 4) continue;
  add(pfRumah, block(.28, 1.7, .18, { r: .04 }), '#f7f7f7', -11 + i * 2.6, .85, -1.4);
}
add(pfRumah, block(22, .2, .14), '#e8e8e8', 0, 1.45, -1.4);
for (let i = 0; i < 12; i++) add(pfRumah, ball(.26), ['#e84a7a', '#ffd23e', '#ffffff', '#f27a9a'][i % 4], -10 + i * 1.85, .42, -2.3);
pfFlagGrup(pfRumah, 6.2, -2.2, '#d92b2b', '#ffffff', 7.5);

// ---------- ZONA 3: pfIstana (x=180) ----------
const pfIstana = group(scene, 180, 0, 0);
add(pfIstana, block(52, .3, 34, { r: .05 }), '#d9c9a8', 0, -.16, -3);
for (let i = -7; i <= 7; i++) for (let j = 0; j < 4; j++)
  add(pfIstana, block(3.3, .1, 2.6, { r: .03 }), (i + j) % 2 ? '#e6d7b4' : '#cbb68f', i * 3.45, .03, -1 + j * 2.7);
add(pfIstana, block(17, 12.5, 2.4, { r: .1 }), '#f7ead2', 0, 6.25, -8.4);
for (let r = 0; r < 5; r++) add(pfIstana, block(17.2, .18, 2.6), '#e3d2ae', 0, 1.6 + r * 2.5, -8.4);
add(pfIstana, block(18.6, 1.15, 3.6, { r: .12 }), '#8c1f2f', 0, 13.05, -8.4);
add(pfIstana, block(8.6, 2.0, 3.0, { r: .1 }), '#e3d2ae', 0, 11.55, -8.2);
add(pfIstana, block(6.4, 1.15, .2, { r: .05 }), '#fff3d6', 0, 10.35, -6.55);
pfSignText(pfIstana, 'ISTANA', 0, 10.35, -6.42, .19, '#8c1f2f');
for (const cx of [-7.2, -4.2, 4.2, 7.2]) {
  add(pfIstana, tube(.66, 10.8, { pfSeg: 20 }), '#ffffff', cx, 5.4, -6.2);
  add(pfIstana, block(1.85, .75, 1.85, { r: .08 }), '#e3d2ae', cx, 11.1, -6.2);
  add(pfIstana, block(1.85, .75, 1.85, { r: .08 }), '#e3d2ae', cx, .38, -6.2);
}
add(pfIstana, block(3.7, 7.8, .45, { r: .08 }), '#4a2f1a', 0, 3.9, -7.05);
add(pfIstana, block(.2, 7.8, .22), '#f2b705', 0, 3.9, -6.78);
for (const s of [-1, 1]) add(pfIstana, ball(.24), '#f2b705', s * .5, 3.6, -6.72);
for (let i = 0; i < 3; i++) add(pfIstana, block(10 - i * 1.8, .44, 1.6, { r: .05 }), '#d9c9a8', 0, .22 + i * .44, -4.2 + (2 - i) * 1.0);
add(pfIstana, block(3.2, .14, 13), '#a8263a', 0, .3, 1.2);                        // karpet merah
for (let i = 0; i < 6; i++) add(pfIstana, block(3.25, .16, .4), '#f2b705', 0, .31, -4 + i * 2.1);
pfFlagGrup(pfIstana, -10.5, -4.6, '#d92b2b', '#ffffff', 12);
pfFlagGrup(pfIstana, 10.5, -4.6, '#d92b2b', '#ffffff', 12);
pfTreeGrup(pfIstana, -13.5, -2, 1.1); pfTreeGrup(pfIstana, 13.5, -2, 1.1);
pfBunting(pfIstana, -12, 12, 9.8, -3.4);
// papan aturan syarat utama
add(pfIstana, block(6.8, 3.6, .3, { r: .08 }), '#232c4a', 8.8, 3.4, -1.8);
add(pfIstana, block(6.2, 3.0, .34, { r: .06 }), '#fff3d6', 8.8, 3.4, -1.76);
pfSignText(pfIstana, 'TIDUR', 8.8, 4.35, -1.56, .2, '#b3231b');
pfSignText(pfIstana, '17 JAM', 8.8, 3.05, -1.56, .2, '#232c4a');
for (const s of [-1, 1]) add(pfIstana, tube(.13, 2.2), '#6b4226', 8.8 + s * 2.6, 1.1, -1.9);
for (const bx of [-8.8, -5.4]) { // bangku antre tidur
  add(pfIstana, block(3.0, .22, 1.0, { r: .05 }), '#8a5a35', bx, 1.05, .6);
  for (const s of [-1, 1]) add(pfIstana, block(.22, 1.0, .85), '#5a4632', bx + s * 1.3, .5, .6);
}

// ---------- ZONA 4: ruang pfRapat kabinet (x=240) ----------
const pfRapat = group(scene, 240, 0, 0);
add(pfRapat, block(38, .3, 28, { r: .05 }), '#5a4632', 0, -.16, -3);
for (let i = -5; i <= 5; i++) add(pfRapat, block(3.4, .1, 22), i % 2 ? '#6b543c' : '#4e3d2a', i * 3.5, .03, -3);
add(pfRapat, block(38, 14, .6, { r: .06 }), '#2e4a3a', 0, 7, -8.6);               // dinding hijau pfRapat
for (let i = 0; i < 7; i++) add(pfRapat, block(2.2, 11, .24), '#38594a', -13.5 + i * 4.5, 6, -8.25);
add(pfRapat, block(38, 1.6, .24), '#f2b705', 0, 12.6, -8.25);
add(pfRapat, block(12.5, .4, 3.4, { r: .08 }), '#6b4226', 0, 2.15, -.6);           // meja panjang
add(pfRapat, block(12.5, 1.95, .32, { r: .06 }), '#8a5a35', 0, 1.02, 1.05);
for (let i = 0; i < 6; i++) add(pfRapat, block(1.6, 1.5, .14), '#a8673a', -5.2 + i * 2.1, 1.02, 1.24);
for (const s of [-1, 1]) add(pfRapat, block(.55, 2.05, 3.0, { r: .06 }), '#6b4226', s * 5.9, 1.02, -.6);
for (let i = 0; i < 7; i++) add(pfRapat, block(1.15, .08, 1.55), '#ffffff', -5.4 + i * 1.8, 2.4, -.4 + (i % 2) * .5).rotation.y = (i % 3 - 1) * .3;
for (let i = 0; i < 5; i++) add(pfRapat, tube(.22, .5, { pfSeg: 12 }), '#bfefff', -4.4 + i * 2.2, 2.62, -1.5);
// papan grafik ekonomi turun
add(pfRapat, block(5.6, 4.1, .2, { r: .05 }), '#ffffff', 8.2, 6.6, -8.15);
add(pfRapat, block(5.9, .35, .24), '#8a5a35', 8.2, 8.85, -8.12);
for (let i = 0; i < 5; i++)
  add(pfRapat, block(1.25, .34, .12), '#d92b2b', 6.2 + i * 1.05, 7.9 - i * .68, -8.0).rotation.z = -.58;
pfSignText(pfRapat, 'EKONOMI', 8.2, 4.95, -8.0, .13, '#232c4a');
// kalender 2019
add(pfRapat, block(3.6, 4.2, .18, { r: .05 }), '#fff3d6', -8.6, 6.8, -8.15);
add(pfRapat, block(3.6, .9, .2), '#d92b2b', -8.6, 8.45, -8.12);
pfSignText(pfRapat, '2019', -8.6, 6.7, -8.02, .24, '#232c4a');
for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++)
  add(pfRapat, block(.42, .42, .08), '#c8ccd4', -9.7 + c * .56, 5.55 - r * .56, -8.02);
// pintu pfRapat (pfAjudan masuk)
add(pfRapat, block(3.0, 6.4, .35, { r: .07 }), '#4a2f1a', -13.2, 3.2, -8.1);
add(pfRapat, ball(.18), '#f2b705', -12.2, 3.1, -7.85);
const pfLampuRapat = [];
for (const lx of [-6, 0, 6]) {
  const g = group(pfRapat, lx, 11.8, -2.2);
  add(g, tube(.05, 2.6, { pfSeg: 8 }), '#333333', 0, -1.3, 0);
  add(g, tube(.34, .7, { top: .78, pfSeg: 14 }), '#f2b705', 0, -2.85, 0);
  add(g, ball(.36), '#fff3b0', 0, -3.25, 0);
  pfLampuRapat.push(g);
  pfSway.push({ g, amp: .045, speed: 1.5, phase: lx, axis: 'z' });
}
pfFlagGrup(pfRapat, -11.6, -5.6, '#d92b2b', '#ffffff', 8.5);
pfFlagGrup(pfRapat, 12.2, -5.6, '#d92b2b', '#ffffff', 8.5);

// ---------- ZONA 5: pfPasukan negara tetangga (x=300) ----------
const pfPerang = group(scene, 300, 0, 0);
add(pfPerang, block(52, .3, 34, { r: .05 }), '#c9b083', 0, -.16, -3);
for (let i = -7; i <= 7; i++) for (let j = 0; j < 4; j++)
  add(pfPerang, block(3.3, .1, 2.8), (i + j) % 2 ? '#d6be92' : '#bfa276', i * 3.45, .03, -2 + j * 2.9);
add(pfPerang, block(52, .22, 8.5, { r: .04 }), '#4a4238', 0, .08, 4.6);
for (let i = -7; i <= 7; i++) add(pfPerang, block(1.9, .06, .4), '#e8dcc0', i * 3.1, .22, 4.6);
for (const [mx, ms] of [[-15, 1.3], [14, 1.6], [0, 1.0]]) { // bukit latar
  const hill = add(pfPerang, ball(7), '#8a9a5b', mx, -2.2, -14); hill.scale.set(ms, .62, .7);
}
for (let i = 0; i < 8; i++) { // karung pasir perbatasan
  add(pfPerang, block(1.9, .72, 1.0, { r: .3 }), i % 2 ? '#c9a86a' : '#b8945a', -12 + i * 3.4, .42, -3.4);
  if (i % 2 === 0) add(pfPerang, block(1.7, .66, .95, { r: .3 }), '#d4b478', -12 + i * 3.4, 1.08, -3.45);
}
pfFlagGrup(pfPerang, -9.5, -5.2, '#2f7be0', '#f2b705', 10.5);
pfFlagGrup(pfPerang, 9.5, -5.2, '#2f7be0', '#f2b705', 10.5);
pfTreeGrup(pfPerang, -14, -1, .9); pfTreeGrup(pfPerang, 14.5, -1, 1);
const pfTank = group(pfPerang, 7.5, 0, 1.2);
add(pfTank, block(6.4, 1.5, 3.4, { r: .3 }), '#5a7038', 0, 1.25, 0);
add(pfTank, block(3.4, 1.25, 2.7, { r: .3 }), '#4a5c2e', -.5, 2.55, 0);
add(pfTank, tube(.2, 4.6, { pfSeg: 12 }), '#3d4c26', 2.9, 2.75, 0).rotation.z = Math.PI / 2 - .12;
for (const s of [-1, 1]) {
  add(pfTank, block(6.8, 1.15, .85, { r: .4 }), '#2e2e2e', 0, .62, s * 1.75);
  for (let i = 0; i < 5; i++) add(pfTank, tube(.42, .9, { pfSeg: 14 }), '#4a4a4a', -2.6 + i * 1.3, .62, s * 1.75).rotation.x = Math.PI / 2;
}
pfShadowDisc(pfPerang, 7.5, 1.2, 4.4);

// ---------- kamera: hard cut per baris + sub-cut ----------
const pfSHOTS = [
  [0,     1.6,3.4,6.4,   0,3.1,.4,      .7,3.3,5.4],     // L1a ECU Budi tidur kursi pfKota
  [2.48,  9.5,6.8,22,    0,3.2,-2,     8.2,6.2,20.5],   // L1b wide pfKota hidup
  [6.57,  64.5,4.2,7.5,  57.5,2.6,-3,  63.6,4.0,6.8],   // L2a pfKamar Budi bangun
  [9.10,  62.6,4.6,3.4,  61.2,3.6,-3.4,62.2,4.5,2.9],   // L2b ECU jam 15.00 + pfAlarm
  [13.31, 128,6.4,21,    119,3.0,-1,   126.5,6.0,19.5],  // L3 wide konvoi depan pfRumah
  [17.40, 120.5,4.3,6.2, 117.5,3.2,-.5,119.8,4.2,5.5],   // L4 close serah jas/dasi/pfMahkota
  [21.63, 115.2,4.1,3.6, 117.2,3.8,-.8,115.0,4.0,3.2],   // L5a ECU Budi bingung
  [24.46, 121.8,4.2,3.8, 119.6,3.9,-.6,121.6,4.1,3.4],   // L5b ECU pfAjudan dialog
  [27.58, 115.2,4.0,3.2, 117.2,3.8,-.8,115.1,3.9,2.9],   // L5c ECU Budi melongo 17 jam
  [29.64, 188,7.2,23,    180,4.2,-3,   186.5,6.7,21.5],  // L6 wide pfIstana + papan aturan
  [33.11, 176.5,4.6,13,  181,3.4,-2,   184,4.4,12],      // L7 Budi dibawa ke pfIstana tracking
  [35.86, 248,6.6,19,    240,3.2,-2,   246.5,6.2,17.5],  // L8a wide pfRapat kabinet
  [38.15, 237.2,4.4,3.4, 240,3.9,-2.4, 237.0,4.3,3.0],   // L8b ECU Budi berpikir tiga detik
  [41.87, 243.4,4.3,4.6, 240,3.9,-2.2, 243.1,4.2,4.1],   // L9a close Budi pidato flap
  [45.42, 236.8,3.4,5.6, 240,2.4,-.6,  237.2,3.3,5.1],   // L9b insert pfBantal denda di meja
  [48.15, 231,6.4,18,    240,3.0,-2,   232.5,6.0,16.8],  // L10 wide pfDewan setuju lalu tidur
  [53.63, 234.5,4.8,9.5, 232,3.2,-4,   235.5,4.6,8.8],   // L11 pfAjudan panik masuk pintu
  [56.44, 237.4,4.3,3.6, 235.2,3.9,-2.6,237.2,4.2,3.2],   // L12a ECU pfAjudan panik dialog
  [57.88, 308,6.2,20,    300,3.0,0,    306.5,5.8,18.5],  // L12b pfPasukan tetangga + pfTank
  [58.88, 244.5,4.6,8.5, 240,3.4,-2,   243.8,4.5,7.8],   // L13 Budi berdiri ambil mikrofon
  [61.89, 237.3,4.2,3.3, 240,3.9,-2.2, 237.1,4.1,3.0],   // L14a ECU Budi ngantuk dialog
  [64.01, 293,4.8,13,    299,3.0,.5,   294.5,4.6,12.2],  // L14b pfPasukan berhenti menguap
  [65.98, -8.5,5.6,17,   0,3.2,0,      -7.2,5.2,15.8],   // L15 kursi presiden kacau pfKota
  [71.42,  8.8,6.4,21,   0,3.2,-1,     7.6,6.0,19.5],    // L16 mirror rakyat tidur pagi
];
function pfShotCam(t) {
  let i = 0;
  for (let k = 0; k < pfSHOTS.length; k++) if (t >= pfSHOTS[k][0]) i = k;
  const sh = pfSHOTS[i], tEnd = i + 1 < pfSHOTS.length ? pfSHOTS[i + 1][0] : 77;
  const u = pfClamp((t - sh[0]) / Math.max(.01, tEnd - sh[0]));
  const e = u * u * (3 - 2 * u);
  return { x: lerp(sh[1], sh[7], e), y: lerp(sh[2], sh[8], e), z: lerp(sh[3], sh[9], e), lx: sh[4], ly: sh[5], lz: sh[6] };
}
function pfPlace(k, base, face, x, z, yaw, y = 0) {
  pose(k, { ...base, face, x, z, yaw, y });
}
function pfOffscreen(k) { pose(k, { ...POSES.stand(0), face: 'smile', x: 0, z: -80, yaw: 0, y: -40 }); }

function pfRenderAt(tc) {
  const t = tc + pfT0;
  // goyangan dunia hidup
  for (const s of pfSway) {
    if (s.axis === 'y') s.g.rotation.y = Math.sin(t * s.speed + s.phase) * s.amp;
    else s.g.rotation.z = Math.sin(t * s.speed + s.phase) * s.amp;
  }
  pfKucing.scale.y = 1 + Math.sin(t * 2.2) * .05; // napas pfKucing tidur
  const bob = a => Math.abs(Math.sin(t * 3.2 + a)) * .05;
  // sembunyikan semua dulu, tiap shot menempatkan yang perlu
  for (const k of [pfBudiP, pfBudiR, pfAjudan, pfAjudan2, ...pfDewan, ...pfPasukan, ...pfWarga]) pfOffscreen(k);
  for (const g of [pfJasBudi, pfDasiBudi, pfMahkota, pfRambutBudi, pfRambutP, pfJasAjudan, pfDasiAjudan, pfJasAjudan2, pfDasiAjudan2, ...pfJasDewan, ...pfHelm, pfAlarm, pfJamKamar, pfJamRapat, pfMic, ...pfBantal, ...pfMobil]) pfHide(g);
  pfMotor.position.y = -60; pfDust.forEach(d => d.m.visible = false); pfPapers.forEach(p => p.m.visible = false);

  const dudukTidur = a => ({ ...POSES.sit(t + a), head: [20, 0, 13], armL: [16, 28, 22], armR: [16, 28, 22] });
  function budiPresiden(x, z, yaw, face, base, y = 0) {
    pfPlace(pfBudiR, base, face, x, z, yaw, y);
    pfFollow(pfJasBudi, x, y, z, yaw); pfFollow(pfDasiBudi, x, y, z, yaw); pfFollow(pfRambutBudi, x, y, z, yaw);
    const mx = x + Math.sin(yaw * D) * .12, mz = z + Math.cos(yaw * D) * .12;
    pfMahkota.position.set(mx, y + (base === dudukTidur ? 3.55 : 4.72), mz);
    pfMahkota.rotation.y = yaw * D; pfMahkota.visible = true;
  }
  function budiDudukKursi(x, z, yaw, face) {
    // duduk sungguhan: pose sit di atas dudukan kursi (seat top ~1.87)
    const base = dudukTidur(0);
    pfPlace(pfBudiR, base, face, x, z + .55, yaw, 1.05);
    pfFollow(pfJasBudi, x, .55, z + .55, yaw); pfFollow(pfDasiBudi, x, .55, z + .55, yaw); pfFollow(pfRambutBudi, x, .55, z + .55, yaw);
    pfMahkota.position.set(x + .14, 4.28, z + .62); pfMahkota.rotation.y = yaw * D; pfMahkota.visible = true;
  }
  function ajudanAt(k, jas, dasi, x, z, yaw, face, base) {
    pfPlace(k, base, face, x, z, yaw, bob(x));
    pfFollow(jas, x, bob(x), z, yaw); pfFollow(dasi, x, bob(x), z, yaw);
  }
  function wargaJalan(i, x0, x1, z, speed, phase, face) {
    const u = pfCyc(t * speed + phase, 1);
    const dir = u < .5 ? 1 : -1;
    const x = dir > 0 ? lerp(x0, x1, u * 2) : lerp(x1, x0, (u - .5) * 2);
    pfPlace(pfWarga[i], POSES.run(t * 7 + i * 2), face, x, z, dir > 0 ? 88 : -88, Math.abs(Math.sin(t * 7 + i)) * .09);
  }
  function wargaTidur(i, x, z, yaw) {
    pfPlace(pfWarga[i], { ...POSES.sit(t + i), head: [22, 0, i % 2 ? 14 : -14], armL: [18, 26, 24], armR: [18, 26, 24] },
      'happy', x, z, yaw, .12);
  }

  if (t < 6.57) {
    // L1 hook pfKota hidup: Budi tidur kursi presiden tengah jalan
    budiDudukKursi(0, .4, 6, 'happy');
    ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, -3.4, 1.6, 24, 'awkward', pfShrug(t));
    wargaJalan(0, -13, 13, 5.6, .028, 0, 'smile');
    wargaJalan(1, 12, -12, 7.4, .022, .4, 'happy');
    pfPlace(pfWarga[2], { ...POSES.stand(t), armR: [72, 16, 12] }, 'grin', -7.8, -.8, 30, bob(2));
    pfPlace(pfWarga[3], POSES.stand(t + 3), 'shock', 7.9, -.6, -28, bob(3));
    const mu = pfCyc(t * .09, 1);
    pfMotor.position.set(lerp(-19, 19, mu), .12 + Math.abs(Math.sin(t * 18)) * .04, 8.6);
    pfMotor.rotation.y = Math.PI / 2; pfMotor.visible = true;
    pfDustAt(t, 0, .5, 3.5, 7, 2.6);
  } else if (t < 13.31) {
    // L2 pfKamar: Budi bangun merosot, jam 15.00, pfAlarm menyerah
    const bangun = pfSeg(t, 9.5, 10.6);
    const bx = lerp(56.4, 58.6, bangun), bz = lerp(-3.2, -1.2, bangun);
    pfPlace(pfBudiP, bangun < 1 ? { ...POSES.sit(t), head: [18, 0, 8], armL: [30, 24, 30], armR: [30, 24, 30] } : pfSlump(t),
      t < 10.3 ? 'wince' : 'awkward', bx, bz, 18, lerp(1.35, 0, bangun) + bob(1));
    pfFollow(pfRambutP, bx, lerp(.85, 0, bangun), bz, 18);
    pfAlarm.position.set(61.0, 2.95, -3.55); pfAlarm.scale.setScalar(.92); pfAlarm.visible = true;
    pfAlarm.rotation.z = Math.sin(t * 1.7) * .04;
    pfJamKamar.position.set(60.8, 7.4, -6.95); pfJamKamar.scale.setScalar(1.55); pfJamKamar.visible = true;
    pfDustAt(t, 63, 3.5, -4, 2.6, 3.2); // debu di cahaya sore jendela
  } else if (t < 21.63) {
    // L3-L4 depan pfRumah: konvoi berhenti, serah jas/dasi/pfMahkota
    const masuk = pfSeg(t, 13.6, 15.9);
    const carX = [lerp(140, 124.5, masuk), lerp(149, 133.5, masuk), lerp(158, 142.5, masuk)];
    pfMobil.forEach((m, i) => {
      m.position.set(carX[i], .1, 4.6 - i * .4); m.rotation.y = Math.PI; m.visible = true;
      m.position.y = .1 + (masuk < 1 ? Math.abs(Math.sin(t * 14 + i)) * .05 : 0);
    });
    const keluar = pfSeg(t, 13.4, 14.6);
    const bx = lerp(115.4, 117.2, keluar), bz = lerp(-4.4, -.8, keluar);
    const pakaiJas = t >= 19.53, pakaiDasi = t >= 19.9, pakaiMahkota = t >= 20.38;
    if (t < 17.4 || !pakaiJas) {
      pfPlace(pfBudiP, t < 15.9 ? pfShrug(t) : { ...POSES.stand(t), head: [2, -16, 0], armL: [26, 16, 22], armR: [26, 16, 22] },
        t < 14.7 ? 'wince' : 'shock', bx, bz, 24, bob(1));
      pfFollow(pfRambutP, bx, bob(1), bz, 24);
    } else {
      budiPresiden(bx, bz, 24, 'awkward', pfShrug(t), bob(1));
      if (!pakaiDasi) pfHide(pfDasiBudi);
      if (!pakaiMahkota) pfHide(pfMahkota);
    }
    const turun = pfSeg(t, 17.5, 18.6);
    ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, lerp(122.5, 119.6, turun), lerp(3.2, -.6, turun), -52,
      'smile', turun < 1 ? POSES.run(t * 8) : { ...POSES.stand(t), armR: [78, 14, 10], armL: [40, 18, 24] });
    ajudanAt(pfAjudan2, pfJasAjudan2, pfDasiAjudan2, 125.8, 2.2, -70, 'focus', { ...POSES.stand(t), armR: [64, 12, 10] });
    pfPlace(pfWarga[0], { ...POSES.stand(t), armR: [58, 20, 16], head: [8, 22, 0] }, 'shock', 111.5, -1.8, 38, bob(4)); // tetangga berhenti menyapu
    pfPlace(pfWarga[1], POSES.stand(t + 2), 'happy', 130.5, -2.0, -34, bob(5));
    if (masuk > .55 && masuk < 1) pfDustAt(t, 124, .6, 4.6, 3.4, 1.8); // debu rem
    else pfDustAt(t, 120, .8, 0, 6, 2.2);
  } else if (t < 29.64) {
    // L5 dialog pfAjudan ECU + reaksi Budi
    const flap = pfFlapFace(t, 'AJUDAN', 'yell', 'smile');
    budiPresiden(117.2, -.8, 18, t < 24.46 ? 'awkward' : (t < 27.58 ? 'shock' : 'shock'),
      t < 24.46 ? pfShrug(t) : { ...POSES.panic(t), head: [-6, 0, 0] }, bob(1));
    ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, 119.6, -.6, -34, flap || 'smile',
      { ...POSES.stand(t), armR: [82, 12, 8], armL: [34, 18, 24], head: [2, -10, 0] });
    pfMobil[0].position.set(124.5, .1, 4.6); pfMobil[0].rotation.y = Math.PI; pfMobil[0].visible = true;
    pfDustAt(t, 118, 1, 0, 4.5, 2.4);
  } else if (t < 33.11) {
    // L6 wide pfIstana: syarat utama, pfWarga antre tidur
    budiPresiden(180, -1.2, 6, 'awkward', pfShrug(t), bob(1));
    ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, 177.2, -.4, 26, 'smile', { ...POSES.stand(t), armR: [76, 14, 10] });
    ajudanAt(pfAjudan2, pfJasAjudan2, pfDasiAjudan2, 183.2, -.2, -28, 'focus', POSES.stand(t + 2));
    wargaTidur(0, 171.2, .7, 14); wargaTidur(1, 174.6, .9, -8);
    wargaJalan(2, 168, 192, 5.4, .02, .2, 'smile');
    pfPlace(pfWarga[3], { ...POSES.stand(t), armR: [70, 16, 12] }, 'happy', 186.5, 2.6, -24, bob(6));
    pfDustAt(t, 180, .7, 1, 8, 3);
  } else if (t < 35.86) {
    // L7 dibawa ke pfIstana: pfAjudan menarik, Budi terseret ngantuk
    const u = pfSeg(t, 33.2, 35.7);
    const bx = lerp(175.5, 180, u), bz = lerp(3.6, -2.6, u);
    budiPresiden(bx, bz, 168, 'wince', { ...POSES.run(t * 9), head: [16, 0, 8], armL: [70, 24, 20], armR: [30, 20, 26] },
      Math.abs(Math.sin(t * 9)) * .12);
    ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, bx + 1.9, bz - 1.6, 172, 'focus', POSES.run(t * 9 + 1));
    ajudanAt(pfAjudan2, pfJasAjudan2, pfDasiAjudan2, bx - 2.1, bz + 1.2, 160, 'smile', POSES.run(t * 9 + 3));
    wargaJalan(0, 170, 190, 6.2, .03, .5, 'shock');
    pfPlace(pfWarga[4], { ...POSES.stand(t), armR: [74, 14, 10] }, 'happy', 185.5, 2.8, -30, bob(7));
    pfDustAt(t, bx, .5, bz, 3.2, 2);
  } else if (t < 53.63) {
    // L8-L10 pfRapat kabinet
    pfJamRapat.position.set(240, 8.6, -8.15); pfJamRapat.scale.setScalar(1.25); pfJamRapat.visible = true;
    const flapBudi = pfFlapFace(t, 'BUDI', 'yell', 'focus');
    let budiFace = 'focus', budiBase = { ...POSES.stand(t), armR: [66, 12, 14], head: [4, 0, 0] };
    if (t < 38.15) { budiFace = 'awkward'; budiBase = pfShrug(t); }
    else if (t < 41.87) { budiFace = 'wince'; budiBase = { ...POSES.stand(t), head: [20, 0, 6], armR: [58, 30, 44], armL: [26, 20, 30] }; } // berpikir dagu di tangan
    else if (t < 48.15) { budiFace = flapBudi || 'focus'; budiBase = { ...POSES.stand(t), armR: [92, 10, 6], armL: [38, 18, 26], head: [-4, 0, 0] }; }
    else { budiFace = 'happy'; budiBase = { ...POSES.stand(t), head: [14, 0, 8], armL: [20, 24, 22], armR: [20, 24, 22] }; }
    budiPresiden(240, -2.7, 4, budiFace, budiBase, bob(1));
    const dewanX = [235.6, 237.8, 242.6], dewanYaw = [16, 6, -14];
    pfDewan.forEach((k, i) => {
      let face, base;
      if (t < 48.15) { // mengantuk angguk-angguk
        face = i === 1 ? 'happy' : 'wince';
        base = { ...POSES.sit(t + i * 2), head: [16 + Math.sin(t * 1.8 + i * 2.1) * 9, 0, i === 1 ? -9 : 7], armL: [24, 24, 28], armR: [24, 24, 28] };
      } else if (t < 49.6) { face = 'yell'; base = { ...POSES.sit(t), armR: [96, 10, 8], armL: [30, 20, 26], head: [-6, 0, 0] }; } // setuju serentak
      else { face = 'happy'; base = { ...POSES.sit(t + i), head: [30, 0, i % 2 ? 16 : -16], armL: [36, 30, 40], armR: [36, 30, 40] }; } // tertidur di meja
      pfPlace(k, base, face, dewanX[i], -2.55, dewanYaw[i], .95);
      pfFollow(pfJasDewan[i], dewanX[i], .35, -2.55, dewanYaw[i]);
    });
    ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, 245.6, -2.4, -22, 'focus', POSES.stand(t + 1));
    if (t >= 44.86) { // pfBantal denda ditumpuk di meja
      const drop = pfSeg(t, 46.54, 47.35);
      pfBantal[0].position.set(238.2, 2.72, -.5); pfBantal[0].rotation.y = -.3; pfBantal[0].visible = true;
      pfBantal[1].position.set(238.2, lerp(5.2, 3.42, drop), -.5); pfBantal[1].rotation.y = .35; pfBantal[1].visible = true;
      pfBantal[2].position.set(241.9, 2.72, -.45); pfBantal[2].rotation.y = .2; pfBantal[2].visible = true;
    }
    if (t >= 49.6) pfPapersAt(t, 240, 3.2, -.6, 1);
    pfDustAt(t, 240, 4.5, -3, 6, 3);
  } else if (t < 56.44) {
    // L11 pfAjudan panik masuk, pfDewan kaget
    pfJamRapat.position.set(240, 8.6, -8.15); pfJamRapat.scale.setScalar(1.25); pfJamRapat.visible = true;
    const u = pfSeg(t, 53.8, 55.2);
    ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, lerp(228.5, 235.2, u), lerp(-6.4, -2.6, u), 62, 'scared', POSES.flail(t * 1.6));
    budiPresiden(240, -2.7, -14, t < 55.47 ? 'happy' : 'shock',
      t < 55.47 ? { ...POSES.sit(t), head: [20, 0, 10], armL: [20, 26, 24], armR: [20, 26, 24] } : POSES.panic(t), t < 55.47 ? .95 : bob(1));
    if (t < 55.47) { pfFollow(pfJasBudi, 240, .35, -2.7, -14); pfFollow(pfDasiBudi, 240, .35, -2.7, -14); pfFollow(pfRambutBudi, 240, .35, -2.7, -14); pfMahkota.position.y = 4.2; }
    const dewanX = [237.8, 242.6, 244.6];
    pfDewan.forEach((k, i) => {
      pfPlace(k, t < 55.47 ? { ...POSES.sit(t + i), head: [30, 0, 14], armL: [36, 30, 40], armR: [36, 30, 40] } : POSES.panic(t + i),
        t < 55.47 ? 'happy' : 'shock', dewanX[i], -2.55, i * 8 - 8, t < 55.47 ? .95 : bob(i + 2));
      pfFollow(pfJasDewan[i], dewanX[i], t < 55.47 ? .35 : bob(i + 2), -2.55, i * 8 - 8);
    });
    pfPapersAt(t, 234, 3.4, -3.5, 1);
    pfDustAt(t, 238, 3, -3, 5, 2.6);
  } else if (t < 58.88) {
    if (t < 57.88) {
      // L12a ECU pfAjudan panik dialog
      pfJamRapat.position.set(240, 8.6, -8.15); pfJamRapat.scale.setScalar(1.25); pfJamRapat.visible = true;
      const flap = pfFlapFace(t, 'AJUDAN', 'yell', 'scared');
      ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, 235.2, -2.6, 30, flap || 'scared', POSES.flail(t * 1.4));
      budiPresiden(240, -2.7, -18, 'shock', POSES.panic(t), bob(1));
      pfPapersAt(t, 237, 3.4, -3, .8);
    } else {
      // L12b pfPasukan tetangga menyerang: maju + pfTank
      const u = pfSeg(t, 57.88, 58.88);
      pfPasukan.forEach((k, i) => {
        const x = lerp(291 + i * 3.4, 294.5 + i * 3.4, u);
        pfPlace(k, POSES.run(t * 8 + i * 2), i === 1 ? 'yell' : 'focus', x, .6 - i * .5, 84, Math.abs(Math.sin(t * 8 + i)) * .1);
        pfFollow(pfHelm[i], x, Math.abs(Math.sin(t * 8 + i)) * .1, .6 - i * .5, 84);
      });
      pfTank.position.x = lerp(312, 307.5, u); pfTank.position.z = 3.6; pfTank.rotation.y = -.25;
      pfDustAt(t, 298, .7, 2, 7, 2.6);
    }
  } else if (t < 65.98) {
    if (t < 64.01) {
      // L13-L14a Budi berdiri ambil mikrofon, dialog ngantuk ECU
      pfJamRapat.position.set(240, 8.6, -8.15); pfJamRapat.scale.setScalar(1.25); pfJamRapat.visible = true;
      const berdiri = pfSeg(t, 59.09, 59.87);
      const flap = pfFlapFace(t, 'BUDI', 'yell', 'wince');
      const base = t < 61.89
        ? (berdiri < 1 ? { ...POSES.sit(t), head: [10, 0, 0], armR: [70, 16, 18], armL: [30, 22, 28] }
                       : { ...POSES.stand(t), armR: [88, 10, 8], armL: [34, 18, 24], head: [-6, 0, 0] })
        : { ...POSES.stand(t), head: [13 + Math.sin(t * 2.4) * 5, 0, 6], armR: [64, 20, 30], armL: [22, 24, 24] };
      budiPresiden(240, -2.4, 2, t < 61.89 ? 'focus' : (flap || 'wince'), base, lerp(.95, 0, berdiri) + bob(1));
      if (berdiri < 1) { pfFollow(pfJasBudi, 240, .35, -2.4, 2); pfFollow(pfDasiBudi, 240, .35, -2.4, 2); pfFollow(pfRambutBudi, 240, .35, -2.4, 2); pfMahkota.position.y = 4.2; }
      pfMic.position.set(240.9, 0, -1.15); pfMic.visible = true;
      ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, 235.4, -2.4, 34, 'shock', POSES.panic(t));
      const dewanX = [237.6, 242.8, 244.8];
      pfDewan.forEach((k, i) => {
        pfPlace(k, { ...POSES.sit(t + i), head: [4, -12 + i * 10, 0], armL: [24, 24, 28], armR: [24, 24, 28] },
          'worry', dewanX[i], -2.55, i * 8 - 8, .95);
        pfFollow(pfJasDewan[i], dewanX[i], .35, -2.55, i * 8 - 8);
      });
      pfDustAt(t, 240, 4, -3, 5.5, 2.6);
    } else {
      // L14b pfPasukan berhenti bingung, satu menguap
      pfPasukan.forEach((k, i) => {
        const x = 294.5 + i * 3.4;
        const base = i === 1
          ? { ...POSES.stand(t), head: [16, 0, 8], armR: [58, 34, 48], armL: [20, 22, 24] }  // menguap tutup mulut
          : pfShrug(t + i);
        pfPlace(k, base, i === 1 ? 'wince' : 'awkward', x, .6 - i * .5, 62, bob(i + 3));
        pfFollow(pfHelm[i], x, bob(i + 3), .6 - i * .5, 62);
      });
      pfTank.position.x = 307.5; pfTank.position.z = 3.6; pfTank.rotation.y = -.25;
      pfDustAt(t, 298, .7, 2, 6, 2.2);
    }
  } else if (t < 71.42) {
    // L15 kalah pfPerang: Budi ketiduran kursi, pfAjudan panik lari, bendera tetangga latar
    budiDudukKursi(0, .4, 6, 'happy');
    const lari = pfCyc(t * .16, 1);
    ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, lerp(-9, 9, lari), 3.2, 88, 'scared', POSES.flail(t * 1.8));
    ajudanAt(pfAjudan2, pfJasAjudan2, pfDasiAjudan2, lerp(9, -9, pfCyc(t * .13 + .5, 1)), 5.0, -88, 'shock', POSES.run(t * 9));
    pfPasukan.forEach((k, i) => {
      pfPlace(k, { ...POSES.stand(t + i), armR: [96, 10, 8], armL: [30, 18, 24] }, 'yell', -8.6 + i * 2.6, -1.6, 20, bob(i + 5));
      pfFollow(pfHelm[i], -8.6 + i * 2.6, bob(i + 5), -1.6, 20);
    });
    pfPlace(pfWarga[0], POSES.panic(t), 'shock', 7.6, -.8, -30, bob(2));
    pfPlace(pfWarga[1], POSES.flail(t), 'scared', 5.2, 1.8, -48, bob(3));
    pfPapersAt(t, 0, 3.6, 1.5, 1);
    pfDustAt(t, 0, .8, 2.5, 8, 3);
  } else {
    // L16 mirror pagi: rakyat semua tidur, Budi terpilih lagi di kursi yang sama
    budiDudukKursi(0, .4, 6, 'happy');
    ajudanAt(pfAjudan, pfJasAjudan, pfDasiAjudan, -3.4, 1.6, 24, 'wince', pfSlump(t));
    wargaTidur(0, -7.5, -2.6, 10); wargaTidur(1, 8.8, -2.6, -12);
    wargaTidur(2, -5.4, 4.6, 34); wargaTidur(3, 5.8, 5.2, -30);
    wargaTidur(4, -10.5, 1.8, 52); wargaTidur(5, 11, 2.2, -50);
    const mu = pfCyc(t * .05, 1);
    pfMotor.position.set(lerp(-19, 19, mu), .12, 8.6); pfMotor.rotation.y = Math.PI / 2; pfMotor.visible = true;
    pfDustAt(t, 0, .6, 2.5, 7, 2.4);
  }

  const sc = pfShotCam(t);
  let shake = 0;
  for (const c of [14.17, 53.84, 57.88]) { // zoom/shock mendadak hemat: konvoi, panik, menyerang
    const u = t - c;
    if (u > 0 && u < .4) shake += Math.sin(u * 58) * .12 * (1 - u / .4);
  }
  camera.position.set(sc.x + shake, sc.y + shake * .6, sc.z);
  camera.lookAt(sc.lx, sc.ly, sc.lz);
  stage.render();
  for (const c of pfCaps) c(t);
  pfEndCap(t);
}
window.addEventListener('hf-seek', (e) => pfRenderAt(e.detail.time));
pfRenderAt(window.__hfThreeTime || 0);
