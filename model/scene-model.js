// SCENE sheet model: Setiap Mbut Bohong, Badannya Mengecil — Part 1
// Model PERSIS kit Roblox lava (makeKid/POSES sampel). SPEC.t0 = indeks panel 0..14.
// Panel statis untuk gerbang persetujuan model; bukan animasi film.
const stage = makeStage({ sky: '#bfe3f2', sun: 1.9, hemi: 1.05, shadow: [-30, 30, 34, -26] });
const { scene, camera } = stage;
const PANEL = Math.round(SPEC.t0 || 0);

// ---------- panggung warung sederhana ----------
add(scene, block(46, .4, 34, { r: .06 }), '#d9c9a8', 0, -.22, -2);            // lantai
for (let i = -5; i <= 5; i++) for (let j = -2; j <= 3; j++)
  add(scene, block(3.5, .12, 3.5, { r: .03 }), (i + j) % 2 ? '#efe3c8' : '#e2d2ae', i * 3.65, .02, j * 3.65 - 3);
add(scene, block(46, 15, .6, { r: .06 }), '#f6e7cb', 0, 7.5, -9.4);           // dinding belakang
add(scene, block(46, .8, 6, { r: .08 }), '#8c3b3b', 0, 15.2, -7, 10);         // atap belakang
PROPS.cloud(scene, -11, 13.5, -16, 1.1); PROPS.cloud(scene, 12, 15, -18, 1.3);

// ---------- karakter persis kit ----------
const MBUT = { skin: '#c98a5a', shirt: '#d92b2b', stripe: '#ffffff', pants: '#1c1c22', shoes: '#1c1c22', sole: '#333333', hat: ['beanie', '#141414'], hair: ['short', '#141414'] };
const BURUM = { skin: '#d9a878', shirt: '#7a3fa0', pants: '#7a3fa0', skirt: '#5d2f7d', shoes: '#8a5a35', sole: '#6b4226', hair: ['buns', '#141414'], face: { blush: true } };
function kid(preset, x, z, yaw, scale, face, base) {
  const k = makeKid(preset);
  scene.add(k.root);
  k.root.scale.setScalar(scale);
  pose(k, { ...(base || POSES.stand(0)), face, x, z, yaw, y: 0 });
  return k;
}
const mbutAt = (x, z, yaw, s, face, base) => kid(MBUT, x, z, yaw, s, face, base);
const burumAt = (x, z, yaw, s, face, base) => kid(BURUM, x, z, yaw, s, face, base);

// skala tingkat (tinggi normal kit ±4.2 unit)
const S = { normal: 1, t1: .82, t2: .64, t3: .47, besar: 1.38 };
const H = 4.2;

// ---------- prop warung ----------
function tiangUkur(x, z) {
  const g = group(scene, x, 0, z);
  add(g, tube(.14, 6.6), '#8a5a35', 0, 3.3, 0);
  add(g, block(1.5, .3, 1.5, { r: .06 }), '#6b4226', 0, .15, 0);
  const lines = [
    [H * S.besar, '#2f7be0'], [H * S.normal, '#2e9e4f'], [H * S.t1, '#f2b705'],
    [H * S.t2, '#f07d1a'], [H * S.t3, '#e83c3c']];
  for (const [y, col] of lines) {
    add(g, block(1.7, .16, .16, { r: .04 }), col, .55, y, 0);
    add(g, ball(.17), col, 1.48, y, 0);
  }
  return g;
}
function meja(x, z) {
  const g = group(scene, x, 0, z);
  add(g, block(6.2, .3, 2.7, { r: .07 }), '#c98850', 0, 2.62, 0);
  add(g, block(5.7, 1.7, .16, { r: .04 }), '#bfefff', 0, 1.55, 1.28);
  add(g, block(5.7, .5, .14, { r: .04 }), '#a8673a', 0, .45, 1.3);
  for (const a of [-1, 1]) for (const b of [-1, 1])
    add(g, tube(.12, 2.5), '#8a5a35', a * 2.85, 1.25, b * 1.1);
  return g;
}
function gorengan(parent, x, y, z, s = 1) {
  const g = group(parent, x, y, z);
  add(g, ball(.38), '#e8a33c', 0, 0, 0).scale.y = .62;
  add(g, ball(.24), '#f6b73c', .22, .15, .1).scale.y = .6;
  g.scale.setScalar(s); return g;
}
function nampan(x, y, z) {
  const g = group(scene, x, y, z);
  add(g, tube(1.7, .14, { seg: 28 }), '#c8ccd4', 0, .07, 0);
  add(g, tube(1.78, .3, { top: 1.86, seg: 28 }), '#aab0ba', 0, .18, 0);
  gorengan(g, -1.05, .42, .45); gorengan(g, 1.1, .42, -.4); gorengan(g, .15, .42, -1.05);
  return g;
}
function mangkukSambal(x, y, z) {
  const g = group(scene, x, y, z);
  add(g, tube(.52, .5, { top: .82, seg: 22 }), '#ffffff', 0, .25, 0);
  add(g, tube(.84, .13, { seg: 22 }), '#d92b2b', 0, .52, 0);
  add(g, tube(.68, .06, { seg: 22 }), '#7a1f1f', 0, .3, 0);   // dasar kosong terlihat
  return g;
}
function kanopi(x, y, z, w = 9) {
  const g = group(scene, x, y, z);
  add(g, block(w, .22, 4.4, { r: .05 }), '#ff5040', 0, 0, 0, 10);
  add(g, block(w, .18, .5, { r: .04 }), '#d92b2b', 0, -.32, 2.05);
  return g;
}
function celanaKedodoran(x, z) {
  // celana normal-ukuran yang tertinggal saat badan menyusut: pinggang longgar,
  // kaki celana lebar di lantai, tidak menembus kaki Mbut (kaki di dalam, sepatu nongol depan)
  const g = group(scene, x, 0, z);
  for (const s of [-1, 1]) {
    add(g, tube(.46, 1.5, { top: .5, seg: 18 }), '#1c1c22', s * .48, .75, 0);
    add(g, tube(.52, .22, { seg: 18 }), '#26262e', s * .48, .12, 0);
  }
  add(g, block(1.9, .34, .16, { r: .05 }), '#26262e', 0, 1.62, .52);
  add(g, block(1.9, .34, .16, { r: .05 }), '#26262e', 0, 1.62, -.52);
  add(g, block(.16, .34, 1.1, { r: .05 }), '#26262e', -.9, 1.62, 0);
  add(g, block(.16, .34, 1.1, { r: .05 }), '#26262e', .9, 1.62, 0);
  return g;
}
function kucing(x, z, yaw) {
  const g = group(scene, x, 0, z); g.rotation.y = yaw * D;
  const fur = '#f08c2e', cream = '#fff3e0';
  add(g, ball(.78), fur, 0, .82, 0).scale.set(1, 1.12, .92);          // badan duduk
  add(g, ball(.55), cream, 0, .72, .42).scale.set(.82, 1.05, .6);     // dada
  add(g, ball(.62), fur, 0, 1.98, .05);                               // kepala
  for (const s of [-1, 1]) {
    const ear = add(g, tube(.05, .5, { top: .3, seg: 4 }), fur, s * .4, 2.62, 0);
    ear.rotation.z = s * -.18;
    add(g, ball(.11), '#1c1c22', s * .24, 2.05, .58);                 // mata
    add(g, tube(.15, .85, { seg: 12 }), fur, s * .34, .42, .55);      // kaki depan
    add(g, ball(.2), cream, s * .34, .12, .72).scale.set(1, .55, 1.3);
    for (let i = 0; i < 3; i++)                                       // garis badan
      add(g, block(.1, .3, .06), '#c96a1a', s * .72, 1.15 - i * .42, .28).rotation.z = s * .5;
  }
  add(g, ball(.1), '#e84a7a', 0, 1.86, .64).scale.set(1.25, .7, .6);  // hidung
  const tail = add(g, tube(.13, 1.7, { seg: 12 }), fur, .95, .55, -.25);
  tail.rotation.z = -1.15; tail.rotation.x = .35;
  add(g, ball(.17), cream, 1.72, 1.28, -.55);
  g.scale.setScalar(.78);                                             // tinggi ±2.2 ≈ Mbut tingkat 3
  return g;
}
function celemek(x, y, z, yaw) {
  const g = group(scene, x, y, z); g.rotation.y = yaw * D;
  add(g, block(1.55, 1.8, .12, { r: .05 }), '#f7ead2', 0, 0, 0);
  add(g, block(.72, .52, .08), '#e3d2ae', 0, -.48, .08);
  add(g, block(1.6, .17, .06), '#c96f4a', 0, .84, .05);
  return g;
}

// ---------- panel ----------
function cam(x, y, z, lx, ly, lz) { camera.position.set(x, y, z); camera.lookAt(lx, ly, lz); }
const holdPants = { ...POSES.stand(0), armL: [34, 26, 38], armR: [34, 26, 38], head: [10, 0, 0] };

switch (PANEL) {
  case 0: // Mbut normal depan + 3/4
    mbutAt(-1.9, 0, 0, S.normal, 'smile');
    mbutAt(1.9, 0, -38, S.normal, 'grin');
    cam(0, 3.6, 12.5, 0, 2.3, 0); break;
  case 1: // tingkat 1 + tiang
    tiangUkur(1.7, -.4);
    mbutAt(-.6, 0, 8, S.t1, 'shock', POSES.panic(0));
    cam(0, 3.4, 12, .2, 2.1, 0); break;
  case 2: // tingkat 2 setinggi meja + tiang
    tiangUkur(-3.4, -.6); meja(2.2, -1.2);
    mbutAt(-1.2, .6, 6, S.t2, 'shock', POSES.panic(0));
    cam(0, 3.6, 13.5, 0, 2.1, 0); break;
  case 3: // tingkat 3 celana kedodoran + kucing sama besar + tiang
    tiangUkur(-3.6, -.8);
    mbutAt(-.7, .4, 4, S.t3, 'awkward', holdPants);
    celanaKedodoran(-.7, .4);
    kucing(2.1, .5, -18);
    cam(0, 2.8, 11.5, -.2, 1.6, 0); break;
  case 4: // kelewat besar, kepala menyentuh kanopi + tiang
    tiangUkur(2.6, -.6);
    kanopi(-.4, H * S.besar + .12, -.2, 10);
    for (const s of [-1, 1]) add(scene, tube(.13, H * S.besar), '#8a5a35', -.4 + s * 4.6, H * S.besar / 2, 1.6);
    mbutAt(-.7, .2, 5, S.besar, 'shock', { ...POSES.stand(0), armL: [70, 24, 30], armR: [70, 24, 30], head: [-8, 0, 0] });
    cam(0, 4.2, 15.5, 0, 3.0, 0); break;
  case 5: // Bu Rum depan + 3/4 + celemek
    burumAt(-1.9, 0, 0, 1, 'smile'); celemek(-1.9, 2.15, .78, 0);
    burumAt(1.9, 0, -38, 1, 'grin'); celemek(1.9 + Math.sin(-38 * D) * -.78, 2.15, Math.cos(-38 * D) * .78, -38);
    cam(0, 3.6, 12.5, 0, 2.3, 0); break;
  case 6: // kucing depan + 3/4
    kucing(-1.8, 0, 0); kucing(1.9, .2, -42);
    cam(0, 2.6, 10.5, 0, 1.35, 0); break;
  case 7: // prop: tiang, meja, nampan, mangkuk, kanopi
    tiangUkur(-4.3, -.5); meja(1.4, -1.4);
    nampan(.2, 2.77, -.9); mangkukSambal(3.4, 2.77, -1.2);
    gorengan(scene, 2.2, 3.05, -.55);
    kanopi(1.2, 6.1, -1.2, 10.5);
    for (const s of [-1, 1]) add(scene, tube(.13, 6.1), '#8a5a35', 1.2 + s * 5.0, 3.05, .6);
    cam(0, 4.0, 15, 0, 2.9, 0); break;
  case 8: // ekspresi Mbut: senyum kaku, kaget, panik
    mbutAt(-3.3, 0, 6, 1, 'awkward', { ...POSES.stand(0), armL: [16, 52, 34], armR: [16, 52, 34] });
    mbutAt(0, .3, 0, 1, 'shock', POSES.panic(0));
    mbutAt(3.3, 0, -6, 1, 'scared', { ...POSES.stand(0), armL: [62, 26, 18], armR: [62, 26, 18], head: [-10, 14, 6] });
    cam(0, 3.9, 12, 0, 2.6, 0); break;
  case 9: // ekspresi Mbut: malu, lega, senang besar
    mbutAt(-3.3, 0, 6, 1, 'wince', { ...POSES.stand(0), head: [16, -12, 0], armL: [30, 20, 40], armR: [30, 20, 40] });
    mbutAt(0, .3, 0, 1, 'happy', { ...POSES.stand(0), head: [-6, 0, 0], armL: [46, 14, 30], armR: [46, 14, 30] });
    mbutAt(3.3, 0, -6, 1, 'yell', POSES.cheer(0));
    cam(0, 3.9, 12, 0, 2.6, 0); break;
  case 10: // ekspresi Bu Rum: curiga, marah curiga, tegas
    burumAt(-3.3, 0, 8, 1, 'sideeye', { ...POSES.stand(0), armL: [16, 52, 34], armR: [16, 52, 34], head: [4, -18, 5] });
    burumAt(0, .3, 0, 1, 'yell', { ...POSES.stand(0), armR: [88, 8, 10], head: [6, 0, 0] });
    burumAt(3.3, 0, -8, 1, 'focus', { ...POSES.stand(0), armL: [30, 20, 40], armR: [30, 20, 40] });
    for (const x of [-3.3, 0, 3.3]) celemek(x, 2.15, .8, 0);
    cam(0, 3.9, 12, 0, 2.6, 0); break;
  case 11: // ekspresi Bu Rum: melongo, hangat
    burumAt(-2.0, 0, 6, 1, 'shock', { ...POSES.stand(0), armL: [74, 34, 44], armR: [74, 34, 44] });
    burumAt(2.0, 0, -6, 1, 'happy', { ...POSES.stand(0), armL: [58, 16, 12], armR: [58, 16, 12] });
    celemek(-2.0, 2.15, .8, 0); celemek(2.0, 2.15, .8, 0);
    cam(0, 3.9, 11.5, 0, 2.6, 0); break;
  case 12: // bukti skala: semua tingkat + tiang ukur
    tiangUkur(4.6, -.7);
    mbutAt(-4.4, .2, 4, S.besar, 'shock');
    mbutAt(-1.7, .5, 2, S.normal, 'smile');
    mbutAt(.35, .6, 0, S.t1, 'worry');
    mbutAt(1.95, .7, -2, S.t2, 'scared');
    mbutAt(3.15, .8, -4, S.t3, 'awkward', holdPants);
    celanaKedodoran(3.15, .8);
    cam(0, 4.0, 16.5, 0, 2.8, 0); break;
  case 13: // Mbut tingkat 3 di atas nampan + Bu Rum tegas
    meja(-1.6, -1.6); nampan(-1.6, 2.77, -.9);
    const onTray = mbutAt(-1.6, -.9, 4, S.t3, 'wince', { ...POSES.stand(0), head: [16, 0, 0] });
    onTray.root.position.y = 3.12;
    burumAt(2.6, -2.6, -14, 1, 'focus', { ...POSES.stand(0), armL: [30, 20, 40], armR: [30, 20, 40] });
    celemek(2.6, 2.15, -1.82, -14);
    mangkukSambal(.6, 2.77, -1.5);
    cam(0, 4.2, 14, -.2, 2.9, 0); break;
  case 14: // staging warung utuh
    tiangUkur(-4.9, -.4); meja(1.8, -2.2);
    kanopi(1.6, 6.3, -2.0, 11);
    for (const s of [-1, 1]) add(scene, tube(.13, 6.3), '#8a5a35', 1.6 + s * 5.2, 3.15, -.2);
    nampan(.4, 2.77, -1.8); mangkukSambal(3.6, 2.77, -2.0);
    burumAt(2.4, -4.3, -10, 1, 'sideeye'); celemek(2.4, 2.15, -3.52, -10);
    mbutAt(-2.6, 1.0, 10, S.normal, 'awkward', { ...POSES.stand(0), armL: [16, 52, 34], armR: [16, 52, 34] });
    kucing(4.6, 1.2, -24);
    cam(0, 4.4, 16.5, 0, 3.0, 0); break;
  default:
    mbutAt(0, 0, 0, 1, 'smile'); cam(0, 3.6, 12, 0, 2.3, 0);
}

function renderAt(tc) { stage.render(); }
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
