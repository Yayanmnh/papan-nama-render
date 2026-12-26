// props.js — prop library modular. Tiap prop: bentuk tegas terbaca
// sekilas, warna dari palet tema, skala terhadap karakter 5,2 unit.
// Kelas anggaran: heroProp ≤6000 · prop ≤2500 triangle (lihat palette.js).
import * as THREE from 'three';
import { mat, flat, mesh, rbox, box, cyl, ball, cone, sign } from './kit.js';

const wood = c => mat(c || '#a9805a');
const darkMetal = () => mat('#3c4652', { roughness: 0.4, metalness: 0.35 });

// Gerobak gorengan (hero prop): etalase kaca, gorengan, roda, tenda, label.
export function gerobakGorengan(P, label = 'GORENGAN') {
  const g = new THREE.Group();
  g.add(rbox(4.6, 2.2, 2.4, mat('#2e8b7a'), 0, 2.1, 0));            // badan
  g.add(box(4.7, 0.18, 2.5, wood(), 0, 3.28, 0));                    // meja atas
  const glass = new THREE.MeshPhysicalMaterial({ color: '#dff4fb', transparent: true,
    opacity: 0.32, roughness: 0.08, clearcoat: 0.8 });
  const etalase = box(3.4, 1.7, 1.9, glass, -0.3, 4.25, 0); etalase.castShadow = false; g.add(etalase);
  g.add(box(3.5, 0.12, 2.0, darkMetal(), -0.3, 5.16, 0));           // tutup etalase
  for (let i = 0; i < 9; i++)                                        // gorengan emas
    g.add(ball(0.3, mat(i % 2 ? '#e8a13a' : '#d98a2b'),
      -1.7 + (i % 3) * 1.05, 3.75 + Math.floor(i / 3) * 0.45, -0.45 + (i % 2) * 0.8, 1, 0.75, 1));
  g.add(cyl(0.55, 0.55, 0.7, darkMetal(), 1.85, 3.75, 0.4));         // wajan/panci
  for (const sx of [-1.7, 1.7]) {                                    // roda besar
    const wheel = mesh(new THREE.TorusGeometry(0.85, 0.14, 10, 24), mat('#33302a'), sx, 0.85, 1.05);
    g.add(wheel);
    g.add(cyl(0.12, 0.12, 0.2, darkMetal(), sx, 0.85, 1.05)).children;
    g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  }
  for (const sx of [-2.1, 2.1]) g.add(cyl(0.07, 0.07, 3.4, wood('#7a5a38'), sx, 4.6, -1.0)); // tiang tenda
  const tenda = box(5.4, 0.14, 3.4, mat(P.awning[0]), 0, 6.35, 0.1); tenda.rotation.x = 0.1; g.add(tenda);
  const papan = sign(label, 3.6, 1.1, P.signBg, P.signText); papan.position.set(0, 5.75, 1.35); g.add(papan);
  const handle = cyl(0.06, 0.06, 1.8, wood('#7a5a38'), 2.9, 2.4, 0); handle.rotation.z = 1.1; g.add(handle);
  return g;
}

export function mejaKursi(P) {
  const g = new THREE.Group();
  g.add(box(2.6, 0.16, 1.7, wood(), 0, 2.15, 0));
  for (const [x, z] of [[-1.1, -0.65], [1.1, -0.65], [-1.1, 0.65], [1.1, 0.65]])
    g.add(cyl(0.08, 0.08, 2.1, wood('#7a5a38'), x, 1.05, z));
  for (const sx of [-2.1, 2.1]) {
    g.add(box(1.1, 0.14, 1.1, mat(P.accent[1]), sx, 1.35, 0));
    g.add(box(1.1, 1.5, 0.14, mat(P.accent[1]), sx + Math.sign(sx) * 0.5, 2.1, 0));
    for (const [dx, dz] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]])
      g.add(cyl(0.06, 0.06, 1.35, darkMetal(), sx + dx, 0.67, dz));
  }
  g.add(cyl(0.32, 0.26, 0.5, mat('#ffffff'), -0.6, 2.48, 0.2));     // gelas
  g.add(ball(0.42, mat('#e8a13a'), 0.55, 2.4, -0.15, 1, 0.6, 1));   // piring gorengan
  return g;
}

export function galon() {
  const g = new THREE.Group();
  const blue = new THREE.MeshPhysicalMaterial({ color: '#4db2e8', transparent: true,
    opacity: 0.75, roughness: 0.15, clearcoat: 0.6 });
  g.add(cyl(0.85, 0.95, 2.6, blue, 0, 1.3, 0, 18));
  g.add(cyl(0.34, 0.7, 0.7, blue, 0, 2.95, 0, 14));
  g.add(cyl(0.36, 0.36, 0.35, mat('#2e6fd8'), 0, 3.45, 0, 14));
  for (const y of [0.8, 1.7]) {
    const ring = mesh(new THREE.TorusGeometry(0.93, 0.06, 8, 24), blue, 0, y, 0);
    ring.rotation.x = Math.PI / 2; g.add(ring);
  }
  return g;
}

export function botol(color = '#2e8b7a') {
  const g = new THREE.Group();
  g.add(cyl(0.42, 0.46, 1.7, mat(color, { clearcoat: 0.7 }), 0, 0.85, 0, 14));
  g.add(cyl(0.16, 0.4, 0.6, mat(color, { clearcoat: 0.7 }), 0, 2.0, 0, 12));
  g.add(cyl(0.18, 0.18, 0.3, mat('#d94f3d'), 0, 2.42, 0, 12));
  g.add(cyl(0.47, 0.47, 0.7, mat('#fff6e0'), 0, 0.95, 0, 14));      // label
  return g;
}

export function tangga() {
  const g = new THREE.Group();
  for (const sx of [-0.75, 0.75]) {
    const rail = cyl(0.09, 0.09, 7.2, wood('#8a6a42'), sx, 3.4, 0);
    rail.rotation.x = 0.22; g.add(rail);
  }
  for (let i = 0; i < 7; i++)
    g.add(cyl(0.07, 0.07, 1.5, wood(), 0, 0.8 + i * 0.95, 0.75 - i * 0.21)).children,
    g.children[g.children.length - 1].rotation.z = Math.PI / 2;
  return g;
}

export function payung(P, color) {
  const g = new THREE.Group();
  g.add(cyl(0.07, 0.07, 5.6, wood('#7a5a38'), 0, 2.8, 0));
  const canopy = cone(3.1, 1.5, mat(color || P.awning[1]), 0, 6.1, 0, 10);
  g.add(canopy);
  g.add(ball(0.18, mat('#e8a13a'), 0, 6.95, 0));
  g.add(cyl(0.7, 0.9, 0.5, flat('#9a958c'), 0, 0.25, 0));           // pemberat
  return g;
}

export function kardus(label = 'FRAGILE') {
  const g = new THREE.Group();
  g.add(rbox(2.2, 1.8, 2.2, mat('#c9a06a'), 0, 0.9, 0));
  for (const s of [-1, 1]) {
    const flap = box(2.2, 0.08, 1.05, mat('#b98d55'), 0, 1.86, s * 0.55);
    flap.rotation.x = s * 0.18; g.add(flap);
  }
  const papan = sign(label, 1.7, 0.55, '#fff6e0', '#b5502f');
  papan.position.set(0, 0.95, 1.13); g.add(papan);
  return g;
}

export function papanNama(P, text, h = 7) {
  const g = new THREE.Group();
  g.add(cyl(0.11, 0.13, h, darkMetal(), 0, h / 2, 0));
  const papan = sign(text, 4.4, 1.4, P.signBg, P.signText);
  papan.position.set(0, h - 0.4, 0); g.add(papan);
  return g;
}

export function sepeda(P, color) {
  const g = new THREE.Group();
  const frame = mat(color || P.accent[3] || '#3a6fd8', { metalness: 0.2, roughness: 0.35 });
  for (const sx of [-1.9, 1.9]) {
    const w = mesh(new THREE.TorusGeometry(1.05, 0.09, 10, 28), mat('#33302a'), sx, 1.05, 0);
    g.add(w);
    for (let i = 0; i < 3; i++) {
      const spoke = cyl(0.025, 0.025, 2.0, darkMetal(), sx, 1.05, 0, 6);
      spoke.rotation.z = i * Math.PI / 3; g.add(spoke);
    }
  }
  const tube = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const t = cyl(0.07, 0.07, len, frame, (x1 + x2) / 2, (y1 + y2) / 2, 0, 8);
    t.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; g.add(t);
  };
  tube(-1.9, 1.05, -0.5, 2.9); tube(-0.5, 2.9, 1.35, 2.95); tube(1.35, 2.95, 0.1, 1.15);
  tube(0.1, 1.15, -0.5, 2.9); tube(0.1, 1.15, -1.9, 1.05); tube(1.35, 2.95, 1.9, 1.05);
  g.add(rbox(1.0, 0.18, 0.55, mat('#5d3a1f'), -0.65, 3.15, 0));      // sadel
  const bar = cyl(0.06, 0.06, 1.3, darkMetal(), 1.5, 3.45, 0, 8); bar.rotation.x = Math.PI / 2; g.add(bar);
  g.add(rbox(1.1, 0.8, 0.9, wood(), 2.35, 2.5, 0));                  // keranjang depan
  return g;
}

export function motor(P, color) {
  const g = new THREE.Group();
  const body = mat(color || P.accent[0], { clearcoat: 0.7, roughness: 0.3 });
  for (const sx of [-1.85, 1.85]) {
    const w = mesh(new THREE.TorusGeometry(0.95, 0.22, 12, 28), mat('#2b2b2b'), sx, 0.95, 0);
    g.add(w);
    const hub = cyl(0.42, 0.42, 0.24, mat('#cfd6dd', { metalness: 0.5, roughness: 0.3 }), sx, 0.95, 0, 16);
    hub.rotation.x = Math.PI / 2; g.add(hub);
  }
  g.add(rbox(3.1, 0.85, 0.95, body, -0.25, 1.95, 0, 0.3));           // bodi
  g.add(rbox(1.9, 0.42, 0.85, mat('#33302a'), -0.75, 2.62, 0, 0.18));// jok
  const shield = rbox(0.5, 2.3, 1.15, body, 1.55, 2.7, 0, 0.2); shield.rotation.z = -0.28; g.add(shield);
  const bar = cyl(0.07, 0.07, 1.7, darkMetal(), 1.35, 4.05, 0, 8); bar.rotation.x = Math.PI / 2; g.add(bar);
  for (const sz of [-0.85, 0.85]) g.add(ball(0.22, mat('#cfd6dd', { metalness: 0.4 }), 1.3, 4.55, sz, 1, 1.25, 0.4)); // spion
  g.add(ball(0.34, mat('#fff3c4', { emissive: '#ffdf8a', emissiveIntensity: 0.7 }), 1.95, 3.6, 0)); // lampu
  g.add(rbox(1.15, 1.0, 1.15, mat('#3c4652'), -2.15, 3.1, 0, 0.15)); // box belakang
  return g;
}

export function sumur(P) {
  const g = new THREE.Group();
  g.add(cyl(1.7, 1.85, 1.9, flat(P.wellStone), 0, 0.95, 0, 14));
  g.add(cyl(1.45, 1.45, 0.25, mat('#2e4a5a', { roughness: 0.15, clearcoat: 0.8 }), 0, 1.85, 0, 14)); // air
  for (const sx of [-1.55, 1.55]) g.add(cyl(0.11, 0.11, 4.6, wood('#7a5a38'), sx, 2.3, 0));
  const bar = cyl(0.11, 0.11, 3.4, wood(), 0, 4.35, 0); bar.rotation.z = Math.PI / 2; g.add(bar);
  g.add(cyl(0.03, 0.03, 1.7, mat('#5d4a33'), 0, 3.5, 0, 6));        // tali
  g.add(cyl(0.5, 0.38, 0.75, mat('#3a6fd8'), 0, 2.5, 0, 12));       // ember
  const roofL = box(4.3, 0.14, 2.3, mat(P.roofs[0]), 0, 5.35, -0.95); roofL.rotation.x = 0.55; g.add(roofL);
  const roofR = box(4.3, 0.14, 2.3, mat(P.roofs[0]), 0, 5.35, 0.95); roofR.rotation.x = -0.55; g.add(roofR);
  return g;
}

export const PROP_LIBRARY = {
  'gerobak-gorengan': { make: gerobakGorengan, klass: 'heroProp', label: 'Gerobak Gorengan' },
  'motor': { make: motor, klass: 'heroProp', label: 'Motor' },
  'sepeda': { make: sepeda, klass: 'prop', label: 'Sepeda' },
  'meja-kursi': { make: mejaKursi, klass: 'prop', label: 'Meja + Kursi Warung' },
  'payung': { make: payung, klass: 'prop', label: 'Payung Lapak' },
  'sumur': { make: sumur, klass: 'prop', label: 'Sumur' },
  'tangga': { make: () => tangga(), klass: 'prop', label: 'Tangga' },
  'galon': { make: () => galon(), klass: 'prop', label: 'Galon' },
  'botol': { make: () => botol(), klass: 'prop', label: 'Botol' },
  'kardus': { make: () => kardus(), klass: 'prop', label: 'Kardus' },
  'papan-nama': { make: (P) => papanNama(P, 'WARUNG BU RUM'), klass: 'prop', label: 'Papan Nama' },
};
