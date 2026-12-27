// KIT SKILL ASLI putaran 3: daftar kunci vertikal + prop lain skill.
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

// daftar kunci satu per baris supaya terbaca utuh di poster
const ksCaps = [];
try {
  const ksList = ksIdx === 0 ? Object.keys(PROPS) : ksIdx === 1 ? Object.keys(POSES) : [];
  ksList.forEach((k, i) => ksCaps.push(
    caption(k, { t0: 0, t1: 77, y: 180 + i * 86, size: 62, color: '#1c1c22' })));
} catch (e) { /* abaikan */ }

function ksPlace(base, face, x, z, yaw, y = 0) {
  pose(ksHero, { ...base, face, x, z, yaw, y });
}
function ksOff() { ksPlace(POSES.stand(0), 'smile', 0, -80, 0, -40); }
function ksTry(fn) { try { fn(); } catch (e) { /* prop tidak ada / tanda tangan beda */ } }

if (ksIdx === 2) PROPS.chair(scene, 1.6, 0, -16, '#2aa7a0');
if (ksIdx === 3) PROPS.chair(scene, 0, 0, 0, '#e84a5f');
if (ksIdx === 4) PROPS.bunting(scene, -7, 7, 8.6, -4, 14);
if (ksIdx === 5) ksTry(() => PROPS.clock(scene, 0, 5.2, -6));
if (ksIdx === 6) ksTry(() => PROPS.backpack(scene, 1.8, 0, -14, '#2f7be0'));
if (ksIdx === 7) { const g = group(scene, 0, 0, -6); ksTry(() => PROPS.window(g, 0, 5.4, 0)); }
if (ksIdx === 8) { const g = group(scene, 0, 0, -6); ksTry(() => PROPS.door(g, 0, 0)); }
if (ksIdx === 9) {
  ksTry(() => PROPS.desk(scene, -2.6, 0, 0));
  ksTry(() => PROPS.table(scene, 2.6, 0, 0));
}
if (ksIdx === 10) {
  ksTry(() => PROPS.board(scene, 0, 5.6, -7));
  ksTry(() => PROPS.blackboard(scene, 0, 5.6, -7));
}
if (ksIdx === 11) {
  ksTry(() => PROPS.cup(scene, -2.2, 2.4, 0));
  ksTry(() => PROPS.book(scene, 0, 2.4, 0));
  ksTry(() => PROPS.ball(scene, 2.2, 1.2, 0));
}
if (ksIdx === 12) {
  PROPS.bush(scene, -3.2, 0, 1.15);
  PROPS.cloud(scene, 2.5, 8.6, -9, 1.25);
  PROPS.tree(scene, 4.6, -3, 1.0);
}
if (ksIdx === 13) PROPS.house(scene, 0, -7, 0, '#f6e7cb', '#8c3b3b');
if (ksIdx === 14) PROPS.chair(scene, 0, .4, 0, '#2aa7a0');

function ksRenderAt(tc) {
  const t = tc + ksT0;
  if (ksIdx <= 1 || ksIdx === 3 || ksIdx === 5 || ksIdx === 7 || ksIdx === 8 || ksIdx === 10) ksOff();
  else if (ksIdx === 14) ksPlace(POSES.sit(0.3), 'happy', 0, .55, 10, 1.05);
  else if (ksIdx === 4) ksPlace(POSES.cheer(0.6), 'happy', 0, 0, 0, .5);
  else ksPlace(POSES.stand(0.3), 'smile', ksIdx === 13 ? -5.2 : -3.4, ksIdx === 13 ? 2.5 : 0, 14);
  const ksCam = {
    0: [5, 16, 4], 1: [5, 16, 4], 2: [3.4, 13, 2.5], 3: [3.2, 11, 2.2],
    4: [4.6, 16, 3.8], 5: [5.2, 15, 4.6], 6: [3.4, 13, 2.5], 7: [5.4, 15, 4.8],
    8: [4.2, 15, 3.6], 9: [3.6, 15, 2.8], 10: [5.4, 16, 4.8], 11: [3.8, 14, 3.2],
    12: [4.8, 18, 4.0], 13: [5.6, 23, 4.4], 14: [3.4, 13, 2.6],
  }[ksIdx];
  camera.position.set(0, ksCam[0], ksCam[1]);
  camera.lookAt(0, ksCam[2], 0);
  stage.render();
  for (const c of ksCaps) c(t);
}
window.addEventListener('hf-seek', (e) => ksRenderAt(e.detail.time));
ksRenderAt(window.__hfThreeTime || 0);
