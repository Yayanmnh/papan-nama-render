// cat.js — preset kucing studio tinggal pakai (film "Kucing Bu Rum
// Cuma Bisa Satu Kata", arahan Iyan 2026-12-28: model dari studio dulu).
// Badan blok plastik matte segaya kit lava, BUKAN hewan realistis.
// Pakai:
//   const kucing = makeActor('kucing-bu-rum'); scene.add(kucing.group);
//   kucing.applyPose('duduk-tegak' | 'menunjuk' | 'meringkuk-tidur' | 'diangkat', t);
//   kucing.setExpression('diam' | 'lari' | 'senang' | 'tidur' | 'bingung' | 'fokus');
//   kucing.setMouth(0..1);            // mulut besar gerak satu kata
//   kucing.update(t, { mouth });      // ekor goyang + napas + mulut per frame
// Origin grup = titik kontak bawah (lantai / permukaan meja). Tinggi
// duduk ±2,55 terhadap karakter kit ±5,0. Kontak di group.userData.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { resolvePreset } from './presets.js';

export const CAT_POSES = ['duduk-tegak', 'menunjuk', 'meringkuk-tidur', 'diangkat'];
export const CAT_EXPRESSIONS = ['diam', 'lari', 'senang', 'tidur', 'bingung', 'fokus'];

function plastic(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0, ...opts });
}
function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function block(w, h, d, mat, r = 0.08) {
  return mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, Math.min(w, h, d) / 2.05)), mat);
}
function ball(r, mat, sx = 1, sy = 1, sz = 1) {
  const m = mesh(new THREE.SphereGeometry(r, 28, 20), mat);
  m.scale.set(sx, sy, sz);
  return m;
}
// Telinga segitiga: prisma tipis, ujung ke atas, nempel kepala.
function ear(mat, innerMat) {
  const tri = new THREE.Shape();
  tri.moveTo(-0.34, 0); tri.lineTo(0.34, 0); tri.lineTo(0, 0.68); tri.closePath();
  const g = new THREE.Group();
  const outer = mesh(new THREE.ExtrudeGeometry(tri,
    { depth: 0.20, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 }), mat, 0, 0, -0.10);
  g.add(outer);
  const innerTri = new THREE.Shape();
  innerTri.moveTo(-0.19, 0.10); innerTri.lineTo(0.19, 0.10); innerTri.lineTo(0, 0.48); innerTri.closePath();
  const inner = mesh(new THREE.ExtrudeGeometry(innerTri,
    { depth: 0.05, bevelEnabled: false }), innerMat, 0, 0, 0.13);
  g.add(inner);
  return g;
}

export function makeCat(presetInput) {
  const preset = resolvePreset(presetInput);
  const fur = plastic(preset.skin || '#f2762e');
  const furDark = plastic(preset.hair || '#d95f1e');
  const cream = plastic('#fff1dc');
  const pink = plastic('#ff9db4');
  const dark = plastic('#1c1c22', { roughness: 0.35 });

  const group = new THREE.Group();
  const body = new THREE.Group(); // semua isi; pose menggeser/memutar ini
  group.add(body);

  // ---- badan duduk: haunches lebar di bawah, dada tegak ----
  const hips = ball(0.78, fur, 1.08, 0.78, 0.95); hips.position.set(0, 0.58, -0.08); body.add(hips);
  const torso = block(1.18, 1.25, 0.95, fur, 0.30); torso.position.set(0, 1.12, 0.02); body.add(torso);
  const chest = ball(0.55, cream, 0.82, 1.05, 0.42); chest.position.set(0, 1.08, 0.42); body.add(chest);
  // garis punggung/kepala kucing oranye (terbaca kucing, bukan boneka polos)
  for (const [x, y, z, rz] of [[-0.30, 1.62, -0.30, 0.25], [0.30, 1.62, -0.30, -0.25], [0, 1.70, -0.38, 0]]) {
    const stripe = block(0.16, 0.42, 0.10, furDark, 0.04);
    stripe.position.set(x, y, z); stripe.rotation.z = rz; body.add(stripe);
  }

  // ---- kaki depan: sendi bahu supaya bisa menunjuk / menggantung ----
  function frontLeg(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.42, 1.28, 0.34);
    const leg = block(0.34, 1.05, 0.38, fur, 0.14); leg.position.y = -0.46; shoulder.add(leg);
    const paw = ball(0.24, cream, 1.05, 0.62, 1.25); paw.position.set(0, -0.98, 0.10); shoulder.add(paw);
    for (const tx of [-0.10, 0.10]) { // garis jari kaki
      const toe = block(0.035, 0.10, 0.16, furDark, 0.015);
      toe.position.set(tx, -0.92, 0.36); shoulder.add(toe);
    }
    body.add(shoulder);
    return shoulder;
  }
  const legL = frontLeg(-1), legR = frontLeg(1);
  // kaki belakang: paha samping + telapak depan
  const hindPaws = [];
  for (const s of [-1, 1]) {
    const thigh = ball(0.46, fur, 0.72, 1.0, 1.15); thigh.position.set(s * 0.72, 0.52, 0.10); body.add(thigh);
    const paw = ball(0.27, cream, 1.0, 0.55, 1.45); paw.position.set(s * 0.66, 0.16, 0.52); body.add(paw);
    hindPaws.push(paw);
  }

  // ---- ekor melengkung: segmen berantai, pangkal sendi goyang ----
  const tailBase = new THREE.Group();
  tailBase.position.set(0.55, 0.42, -0.62);
  body.add(tailBase);
  const tailSegs = [];
  let parent = tailBase;
  const tailCurve = [[0.34, 0.10, -0.10], [0.30, 0.28, -0.06], [0.16, 0.40, 0.02],
    [-0.02, 0.44, 0.08], [-0.18, 0.38, 0.10]];
  tailCurve.forEach(([x, y, z], i) => {
    const seg = new THREE.Group();
    seg.position.set(x, y, z);
    const r = 0.245 - i * 0.016;
    const ballSeg = ball(r, i >= 3 ? cream : fur, 1, 1.5, 1);
    ballSeg.position.y = 0.14;
    seg.add(ballSeg);
    if (i === 1 || i === 3) { // cincin garis ekor
      const ring = mesh(new THREE.TorusGeometry(r * 0.98, 0.045, 8, 20), furDark, 0, 0.14, 0);
      ring.rotation.x = Math.PI / 2 - 0.4; seg.add(ring);
    }
    parent.add(seg);
    tailSegs.push(seg);
    parent = seg;
  });

  // ---- kepala besar + telinga segitiga ----
  const head = new THREE.Group();
  head.position.set(0, 2.02, 0.10);
  body.add(head);
  const skull = block(1.52, 1.18, 1.18, fur, 0.38); head.add(skull);
  const muzzle = ball(0.52, cream, 1.12, 0.72, 0.62); muzzle.position.set(0, -0.28, 0.52); head.add(muzzle);
  for (const s of [-1, 1]) {
    const e = ear(fur, pink);
    e.position.set(s * 0.52, 0.48, -0.05);
    e.rotation.z = -s * 0.16;
    head.add(e);
    // garis dahi
    const stripe = block(0.11, 0.34, 0.08, furDark, 0.03);
    stripe.position.set(s * 0.24, 0.44, 0.56); stripe.rotation.z = s * 0.18; head.add(stripe);
  }
  const nose = ball(0.13, pink, 1.25, 0.75, 0.7); nose.position.set(0, -0.10, 0.88); head.add(nose);
  // kumis
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    const whisker = mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.72, 6),
      plastic('#ffffff', { roughness: 0.6 }), s * 0.72, -0.16 - i * 0.10, 0.72);
    whisker.rotation.z = Math.PI / 2 + s * (0.10 + i * 0.13);
    whisker.rotation.y = -s * 0.35;
    head.add(whisker);
  }
  // mata besar + alis
  const eyes = [], brows = [], lids = [];
  for (const s of [-1, 1]) {
    const white = ball(0.21, plastic('#ffffff', { roughness: 0.25 }), 1, 1.18, 0.55);
    white.position.set(s * 0.36, 0.14, 0.56); head.add(white);
    const pupil = ball(0.105, dark, 0.72, 1.25, 0.5);
    pupil.position.set(s * 0.36, 0.14, 0.68); head.add(pupil);
    const glint = ball(0.045, plastic('#ffffff', { roughness: 0.2 }), 1, 1, 0.5);
    glint.position.set(s * 0.36 - 0.05, 0.24, 0.75); head.add(glint);
    const lid = ball(0.23, fur, 1.05, 0.55, 0.55); // kelopak tidur, skala y diatur ekspresi
    lid.position.set(s * 0.36, 0.30, 0.58); lid.scale.y = 0.01; head.add(lid);
    const brow = block(0.34, 0.07, 0.06, furDark, 0.03);
    brow.position.set(s * 0.36, 0.46, 0.60); head.add(brow);
    eyes.push({ white, pupil, glint }); brows.push(brow); lids.push(lid);
  }
  // ---- mulut besar bergerak: rongga gelap + lidah + rahang bawah ----
  const mouthCavity = ball(0.30, plastic('#5e1220', { roughness: 0.6 }), 1.15, 1, 0.45);
  mouthCavity.position.set(0, -0.42, 0.80); mouthCavity.scale.y = 0.08; head.add(mouthCavity);
  const tongue = ball(0.19, plastic('#ff7d9c', { roughness: 0.55 }), 1.15, 0.5, 0.6);
  tongue.position.set(0, -0.50, 0.86); tongue.scale.y = 0.05; head.add(tongue);
  const jaw = new THREE.Group();
  jaw.position.set(0, -0.34, 0.42);
  const chin = ball(0.40, cream, 1.05, 0.55, 0.75); chin.position.set(0, -0.16, 0.28); jaw.add(chin);
  head.add(jaw);
  // garis mulut tertutup (ω kecil kucing) di atas rahang
  const mouthLine = mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 24, Math.PI * 0.8), dark, 0, -0.26, 0.90);
  mouthLine.rotation.z = Math.PI * 1.1; head.add(mouthLine);

  group.userData = {
    preset: 'kucing-bu-rum', label: 'Kucing Bu Rum (preset studio)',
    height: 2.85, seatY: 0,
    contacts: { bawah: [0, 0, 0], diangkat: [0, 1.0, 0], kepala: [0, 2.02, 0.10] },
  };
  group.scale.setScalar(preset.scale || 1);

  const state = { pose: 'duduk-tegak', expression: preset.expression || 'diam', mouth: 0 };
  function setMouth(open) {
    const k = THREE.MathUtils.clamp(open, 0, 1);
    state.mouth = k;
    mouthCavity.scale.set(1.15, 0.08 + k * 1.05, 0.45);
    mouthCavity.position.y = -0.42 - k * 0.10;
    tongue.scale.set(1.15, 0.05 + k * 0.55, 0.6);
    tongue.position.y = -0.50 - k * 0.20;
    jaw.rotation.x = k * 0.62;           // rahang turun = mulut terbuka besar
    mouthLine.visible = k < 0.25;
  }
  function setExpression(name) {
    state.expression = CAT_EXPRESSIONS.includes(name) ? name : 'diam';
    const e = state.expression;
    const lidY = e === 'tidur' ? 1.15 : e === 'senang' ? 0.55 : 0.01;
    lids.forEach(l => { l.scale.y = lidY; });
    eyes.forEach(({ white, pupil }) => {
      const s = e === 'lari' ? 1.22 : e === 'fokus' ? 0.88 : 1;
      white.scale.set(s, 1.18 * s, 0.55);
      pupil.scale.set(0.72 * s, 1.25 * s, 0.5);
    });
    brows[0].rotation.z = e === 'bingung' ? 0.45 : e === 'fokus' ? -0.35 : e === 'lari' ? 0.22 : 0.08;
    brows[1].rotation.z = e === 'bingung' ? -0.10 : e === 'fokus' ? 0.35 : e === 'lari' ? -0.22 : -0.08;
    brows.forEach(b => { b.position.y = e === 'lari' ? 0.54 : 0.46; });
    if (e === 'lari') setMouth(1);
    else if (e === 'senang') setMouth(0.35);
    else if (e === 'tidur') setMouth(0.12);
    else setMouth(0);
  }
  function applyPose(pose, t = 0) {
    const name = typeof pose === 'string' ? pose : (pose?.catPose || 'duduk-tegak');
    state.pose = CAT_POSES.includes(name) ? name : 'duduk-tegak';
    // reset
    body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); body.scale.set(1, 1, 1);
    head.position.set(0, 2.02, 0.10); head.rotation.set(0, 0, 0);
    legL.rotation.set(0, 0, 0.05); legR.rotation.set(0, 0, -0.05);
    tailBase.rotation.set(0, 0, 0);
    tailBase.position.set(0.55, 0.42, -0.62);
    if (state.pose === 'menunjuk') {
      legR.rotation.z = 1.52;             // kaki depan kanan terangkat menunjuk ke samping
      legR.rotation.x = -0.30;
      head.rotation.y = 0.38; head.rotation.x = 0.08; // kepala ikut menoleh arah tunjuk
      body.rotation.x = 0.04;
    } else if (state.pose === 'meringkuk-tidur') {
      body.scale.set(1.08, 0.78, 1.02);   // badan merosot meringkuk di permukaan
      body.position.y = 0.02;
      head.position.set(0.26, 1.95, 0.38);
      head.rotation.set(0.30, 0.26, 0.16);
      legL.rotation.x = -0.50; legR.rotation.x = -0.62; // kaki depan terlipat ke depan
      tailBase.position.set(0.72, 0.30, 0.45);
      tailBase.rotation.y = 2.3;          // ekor melingkari depan badan
      setExpression('tidur');
    } else if (state.pose === 'diangkat') {
      body.scale.set(0.94, 1.10, 0.94);   // badan memanjang, kaki menggantung
      head.position.y = 2.10;
      legL.rotation.x = 0.35; legR.rotation.x = 0.50;   // kaki depan menggantung lemas
      legL.rotation.z = 0.22; legR.rotation.z = -0.22;
      tailBase.rotation.x = 0.55;         // ekor jatuh ke bawah
    }
    api.update(t);
  }
  const api = {
    group, preset,
    get expression() { return state.expression; },
    get pose() { return state.pose; },
    setExpression, setMouth, applyPose,
    setExpressionChain() { return []; },
    transitionToExpression() { return []; },
    updateExpression() { return null; },
    update(t = 0, opts = {}) {
      // ekor goyang berantai + napas; deterministik dari t
      const wag = state.pose === 'meringkuk-tidur' ? 0.10 : 0.30;
      tailSegs.forEach((seg, i) => {
        seg.rotation.z = Math.sin(t * 2.6 - i * 0.85) * wag * (0.22 + i * 0.13);
        seg.rotation.x = Math.cos(t * 2.1 - i * 0.7) * 0.08;
      });
      const breath = 1 + Math.sin(t * Math.PI * 2 / 2.6) * 0.015;
      torso.scale.set(breath, 1, breath);
      if (opts.mouth !== undefined) setMouth(opts.mouth);
    },
  };
  setExpression(state.expression);
  applyPose(preset.pose && CAT_POSES.includes(preset.pose) ? preset.pose : 'duduk-tegak', 0.6);
  return api;
}
