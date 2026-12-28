// world.js "Satu Hilang dari Foto — Part 1": interior rumah Sari, zona beda tiap adegan.
// Ruang tamu/foto malam biru gelap, dapur pagi hangat pucat, kamar Bima biru,
// kamar Ibu rose gelap, lorong pintu. Prop kunci: jam 03.06/03.07 terbaca, meja 3 piring
// + kursi Ayah kosong, kasur Bima ada/kosong rata, balik foto bertulisan, pintu bisa terbuka.
import * as THREE from './lib/three.module.js';
import { alat, muatTekstur } from './world-tools.js';
import { kampung, perabotJalan, latarDepan } from './world-sets.js';
export { muatTekstur };
export function bangun(scene) {
  const A = alat(scene);
  kampung(A); perabotJalan(A); latarDepan(A);
  ruangTamu(A); dapurPagi(A); mejaMakan(A); kamarBima(A);
  kasurAda(A); kasurKosong(A); lampuNyala(A); lampuMati(A);
  jamDigital(A, 'jam0305', '03.05'); jamDigital(A, 'jam0306', '03.06'); jamDigital(A, 'jam0307', '03.07');
  balikFoto(A); kamarIbu(A); lorongPintu(A); pintuDaun(A); kartuHitam(A); nakasCermin(A);
  return A.selesai();
}
/** Kerangka ruangan: dinding belakang z=-2.4, lantai, dinding kiri. Warna per adegan. */
function ruangan(A, g, dinding, lantai, aksen) {
  const { S, add, bx } = A;
  add(bx(7.6, 3.9, 0.18, 2), S('plester', dinding, 0.95), 0, 1.95, -2.4, g);
  add(bx(7.6, 0.5, 0.22, 1), S('plester', aksen, 0.95), 0, 0.25, -2.38, g);      // plint bawah
  add(bx(7.6, 0.14, 5.8, 2), S('papan', lantai, 0.9), 0, -0.07, 0.4, g);          // lantai kayu
  add(bx(0.18, 3.9, 5.8, 2), S('plester', dinding, 0.95), -3.7, 1.95, 0.4, g);   // dinding kiri
  add(bx(7.6, 0.16, 0.24, 1), S('kayu', aksen, 0.85), 0, 3.82, -2.36, g);        // lis atas
}
function jendelaMalam(A, g, x, y, w = 1.25, h = 1.6) {
  const { S, add, bx, sp, gab } = A;
  add(bx(w + 0.16, h + 0.16, 0.1, 1), S('kayu', '#5e3d24', 0.85), x, y, -2.28, g);
  add(bx(w, h, 0.06, 1), S('', '#16233e', 0.4, { m: 0.3 }), x, y, -2.26, g);
  add(sp(0.13, 14), S('', '#f4ead2', 0.5, { m: 0.6 }), x + w * 0.28, y + h * 0.3, -2.2, g).scale.z = 0.25; // bulan
  for (const [dx, dy] of [[-0.35, 0.5], [-0.1, 0.18], [0.38, -0.25], [-0.42, -0.4]])
    add(sp(0.022, 8), S('', '#ffffff', 0.5, { m: 0.8 }), x + dx * w, y + dy * h, -2.2, g).scale.z = 0.3;
  add(bx(0.05, h, 0.05, 1), S('kayu', '#5e3d24', 0.85), x, y, -2.2, g);
  add(bx(w, 0.05, 0.05, 1), S('kayu', '#5e3d24', 0.85), x, y, -2.2, g);
  for (const s of [-1, 1]) add(bx(0.3, h + 0.3, 0.08, 1.4), S('kain', '#3d4a6e', 0.95), x + s * (w / 2 + 0.12), y, -2.18, g);
  gab(g);
}
function ruangTamu(A) {
  const { S, add, bx, cy, sp, gab, pr } = A, g = pr('ruangTamu');
  ruangan(A, g, '#2e3a52', '#5e4630', '#232c40');
  jendelaMalam(A, g, -2.55, 2.15);
  // sofa panjang + bantal
  add(bx(2.5, 0.5, 0.95, 1.6, 0.06), S('kain', '#4a4460', 0.98), 0.55, 0.42, -1.55, g);
  add(bx(2.5, 0.85, 0.28, 1.6, 0.06), S('kain', '#554e6e', 0.98), 0.55, 0.95, -1.95, g);
  for (const s of [-1, 1]) add(bx(0.34, 0.72, 0.95, 1.6, 0.06), S('kain', '#4a4460', 0.98), 0.55 + s * 1.32, 0.62, -1.55, g);
  add(bx(0.5, 0.5, 0.16, 1.4, 0.05), S('kain', '#c94f6d', 0.98), -0.15, 0.82, -1.78, g, [0, 0, 0.16]);
  add(bx(0.5, 0.5, 0.16, 1.4, 0.05), S('kain', '#2f8f86', 0.98), 1.25, 0.82, -1.78, g, [0, 0, -0.12]);
  // karpet + meja kecil + cangkir
  add(bx(3.2, 0.035, 1.9, 1.2), S('kain', '#6e3a4a', 1.0), 0.4, 0.02, -0.35, g);
  add(bx(2.9, 0.04, 1.6, 1.2), S('kain', '#7d4656', 1.0), 0.4, 0.025, -0.35, g);
  add(bx(1.25, 0.09, 0.62, 1.2), S('kayu', '#7a5230', 0.85), 0.45, 0.46, -0.55, g);
  for (const [x, z] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]])
    add(cy(0.035, 0.035, 0.44, 8), S('kayu', '#5e3d24', 0.85), 0.45 + x, 0.22, -0.55 + z, g);
  add(cy(0.09, 0.07, 0.11, 14), S('', '#f4efe2', 0.5), 0.15, 0.56, -0.55, g);
  add(bx(0.42, 0.05, 0.3, 1), S('', '#2f6fb8', 0.8), 0.78, 0.53, -0.5, g, [0, 0.4, 0]); // buku
  // lampu meja kuning (satu-satunya hangat di ruang biru)
  add(cy(0.05, 0.09, 0.62, 10), S('', '#3a3348', 0.6), 2.45, 0.31, -1.7, g);
  add(cy(0.2, 0.3, 0.42, 16), S('', '#ffd98a', 0.6, { m: 0.55 }), 2.45, 0.82, -1.7, g);
  add(bx(0.62, 0.5, 0.5, 1.2), S('kayu', '#6e4526', 0.85), 2.45, 0.25, -1.7, g);
  // rak buku kanan + tanaman kiri
  add(bx(0.95, 2.1, 0.34, 1.2), S('kayu', '#5e3d24', 0.88), 3.05, 1.05, -2.05, g);
  const warnaBuku = ['#c94f3d', '#2f6fb8', '#3f9e6e', '#f2b23a', '#7a4a9e', '#e85d75'];
  for (let rak = 0; rak < 3; rak++) for (let i = 0; i < 5; i++)
    add(bx(0.11, 0.42 - (i % 3) * 0.05, 0.24, 1), S('', warnaBuku[(rak * 5 + i) % 6], 0.85),
        2.72 + i * 0.16, 0.62 + rak * 0.62, -1.92, g, [0, 0, i === 4 ? 0.14 : 0]);
  add(cy(0.24, 0.17, 0.4, 14), S('', '#a85a44', 0.9), -2.9, 0.2, -1.5, g);
  for (let i = 0; i < 6; i++) { const a = i * 1.05;
    add(sp(0.3, 12), S('', '#2f6e4a', 0.95), -2.9 + Math.cos(a) * 0.24, 0.78 + (i % 3) * 0.16, -1.5 + Math.sin(a) * 0.2, g).scale.y = 1.3; }
  gab(g);
}
function dapurPagi(A) {
  const { S, add, bx, cy, gab, papan, pl, pr } = A, g = pr('dapurPagi');
  ruangan(A, g, '#e3d3ae', '#a87f52', '#cbb894');
  // jendela pagi besar terang pucat + tirai krem
  add(bx(1.9, 1.9, 0.1, 1), S('kayu', '#8a5f36', 0.85), -2.2, 2.2, -2.28, g);
  add(bx(1.72, 1.72, 0.06, 1), S('', '#fff0c8', 0.35, { m: 0.7 }), -2.2, 2.2, -2.26, g);
  add(bx(0.06, 1.72, 0.05, 1), S('kayu', '#8a5f36', 0.85), -2.2, 2.2, -2.2, g);
  add(bx(1.72, 0.06, 0.05, 1), S('kayu', '#8a5f36', 0.85), -2.2, 2.2, -2.2, g);
  for (const s of [-1, 1]) add(bx(0.42, 2.1, 0.08, 1.4), S('kain', '#f4ead2', 0.95), -2.2 + s * 1.08, 2.15, -2.16, g);
  // kulkas + magnet + kalender
  add(bx(0.95, 2.05, 0.72, 1.4, 0.03), S('', '#cfd8dc', 0.45), 2.85, 1.03, -1.95, g);
  add(bx(0.95, 0.05, 0.74, 1), S('', '#9fb2ba', 0.5), 2.85, 1.42, -1.95, g);
  for (const [x, y, c] of [[2.6, 1.75, '#e85d75'], [2.85, 1.62, '#f2b23a'], [3.05, 1.8, '#3f9e6e'], [2.7, 1.15, '#2f6fb8']])
    add(cy(0.045, 0.045, 0.03, 12), S('', c, 0.5), x, y, -1.56, g, [Math.PI / 2, 0, 0]);
  gab(g);
  const kal = papan('2027', 512, 320, '#7a2a1c', '#fff8e8', 150);
  add(pl(0.52, 0.33), kal, 2.85, 1.05, -1.57, g);
  // meja dapur + kompor + ketel + rak piring
  add(bx(2.0, 0.92, 0.66, 1.3), S('kayu', '#9a7a52', 0.88), 0.9, 0.46, -2.0, g);
  add(bx(2.1, 0.07, 0.74, 1.1), S('', '#e8e2d2', 0.6), 0.9, 0.96, -2.0, g);
  add(cy(0.17, 0.19, 0.24, 16), S('', '#8a94a2', 0.35, { m: 0.7 }), 0.35, 1.12, -2.05, g); // ketel/panci
  add(cy(0.05, 0.05, 0.1, 10), S('', '#3a3348', 0.6), 0.35, 1.29, -2.05, g);
  for (let i = 0; i < 4; i++) add(cy(0.16, 0.16, 0.025, 18), S('', '#f7f4ea', 0.45), 1.35, 1.02 + i * 0.035, -2.1, g); // tumpukan piring
  add(bx(1.7, 0.07, 0.34, 1.1), S('kayu', '#8a5f36', 0.85), 0.9, 2.55, -2.18, g);
  for (let i = 0; i < 5; i++) add(cy(0.07, 0.055, 0.13, 12), S('', ['#e85d75', '#f2b23a', '#3f9e6e', '#2f6fb8', '#f4efe2'][i], 0.5), 0.3 + i * 0.3, 2.65, -2.18, g);
  gab(g);
}
function kursi(A, g, x, z, ry, warna = '#7a5230') {
  const { S, add, bx, cy } = A;
  const c = Math.cos(ry), s = Math.sin(ry), L = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  let [px, pz] = L(0, 0); add(bx(0.52, 0.07, 0.5, 1.2), S('kayu', warna, 0.88), px, 0.48, pz, g, [0, ry, 0]);
  [px, pz] = L(0, -0.24); add(bx(0.52, 0.62, 0.06, 1.2), S('kayu', warna, 0.88), px, 0.82, pz, g, [0, ry, 0]);
  [px, pz] = L(0, -0.24); add(bx(0.44, 0.1, 0.05, 1), S('kayu', '#5e3d24', 0.88), px, 0.98, pz, g, [0, ry, 0]);
  for (const [dx, dz] of [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]]) {
    [px, pz] = L(dx, dz); add(cy(0.03, 0.03, 0.48, 8), S('kayu', '#5e3d24', 0.88), px, 0.24, pz, g);
  }
}
function mejaMakan(A) {
  const { S, add, bx, cy, gab, pr } = A, g = pr('mejaMakan');
  // meja + taplak kotak-kotak sederhana
  add(bx(2.3, 0.09, 1.25, 1.2), S('kayu', '#8a5f36', 0.85), 0, 0.76, 0, g);
  add(bx(2.44, 0.05, 1.39, 1.2), S('kain', '#f4ead2', 0.98), 0, 0.82, 0, g);
  for (const s of [-1, 1]) add(bx(2.44, 0.3, 0.04, 1), S('kain', '#e8dcc2', 0.98), 0, 0.66, s * 0.68, g);
  for (const [x, z] of [[-1.02, -0.5], [1.02, -0.5], [-1.02, 0.5], [1.02, 0.5]])
    add(cy(0.045, 0.045, 0.76, 10), S('kayu', '#5e3d24', 0.88), x, 0.38, z, g);
  // TIGA piring saja: Ibu, Sari, Bima. Sisi Ayah (kanan jauh) kosong tanpa piring.
  const piring = (x, z) => {
    add(cy(0.21, 0.15, 0.035, 22), S('', '#ffffff', 0.35), x, 0.865, z, g);
    add(cy(0.15, 0.12, 0.03, 20), S('', '#f7ead0', 0.5), x, 0.885, z, g);           // nasi
    add(cy(0.07, 0.07, 0.035, 14), S('', '#e8b04a', 0.6), x + 0.05, 0.9, z + 0.04, g); // telur
    add(bx(0.2, 0.015, 0.035, 1), S('', '#c8ccd4', 0.3, { m: 0.8 }), x + 0.3, 0.86, z, g, [0, 0.3, 0]); // sendok
    add(cy(0.055, 0.045, 0.13, 12), S('', '#bfe0ea', 0.3), x - 0.3, 0.91, z - 0.12, g); // gelas
  };
  piring(-0.72, 0.32); piring(0.05, -0.36); piring(0.62, 0.34);
  // teko teh tengah + pisang
  add(cy(0.13, 0.16, 0.24, 16), S('', '#c94f6d', 0.5), -0.05, 0.97, 0.05, g);
  add(cy(0.04, 0.04, 0.08, 10), S('', '#8a2f4a', 0.5), -0.05, 1.12, 0.05, g);
  for (let i = 0; i < 3; i++) add(bx(0.3, 0.06, 0.07, 1.2, 0.02), S('', '#f2d23a', 0.7), -0.78 + i * 0.05, 0.88 + i * 0.045, -0.35, g, [0, i * 0.5, 0.12]);
  // kursi: tiga terpakai dekat meja, kursi Ayah jauh miring kosong + bekas jejak seret di lantai
  kursi(A, g, -0.72, 0.95, Math.PI); kursi(A, g, 0.05, -0.98, 0); kursi(A, g, 0.62, 0.95, Math.PI);
  kursi(A, g, 1.95, -0.75, -0.7, '#6e4526');
  add(bx(1.15, 0.012, 0.09, 1), S('', '#cbb894', 1.0), 1.42, 0.012, -0.62, g, [0, -0.5, 0]); // bekas seretan
  add(bx(1.0, 0.012, 0.09, 1), S('', '#cbb894', 1.0), 1.45, 0.012, -0.38, g, [0, -0.5, 0]);
  gab(g);
}
function kamarBima(A) {
  const { S, add, bx, cy, sp, gab, papan, pl, pr } = A, g = pr('kamarBima');
  ruangan(A, g, '#26324a', '#4e3a2a', '#1c2638');
  jendelaMalam(A, g, 2.6, 2.25, 1.05, 1.4);
  // poster roket + bintang tempel
  gab(g);
  const poster = papan('ROKET', 512, 640, '#ffd92e', '#1c2a4a', 120);
  add(pl(0.72, 0.9), poster, -2.5, 2.3, -2.29, g);
  for (const [x, y] of [[-1.5, 3.1], [-0.6, 3.3], [0.4, 3.15], [1.3, 3.35], [-2.0, 1.35]])
    add(sp(0.05, 8), S('', '#ffd98a', 0.5, { m: 0.6 }), x, y, -2.28, g).scale.z = 0.3;
  // lemari + balok mainan + bola + karpet
  add(bx(1.05, 2.15, 0.55, 1.3), S('kayu', '#5e6e8a', 0.88), -3.0, 1.08, -2.0, g);
  add(bx(0.05, 1.9, 0.05, 1), S('kayu', '#42506a', 0.88), -3.0, 1.08, -1.7, g);
  add(bx(2.9, 0.035, 1.7, 1.2), S('kain', '#2f4a6e', 1.0), 0.3, 0.02, -0.2, g);
  const balok = ['#e85d75', '#f2b23a', '#3f9e6e', '#2f6fb8', '#7a4a9e'];
  balok.forEach((c, i) => add(bx(0.24, 0.24, 0.24, 1.1, 0.02), S('', c, 0.8),
    -1.7 + (i % 3) * 0.3, 0.12 + Math.floor(i / 3) * 0.25, 0.55, g, [0, i * 0.4, 0]));
  add(sp(0.24, 18), S('', '#c94f3d', 0.6), 1.95, 0.24, 0.5, g);
  add(sp(0.24, 18), S('', '#f4efe2', 0.6), 1.95, 0.24, 0.5, g).scale.set(1.01, 0.35, 1.01);
  gab(g);
}
/** Kasur Bima saat masih ada: selimut berantakan bergundukan, bantal miring lekukan. */
function kasurAda(A) {
  const { S, add, bx, sp, gab, pr } = A, g = pr('kasurAda');
  add(bx(1.15, 0.2, 2.05, 1.4, 0.04), S('kain', '#3f6fb8', 0.95), 0, 0.1, 0, g);
  add(bx(1.15, 0.06, 2.05, 1.4, 0.02), S('kain', '#6f9fd8', 0.95), 0, 0.22, 0, g);
  add(bx(0.62, 0.15, 0.4, 1.2, 0.05), S('kain', '#f4ead2', 0.95), 0.04, 0.3, -0.72, g, [0, 0.18, 0.05]); // bantal miring
  add(sp(0.42, 16), S('kain', '#f2b23a', 0.98), 0, 0.3, 0.18, g).scale.set(1.25, 0.55, 1.9);            // gundukan selimut
  add(bx(1.05, 0.07, 0.85, 1.3, 0.03), S('kain', '#e8a03a', 0.98), 0.1, 0.3, 0.62, g, [0, -0.22, 0.04]);
  add(sp(0.16, 12), S('', '#c98a5e', 0.9), -0.42, 0.3, -0.45, g);                                        // boneka jatuh
  gab(g);
}
/** Kasur Bima kosong: rata total, selimut terlipat rapi, lekukan hilang. */
function kasurKosong(A) {
  const { S, add, bx, gab, pr } = A, g = pr('kasurKosong');
  add(bx(1.15, 0.2, 2.05, 1.4, 0.04), S('kain', '#3f6fb8', 0.95), 0, 0.1, 0, g);
  add(bx(1.15, 0.05, 2.05, 1.4, 0.02), S('kain', '#7fa8d8', 0.95), 0, 0.215, 0, g);   // permukaan rata pucat
  add(bx(0.62, 0.11, 0.4, 1.2, 0.04), S('kain', '#f4ead2', 0.95), 0, 0.27, -0.72, g); // bantal rata lurus
  add(bx(1.0, 0.06, 0.55, 1.2, 0.02), S('kain', '#f2b23a', 0.98), 0, 0.26, 0.68, g);  // selimut terlipat rapi
  add(bx(1.0, 0.02, 0.08, 1), S('kain', '#c98a1a', 0.98), 0, 0.3, 0.68, g);
  gab(g);
}
function lampuTidur(A, nama, nyala) {
  const { S, add, bx, cy, gab, pr } = A, g = pr(nama);
  add(bx(0.52, 0.55, 0.44, 1.2), S('kayu', '#6e4526', 0.88), 0, 0.28, 0, g);
  add(bx(0.4, 0.14, 0.04, 1), S('kayu', '#8a5f36', 0.88), 0, 0.4, 0.23, g);
  add(cy(0.035, 0.035, 0.34, 8), S('', '#3a3348', 0.6), 0, 0.72, 0, g);
  add(cy(0.15, 0.22, 0.3, 16), nyala ? S('', '#ffd98a', 0.55, { m: 0.65 }) : S('', '#4a4a58', 0.8), 0, 0.98, 0, g);
  gab(g);
}
const lampuNyala = (A) => lampuTidur(A, 'lampuNyala', 1);
const lampuMati = (A) => lampuTidur(A, 'lampuMati', 0);
/** Jam digital besar terbaca: kotak hitam, angka kuning menyala. */
function jamDigital(A, nama, teks) {
  const { S, add, bx, gab, papan, pl, pr } = A, g = pr(nama);
  add(bx(0.92, 0.44, 0.09, 1.2, 0.02), S('', '#14141e', 0.5), 0, 0, 0, g);
  gab(g);
  const s = papan(teks, 640, 300, '#ffd92e', '#14141e', 215);
  add(pl(0.84, 0.39), s, 0, 0, 0.055, g);
}
/** Balik foto: kertas krem, tulisan tangan anak kecil tiga baris terbaca, selotip di sudut. */
function balikFoto(A) {
  const { S, add, bx, gab, papan, pl, pr } = A, g = pr('balikFoto');
  add(bx(1.7, 1.3, 0.04, 1.1), S('', '#e8dcc2', 0.95), 0, 0, 0, g);
  add(bx(1.78, 1.38, 0.02, 1.1), S('kayu', '#8a5f36', 0.9), 0, 0, -0.025, g);
  gab(g);
  const baris = [['SATU MALAM,', 0.38], ['SATU ORANG.', 0.05], ['SAMPAI AKU PULANG.', -0.32]];
  for (const [teks, y] of baris) {
    const s = papan(teks, 1200, 220, '#3a2c22', '#e8dcc2', 148);
    add(pl(1.56, 0.29), s, 0, y, 0.03, g);
  }
  for (const [x, y, r] of [[-0.78, 0.6, 0.7], [0.78, 0.6, -0.7], [-0.78, -0.6, -0.7], [0.78, -0.6, 0.7]])
    add(bx(0.3, 0.1, 0.015, 1), S('', '#d8c9a0', 0.7), x, y, 0.035, g, [0, 0, r]);
  gab(g);
}
function kamarIbu(A) {
  const { S, add, bx, cy, gab, pr } = A, g = pr('kamarIbu');
  ruangan(A, g, '#45304a', '#503a30', '#382740');
  jendelaMalam(A, g, -2.6, 2.2, 1.1, 1.5);
  // kasur besar + dua bantal + selimut rose
  add(bx(2.3, 0.42, 1.5, 1.4, 0.04), S('kayu', '#5e3d24', 0.88), 0.7, 0.24, -1.35, g);
  add(bx(2.3, 0.85, 0.14, 1.3), S('kayu', '#6e4526', 0.88), 0.7, 0.72, -2.12, g);
  add(bx(2.2, 0.22, 1.42, 1.4, 0.05), S('kain', '#e8dcc8', 0.98), 0.7, 0.54, -1.35, g);
  add(bx(2.2, 0.1, 0.95, 1.3, 0.04), S('kain', '#c94f6d', 0.98), 0.7, 0.62, -1.12, g);
  add(bx(0.66, 0.15, 0.42, 1.2, 0.05), S('kain', '#f7f0e2', 0.98), 0.05, 0.68, -1.82, g, [0, 0.08, 0]);
  add(bx(0.66, 0.15, 0.42, 1.2, 0.05), S('kain', '#f7f0e2', 0.98), 1.35, 0.68, -1.82, g, [0, -0.06, 0]);
  // nakas + bingkai foto kecil kosong + gelas
  add(bx(0.55, 0.6, 0.45, 1.2), S('kayu', '#6e4526', 0.88), 2.35, 0.3, -1.9, g);
  add(bx(0.34, 0.44, 0.04, 1.1), S('kayu', '#4a3220', 0.88), 2.3, 0.85, -1.95, g, [-0.14, 0.3, 0]);
  add(bx(0.26, 0.36, 0.045, 1), S('', '#d9c9a8', 0.9), 2.3, 0.85, -1.94, g, [-0.14, 0.3, 0]); // foto kosong pucat
  add(cy(0.055, 0.045, 0.13, 12), S('', '#bfe0ea', 0.3), 2.52, 0.67, -1.78, g);
  // lemari + karpet
  add(bx(1.15, 2.3, 0.55, 1.3), S('kayu', '#6e4a5e', 0.88), 3.0, 1.15, -2.0, g);
  add(bx(3.0, 0.035, 1.6, 1.2), S('kain', '#5e3a52', 1.0), 0.5, 0.02, -0.15, g);
  gab(g);
}
function lorongPintu(A) {
  const { S, add, bx, cy, gab, pr } = A, g = pr('lorongPintu');
  ruangan(A, g, '#2a3049', '#4e3a2a', '#20263a');
  // kusen pintu tengah-belakang + gelap di baliknya + celah cahaya bawah
  add(bx(1.5, 2.75, 0.16, 1.1), S('', '#0a0e1c', 1.0), 0.55, 1.38, -2.42, g);
  for (const s of [-1, 1]) add(bx(0.16, 2.8, 0.22, 1.1), S('kayu', '#5e3d24', 0.85), 0.55 + s * 0.8, 1.4, -2.34, g);
  add(bx(1.76, 0.18, 0.22, 1.1), S('kayu', '#5e3d24', 0.85), 0.55, 2.85, -2.34, g);
  add(bx(1.44, 0.045, 0.05, 1), S('', '#ffd98a', 0.4, { m: 0.8 }), 0.55, 0.025, -2.3, g); // cahaya celah bawah pintu
  // keset basah + jejak air
  add(bx(1.5, 0.03, 0.8, 1.1), S('kain', '#3d4a5e', 1.0), 0.55, 0.015, -1.75, g);
  add(bx(1.3, 0.035, 0.6, 1.1), S('kain', '#2c3a4e', 1.0), 0.55, 0.02, -1.75, g);
  // gantungan jaket + payung basah + sepatu berjajar
  add(bx(0.9, 0.12, 0.08, 1), S('kayu', '#6e4526', 0.88), -2.3, 2.15, -2.3, g);
  for (let i = 0; i < 3; i++) {
    add(cy(0.025, 0.025, 0.16, 8), S('', '#c9a24a', 0.4, { m: 0.7 }), -2.6 + i * 0.32, 2.06, -2.24, g, [0.7, 0, 0]);
    add(bx(0.3, 0.85 - i * 0.12, 0.1, 1.3, 0.03), S('kain', ['#3f6fb8', '#c94f6d', '#2f8f86'][i], 0.98), -2.6 + i * 0.32, 1.6, -2.26, g);
  }
  add(cy(0.16, 0.2, 0.55, 14), S('', '#3a4460', 0.8), 2.5, 0.28, -2.05, g);
  add(cy(0.02, 0.05, 1.05, 10), S('kain', '#2e3d4a', 0.9), 2.5, 0.95, -2.05, g, [0, 0, 0.1]); // payung basah
  for (let i = 0; i < 3; i++) for (const s of [-1, 1])
    add(bx(0.13, 0.1, 0.34, 1.2, 0.03), S('', ['#23202e', '#c94f3d', '#f4efe2'][i], 0.8), -2.75 + i * 0.42 + s * 0.09, 0.05, -1.95, g, [0, s * 0.06, 0]);
  gab(g);
}
/** Daun pintu: engsel di tepi kiri (geometri bergeser +x), putar r:[0,ry,0] untuk membuka. */
function pintuDaun(A) {
  const { S, add, bx, cy, sp, gab, pr } = A, g = pr('pintuDaun');
  add(bx(1.44, 2.72, 0.09, 1.2, 0.015), S('kayu', '#7a5230', 0.85), 0.72, 1.36, 0, g);
  for (const y of [0.62, 1.42, 2.22]) add(bx(1.14, 0.62, 0.05, 1.1), S('kayu', '#6e4526', 0.88), 0.72, y, 0.055, g);
  add(sp(0.065, 14), S('', '#c9a24a', 0.3, { m: 0.85 }), 1.28, 1.32, 0.11, g);   // gagang
  add(cy(0.035, 0.035, 0.1, 10), S('', '#c9a24a', 0.3, { m: 0.85 }), 1.28, 1.32, 0.06, g, [Math.PI / 2, 0, 0]);
  gab(g);
}
function nakasCermin(A) {
  const { S, add, bx, cy, gab, pr } = A, g = pr('nakasCermin');
  add(bx(1.35, 0.78, 0.5, 1.2), S('kayu', '#6e4526', 0.88), 0, 0.39, 0, g);
  add(bx(1.45, 0.07, 0.58, 1.1), S('kayu', '#8a5f36', 0.85), 0, 0.81, 0, g);
  for (const s of [-1, 1]) add(bx(0.52, 0.2, 0.04, 1), S('kayu', '#5e3d24', 0.88), s * 0.33, 0.55, 0.26, g);
  add(cy(0.05, 0.04, 0.16, 12), S('', '#e85d75', 0.5), -0.48, 0.93, 0.05, g);  // botol
  add(bx(0.3, 0.05, 0.2, 1), S('', '#7a4a9e', 0.8), 0.45, 0.87, 0.02, g, [0, 0.3, 0]); // buku
  gab(g);
}
function kartuHitam(A) {
  const { S, add, bx, gab, pr } = A, g = pr('kartuHitam');
  add(bx(9, 7, 0.2, 1), S('', '#07070f', 1.0), 0, 2.2, -2.6, g);
  add(bx(9, 0.14, 6, 1), S('', '#0c0c18', 1.0), 0, -0.07, 0.4, g);
  gab(g);
}
