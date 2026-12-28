// story.js "Satu Hilang dari Foto — Part 1". VO narator Mbut 73.2 dtk, kata persis naskah Iyan.
// Tiap 03.07 satu orang lenyap dari foto + ingatan, hanya Sari ingat. Wajah gadis pintu tidak pernah terlihat.
// Subtitle karaoke satu kata (subs.txt) ditulis ke web/subs.json SESUDAH build (rakit.sh, SUBS_OK).
import { clamp, lerp, sin, abs, q, E, kick, cam, K, m, A, Bk, JL, TX, bunga, potret, film } from './director.js';
import { PAGI, SIANG, SORE, MAGHRIB, MALAM, DALAM, lampuMuka } from './lighting.js';

export const TOTAL = 2298;
const ST = [["1A", 0], ["1B", 47], ["1C", 80], ["2A", 153], ["2B", 195], ["2C", 225], ["2D", 285], ["2E", 367], ["3A", 482], ["3B", 572], ["3C", 642], ["3D", 671], ["4A", 764], ["4B", 853], ["4C", 961], ["5A", 1091], ["5B", 1124], ["5C", 1170], ["5D", 1354], ["5E", 1395], ["6A", 1461], ["6B", 1515], ["6C", 1596], ["6D", 1651], ["7A", 1731], ["7B", 1773], ["7C", 1846], ["7D", 1945], ["7E", 2029], ["7F", 2083], ["8A", 2090]];
const TR = { '7F':['Z'], '8A':['Z'] };

const SARI = { cloth:'#7a4a9e', pant:'#23202e', skin:'#e8b488', hat:'bun', hair:'#241a2e', shoe:'#17131f', seed:17 };
const IBU  = { cloth:'#f4efe2', pant:'#4a4460', skin:'#e2a878', hat:'hijab', scarf:'#c94f6d', apron:'#e8dcc8', shoe:'#2b2140', seed:9 };
const BIMA = { cloth:'#f2b23a', pant:'#3b3f5e', skin:'#e8b488', hat:'cap', cap:'#c9342c', shoe:'#2b2140', seed:6 };
const foto = (o, p, s = 0.92) => A('fotoS', o, p, { s });
const S = (s, t0, t1, camA, camB, tgt, fov, light, world, act, extra = {}) => ({
  cam: K(s, [[t0, cam(camA, tgt, fov, 0)], [t1, cam(camB, tgt, fov - 1, 0), 'lin']]),
  foc: tgt, ap: 0.0013, sh: [tgt[0], 0, tgt[2]], light, world: { p: world }, act, ...extra });

// zona x: 60 ruang tamu/foto, 80 dapur pagi, 100 kamar Bima, 120 foto kuning, 140 kamar Ibu, 160 lorong pintu
const malamBiru = (x, z) => ({ ...DALAM, sunI: 0.0, sky: '#10173e', hemi: 0.24, kx: 0.88, sat: 0.82,
  titik: [{ c: '#ffd98a', i: 3.0, p: [x + 2.2, 1.6, z + 1.2], d: 8 }, lampuMuka(x, z)] });
const pagiPucat = { ...PAGI, sat: 0.8, kx: 0.92 };
const kuningFoto = (x, z) => ({ ...DALAM, sunI: 0.0, sky: '#1c1608', hemi: 0.22, kx: 0.95, sat: 1.05,
  titik: [{ c: '#ffca6a', i: 3.2, p: [x, 2.2, z + 2.2], d: 9 }, lampuMuka(x, z)] });
const gelapTotal = { ...MALAM, sunI: 0.0, sky: '#05050c', hemi: 0.02, kx: 0.3, sat: 0.5, titik: [] };

const TAMU = { ruangTamu: { p: [60, 0, -12] } };
const DAPUR = { dapurPagi: { p: [80, 0, -12] }, mejaMakan: { p: [79.7, 0, -11.6] } };
const KAMAR_B = { kamarBima: { p: [100, 0, -12] } };
const RUANG_KUNING = { ruangTamu: { p: [120, 0, -12] } };
const KAMAR_I = { kamarIbu: { p: [140, 0, -12] } };
const LORONG = { lorongPintu: { p: [160, 0, -12] }, nakasCermin: { p: [157.6, 0, -13.2] } };
const jam = (nama, x, y, z) => ({ [nama]: { p: [x, y, z] } });

const N = {
 // 1A Foto keluarga 4 orang di dinding ruang tamu biru, Sari menatap dari bawah (punggung).
 '1A': (f, l, s) => S(s, 0.00, 1.58, [58.4, 1.9, -7.6], [59.0, 1.85, -8.6], [60, 1.75, -13.6], 46, malamBiru(60, -12),
   { ...TAMU, ...jam(s < 2.68 ? 'jam0306' : 'jam0307', 62.35, 2.85, -14.28) },
   [foto({ tahap: 4 }, [60, 1.62, -14.05], 0.98),
    m(Bk({ ...SARI, expr: 'kepo' }), [59.35, -0.12, -11.3], 0.92)]),
 // 1B ECU foto: empat orang jelas (Ayah, Ibu, Sari, Bima), kamera push pelan.
 '1B': (f, l, s) => S(s, 1.58, 2.68, [60.7, 1.85, -10.9], [60.45, 1.8, -11.5], [60, 1.72, -14.05], 42, malamBiru(60, -12),
   { ...TAMU }, [foto({ tahap: 4 }, [60, 1.62, -14.05], 1.06)]),
 // 1C Jam 03.06 -> 03.07, wajah Ayah di foto MEMUDAR, Sari melongo besar di samping foto.
 '1C': (f, l, s) => { const u = E(s, 2.68 + 0.9, 5.11 - 0.25); return S(s, 2.68, 5.11,
   [61.9, 1.95, -9.2], [61.65, 1.9, -9.9], [60.3, 1.7, -13.2], 45, malamBiru(60, -12),
   { ...TAMU, ...jam(u < 0.12 ? 'jam0306' : 'jam0307', 62.35, 2.85, -14.28) },
   [foto({ tahap: 4, pudar: u }, [59.75, 1.66, -14.05], 0.94),
    m({ ...SARI, expr: u < 0.35 ? 'kepo' : 'melongo', nd: q(-8 * u), look: -0.85, L: 'down', R: 'tunjuk' }, [61.15, 0, -12.35])]); },
 // 2A Dapur pagi hangat pucat: Ibu menata piring di meja, Bima duduk, Sari masuk menoleh.
 '2A': (f, l, s) => S(s, 5.11, 6.53, [77.2, 2.15, -7.4], [77.7, 2.05, -8.3], [79.9, 1.25, -12.2], 50, pagiPucat,
   { ...DAPUR },
   [m({ ...IBU, expr: 'ramah', L: 'reach', R: 'reach', lean: q(7), look: 0.4 }, [79.0, 0, -12.75]),
    m({ ...BIMA, expr: 'ramah', cr: q(34), L: 'down', R: 'reach', look: -0.5 }, [80.35, 0.06, -10.62], 0.74),
    m({ ...SARI, expr: 'bingung', ...JL(s, 0.7), look: -0.7, nd: 6 }, [81.35, 0, -11.15])]),
 // 2B Close meja: TIGA piring terbaca, kursi Ayah jauh miring kosong + bekas seretan.
 '2B': (f, l, s) => S(s, 6.53, 7.52, [78.6, 2.35, -9.0], [78.85, 2.2, -9.6], [79.9, 0.85, -11.9], 44, pagiPucat,
   { ...DAPUR },
   [m({ ...IBU, expr: 'ramah', L: 'reach', R: 'down', lean: q(8) }, [78.85, 0, -12.7]),
    m({ ...SARI, expr: 'kepo', R: 'tunjuk', look: 0.85, nd: 4 }, [81.15, 0, -11.5])]),
 // 2C Sari bertanya menunjuk kursi kosong, Ibu menoleh tersenyum.
 '2C': (f, l, s) => S(s, 7.52, 9.50, [81.9, 1.7, -8.6], [81.7, 1.66, -9.2], [80.2, 1.3, -12.3], 44, pagiPucat,
   { ...DAPUR },
   [m({ ...SARI, expr: 'bingung', R: 'tunjuk', L: 'hip', look: -0.8, headTilt: q(-5) }, [81.0, 0, -11.7]),
    m({ ...IBU, expr: 'ramah', L: 'down', R: 'down', look: 0.8, facing: 0.45 }, [79.15, 0, -12.65]),
    m({ ...BIMA, expr: 'kepo', cr: q(34), look: 0.6 }, [80.35, 0.06, -10.62], 0.74)]),
 // 2D ECU Ibu tersenyum kosong: "Ayah siapa?"
 '2D': (f, l, s) => S(s, 9.50, 12.25, [79.9, 1.62, -10.15], [79.82, 1.6, -10.55], [79.15, 1.42, -12.65], 40, pagiPucat,
   { ...DAPUR },
   [m({ ...IBU, expr: s < 9.50 + 1.1 ? 'ramah' : 'kosong', headTilt: q(6), look: 0.55, L: 'down', R: 'down' }, [79.15, 0, -12.65])]),
 // 2E Sari melongo/sedih, Ibu santai lanjut, Bima bingung. Tak seorang pun ingat, kecuali Sari.
 '2E': (f, l, s) => S(s, 12.25, 16.09, [78.1, 1.75, -8.2], [78.35, 1.7, -8.9], [80.1, 1.2, -12.0], 47, pagiPucat,
   { ...DAPUR },
   [m({ ...SARI, expr: 'melongo', L: 'down', R: 'down', nd: q(10), look: -0.7 }, [81.05, 0, -11.55]),
    m({ ...IBU, expr: 'ramah', L: 'reach', R: 'reach', lean: q(9), look: 0.2 }, [79.0, 0, -12.75]),
    m({ ...BIMA, expr: 'bingung', cr: q(34), look: 0.75, headTilt: q(7) }, [80.35, 0.06, -10.62], 0.74)]),
 // 3A Kamar Bima malam biru: Sari menjaga duduk samping kasur, Bima mengantuk di kasur, lampu nyala, jam 03.05.
 '3A': (f, l, s) => S(s, 16.09, 19.09, [97.6, 1.85, -7.8], [98.1, 1.8, -8.6], [100.1, 1.05, -12.4], 48, malamBiru(100, -12),
   { ...KAMAR_B, kasurAda: { p: [100.75, 0, -12.55] }, lampuNyala: { p: [99.35, 0, -13.55] },
      ...jam('jam0305', 98.15, 2.9, -14.28) },
   [m({ ...BIMA, expr: 'kedip', cr: q(46), nd: q(16), L: 'down', R: 'down' }, [100.75, 0.18, -13.05], 0.74),
    m({ ...SARI, expr: 'kepo', cr: q(38), look: 0.75, nd: 8, L: 'down', R: 'down' }, [99.55, 0, -11.95])]),
 // 3B Jam 03.07, lampu BERKEDIP (nyala-mati-nyala), Sari menatap jam.
 '3B': (f, l, s) => { const kedip = (s > 19.09 + 0.55 && s < 19.09 + 0.8) || (s > 19.09 + 1.05 && s < 19.09 + 1.22);
   return S(s, 19.09, 21.40, [98.9, 2.0, -9.4], [99.15, 1.95, -10.0], [99.6, 1.6, -13.4], 44,
   kedip ? gelapTotal : malamBiru(100, -12),
   { ...KAMAR_B, kasurAda: { p: [100.75, 0, -12.55] },
      [kedip ? 'lampuMati' : 'lampuNyala']: { p: [99.35, 0, -13.55] },
      ...jam('jam0307', 98.15, 2.9, -14.28) },
   [m({ ...BIMA, expr: 'kedip', cr: q(50), nd: q(20) }, [100.75, 0.18, -13.05], 0.74),
    m({ ...SARI, expr: 'takut', cr: q(30), look: -0.85, nd: q(-10), R: 'up' }, [99.55, 0, -11.95])]); },
 // 3C Hanya sekejap: gelap total, siluet Sari membeku.
 '3C': (f, l, s) => S(s, 21.40, 22.38, [99.2, 1.6, -9.6], [99.35, 1.58, -10.1], [100.1, 1.0, -12.6], 44, gelapTotal,
   { ...KAMAR_B, kasurKosong: { p: [100.75, 0, -12.55] }, lampuMati: { p: [99.35, 0, -13.55] },
      ...jam('jam0307', 98.15, 2.9, -14.28) },
   [m({ ...SARI, expr: 'ngeri', cr: q(28), na: 1, blink: 0, L: 'down', R: 'up' }, [99.55, 0, -11.95])]),
 // 3D Lampu menyala lagi: kasur Bima KOSONG rata, Sari melongo tangan meraih kasur kosong.
 '3D': (f, l, s) => S(s, 22.38, 25.47, [98.2, 1.9, -8.4], [98.55, 1.82, -9.2], [100.3, 0.95, -12.5], 46, malamBiru(100, -12),
   { ...KAMAR_B, kasurKosong: { p: [100.75, 0, -12.55] }, lampuNyala: { p: [99.35, 0, -13.55] },
      ...jam('jam0307', 98.15, 2.9, -14.28) },
   [m({ ...SARI, expr: 'melongo', cr: q(34), look: 0.85, nd: q(14), L: 'reach', R: 'reach', lean: q(10) }, [99.6, 0, -11.9])]),
 // 4A Sari memegang foto (tinggal Ibu+Sari) di ruang kuning, membaliknya.
 '4A': (f, l, s) => { const u = E(s, 25.47 + 0.7, 28.45 - 0.3); return S(s, 25.47, 28.45,
   [118.2, 1.8, -8.6], [118.6, 1.76, -9.3], [120.1, 1.35, -12.6], 45, kuningFoto(120, -12),
   { ...RUANG_KUNING },
   [m({ ...SARI, expr: 'kepo', L: 'reach', R: 'reach', nd: q(14), look: 0.3 }, [119.35, 0, -12.15]),
    foto({ tahap: 2 }, [120.35, 1.28 + u * 0.12, -13.15], 0.72)]); },
 // 4B ECU balik foto: tulisan anak kecil terbaca SATU MALAM, SATU ORANG. SAMPAI AKU PULANG.
 '4B': (f, l, s) => S(s, 28.45, 32.06, [120.55, 1.72, -10.35], [120.42, 1.68, -10.95], [120.1, 1.55, -13.3], 42, kuningFoto(120, -12),
   { ...RUANG_KUNING, balikFoto: { p: [120.1, 1.58, -13.35], r: [0, 0.06, -0.035] } },
   [m({ ...SARI, expr: 'takut', look: 0.7, nd: q(10), L: 'reach', R: 'down' }, [119.05, 0, -12.5], 0.94)]),
 // 4C Wajah Sari ngeri besar, foto kecil di foreground bawah. "Belum mau tahu": menunduk.
 '4C': (f, l, s) => S(s, 32.06, 36.37, [120.15, 1.62, -10.0], [120.05, 1.58, -10.45], [119.5, 1.38, -12.4], 41, kuningFoto(120, -12),
   { ...RUANG_KUNING },
   [m({ ...SARI, expr: s < 36.37 - 1.15 ? 'ngeri' : 'sedih', nd: q(s < 36.37 - 1.15 ? -4 : 20),
        look: q(s < 36.37 - 1.15 ? 0.6 : 0.1), L: 'down', R: 'down' }, [119.5, 0, -12.4]),
    foto({ tahap: 2 }, [120.55, 0.62, -11.55], 0.5)]),
 // 5A Kamar Ibu malam rose: Sari + Ibu duduk di kasur bergenggaman tangan, jam 03.06.
 '5A': (f, l, s) => S(s, 36.37, 37.50, [137.7, 1.9, -7.9], [138.15, 1.84, -8.7], [140.2, 1.15, -12.5], 48, malamBiru(140, -12),
   { ...KAMAR_I, lampuNyala: { p: [142.35, 0, -13.7] }, ...jam('jam0306', 138.3, 2.95, -14.28) },
   [m({ ...IBU, expr: 'pucat', cr: q(36), L: 'down', R: 'reach', look: -0.7, nd: 8 }, [140.85, 0.34, -13.15]),
    m({ ...SARI, expr: 'takut', cr: q(36), L: 'reach', R: 'reach', look: 0.8, lean: q(6) }, [139.75, 0.34, -13.0])]),
 // 5B ECU genggaman tangan erat-erat (kontak jelas).
 '5B': (f, l, s) => S(s, 37.50, 39.00, [140.35, 1.35, -10.7], [140.28, 1.32, -11.15], [140.3, 1.05, -13.1], 42, malamBiru(140, -12),
   { ...KAMAR_I },
   [A('genggamS', { erat: 0.55 + 0.3 * sin(s * 2.4) }, [140.3, 0.98, -13.05], { s: 0.78 })]),
 // 5C Ibu menatap Sari lama, wajah pucat kosong; Sari membeku.
 '5C': (f, l, s) => S(s, 39.00, 45.13, [139.1, 1.72, -10.1], [139.25, 1.7, -10.6], [140.35, 1.4, -13.1], 42, malamBiru(140, -12),
   { ...KAMAR_I, ...jam('jam0306', 138.3, 2.95, -14.28) },
   [m({ ...IBU, expr: 'kosong', cr: q(34), look: -0.9, nd: q(4), headTilt: q(5), L: 'down', R: 'reach' }, [140.85, 0.34, -13.15]),
    m({ ...SARI, expr: 'takut', cr: q(34), look: 0.9, na: 1, blink: 0 }, [139.8, 0.34, -12.95], 0.96)]),
 // 5D "Dan itu... bukan kamu": Sari melongo besar, Ibu senyum kosong.
 '5D': (f, l, s) => S(s, 45.13, 46.52, [141.15, 1.66, -10.2], [141.0, 1.63, -10.65], [140.15, 1.38, -13.05], 42, malamBiru(140, -12),
   { ...KAMAR_I },
   [m({ ...SARI, expr: 'melongo', cr: q(32), look: 0.85, nd: q(-8), L: 'reach', R: 'down' }, [139.8, 0.34, -12.95]),
    m({ ...IBU, expr: 'kosong', cr: q(34), look: -0.85, headTilt: q(7) }, [140.9, 0.34, -13.2], 0.94)]),
 // 5E Genggaman jadi KOSONG (tangan Ibu memudar), jam 03.07, Sari sendiri di kasur.
 '5E': (f, l, s) => { const u = E(s, 46.52 + 0.35, 48.73 - 0.2); return S(s, 46.52, 48.73,
   [140.4, 1.5, -10.3], [140.3, 1.44, -10.9], [140.25, 1.1, -13.05], 43, malamBiru(140, -12),
   { ...KAMAR_I, ...jam(u < 0.15 ? 'jam0306' : 'jam0307', 138.3, 2.95, -14.28) },
   [A('genggamS', { hilang: u, erat: 1 }, [140.3, 0.98, -13.05], { s: 0.78 }),
    m({ ...SARI, expr: 'ngeri', cr: q(36), look: 0.8, nd: q(16) }, [139.35, 0.3, -12.7], 0.9)]); },
 // 6A Foto kini hanya Sari, ECU kuning satu-satunya warna terang.
 '6A': (f, l, s) => S(s, 48.73, 50.52, [120.7, 1.85, -10.8], [120.5, 1.8, -11.4], [120, 1.7, -14.05], 42, kuningFoto(120, -12),
   { ...RUANG_KUNING }, [foto({ tahap: 1 }, [120, 1.62, -14.05], 1.06)]),
 // 6B Sudut wajah Sari di foto mulai terkelupas, Sari asli menunjuk.
 '6B': (f, l, s) => { const u = E(s, 50.52 + 0.5, 53.22) * 0.38; return S(s, 50.52, 53.22,
   [118.6, 1.8, -9.4], [118.9, 1.76, -10.0], [120.1, 1.6, -13.6], 44, kuningFoto(120, -12),
   { ...RUANG_KUNING },
   [foto({ tahap: 1, kelupas: u }, [120.25, 1.66, -14.0], 0.92),
    m({ ...SARI, expr: 'kepo', R: 'tunjuk', look: 0.85, nd: q(-6) }, [119.0, 0, -12.3])]); },
 // 6C Ia menariknya pelan... pelan sekali: kelupas membesar, wajah gadis lain muncul di bawahnya.
 '6C': (f, l, s) => { const u = 0.38 + E(s, 53.22 + 0.4, 55.05 - 0.2) * 0.55; return S(s, 53.22, 55.05,
   [120.85, 1.82, -11.0], [120.68, 1.78, -11.55], [120.15, 1.66, -14.0], 41, kuningFoto(120, -12),
   { ...RUANG_KUNING },
   [foto({ tahap: 1, kelupas: u }, [120.15, 1.66, -14.0], 1.02),
    m({ ...SARI, expr: 'takut', R: 'reach', look: 0.8, nd: q(-8) }, [119.05, 0, -12.55], 0.92)]); },
 // 6D Di bawah wajahnya ada wajah gadis lain: Sari ngeri besar + foto gadis menatap kamera.
 '6D': (f, l, s) => S(s, 55.05, 57.71, [118.9, 1.78, -9.1], [119.15, 1.74, -9.7], [120.05, 1.55, -13.4], 44, kuningFoto(120, -12),
   { ...RUANG_KUNING },
   [foto({ tahap: 1, kelupas: 0.95 }, [120.55, 1.7, -13.95], 0.9),
    m({ ...SARI, expr: 'ngeri', L: 'up', R: 'down', look: 0.85, nd: q(-10), lean: q(-6) }, [119.25, 0, -12.2])]),
 // 7A Tok tok tok: pintu lorong tertutup bergetar, Sari menoleh membeku.
 '7A': (f, l, s) => S(s, 57.71, 59.12, [158.1, 1.8, -8.2], [158.4, 1.76, -8.9], [160.2, 1.4, -12.8], 46, malamBiru(160, -12),
   { ...LORONG, pintuDaun: { p: [159.83, 0, -14.3] } },
   [m({ ...SARI, expr: 'takut', look: 0.85, nd: q(-6), L: 'down', R: 'down', na: 1, blink: 0 }, [159.15, 0, -11.9])],
   { shake: kick(s, 57.71 + 0.15, 0.012) }),
 // 7B ECU celah bawah pintu: kaki basah gadis muncul, genangan, jejak basah. Wajah tidak terlihat.
 '7B': (f, l, s) => { const u = E(s, 59.12 + 0.3, 61.56); return S(s, 59.12, 61.56,
   [160.9, 0.78, -11.15], [160.78, 0.72, -11.6], [160.55, 0.42, -14.2], 42, malamBiru(160, -12),
   { ...LORONG, pintuDaun: { p: [159.83, 0, -14.3] } },
   [A('kakiBasahS', { langkah: u * 0.7 }, [160.55, -0.06, -14.05], { s: 0.62 })]); },
 // 7C "Sudah sepuluh tahun, balikin tempatku": Sari mundur takut, kaki basah tetap di celah.
 '7C': (f, l, s) => { const u = E(s, 61.56, 64.84); return S(s, 61.56, 64.84,
   [158.3, 1.72, -8.5], [158.05, 1.78, -7.9], [160.1, 1.25, -12.9], 47, malamBiru(160, -12),
   { ...LORONG, pintuDaun: { p: [159.83, 0, -14.3] } },
   [m({ ...SARI, expr: 'ngeri', L: 'up', R: 'up', look: 0.85, lean: q(-9), nd: q(-8) },
      [159.3 - u * 0.35, 0, -11.7 + u * 0.3]),
    A('kakiBasahS', { langkah: 0.7 }, [160.55, -0.06, -14.05], { s: 0.6 })]); },
 // 7D Di cermin wajah Sari mulai MEMUDAR, Sari asli menatap pantulannya.
 '7D': (f, l, s) => { const u = E(s, 64.84 + 0.45, 67.65); return S(s, 64.84, 67.65,
   [159.15, 1.78, -10.3], [159.0, 1.74, -10.85], [158.15, 1.55, -13.3], 43, malamBiru(160, -12),
   { ...LORONG, pintuDaun: { p: [159.83, 0, -14.3] } },
   [A('cerminS', { pudar: u * 0.85 }, [157.6, 1.62, -13.45], { s: 0.86 }),
    m({ ...SARI, expr: u < 0.4 ? 'takut' : 'melongo', look: -0.85, nd: q(-6), R: 'reach' }, [158.75, 0, -12.35])]); },
 // 7E Dan pintu itu... TERBUKA pelan, cahaya celah melebar, kaki basah melangkah masuk.
 '7E': (f, l, s) => { const u = E(s, 67.65 + 0.55, 69.45); return S(s, 67.65, 69.45,
   [158.5, 1.7, -8.8], [158.75, 1.66, -9.5], [160.3, 1.3, -13.2], 46, malamBiru(160, -12),
   { ...LORONG, pintuDaun: { p: [159.83, 0, -14.3], r: [0, -u * 0.85, 0] } },
   [m({ ...SARI, expr: 'ngeri', L: 'up', R: 'down', look: 0.85, lean: q(-8), na: 1, blink: 0 }, [159.0, 0, -11.75]),
    A('kakiBasahS', { langkah: 0.7 + u * 0.3 }, [160.55, -0.06, -14.05 + u * 0.35], { s: 0.6 })],
   { shake: kick(s, 69.45 - 0.12, 0.014) }); },
 // 7F POTONG HITAM sebelum wajah gadis terlihat. Hening.
 '7F': (f, l, s) => S(s, 69.45, 69.69, [160, 1.6, -9], [160, 1.6, -9.2], [160, 1.4, -13], 44, gelapTotal,
   { kartuHitam: { p: [160, 0, -12] } }, []),
 // 8A Kartu hitam: siapa yang sebenarnya hilang? Part 2.
 '8A': (f, l, s) => ({ cam: K(s, [[69.69, cam([160, 1.7, -8.6], [160, 1.55, -12.5], 44, 0)],
     [76.62, cam([160, 1.7, -9.1], [160, 1.55, -12.5], 43, 0), 'lin']]),
   foc: [160, 1.55, -12.5], ap: 0.0012, sh: [160, 0, -12.5], light: gelapTotal,
   world: { p: { kartuHitam: { p: [160, 0, -12] } } },
   act: [...TX('SIAPA YANG', [160, 2.55, -13.2], 0.62, '#ffffff', s - 69.69 - 0.95, 3.6),
         ...TX('SEBENARNYA HILANG?', [160, 2.02, -13.2], 0.58, '#ffd92e', s - 69.69 - 1.3, 3.6),
         ...TX('PART 2', [160, 1.28, -13.2], 0.72, '#ffffff', s - 69.69 - 2.3, 3.2)] }),
};
const LAIN = {
  THUMB: () => ({ cam: cam([61.7, 1.95, -9.3], [60.2, 1.65, -13.3], 44, 0), foc: [60.2, 1.65, -13.3], ap: 0.0012, hand: 0,
    sh: [60.2, 0, -13], light: malamBiru(60, -12),
    world: { p: { ...TAMU, ...jam('jam0307', 62.35, 2.85, -14.28) } },
    act: [foto({ tahap: 4, pudar: 0.55 }, [59.7, 1.68, -14.05], 0.96),
          m({ ...SARI, expr: 'melongo', nd: -8, look: -0.85, R: 'tunjuk', na: 1, blink: 0 }, [61.2, 0, -12.3])] }),
  SARI: potret({ ...SARI, expr: 'takut', L: 'down', R: 'tunjuk' }),
  IBU: potret({ ...IBU, expr: 'kosong', L: 'down', R: 'down' }),
  BIMA: potret({ ...BIMA, expr: 'kedip', L: 'down', R: 'down' }),
  FOTO4: () => ({ cam: cam([60, 1.8, -11.2], [60, 1.66, -14.05], 42, 0), foc: [60, 1.66, -14.05], ap: 0.0012, hand: 0,
    sh: [60, 0, -13], light: malamBiru(60, -12), world: { p: TAMU },
    act: [foto({ tahap: 4 }, [60, 1.62, -14.05], 1.0)] }),
};
export const { SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } = film({ TOTAL, ST, TR, N, cahaya: malamBiru(60, -12), lain: LAIN });
