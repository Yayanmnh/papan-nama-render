// SCENE sheet model: DI KOTA INI, ORANG YANG TERLAMBAT BANGUN BISA JADI PRESIDEN
// Model PERSIS kit Roblox lava (makeKid/POSES sampel). SPEC.t0 = indeks panel 0..14.
// Panel statis untuk gerbang persetujuan model; bukan animasi film.
const stage = makeStage({ sky: '#bfe3f2', sun: 1.9, hemi: 1.05, shadow: [-34, 34, 38, -30] });
const { scene, camera } = stage;
const prPanel = Math.round(SPEC.t0 || 0);

// ---------- panggung dasar ----------
add(scene, block(52, .4, 38, { r: .06 }), '#cfc4ae', 0, -.22, -2);
for (let i = -6; i <= 6; i++) for (let j = -2; j <= 3; j++)
  add(scene, block(3.5, .12, 3.5, { r: .03 }), (i + j) % 2 ? '#e9dfc9' : '#dccdaa', i * 3.65, .02, j * 3.65 - 3);
add(scene, block(52, 16, .6, { r: .06 }), '#f3e6c8', 0, 8, -10.4);
PROPS.cloud(scene, -12, 14, -17, 1.1); PROPS.cloud(scene, 13, 15.5, -19, 1.3);

// ---------- preset karakter persis kit ----------
const prBudiPiyama = { skin: '#c98a5a', shirt: '#7fb2e5', stripe: '#ffffff', pants: '#5b8fd6', shoes: '#f07d1a', sole: '#c95f10', hair: ['short', '#141414'] };
const prBudiPresiden = { skin: '#c98a5a', shirt: '#232c4a', stripe: '#232c4a', pants: '#23232e', shoes: '#141414', sole: '#333333', hair: ['short', '#141414'] };
const prAjudan = { skin: '#d9a878', shirt: '#1c1c22', stripe: '#1c1c22', pants: '#1c1c22', shoes: '#141414', sole: '#333333', hair: ['short', '#2a2a2a'] };
const prDewanA = { skin: '#b97a4a', shirt: '#3a3a44', stripe: '#3a3a44', pants: '#3a3a44', shoes: '#141414', sole: '#333333', hair: ['short', '#9a9a9a'] };
const prDewanB = { skin: '#d9a878', shirt: '#4a2566', stripe: '#4a2566', pants: '#5d2f7d', skirt: '#4a2566', shoes: '#8a5a35', sole: '#6b4226', hair: ['buns', '#141414'], face: { blush: true } };
const prDewanC = { skin: '#8a5a35', shirt: '#6b4226', stripe: '#6b4226', pants: '#6b4226', shoes: '#141414', sole: '#333333', hair: ['short', '#141414'] };
const prPasukan = { skin: '#c98a5a', shirt: '#5a7038', stripe: '#5a7038', pants: '#44542a', shoes: '#2e2e2e', sole: '#1c1c1c', hair: ['short', '#141414'] };
const prWarga = [
  { skin: '#d9a878', shirt: '#2e9e4f', stripe: '#ffffff', pants: '#3a5a8c', shoes: '#f7f7f7', sole: '#cccccc', hair: ['short', '#141414'] },
  { skin: '#c98a5a', shirt: '#f2b705', stripe: '#ffffff', pants: '#8c3b3b', skirt: '#a83232', shoes: '#8a5a35', sole: '#6b4226', hair: ['buns', '#3a2410'], face: { blush: true } },
  { skin: '#8a5a35', shirt: '#7a3fa0', stripe: '#ffffff', pants: '#23232e', shoes: '#f07d1a', sole: '#c95f10', hat: ['beanie', '#d92b2b'], hair: ['short', '#141414'] },
  { skin: '#e8b98a', shirt: '#2f7be0', stripe: '#ffffff', pants: '#2e9e4f', shoes: '#f7f7f7', sole: '#cccccc', hair: ['short', '#5a3a1a'] },
];
function prKid(preset, x, z, yaw, face, base, y = 0) {
  const k = makeKid(preset);
  scene.add(k.root);
  pose(k, { ...(base || POSES.stand(0)), face, x, z, yaw, y });
  return k;
}
const prSlump = { ...POSES.stand(0), head: [14, 0, 6], armL: [10, 18, 12], armR: [10, 18, 12] };
const prShrug = { ...POSES.stand(0), head: [4, 0, -6], armL: [52, 40, 30], armR: [52, 40, 30] };

// ---------- overlay kostum (celah dari wajah, tidak menembus badan) ----------
function prJas(x, z, yaw, col, big) {
  const g = group(scene, x, 0, z); g.rotation.y = yaw * D;
  const w = big ? 1.06 : .92, len = big ? 2.5 : 1.9, top = 3.32;
  for (const s of [-1, 1]) {
    add(g, block(.95, len, .14, { r: .05 }), col, s * (w - .12), top - len / 2, .7);          // panel depan terbuka
    add(g, block(.14, len, 1.35, { r: .05 }), col, s * (w + .34), top - len / 2, 0);   // sisi
    add(g, block(.5, .7, .1, { r: .04 }), col, s * .55, top - .32, .78).rotation.z = s * -.35; // kerah/lapel
  }
  add(g, block(2.5, len, .14, { r: .05 }), col, 0, top - len / 2, -.72);               // punggung
  add(g, block(.95, 1.7, .1, { r: .04 }), '#f7f7f7', 0, top - .85, .74);                 // dada kemeja putih
  if (big) for (const s of [-1, 1]) add(g, block(.8, 1.1, .12, { r: .05 }), col, s * .55, .55, -.78); // ekor jas kebesaran
  return g;
}
function prDasi(x, z, yaw, col, miring) {
  const g = group(scene, x, 0, z); g.rotation.y = yaw * D;
  const t = group(g, miring ? .22 : 0, 3.18, .86); t.rotation.z = miring ? .38 : 0;
  add(t, block(.34, .34, .1, { r: .04 }), col, 0, 0, 0);
  add(t, block(.4, 1.25, .09, { r: .04 }), col, 0, -.78, 0);
  add(t, block(.3, .3, .09, { r: .04 }), col, 0, -1.5, 0).rotation.z = .78;
  return g;
}
function prMahkota(x, y, z, yaw, miring) {
  const g = group(scene, x, y, z); g.rotation.y = yaw * D; g.rotation.z = miring ? -.22 : 0;
  add(g, tube(.78, .5, { top: .86, seg: 24 }), '#f2b705', 0, .25, 0);
  add(g, tube(.88, .14, { seg: 24 }), '#d99a06', 0, .06, 0);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    add(g, tube(.02, .55, { top: .2, seg: 4 }), '#f2b705', Math.cos(a) * .72, .72, Math.sin(a) * .72);
    add(g, ball(.11), i % 2 ? '#d92b2b' : '#2f7be0', Math.cos(a) * .84, .28, Math.sin(a) * .84);
  }
  return g;
}
function prRambutAcak(x, z, yaw) {
  const g = group(scene, x, 0, z); g.rotation.y = yaw * D;
  for (const [dx, dy, dz, r] of [[-.45, 4.32, .1, .3], [.1, 4.48, -.15, .34], [.55, 4.3, .2, .27], [-.1, 4.4, .45, .26]])
    add(g, ball(r), '#141414', dx, dy, dz).scale.y = .8;
  return g;
}
function prHelm(x, z, yaw) {
  const g = group(scene, x, 0, z); g.rotation.y = yaw * D;
  add(g, ball(.92), '#4a5c2e', 0, 4.92, 0).scale.set(1, .62, 1);
  add(g, tube(1.0, .12, { seg: 24 }), '#3d4c26', 0, 4.74, 0);
  add(g, block(1.5, 1.7, .5, { r: .12 }), '#5a7038', 0, 2.6, -.95); // ransel
  return g;
}
function prBudiPresidenAt(x, z, yaw, face, base) {
  prKid(prBudiPresiden, x, z, yaw, face, base);
  prJas(x, z, yaw, '#232c4a', true);
  prDasi(x, z, yaw, '#d92b2b', true);
  prMahkota(x + Math.sin(yaw * D) * .1, 4.78, z + Math.cos(yaw * D) * .1, yaw, true);
  prRambutAcak(x, z, yaw);
}
function prAjudanAt(x, z, yaw, face, base) {
  prKid(prAjudan, x, z, yaw, face, base);
  prJas(x, z, yaw, '#1c1c22', false);
  prDasi(x, z, yaw, '#232c4a', false);
}

// ---------- prop kunci ----------
function prJam(x, y, z, s, alarm) {
  const g = group(scene, x, y, z); g.scale.setScalar(s);
  const body = add(g, tube(1.05, .42, { seg: 32 }), alarm ? '#d92b2b' : '#8a5a35', 0, 0, 0);
  body.rotation.x = Math.PI / 2;
  const face = add(g, tube(.92, .1, { seg: 32 }), '#ffffff', 0, 0, .2);
  face.rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    add(g, ball(i % 3 ? .05 : .09), '#23232e', Math.sin(a) * .74, Math.cos(a) * .74, .27);
  }
  add(g, block(.13, .62, .06), '#23232e', 0, .28, .3);                    // menit ke 12
  add(g, block(.62, .15, .06), '#23232e', .3, 0, .3);                     // jam ke 3 -> 15.00
  add(g, ball(.11), '#d92b2b', 0, 0, .32);
  if (alarm) {
    for (const sd of [-1, 1]) {
      const bell = add(g, ball(.42), '#f2b705', sd * .78, .95, 0);
      bell.scale.set(1, .72, 1); bell.rotation.z = sd * (sd < 0 ? .9 : .25); // satu bel lemas menyerah
      add(g, tube(.06, .8), '#8a8a8a', sd * .62, .62, 0).rotation.z = sd * .5;
      add(g, tube(.07, .7), '#8a8a8a', sd * .55, -1.25, 0).rotation.z = sd * -.35;
    }
    add(g, tube(.05, .7), '#8a8a8a', 0, 1.15, 0).rotation.z = .5;         // pemukul terkulai
    add(g, ball(.13), '#8a8a8a', -.32, 1.42, 0);
  }
  return g;
}
function prMikrofon(x, y, z) {
  const g = group(scene, x, y, z);
  add(g, tube(.55, .16, { seg: 24 }), '#23232e', 0, .08, 0);
  add(g, tube(.07, 2.5), '#3a3a44', 0, 1.35, 0);
  const mic = group(g, .18, 2.85, .1); mic.rotation.z = -.5;
  add(mic, tube(.13, .85), '#23232e', 0, -.3, 0);
  add(mic, ball(.34), '#9aa0aa', 0, .32, 0);
  add(mic, tube(.35, .16, { seg: 20 }), '#d92b2b', 0, .05, 0);
  return g;
}
function prBantal(x, y, z, yaw, col) {
  const g = group(scene, x, y, z); g.rotation.y = yaw * D;
  add(g, block(1.9, .62, 1.25, { r: .26 }), col, 0, 0, 0);
  add(g, block(1.98, .16, 1.33, { r: .07 }), '#ffffff', 0, 0, 0);
  for (const s of [-1, 1]) add(g, ball(.13), col, s * .92, .18, .55);
  return g;
}
function prKursiPresiden(x, z, yaw) {
  const g = group(scene, x, 0, z); g.rotation.y = yaw * D;
  add(g, block(2.5, 3.6, .45, { r: .14 }), '#8c1f2f', 0, 3.1, -.95);      // sandaran tinggi
  add(g, block(2.7, .3, .55, { r: .1 }), '#f2b705', 0, 4.95, -.95);
  add(g, ball(.34), '#f2b705', 0, 5.35, -.95);
  add(g, block(2.4, .55, 2.1, { r: .16 }), '#a8263a', 0, 1.55, 0);        // dudukan
  for (const s of [-1, 1]) {
    add(g, block(.45, .4, 2.0, { r: .12 }), '#8c1f2f', s * 1.35, 2.35, 0);
    add(g, block(.4, .85, .4, { r: .08 }), '#6b4226', s * 1.35, 1.8, .8);
    add(g, block(.42, 1.3, .42, { r: .08 }), '#6b4226', s * 1.0, .65, .8);
    add(g, block(.42, 1.3, .42, { r: .08 }), '#6b4226', s * 1.0, .65, -.8);
  }
  return g;
}
function prMobil(x, z, yaw, col) {
  const g = group(scene, x, 0, z); g.rotation.y = yaw * D;
  add(g, block(7.6, 1.15, 3.1, { r: .32 }), col, 0, 1.15, 0);             // bodi
  add(g, block(4.3, 1.25, 2.8, { r: .3 }), col, -.3, 2.25, 0);            // kabin
  add(g, block(4.0, .95, 2.86, { r: .24 }), '#bfefff', -.3, 2.3, 0);      // kaca
  add(g, block(4.4, .22, 2.9, { r: .08 }), col, -.3, 2.95, 0);
  add(g, block(.5, .55, 2.4, { r: .1 }), '#c8ccd4', 3.85, 1.05, 0);       // grille
  for (const s of [-1, 1]) {
    add(g, ball(.3), '#fff2b0', 3.95, 1.35, s * 1.05).scale.x = .5;       // lampu
    add(g, ball(.22), '#d92b2b', -3.85, 1.35, s * 1.05).scale.x = .5;
    for (const wx of [-2.5, 2.5]) {
      const wheel = add(g, tube(.78, .5, { seg: 24 }), '#141414', wx, .78, s * 1.55);
      wheel.rotation.x = Math.PI / 2;
      const hub = add(g, tube(.36, .54, { seg: 18 }), '#c8ccd4', wx, .78, s * 1.55);
      hub.rotation.x = Math.PI / 2;
    }
  }
  add(g, tube(.04, 1.5), '#8a8a8a', 3.3, 2.2, 1.35);                      // bendera kap
  add(g, block(.95, .55, .06), '#d92b2b', 3.82, 2.72, 1.35);
  return g;
}
function prBendera(x, z, colA, colB, h = 7.5) {
  const g = group(scene, x, 0, z);
  add(g, tube(.09, h), '#8a8a8a', 0, h / 2, 0);
  add(g, ball(.17), '#f2b705', 0, h + .12, 0);
  add(g, block(2.3, .85, .07), colA, 1.22, h - .55, 0);
  add(g, block(2.3, .85, .07), colB, 1.22, h - 1.42, 0);
  return g;
}
function prPohon(x, z, s) {
  const g = group(scene, x, 0, z); g.scale.setScalar(s);
  add(g, tube(.32, 2.6), '#6b4226', 0, 1.3, 0);
  add(g, ball(1.7), '#2e9e4f', 0, 3.9, 0);
  add(g, ball(1.25), '#37b558', 1.15, 3.1, .4);
  add(g, ball(1.1), '#278a43', -1.1, 3.2, -.3);
  return g;
}
function prRuko(x, z, w, h, col, signCol) {
  const g = group(scene, x, 0, z);
  add(g, block(w, h, 3.4, { r: .08 }), col, 0, h / 2, 0);
  add(g, block(w + .5, .5, 3.9, { r: .08 }), '#8c3b3b', 0, h + .22, 0);
  add(g, block(w * .72, 1.0, .16, { r: .05 }), signCol, 0, h - 1.0, 1.78);
  for (let r = 0; r < 2; r++) for (let c = -1; c <= 1; c++)
    add(g, block(1.15, 1.5, .14, { r: .05 }), '#bfefff', c * w * .3, h - 2.9 - r * 2.3, 1.74);
  add(g, block(1.7, 3.0, .16, { r: .05 }), '#4a2f1a', -w * .28, 1.5, 1.74);
  add(g, block(w * .42, 2.2, .14, { r: .05 }), '#dff4ff', w * .22, 1.35, 1.74);
  return g;
}
function prCam(x, y, z, lx, ly, lz) { camera.position.set(x, y, z); camera.lookAt(lx, ly, lz); }

// ---------- panel ----------
switch (prPanel) {
  case 0: // Budi piyama depan + 3/4, ngantuk
    prKid(prBudiPiyama, -2.1, 0, 0, 'wince', prSlump); prRambutAcak(-2.1, 0, 0);
    prKid(prBudiPiyama, 2.1, 0, -38, 'awkward', prShrug); prRambutAcak(2.1, 0, -38);
    prCam(0, 3.6, 13.5, 0, 2.3, 0); break;
  case 1: // Budi presiden jas kebesaran + dasi miring + mahkota
    prBudiPresidenAt(-2.1, 0, 0, 'awkward', prShrug);
    prBudiPresidenAt(2.1, 0, -38, 'grin', { ...POSES.stand(0), armR: [80, 20, 10] });
    prCam(0, 3.7, 13.5, 0, 2.4, 0); break;
  case 2: // ajudan rapi depan + 3/4 + ajudan panik
    prAjudanAt(-3.2, 0, 6, 'smile');
    prAjudanAt(0, .3, -30, 'focus');
    prAjudanAt(3.2, 0, -8, 'shock', POSES.panic(0));
    prCam(0, 3.7, 14.5, 0, 2.4, 0); break;
  case 3: // dewan varian ngantuk
    prKid(prDewanA, -3.2, 0, 6, 'wince', prSlump); prJas(-3.2, 0, 6, '#3a3a44', false); prDasi(-3.2, 0, 6, '#232c4a', false);
    prKid(prDewanB, 0, .3, 0, 'happy', { ...POSES.stand(0), head: [10, 0, -8] }); prJas(0, .3, 0, '#4a2566', false);
    prKid(prDewanC, 3.2, 0, -6, 'sideeye', { ...POSES.stand(0), armL: [30, 20, 40], armR: [30, 20, 40] }); prJas(3.2, 0, -6, '#6b4226', false); prDasi(3.2, 0, -6, '#8c1f2f', true);
    prCam(0, 3.7, 14.5, 0, 2.4, 0); break;
  case 4: // pasukan negara tetangga + bendera beda
    prBendera(4.4, -2.2, '#2f7be0', '#f2b705', 8);
    for (const [x, z, yaw, face] of [[-3.4, 0, 8, 'focus'], [-.4, .4, 0, 'yell'], [2.6, 0, -10, 'wince']]) {
      prKid(prPasukan, x, z, yaw, face, { ...POSES.stand(0), armR: [64, 10, 8] });
      prHelm(x, z, yaw);
    }
    prCam(0, 3.9, 15.5, .4, 2.7, 0); break;
  case 5: // warga kota varian
    prKid(prWarga[0], -3.7, 0, 10, 'smile', POSES.run(0));
    prKid(prWarga[1], -1.25, .5, -6, 'happy', { ...POSES.stand(0), armR: [70, 16, 12] });
    prKid(prWarga[2], 1.25, 0, 14, 'grin', POSES.run(2));
    prKid(prWarga[3], 3.7, .4, -12, 'shock', POSES.panic(0));
    prCam(0, 3.7, 17.5, 0, 2.4, 0); break;
  case 6: // ekspresi Budi: ngantuk, bingung, melongo
    prKid(prBudiPiyama, -3.2, 0, 6, 'wince', prSlump); prRambutAcak(-3.2, 0, 6);
    prBudiPresidenAt(0, .3, 0, 'awkward', prShrug);
    prBudiPresidenAt(3.2, 0, -6, 'shock', POSES.panic(0));
    prCam(0, 3.9, 14.5, 0, 2.6, 0); break;
  case 7: // ekspresi: panik ajudan, tidur ngorok, senang
    prAjudanAt(-3.2, 0, 8, 'scared', POSES.flail(0));
    prKursiPresiden(0, -.6, 0);
    prBudiPresidenAt(0, -.35, 4, 'happy', { ...POSES.stand(0), head: [16, 0, 10], armL: [14, 24, 20], armR: [14, 24, 20] }, );
    prKid(prWarga[1], 3.4, .2, -8, 'yell', POSES.cheer(0));
    prCam(0, 3.9, 15, 0, 2.7, 0); break;
  case 8: // prop alarm menyerah + jam dinding 15.00
    add(scene, block(7.5, .35, 3.2, { r: .07 }), '#8a5a35', -2.6, 1.15, 0);
    for (const s of [-1, 1]) add(scene, block(.4, 1.15, .4), '#6b4226', -2.6 + s * 3.3, .57, 1.2);
    prJam(-3.6, 2.85, .4, 1.05, true);
    prJam(3.4, 4.6, -3.4, 1.7, false);
    prKid(prBudiPiyama, .6, 1.4, -14, 'wince', prSlump); prRambutAcak(.6, 1.4, -14);
    prCam(0, 3.8, 15.5, 0, 2.9, 0); break;
  case 9: // prop jas+dasi+mahkota, mikrofon, bantal denda
    add(scene, tube(.12, 5.4), '#6b4226', -3.6, 2.7, -.6);
    add(scene, block(2.6, .22, 2.6, { r: .06 }), '#6b4226', -3.6, .12, -.6);
    prJas(-3.6, -.6, 8, '#232c4a', true);
    prDasi(-3.6, -.6, 8, '#d92b2b', true);
    prMahkota(-3.6, 4.9, -.6, 8, true);
    prMikrofon(-.2, 0, .8);
    prBantal(2.9, .55, .6, -12, '#7fb2e5');
    prBantal(2.9, 1.35, .6, 8, '#f7f7f7');
    prBantal(4.9, .55, -.4, 20, '#f2b705');
    prCam(.4, 3.7, 16.5, .4, 2.6, 0); break;
  case 10: // kursi presiden + Budi tidur (hook)
    prKursiPresiden(0, -.8, 0);
    prBudiPresidenAt(0, -.55, 5, 'happy', { ...POSES.stand(0), head: [18, 0, 12], armL: [12, 26, 18], armR: [12, 26, 18] });
    prAjudanAt(-3.6, .6, 18, 'shock', POSES.panic(0));
    prAjudanAt(3.6, .6, -18, 'awkward', prShrug);
    prCam(0, 3.9, 15, 0, 2.8, 0); break;
  case 11: // mobil mewah konvoi + ajudan turun + Budi piyama
    prMobil(-2.6, -3.6, 0, '#14141c').scale.setScalar(1.25);
    prMobil(5.2, -7.2, 0, '#232c4a').scale.setScalar(1.25);
    prAjudanAt(2.6, 1.2, -20, 'smile', { ...POSES.stand(0), armR: [72, 14, 10] });
    prKid(prBudiPiyama, -3.4, 1.6, 12, 'shock', prShrug); prRambutAcak(-3.4, 1.6, 12);
    prCam(0, 4.6, 19.5, 0, 2.6, -1); break;
  case 12: // bukti skala orang vs pintu istana
    add(scene, block(15, 12.5, 2.2, { r: .1 }), '#f7ead2', 0, 6.25, -5.2);
    add(scene, block(16.5, 1.1, 3.2, { r: .12 }), '#8c1f2f', 0, 12.9, -5.2);
    add(scene, block(7.5, 1.8, 2.6, { r: .1 }), '#e3d2ae', 0, 11.4, -5.0).rotation.z = 0;
    for (const cx of [-6.2, -3.4, 3.4, 6.2]) {
      add(scene, tube(.62, 10.6, { seg: 20 }), '#ffffff', cx, 5.3, -3.6);
      add(scene, block(1.7, .7, 1.7, { r: .08 }), '#e3d2ae', cx, 10.9, -3.6);
      add(scene, block(1.7, .7, 1.7, { r: .08 }), '#e3d2ae', cx, .35, -3.6);
    }
    add(scene, block(3.4, 7.4, .4, { r: .08 }), '#4a2f1a', 0, 3.7, -4.0);   // pintu jauh lebih tinggi dari orang
    add(scene, block(.18, 7.4, .2), '#f2b705', 0, 3.7, -3.75);
    for (const s of [-1, 1]) add(scene, ball(.22), '#f2b705', s * .45, 3.4, -3.7);
    for (let i = 0; i < 3; i++) add(scene, block(9 - i * 1.6, .42, 1.5, { r: .05 }), '#d9c9a8', 0, .21 + i * .42, -2.4 + i * .0 + (2 - i) * .9);
    prBendera(-8.6, -3.4, '#d92b2b', '#ffffff', 11);
    prBudiPresidenAt(-1.6, 1.8, 8, 'awkward', prShrug);
    prAjudanAt(1.9, 1.8, -10, 'smile');
    prCam(0, 5.6, 22.5, 0, 4.8, -2); break;
  case 13: // staging jalan kota hidup (hook/ending mirror)
    add(scene, block(34, .18, 8.5, { r: .04 }), '#3a3a44', 0, .1, 2.2);     // aspal
    for (let i = -5; i <= 5; i++) add(scene, block(1.9, .06, .42), '#f7f7f7', i * 3.1, .22, 2.2);
    add(scene, block(34, .3, 2.6, { r: .04 }), '#b8ab90', 0, .16, -3.2);    // trotoar
    prRuko(-8.5, -7.2, 7.5, 10.5, '#f2c14e', '#d92b2b');
    prRuko(0, -7.6, 8, 12, '#7fb2e5', '#232c4a');
    prRuko(8.5, -7.2, 7.5, 9.5, '#f2a0a0', '#2e9e4f');
    prPohon(-5.6, -3.6, 1); prPohon(6.2, -3.6, 1.15);
    prBendera(-3.4, -3.8, '#d92b2b', '#ffffff', 8.5);
    for (let i = 0; i < 7; i++) {                                          // bunting melintang
      const bx = -9 + i * 3, by = 7.6 - Math.sin(i / 6 * Math.PI) * .9;
      add(scene, block(.95, 1.25, .07), ['#d92b2b', '#f2b705', '#2e9e4f', '#2f7be0'][i % 4], bx, by, -1.6).rotation.z = (i % 2 ? .16 : -.16);
    }
    prKursiPresiden(0, .6, 0);
    prBudiPresidenAt(0, .85, 5, 'happy', { ...POSES.stand(0), head: [18, 0, 12], armL: [12, 26, 18], armR: [12, 26, 18] });
    prKid(prWarga[0], -5.2, 2.6, 78, 'smile', POSES.run(0));
    prKid(prWarga[1], 5.4, 3.4, -72, 'happy', POSES.run(2));
    prKid(prWarga[2], -7.6, -.6, 30, 'grin', { ...POSES.stand(0), armR: [70, 16, 12] });
    prKid(prWarga[3], 7.8, -.4, -26, 'shock', POSES.panic(0));
    prAjudanAt(-3.1, 1.4, 16, 'awkward', prShrug);
    prCam(0, 5.0, 21.5, 0, 3.4, -1); break;
  case 14: // rapat kabinet mini + grafik ekonomi turun
    add(scene, block(11.5, .35, 3.0, { r: .08 }), '#6b4226', 0, 2.1, -.6);
    add(scene, block(11.5, 1.9, .3, { r: .06 }), '#8a5a35', 0, 1.0, .85);
    for (const s of [-1, 1]) add(scene, block(.5, 2.0, 2.6, { r: .06 }), '#6b4226', s * 5.4, 1.0, -.6);
    add(scene, block(4.6, 3.4, .18, { r: .05 }), '#ffffff', 5.6, 5.6, -4.6); // papan grafik
    for (let i = 0; i < 4; i++)
      add(scene, block(1.15, .3, .1), '#d92b2b', 4.1 + i * 1.05, 6.6 - i * .62, -4.45).rotation.z = -.55;
    prJam(-5.8, 6.2, -4.6, 1.15, false);
    prBudiPresidenAt(0, -2.6, 0, 'focus', { ...POSES.stand(0), armR: [88, 10, 8] });
    prKid(prDewanA, -3.6, -2.4, 10, 'wince', prSlump); prJas(-3.6, -2.4, 10, '#3a3a44', false);
    prKid(prDewanB, 3.6, -2.4, -10, 'happy', { ...POSES.stand(0), head: [14, 0, -10] }); prJas(3.6, -2.4, -10, '#4a2566', false);
    prAjudanAt(-6.4, .8, 24, 'shock', POSES.panic(0));
    prBantal(2.2, 2.65, -.5, -10, '#7fb2e5');
    prBantal(-2.2, 2.65, -.5, 14, '#f7f7f7');
    prCam(0, 4.6, 19.5, 0, 3.1, -1); break;
  default:
    prBudiPresidenAt(0, 0, 0, 'smile'); prCam(0, 3.6, 13, 0, 2.3, 0);
}

function prRenderAt(tc) { stage.render(); }
window.addEventListener('hf-seek', (e) => prRenderAt(e.detail.time));
prRenderAt(window.__hfThreeTime || 0);
