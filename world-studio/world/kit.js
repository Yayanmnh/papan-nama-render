// kit.js — primitif bersama world/prop. Material sama persis karakter
// (MeshPhysicalMaterial clearcoat+sheen, LEVEL MAX) supaya shading dunia
// dan karakter menyatu. Segmen dijaga rendah demi anggaran poly.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function mat(color, opts = {}) {
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, metalness: 0,
    clearcoat: 0.3, clearcoatRoughness: 0.6, sheen: 0.3,
    sheenColor: new THREE.Color('#ffffff'), ...opts });
}
export function flat(color, opts = {}) { // daun/batu: flat shading faceted
  return new THREE.MeshStandardMaterial({ color, roughness: 0.85,
    flatShading: true, ...opts });
}
export function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
  return m;
}
export const rbox = (w, h, d, material, x, y, z, r = 0.08) =>
  mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, Math.min(w, h, d) * 0.45)), material, x, y, z);
export const box = (w, h, d, material, x, y, z) =>
  mesh(new THREE.BoxGeometry(w, h, d), material, x, y, z);
export const cyl = (rt, rb, h, material, x, y, z, seg = 14) =>
  mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material, x, y, z);
export const ball = (r, material, x, y, z, sx = 1, sy = 1, sz = 1) => {
  const m = mesh(new THREE.SphereGeometry(r, 18, 14), material, x, y, z);
  m.scale.set(sx, sy, sz); return m;
};
export const cone = (r, h, material, x, y, z, seg = 12) =>
  mesh(new THREE.ConeGeometry(r, h, seg), material, x, y, z);

// Papan nama berlabel — teks canvas, terbaca sekilas (aturan benda jelas).
export function sign(text, w, h, bg, fg) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 160);
  g.strokeStyle = fg; g.lineWidth = 10; g.strokeRect(8, 8, 496, 144);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 74; g.font = `900 ${size}px system-ui, sans-serif`;
  while (g.measureText(text).width > 470 && size > 24) { size -= 6; g.font = `900 ${size}px system-ui, sans-serif`; }
  g.fillText(text, 256, 84);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = mesh(new THREE.BoxGeometry(w, h, 0.12),
    [mat(bg), mat(bg), mat(bg), mat(bg),
     new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), mat(bg)]);
  return m;
}

// Atap pelana (prisma segitiga) — bentuk atap jelas dari jauh.
export function gableRoof(w, h, d, material) {
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, h); shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
  geo.translate(0, 0, -d / 2);
  return mesh(geo, material);
}

// Hitung triangle terukur sebuah grup (anggaran poly kontrak).
export function countPolys(obj) {
  let tris = 0, meshes = 0;
  obj.traverse(o => {
    if (o.isMesh) {
      meshes++;
      const g = o.geometry;
      tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
    }
  });
  return { tris: Math.round(tris), meshes };
}
