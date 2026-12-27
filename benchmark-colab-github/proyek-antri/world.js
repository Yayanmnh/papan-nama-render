// world.js "Antri yang Nggak Bergerak": gang kampung memanjang z, antrian ke arah -z, cermin besar di ujung (z -21).
import * as THREE from './lib/three.module.js';
import { alat, muatTekstur } from './world-tools.js';
import { kampung, perabotJalan, latarDepan } from './world-sets.js';
export { muatTekstur };
export function bangun(scene) {
  const A = alat(scene);
  kampung(A); perabotJalan(A); latarDepan(A);
  papanWarung(A); musholla(A); cerminBesar(A); bayanganPanjang(A); jamTiang(A);
  return A.selesai();
}
function papanWarung(A) {
  const { S, add, bx, cy, gab, papan, pl, pr } = A, g = pr('papanWarung');
  add(cy(0.045, 0.045, 2.5, 10), S('kayu', '#8a5a34', 0.85), 0, 1.25, 0, g);
  add(bx(1.9, 0.62, 0.07, 1, 0.02), S('kayu', '#a8763e', 0.85), 0, 2.02, 0, g);
  gab(g);
  const s = papan('WARUNG BU RUM', 1024, 300, '#ffd23a', '#7a2a1c', 102);
  add(pl(1.8, 0.53), s, 0, 2.02, 0.05, g);
}
function musholla(A) {
  const { S, add, bx, cy, sp, prof, gab, papan, pl, pr, jendela, PI } = A, g = pr('musholla');
  add(bx(5.2, 3.1, 0.26, 3, 0.02), S('plester', '#cfe4d8', 0.92), 0, 1.55, 0, g);
  add(bx(5.2, 0.5, 0.3, 2), S('beton', '#9fb8a8', 0.95), 0, 0.25, 0.02, g);
  add(prof([[-0.2, 3.1], [0.7, 3.1], [0.25, 3.95]], 5.5, 0, [], 3), S('plester', '#bcd8c6', 0.92), 0, 0, 0, g);
  for (const s of [-1, 1]) add(bx(5.9, 0.1, 1.6, 1.7), S('genteng', '#7fae9c', 0.9), 0, 3.52, 0.25 + s * 0.45, g, [s * 0.62, 0, 0]);
  add(cy(0.34, 0.42, 0.5, 18), S('plester', '#e8f2e8', 0.85), 0, 4.05, 0.25, g);
  add(sp(0.46, 20), S('', '#2f8f6e', 0.45), 0, 4.42, 0.25, g).scale.y = 1.25;
  add(cy(0.03, 0.03, 0.5, 8), S('', '#ffd23a', 0.3, { m: 0.8 }), 0, 5.15, 0.25, g);
  add(sp(0.09, 12), S('', '#ffd23a', 0.3, { m: 0.8 }), 0, 5.42, 0.25, g);
  add(bx(1.2, 2.3, 0.1, 1.4), S('kayu', '#e8f2e8', 0.8), 0, 1.37, 0.15, g);
  add(bx(1.0, 2.16, 0.1, 1.2), S('kayu', '#5e7a52', 0.75), 0, 1.3, 0.21, g);
  add(cy(0.5, 0.5, 0.1, 20), S('kayu', '#5e7a52', 0.75), 0, 2.38, 0.21, g, [PI / 2, 0, 0]);
  jendela(g, -1.8, 1.85, 0.17, 1.0, 1.25); jendela(g, 1.8, 1.85, 0.17, 1.0, 1.25);
  add(bx(4.8, 0.18, 1.7, 1.4, 0.02), S('paving', '#e2ecdc', 0.8), 0, 0.09, 1.05, g);
  gab(g);
  const s = papan('MUSHOLLA', 1024, 220, '#1f5e46', '#fff3d6', 112);
  add(pl(2.2, 0.47), s, 0, 2.58, 0.38, g);
}
/** Cermin raksasa berbingkai kayu gelap. Permukaan semi-tembus: pantulan = aktor duplikat di belakang bidang ini. */
function cerminBesar(A) {
  const { S, add, bx, cy, gab, pl, pr, PI } = A, g = pr('cerminBesar');
  const ky = S('kayu', '#5e3d24', 0.72), ky2 = S('kayu', '#7a5230', 0.75);
  for (const s of [-1, 1]) {
    add(bx(0.24, 3.9, 0.24, 1.2, 0.03), ky, s * 1.78, 1.95, 0, g);
    add(bx(0.5, 0.18, 0.9, 1, 0.03), ky2, s * 1.78, 0.09, 0.1, g); // kaki penyangga
    add(cy(0.13, 0.13, 0.16, 14), S('', '#c9a24a', 0.35, { m: 0.75 }), s * 1.78, 4.02, 0, g);
  }
  add(bx(3.85, 0.3, 0.26, 1.2, 0.03), ky, 0, 3.82, 0, g);
  add(bx(3.85, 0.26, 0.26, 1.2, 0.03), ky, 0, 0.28, 0, g);
  add(bx(3.5, 0.1, 0.1, 1), S('', '#c9a24a', 0.35, { m: 0.75 }), 0, 3.62, 0.1, g);
  add(bx(3.4, 3.4, 0.08, 1), S('', '#2e3d4a', 0.95), 0, 1.95, -3.1, g); // latar gelap dunia cermin
  gab(g);
  // permukaan cermin: pucat kebiruan, tembus sebagian supaya pantulan di belakang terbaca
  const kaca = new THREE.MeshStandardMaterial({ color: '#8fb6c4', roughness: 0.3, metalness: 0.15, transparent: true, opacity: 0.12, envMapIntensity: 0.5 });
  const m = add(pl(3.34, 3.3), kaca, 0, 2.02, -0.02, g);
  m.userData.ndSkip = true; m.castShadow = false;
  // kilau diagonal
  const kilau = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.035, depthWrite: false });
  for (const [x, w] of [[-0.85, 0.5], [0.15, 0.26]]) {
    const q = add(pl(w, 3.5), kilau, x, 2.02, 0.03, g, [0, 0, 0.42]);
    q.userData.ndSkip = true; q.castShadow = false;
  }
}
/** Bayangan panjang semua orang antri (strip gelap miring di tanah), CELAH di posisi Mbut (z -8). Dipakai shot 6A/6B/12A. */
function bayanganPanjang(A) {
  const { add, bx, gab, pr } = A, g = pr('bayanganPanjang');
  const m = new THREE.MeshBasicMaterial({ color: '#2c2438', transparent: true, opacity: 0.6, depthWrite: false });
  for (let i = 0; i < 15; i++) {
    const z = -8 - i * 0.92;
    if (i === 0) continue; // Mbut: tidak ada bayangan
    const q = add(bx(0.56, 0.012, 2.8), m, 0.15 + 0.95, 0.015, z + 0.55, g, [0, 0.62, 0]);
    q.userData.ndSkip = true; q.castShadow = false; q.receiveShadow = false;
  }
  gab(g);
}
/** Jam tiang kampung: jarum menunjukkan waktu berlalu lama. */
function jamTiang(A) {
  const { S, add, bx, cy, gab, pr, PI } = A, g = pr('jamTiang');
  add(cy(0.05, 0.07, 2.7, 12), S('kayu', '#6e4526', 0.8), 0, 1.35, 0, g);
  add(cy(0.46, 0.46, 0.09, 28), S('kayu', '#5e3d24', 0.75), 0, 2.85, 0, g, [PI / 2, 0, 0]);
  add(cy(0.39, 0.39, 0.1, 28), S('', '#fff6e0', 0.6), 0, 2.85, 0.01, g, [PI / 2, 0, 0]);
  gab(g);
  add(bx(0.035, 0.26, 0.02), S('', '#241a2e', 0.6), 0, 2.96, 0.07, g, [0, 0, -0.5]);
  add(bx(0.028, 0.34, 0.02), S('', '#c9342c', 0.6), 0.1, 2.8, 0.07, g, [0, 0, 1.9]);
}
