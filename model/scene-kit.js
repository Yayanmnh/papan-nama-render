// KIT SKILL ASLI putaran 4: prop sisa (bigDesk globe apple books poster shelf backpack door).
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
function ksPlace(base, face, x, z, yaw, y = 0) { pose(ksHero, { ...base, face, x, z, yaw, y }); }
function ksOff() { ksPlace(POSES.stand(0), 'smile', 0, -80, 0, -40); }
function ksTry(fn) { try { fn(); } catch (e) { /* abaikan */ } }

// tiap prop dicoba dua tanda tangan di dua posisi: (scene,x,z) dan (scene,x,y,z)
const ksProp = ['bigDesk', 'globe', 'apple', 'books', 'poster', 'shelf', 'backpack', 'door', 'desk', 'cup', 'clock', 'chair', 'window', 'bunting', 'house'][ksIdx];
ksTry(() => PROPS[ksProp](scene, -3.2, -2));
ksTry(() => PROPS[ksProp](scene, 3.2, 3.4, -6));
ksTry(() => PROPS[ksProp](scene, 0, 0, 0, '#e84a5f'));

function ksRenderAt(tc) {
  ksPlace(POSES.stand(0.3), 'smile', 0, 2.2, -6);
  camera.position.set(0, 4.8, 17);
  camera.lookAt(0, 3.6, 0);
  stage.render();
}
window.addEventListener('hf-seek', (e) => ksRenderAt(e.detail.time));
ksRenderAt(window.__hfThreeTime || 0);
