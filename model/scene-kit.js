// KIT SKILL ASLI: render karakter makeKid/POSES apa adanya untuk diukur.
// 15 panel, tiap panel 77/15 detik, poster diambil di tengah panel.
const stage = makeStage({ sky: '#f7e8c8', sun: 2.1, hemi: 1.0, shadow: [-30, 30, 34, -26] });
const { scene, camera } = stage;
const ksT0 = SPEC.t0 || 0;
const ksDUR = 77 / 15;

const ksHero = makeKid({
  skin: '#c98a5a', shirt: '#d92b2b', stripe: '#ffffff', pants: '#232b3d',
  shoes: '#d92b2b', sole: '#ffffff', hat: ['beanie', '#141414'],
  hair: ['short', '#141414'], face: { blush: true },
});
scene.add(ksHero.root);
const ksWarga = makeKid({
  skin: '#d9a878', shirt: '#2e9e4f', stripe: '#ffffff', pants: '#3a5a8c',
  shoes: '#f7f7f7', sole: '#cccccc', hair: ['short', '#141414'],
});
scene.add(ksWarga.root);

// lantai polos + dinding belakang supaya siluet dan warna terbaca bersih
const ksFloor = group(scene, 0, 0, 0);
add(ksFloor, block(60, .2, 60, { r: .02 }), '#f2c14e', 0, -.1, 0);
add(ksFloor, block(60, 30, .2, { r: .02 }), '#f7e8c8', 0, 15, -9);

function ksPlace(k, base, face, x, z, yaw, y = 0) {
  pose(k, { ...base, face, x, z, yaw, y });
}
function ksOff(k) { pose(k, { ...POSES.stand(0), face: 'smile', x: 0, z: -80, yaw: 0, y: -40 }); }

// panel: [pose, face, yaw, y, camY, camZ, lookY]
const ksPANELS = [
  [() => POSES.stand(0.3), 'smile', 0, 0, 3.4, 13.5, 2.6],          // 0 depan
  [() => POSES.stand(0.3), 'smile', 90, 0, 3.4, 13.5, 2.6],         // 1 samping
  [() => POSES.stand(0.3), 'smile', 32, 0, 3.4, 13.5, 2.6],         // 2 serong
  [() => POSES.stand(0.3), 'happy', 0, 0, 4.6, 5.2, 4.35],          // 3 wajah senang
  [() => POSES.stand(0.3), 'focus', 0, 0, 4.6, 5.2, 4.35],          // 4 wajah fokus
  [() => ({ ...POSES.stand(0.3), armL: [64, 38, 18], armR: [64, 38, 18], legL: [38, 0, 30], legR: [-24, 0, 44], head: [2, -8, 0] }), 'focus', -14, .85, 3.6, 13.5, 2.9], // 5 lompat fokus
  [() => ({ ...POSES.run(1.2), head: [0, -6, 0] }), 'happy', -18, .3, 3.6, 13.5, 2.9], // 6 langkah senang
  [() => POSES.cheer(0.6), 'happy', 0, .8, 3.6, 13.5, 3.0],         // 7 sorak lompat
  [() => ({ ...POSES.stand(0.3), armL: [86, 30, 6], armR: [86, 30, 6], head: [-4, 0, 0] }), 'happy', 0, 0, 3.6, 13.5, 2.8], // 8 tangan terbuka
  [() => POSES.sit(0.3), 'smile', 18, 1.05, 3.2, 13.5, 2.4],        // 9 duduk
  [() => POSES.run(2.0), 'focus', 88, .25, 3.4, 13.5, 2.7],         // 10 lari samping
  [() => POSES.panic(0.8), 'shock', -20, .4, 3.6, 13.5, 2.9],       // 11 panik kaget
  [() => POSES.stand(0.3), 'smile', 180, 0, 3.4, 13.5, 2.6],        // 12 belakang
  [() => ({ ...POSES.stand(0.3), armL: [88, 4, 2], armR: [88, 4, 2], head: [0, 0, 0] }), 'smile', 0, 0, 3.4, 14.5, 2.6], // 13 ukur rentang
  [() => POSES.stand(0.3), 'grin', -10, 0, 3.4, 15.5, 2.6],         // 14 berdua warga
];

function ksRenderAt(tc) {
  const t = tc + ksT0;
  const idx = Math.max(0, Math.min(14, Math.floor(t / ksDUR)));
  const [makePose, face, yaw, y, camY, camZ, lookY] = ksPANELS[idx];
  ksOff(ksWarga);
  if (idx === 14) {
    ksPlace(ksHero, makePose(), face, -2.4, 0, yaw, y);
    ksPlace(ksWarga, { ...POSES.stand(1.1), armR: [72, 16, 12] }, 'happy', 2.4, 0, 14, 0);
  } else {
    ksPlace(ksHero, makePose(), face, 0, 0, yaw, y);
  }
  camera.position.set(0, camY, camZ);
  camera.lookAt(0, lookY, 0);
  stage.render();
}
window.addEventListener('hf-seek', (e) => ksRenderAt(e.detail.time));
ksRenderAt(window.__hfThreeTime || 0);
