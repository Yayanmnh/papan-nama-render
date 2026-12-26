// SCENE sampel 10s: Lantai Warung Bu Rum Jadi Lava (gaya roblox-lava)
// SPEC: {t0, words:[[w,start,end],...]} global times.
const stage = makeStage({ sky: '#ffd9a0', shadow: [-26, 26, 26, -34] });
const { scene, camera } = stage;

// lantai warung: ubin yang meleleh jadi lava
const floor = add(scene, block(28, .5, 24, { r: .05 }), '#8a6a4a', 0, -.28, 0);
const tiles = [];
for (let i = -3; i <= 3; i++) for (let j = -2; j <= 3; j++) {
  const m = add(scene, block(3.55, .14, 3.55, { r: .04 }), (i + j) % 2 ? '#e8dcc0' : '#d8c8a8', i * 3.7, .02, j * 3.7 - 2);
  tiles.push({ m, x: i * 3.7, z: j * 3.7 - 2, ph: (i * 7 + j * 13) % 10 / 10 });
}
// gelembung lava
const bubbles = [];
for (let i = 0; i < 26; i++) {
  const x = ((i * 37) % 23) - 11, z = ((i * 53) % 19) - 8;
  const m = add(scene, ball(.34 + (i % 4) * .1), i % 3 ? '#ff7a1a' : '#ffc928', x, -1, z);
  bubbles.push({ m, x, z, ph: (i % 9) / 9, sp: .5 + (i % 5) * .14 });
}
// dinding belakang + papan nama
add(scene, block(28, 11, .6, { r: .06 }), '#f6e7cb', 0, 5.5, -8.6);
add(scene, block(28, .7, 5.5, { r: .08 }), '#8c3b3b', 0, 11.2, -6.4, 10);
const sign = group(scene, 0, 8.6, -8.2);
add(sign, block(11, 2.0, .35, { r: .08 }), '#a8673a', 0, 0, 0);
add(sign, block(10.4, 1.5, .12, { r: .05 }), '#fff3d6', 0, 0, .22);
for (let i = 0; i < 7; i++) add(sign, block(.85, 1.0, .14, { r: .04 }), '#d92b2b', -3.6 + i * 1.2, 0, .3);
// gerobak / meja warung Bu Rum (kiri belakang)
const cart = group(scene, -4.4, 0, -4.6);
add(cart, block(6.4, 2.2, 2.6, { r: .1 }), '#c98850', 0, 1.6, 0);
add(cart, block(6.9, .28, 3.1, { r: .06 }), '#a8673a', 0, 2.85, 0);
add(cart, block(5.6, 1.2, .14, { r: .04 }), '#bfefff', 0, 1.85, 1.34);
for (const s of [-1, 1]) add(cart, tube(.1, 4.6), '#8a5a35', s * 3.1, 2.3, 1.15);
add(cart, block(7.6, .2, 4.2, { r: .05 }), '#ff5040', 0, 4.85, .3, 12);
// wajan + gorengan di atas gerobak
const wok = add(cart, tube(1.15, .5, { top: 1.35, seg: 20 }), '#333333', -1.5, 3.25, .2);
const fryOil = add(cart, tube(1.18, .16, { seg: 20 }), '#f6b73c', -1.5, 3.52, .2);
for (let i = 0; i < 5; i++) add(cart, ball(.3), '#e8a33c', -2.1 + (i % 3) * .62, 3.68, -.15 + Math.floor(i / 3) * .65).scale.y = .6;
for (let i = 0; i < 4; i++) { add(cart, tube(.5, .34, { top: .6, seg: 16 }), '#ffffff', .9 + i * .95, 3.2, .55); add(cart, ball(.38), '#f6b73c', .9 + i * .95, 3.42, .55).scale.y = .5; }
// meja + bangku (kanan, tempat Sapi'i lompat)
const table = group(scene, 4.6, 0, -1.2);
add(table, block(4.6, .26, 2.6, { r: .07 }), '#c98850', 0, 2.35, 0);
for (const a of [-1, 1]) for (const b of [-1, 1]) add(table, tube(.11, 2.25), '#8a5a35', a * 2.0, 1.12, b * 1.05);
add(table, tube(.55, .36, { top: .66, seg: 16 }), '#ffffff', -.9, 2.68, .2);
add(table, ball(.42), '#f6b73c', -.9, 2.92, .2).scale.y = .5;
add(table, tube(.16, .85, { seg: 12 }), '#2f7be0', 1.2, 2.9, -.4);
const bench = group(scene, 1.6, 0, 2.6);
add(bench, block(4.4, .3, 1.25, { r: .07 }), '#2aa7a0', 0, 1.55, 0);
for (const a of [-1, 1]) add(bench, block(.32, 1.45, 1.05, { r: .05 }), '#1f7a74', a * 1.85, .72, 0);
const bench2 = group(scene, 6.8, 0, 3.4); bench2.rotation.y = -24 * D;
add(bench2, block(4.0, .3, 1.2, { r: .07 }), '#e84a5f', 0, 1.55, 0);
for (const a of [-1, 1]) add(bench2, block(.32, 1.45, 1.0, { r: .05 }), '#b83a4d', a * 1.65, .72, 0);
// pohon + awan di luar jendela kanan
PROPS.tree(scene, 11.5, -6, 1.1); PROPS.tree(scene, -11.5, 1, .95);
PROPS.cloud(scene, -8, 15, -20, 1.2); PROPS.cloud(scene, 9, 17, -24, 1.4);

// karakter gaya roblox
const sapii = makeKid({ skin: '#c98a5a', shirt: '#d92b2b', stripe: '#ffffff', pants: '#1c1c22', shoes: '#1c1c22', sole: '#333333', hat: ['beanie', '#141414'], hair: ['short', '#141414'] });
const burum = makeKid({ skin: '#d9a878', shirt: '#7a3fa0', pants: '#7a3fa0', skirt: '#5d2f7d', shoes: '#8a5a35', sole: '#6b4226', hair: ['buns', '#141414'] });
scene.add(sapii.root); scene.add(burum.root); burum.root.scale.setScalar(.97);
// gorengan di tangan Sapi'i (mengikuti posisi kasar tangan kanan)
const snack = add(scene, ball(.34), '#e8a33c', 0, -5, 0); snack.scale.y = .65;

const P = (K, base, x, z, yaw = 0, y = 0) => pose(K, { ...base, x, z, yaw, y });
const T0 = SPEC.t0 || 0;
const caps = (SPEC.words || []).map(([w, a, b]) => caption(w, { t0: a, t1: b, y: 1420, size: w.length > 9 ? 92 : 118 }));
const LAVA_T = 2.36, JUMP_T = 4.38;

function renderAt(tc) {
  const t = tc + T0;
  const melt = smooth(LAVA_T, LAVA_T + 1.1, t);           // lantai meleleh
  const heat = smooth(LAVA_T + .4, 5.5, t);
  scene.background.set('#ffd9a0').lerp(new THREE.Color('#ff9a5c'), heat * .55);
  stage.sun.intensity = lerp(1.85, 1.55, heat);
  // ubin tenggelam + berubah warna jadi lava
  for (const tl of tiles) {
    const k = smooth(LAVA_T + tl.ph * .8, LAVA_T + 1.2 + tl.ph * .8, t);
    tl.m.position.y = .02 - k * .55;
    tl.m.rotation.x = k * Math.sin(tl.ph * 20) * .16;
    tl.m.rotation.z = k * Math.cos(tl.ph * 17) * .16;
    if (tl.m.material && tl.m.material.color)
      tl.m.material.color.set('#e8dcc0').lerp(new THREE.Color('#ff5a0a'), k);
  }
  if (floor.material && floor.material.color)
    floor.material.color.set('#8a6a4a').lerp(new THREE.Color('#e83c00'), melt);
  for (const b of bubbles) {
    const cyc = ((t * b.sp + b.ph) % 1);
    b.m.position.y = melt > .05 ? -.25 + Math.sin(cyc * Math.PI) * .55 * melt : -2;
    const s = .7 + Math.sin(cyc * Math.PI) * .6; b.m.scale.set(s, s * .75, s);
  }
  // minyak wajan bergolak kecil selalu (Bu Rum tetap menggoreng)
  fryOil.position.y = 3.52 + Math.sin(t * 9) * .03;

  // Bu Rum: di belakang gerobak, santai mengaduk terus
  const stir = Math.sin(t * 5.2);
  P(burum, { ...POSES.stand(t), face: t < LAVA_T ? 'smile' : (t < 6.6 ? 'grin' : 'happy'),
             armR: [62 + stir * 16, 10, 18 + stir * 10], armL: [24, 14, 22],
             head: [4, t < LAVA_T ? -14 : 16, 0] }, -4.4, -6.6, 14);

  // Sapi'i: berdiri -> kaget di kata lava -> lompat ke bangku -> aman di bangku
  let sx = .6, sz = 4.6, sy = 0, syaw = -18;
  if (t < LAVA_T) {
    P(sapii, { ...POSES.stand(t), face: 'smile', armR: [38, 8, 30], head: [2, -20, 0] }, sx, sz, syaw);
  } else if (t < JUMP_T) {
    const hop = Math.abs(Math.sin((t - LAVA_T) * 7)) * .3;
    P(sapii, { ...POSES.panic(t), face: 'shock' }, sx, sz, syaw + Math.sin(t * 9) * 14, hop);
    sy = hop;
  } else if (t < JUMP_T + .85) {
    const k = (t - JUMP_T) / .85;
    sx = lerp(.6, 1.6, k); sz = lerp(4.6, 2.6, k); sy = Math.sin(k * Math.PI) * 2.6 + k * 1.7;
    P(sapii, { ...POSES.cheer(t), face: 'shock', lean: -8 }, sx, sz, lerp(-18, 24, k), sy);
  } else {
    sx = 1.6; sz = 2.6; sy = 1.7 + Math.abs(Math.sin((t - JUMP_T) * 5)) * .12;
    P(sapii, { ...POSES.stand(t), face: t < 6.6 ? 'wince' : 'grin', armR: [38, 8, 30],
               head: [6, -26, 0] }, sx, sz, 24, sy);
  }
  snack.position.set(sx + .95, sy + 2.55 + Math.sin(t * 5) * .05, sz + .55);
  snack.rotation.y = t * 1.5;

  // kamera: push-in, guncang saat meleleh, orbit kecil di akhir
  const shake = (t > LAVA_T && t < LAVA_T + 1.2) ? Math.sin(t * 55) * .09 : 0;
  const k1 = smooth(0, 4, t), k2 = smooth(6, 10, t);
  camera.position.set(lerp(6.5, 3.4, k1) + k2 * -2.6 + shake, lerp(6.2, 4.6, k1) + k2 * .8, lerp(16.5, 13.5, k1) - k2 * .5);
  camera.lookAt(lerp(-1, .4, k2), 3.2, lerp(-1.5, .6, k2));
  stage.render();
  for (const c of caps) c(t);
}
window.addEventListener('hf-seek', (e) => renderAt(e.detail.time));
renderAt(window.__hfThreeTime || 0);
