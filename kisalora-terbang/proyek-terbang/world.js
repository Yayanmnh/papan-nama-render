// world.js "Semua Bisa Terbang, Kecuali Mbut": kampung memanjang z, warga terbang di atas jalan,
// zona beda tiap adegan: rumah, warung, jemuran, awan, menara, lapangan, mangga, malam.
import * as THREE from './lib/three.module.js';
import { alat, muatTekstur } from './world-tools.js';
import { kampung, perabotJalan, latarDepan } from './world-sets.js';
export { muatTekstur };
export function bangun(scene) {
  const A = alat(scene);
  kampung(A); perabotJalan(A); latarDepan(A);
  papanWarung(A); musholla(A); menara(A); papanUmum(A); pohonMangga(A);
  jemuran(A); awan(A); tangga(A); sayapKardus(A); balon(A); ketapel(A);
  kasurTumpuk(A); rumahMelayang(A); tanahNaik(A); gelombang(A);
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
  jendela(g, -1.8, 1.85, 0.17, 1.0, 1.25); jendela(g, 1.8, 1.85, 0.17, 1.0, 1.25);
  gab(g);
  const s = papan('MUSHOLLA', 1024, 220, '#1f5e46', '#fff3d6', 112);
  add(pl(2.2, 0.47), s, 0, 2.58, 0.38, g);
}
/** Menara pengumuman kampung: tiang tinggi, kabin, toa, atap kerucut. Kucing tidur di kabin. */
function menara(A) {
  const { S, add, bx, cy, sp, gab, pr, PI } = A, g = pr('menara');
  for (const [x, z] of [[-0.55,-0.55],[0.55,-0.55],[-0.55,0.55],[0.55,0.55]])
    add(cy(0.07, 0.09, 4.4, 10), S('kayu', '#6e4526', 0.85), x, 2.2, z, g);
  for (const y of [1.1, 2.2, 3.3]) add(bx(1.35, 0.09, 1.35, 1.2), S('kayu', '#8a5a34', 0.85), 0, y, 0, g);
  add(bx(1.7, 0.14, 1.7, 1.2), S('papan', '#a8763e', 0.85), 0, 4.45, 0, g);
  for (const s of [-1, 1]) {
    add(bx(1.7, 0.07, 0.07, 1), S('kayu', '#6e4526', 0.85), 0, 5.05, s * 0.8, g);
    add(bx(0.07, 0.07, 1.7, 1), S('kayu', '#6e4526', 0.85), s * 0.8, 5.05, 0, g);
    for (const t of [-0.8, 0, 0.8]) add(cy(0.035, 0.035, 0.62, 8), S('kayu', '#6e4526', 0.85), t, 4.75, s * 0.8, g);
  }
  add(cy(0.02, 1.35, 1.0, 4), S('genteng', '#c94f3d', 0.9), 0, 5.85, 0, g, [0, PI/4, 0]);
  add(cy(0.03, 0.03, 0.7, 8), S('', '#ffd23a', 0.3, { m: 0.8 }), 0, 6.6, 0, g);
  add(sp(0.1, 12), S('', '#ffd23a', 0.3, { m: 0.8 }), 0, 6.95, 0, g);
  // toa pengumuman menghadap jalan (+z)
  add(cy(0.34, 0.1, 0.62, 18), S('', '#e8e2d2', 0.5), 0.45, 4.15, 0.95, g, [PI/2.4, 0, 0]);
  add(cy(0.34, 0.1, 0.62, 18), S('', '#c9342c', 0.5), -0.45, 4.15, 0.95, g, [PI/2.4, 0, 0]);
  gab(g);
}
function papanUmum(A) {
  const { S, add, bx, cy, gab, papan, pl, pr } = A, g = pr('papanUmum');
  for (const s of [-1, 1]) add(cy(0.06, 0.07, 3.2, 10), S('kayu', '#6e4526', 0.85), s * 1.35, 1.6, 0, g);
  add(bx(3.3, 1.25, 0.09, 1.2, 0.02), S('kayu', '#7a2a1c', 0.85), 0, 2.85, 0, g);
  gab(g);
  const s = papan('BESOK KOTA PINDAH KE LANGIT', 1400, 340, '#ffd92e', '#7a2a1c', 92);
  add(pl(3.15, 0.77), s, 0, 2.95, 0.06, g);
  const s2 = papan('YANG TIDAK BISA TERBANG DITINGGAL', 1400, 200, '#ffffff', '#7a2a1c', 74);
  add(pl(3.15, 0.45), s2, 0, 2.42, 0.06, g);
}
function pohonMangga(A) {
  const { S, add, cy, sp, gab, pr } = A, g = pr('pohonMangga');
  add(cy(0.22, 0.34, 2.6, 12), S('kayu', '#5e3d24', 0.9), 0, 1.3, 0, g);
  for (const [x,y,z,r] of [[0,3.6,0,1.55],[-1.1,3.1,0.3,1.05],[1.15,3.2,-0.2,1.1],[0.3,4.3,-0.4,1.0],[-0.5,4.15,0.55,0.9]])
    add(sp(r, 18), S('', '#3f7d3a', 0.95), x, y, z, g).scale.y = 0.82;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4, r = 1.15 + (i % 3) * 0.3;
    add(sp(0.13, 10), S('', i % 2 ? '#f2b23a' : '#e8913a', 0.6), Math.cos(a)*r, 3.0 + (i % 4) * 0.42, Math.sin(a)*r*0.8, g).scale.y = 1.25;
  }
  gab(g);
}
function jemuran(A) {
  const { S, add, bx, cy, gab, pr } = A, g = pr('jemuran');
  for (const s of [-1, 1]) add(cy(0.04, 0.05, 2.6, 8), S('kayu', '#6e4526', 0.85), s * 1.7, 1.3, 0, g);
  add(cy(0.015, 0.015, 3.4, 6), S('', '#3a3348', 0.6), 0, 2.55, 0, g, [0, 0, Math.PI/2]);
  const warna = ['#e85d75', '#3f9e6e', '#f2b23a', '#6f8fe0', '#f7f4ea'];
  warna.forEach((c, i) => add(bx(0.55, 0.8 - (i % 2) * 0.18, 0.03, 1.4), S('kain', c, 0.95), -1.35 + i * 0.68, 2.12, 0, g, [0.06, 0, (i % 2 ? 0.05 : -0.05)]));
  gab(g);
}
function awan(A) {
  const { S, add, sp, gab, pr } = A, g = pr('awan');
  const m = S('', '#ffffff', 1.0);
  for (const [x,y,z,r] of [[-2.6,0.3,-1,1.15],[-0.9,0.55,0.2,1.45],[0.9,0.5,-0.3,1.35],[2.6,0.25,0.4,1.05],[0,0.05,1.2,1.2],[-1.8,0.1,1.5,0.95],[1.9,0.15,1.4,1.0]]) {
    const q = add(sp(r, 18), m, x, y, z, g); q.scale.y = 0.52; q.castShadow = false;
  }
  gab(g);
}
function tangga(A) {
  const { S, add, bx, gab, pr } = A, g = pr('tangga');
  for (let i = 0; i < 5; i++) add(bx(1.15, 0.16, 0.42, 1.3), S('beton', '#b8ab96', 0.95), 0, 0.1 + i * 0.19, -i * 0.4, g);
  gab(g);
}
function sayapKardus(A) {
  const { S, add, bx, gab, pr } = A, g = pr('sayapKardus');
  for (const s of [-1, 1]) {
    add(bx(1.55, 0.95, 0.05, 1.5), S('kardus', '#c49a62', 0.95), s * 0.85, 0, 0, g, [0, s * 0.32, s * 0.16]);
    add(bx(1.5, 0.1, 0.06, 1.2), S('kardus', '#a87f4c', 0.95), s * 0.85, 0.3, 0.03, g, [0, s * 0.32, s * 0.16]);
  }
  gab(g);
}
function balon(A) {
  const { S, add, sp, cy, gab, pr } = A, g = pr('balon');
  const warna = ['#e85d75','#f2b23a','#3f9e6e','#6f8fe0','#c94f6d','#2fbf9f','#ef7f5a','#8a6fc9'];
  for (let i = 0; i < 24; i++) {
    const a = i * 2.399, r = 0.35 + (i % 5) * 0.22, x = Math.cos(a) * r, z = Math.sin(a) * r * 0.7;
    const y = 1.5 + (i % 4) * 0.34;
    const q = add(sp(0.3, 16), S('', warna[i % warna.length], 0.35), x, y, z, g); q.scale.y = 1.18;
    add(cy(0.006, 0.006, y, 4), S('', '#5a4a3a', 0.8), x * 0.55, y / 2, z * 0.55, g, [z * 0.3, 0, -x * 0.3]);
  }
  gab(g);
}
function ketapel(A) {
  const { S, add, cy, bx, gab, pr } = A, g = pr('ketapel');
  for (const s of [-1, 1]) add(cy(0.09, 0.13, 2.5, 10), S('kayu', '#5e3d24', 0.9), s * 0.85, 1.25, 0, g, [0, 0, s * 0.22]);
  add(cy(0.035, 0.035, 1.85, 8), S('', '#8a2f2a', 0.7), 0, 2.32, 0.28, g, [0.5, 0, Math.PI/2]);
  add(bx(0.62, 0.1, 0.5, 1.3), S('kain', '#7a4a2e', 0.95), 0, 1.72, 0.62, g, [0.5, 0, 0]);
  gab(g);
}
function kasurTumpuk(A) {
  const { S, add, bx, gab, pr } = A, g = pr('kasurTumpuk');
  const warna = ['#6f8fe0', '#e85d75', '#3f9e6e', '#f2b23a'];
  warna.forEach((c, i) => add(bx(1.9 - i * 0.12, 0.24, 1.25, 1.6, 0.05), S('kain', c, 0.98), (i % 2 ? 0.07 : -0.07), 0.13 + i * 0.25, 0, g, [0, (i % 2 ? 0.06 : -0.05), 0]));
  gab(g);
}
function rumahMelayang(A) {
  const { S, add, bx, cy, gab, pr } = A, g = pr('rumahMelayang');
  const dinding = ['#e8d9b8', '#d9e4ec', '#ecd2c2'];
  dinding.forEach((c, i) => {
    const x = (i - 1) * 3.1, y = (i % 2) * 0.55;
    add(bx(2.3, 1.7, 1.9, 2), S('plester', c, 0.92), x, y + 0.85, 0, g);
    for (const s of [-1, 1]) add(bx(2.7, 0.1, 1.35, 1.6), S('genteng', '#a85a44', 0.9), x, y + 2.05, s * 0.52, g, [s * 0.62, 0, 0]);
    add(bx(0.55, 0.7, 0.06, 1.2), S('', '#ffd92e', 0.4, { m: 0.55 }), x - 0.5, y + 0.95, 0.98, g);
    add(bx(0.55, 0.7, 0.06, 1.2), S('', '#ffd92e', 0.4, { m: 0.55 }), x + 0.55, y + 0.95, 0.98, g);
    add(cy(0.5, 0.85, 0.8, 8), S('tanah', '#7a5c42', 1.0), x, y - 0.42, 0, g);
  });
  gab(g);
}
function tanahNaik(A) {
  const { S, add, bx, cy, gab, pr } = A, g = pr('tanahNaik');
  add(bx(7.5, 0.5, 9.5, 2.2), S('tanah', '#8a6a4c', 1.0), 0, -0.28, 0, g);
  add(cy(1.6, 0.25, 2.6, 9), S('tanah', '#6e5238', 1.0), 0, -1.85, 0, g);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    add(cy(0.12, 0.02, 1.1 + (i % 3) * 0.4, 7), S('tanah', '#7a5c42', 1.0), Math.cos(a) * 2.6, -1.0 - (i % 3) * 0.3, Math.sin(a) * 3.2, g);
  }
  gab(g);
}
function gelombang(A) {
  const { add, cy, gab, pr } = A, g = pr('gelombang');
  const m = new THREE.MeshBasicMaterial({ color: '#ffd92e', transparent: true, opacity: 0.4, depthWrite: false });
  for (const r of [0.9, 1.6, 2.4]) {
    const q = add(cy(r, r, 0.02, 40), m, 0, 0.03, 0, g);
    q.userData.ndSkip = true; q.castShadow = false; q.receiveShadow = false;
  }
  gab(g);
}
