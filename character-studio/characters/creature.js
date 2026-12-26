// creature.js — makhluk bersegmen (gurita/naga) sesuai pelajaran naga laut
// Threads: rakit dari bentuk sederhana (bola/kerucut/segmen), bentuk beres
// baru warna; kepala jalan duluan di jalur, badan/ekor menyusul jalur sama.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { resolvePreset } from './presets.js';

function plastic(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...opts });
}

export function makeCreature(presetInput) {
  const preset = resolvePreset(presetInput);
  const bodyMat = plastic(preset.skin);
  const bellyMat = plastic('#f2e3f7');
  const group = new THREE.Group();

  // kepala: blok membulat + moncong + tanduk kerucut + gigi
  const head = new THREE.Group();
  const skull = new THREE.Mesh(new RoundedBoxGeometry(1.7, 1.5, 1.7, 3, 0.34), bodyMat);
  skull.castShadow = true;
  head.add(skull);
  const snout = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.72, 0.85, 3, 0.24), bellyMat);
  snout.position.set(0, -0.34, 0.95);
  snout.castShadow = true;
  head.add(snout);
  for (const s of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 12), plastic('#f2b705'));
    horn.position.set(s * 0.58, 0.95, -0.25);
    horn.rotation.z = -s * 0.35;
    horn.castShadow = true;
    head.add(horn);
    const eyeW = new THREE.Mesh(new THREE.SphereGeometry(0.30, 18, 14), plastic('#ffffff'));
    eyeW.position.set(s * 0.48, 0.34, 0.78);
    head.add(eyeW);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), plastic('#1c1c22'));
    pupil.position.set(s * 0.48, 0.36, 1.04);
    head.add(pupil);
    const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 8), plastic('#ffffff'));
    tooth.position.set(s * 0.36, -0.72, 1.22);
    tooth.rotation.x = Math.PI;
    head.add(tooth);
  }
  group.add(head);

  // segmen badan mengecil ke ekor + sirip punggung
  const segments = [];
  const N = 9;
  for (let i = 0; i < N; i++) {
    const k = 1 - i / (N + 2);
    const seg = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.78 * k + 0.18, 20, 16), bodyMat);
    ball.scale.set(1, 0.92, 1.12);
    ball.castShadow = true;
    seg.add(ball);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.30 * k + 0.08, 0.62 * k + 0.15, 4), plastic(preset.shirt));
    fin.position.y = 0.72 * k + 0.22;
    fin.rotation.y = Math.PI / 4;
    fin.scale.z = 0.35;
    seg.add(fin);
    group.add(seg);
    segments.push(seg);
  }
  // tentakel/kaki kecil di segmen depan
  const tentacles = [];
  for (const s of [-1, 1]) {
    const t = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const part = new THREE.Mesh(new THREE.SphereGeometry(0.30 - i * 0.07, 14, 10), bodyMat);
      part.position.set(s * (0.25 + i * 0.34), -i * 0.34, 0.1 * i);
      part.castShadow = true;
      t.add(part);
    }
    group.add(t);
    tentacles.push(t);
  }

  // jalur kepala: kepala duluan, segmen menyusul titik jalur yang sama
  function pathPoint(u, out) {
    out.set(
      Math.sin(u * 1.7) * 2.6,
      2.5 + Math.sin(u * 2.6) * 0.55,
      Math.cos(u * 1.15) * 1.4,
    );
    return out;
  }
  const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  const api = {
    group, preset, expression: preset.expression,
    setExpression() { /* wajah makhluk tetap; ekspresi lewat pose kepala */ },
    setExpressionChain() { return []; }, // paritas API; makhluk tanpa wajah canvas
    transitionToExpression() { return []; },
    updateExpression() { return null; },
    applyPose(_pose, t = 0) { api.update(t); },
    update(t) {
      const u = t * 0.55;
      pathPoint(u, tmpA);
      pathPoint(u + 0.05, tmpB);
      head.position.copy(tmpA);
      head.lookAt(tmpB.x, tmpB.y, tmpB.z);
      segments.forEach((seg, i) => {
        pathPoint(u - (i + 1) * 0.16, tmpA);
        pathPoint(u - (i + 1) * 0.16 + 0.05, tmpB);
        seg.position.copy(tmpA);
        seg.lookAt(tmpB.x, tmpB.y, tmpB.z);
      });
      tentacles.forEach((tent, i) => {
        pathPoint(u - 0.10, tmpA);
        tent.position.set(tmpA.x + (i === 0 ? -0.7 : 0.7), tmpA.y - 0.55, tmpA.z);
        tent.rotation.z = Math.sin(t * 3 + i * 2) * 0.35;
      });
    },
  };
  api.update(0);
  return api;
}
