// KIT SKILL ASLI putaran 2: prop PROPS asli + daftar kunci kit + wajah senang.
// 15 panel, tiap panel 77/15 detik, poster di tengah panel.
const stage = makeStage({ sky: '#a8dcf2', sun: 2.1, hemi: 1.0, shadow: [-34, 34, 38, -30] });
const { scene, camera } = stage;
const ksT0 = SPEC.t0 || 0;
const ksDUR = 77 / 15;
const ksIdx = Math.max(0, Math.min(14, Math.floor(ksT0 / ksDUR + .5)));

const ksHero = makeKid({
  skin: '#c98a5a', shirt: '#d92b2b', stripe: '#ffffff', pants: '#232b3d',
  shoes: '#d92b2b', sole: '#ffffff', hat: ['beanie', '#141414'],
  hair: ['short', '#141414'], face: { blush: true },
});
scene.add(ksHero.root);

const ksFloor = group(scene, 0, 0, 0);
add(ksFloor, block(70, .2, 70, { r: .02 }), '#f2c14e', 0, -.1, 0);
add(ksFloor, block(70, 34, .2, { r: .02 }), '#fdf3d8', 0, 17, -12);

// daftar kunci kit sebagai caption (dibaca dari render, bukan dari kode)
let ksCap = null;
try {
  const ksKeys = ksIdx === 0 ? Object.keys(PROPS).join(' ')
    : ksIdx === 1 ? Object.keys(POSES).join(' ') : '';
  if (ksKeys) ksCap = caption(ksKeys, { t0: 0, t1: 77, y: 420, size: 54, color: '#1c1c22' });
} catch (e) { /* kunci tidak terbaca */ }

function ksPlace(base, face, x, z, yaw, y = 0) {
  pose(ksHero, { ...base, face, x, z, yaw, y });
}
function ksOff() { ksPlace(POSES.stand(0), 'smile', 0, -80, 0, -40); }

// prop asli skill, satu panel satu prop + karakter pembanding skala
if (ksIdx === 2) PROPS.chair(scene, 1.8, 0, -18, '#2aa7a0');
if (ksIdx === 3) PROPS.chair(scene, 0, 0, 0, '#e84a5f');
if (ksIdx === 4) PROPS.bunting(scene, -7, 7, 8.6, -4, 14);
if (ksIdx === 5) PROPS.tree(scene, 2.2, -2, 1.05);
if (ksIdx === 6) PROPS.bush(scene, 2.0, -1, 1.1);
if (ksIdx === 7) PROPS.cloud(scene, 0, 9.5, -10, 1.3);
if (ksIdx === 8) PROPS.house(scene, 0, -6, 0, '#f6e7cb', '#8c3b3b');
if (ksIdx === 13) {
  PROPS.chair(scene, -3.4, .6, 24, '#2aa7a0');
  PROPS.chair(scene, 3.4, .6, -24, '#e84a5f');
  PROPS.bunting(scene, -7, 7, 8.6, -5, 14);
}
if (ksIdx === 14) {
  PROPS.house(scene, -6, -9, 18, '#f6e7cb', '#8c3b3b');
  PROPS.tree(scene, 6.5, -4, 1.1);
  PROPS.bush(scene, 3.6, 1.5, 1.1);
  PROPS.cloud(scene, -4, 13, -16, 1.25);
}

function ksRenderAt(tc) {
  const t = tc + ksT0;
  if (ksIdx === 0 || ksIdx === 1) ksOff();
  else if (ksIdx === 2) ksPlace(POSES.stand(0.3), 'smile', -2.2, 0, 14);
  else if (ksIdx === 3) ksOff();
  else if (ksIdx === 4) ksPlace(POSES.cheer(0.6), 'happy', 0, 0, 0, .5);
  else if (ksIdx === 5 || ksIdx === 6) ksPlace(POSES.stand(0.3), 'smile', -2.6, 0, 12);
  else if (ksIdx === 7) ksPlace(POSES.stand(0.3), 'smile', 0, 0, 0);
  else if (ksIdx === 8) ksPlace(POSES.stand(0.3), 'smile', -4.6, 2.5, 18);
  else if (ksIdx === 9) ksPlace(POSES.stand(0.3), 'happy', 0, 0, 0);
  else if (ksIdx === 10) ksPlace(POSES.stand(0.3), 'happy', 0, 0, 0);
  else if (ksIdx === 11) ksPlace({ ...POSES.stand(0.3), armL: [88, 4, 2], armR: [88, 4, 2] }, 'smile', 0, 0, 0);
  else if (ksIdx === 12) ksPlace(POSES.sit(0.3), 'happy', 0, 0, 16, 1.05);
  else ksPlace(POSES.stand(0.3), 'grin', 0, 1.2, -8);

  const ksCam = {
    0: [0, 5, 16, 4], 1: [0, 5, 16, 4], 2: [0, 3.4, 14, 2.5], 3: [0, 3.2, 12, 2.2],
    4: [0, 4.6, 16, 3.8], 5: [0, 4.2, 16, 3.4], 6: [0, 3.4, 14, 2.5],
    7: [0, 5.2, 17, 4.6], 8: [0, 5.4, 22, 4.2], 9: [0, 4.6, 5.2, 4.35],
    10: [0, 3.4, 9.5, 2.6], 11: [0, 3.4, 10.5, 2.6], 12: [0, 3.2, 12, 2.4],
    13: [0, 4.4, 16, 3.4], 14: [0, 5.6, 24, 4.4],
  }[ksIdx];
  camera.position.set(ksCam[0], ksCam[1], ksCam[2]);
  camera.lookAt(0, ksCam[3], 0);
  stage.render();
  if (ksCap) ksCap(t);
}
window.addEventListener('hf-seek', (e) => ksRenderAt(e.detail.time));
ksRenderAt(window.__hfThreeTime || 0);
