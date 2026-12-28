// cast.js film "Satu Hilang dari Foto — Part 1": gambar khusus kita.
// Foto keluarga yang orangnya memudar satu-satu, genggaman tangan yang kosong,
// kaki basah di celah pintu, cermin wajah memudar. Gadis di balik pintu: wajah TIDAK pernah digambar.
const rgba = (hex, a) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};
FACE.melongo = { eye: ["shock", "shock"], brow: [-9, -9], mouth: "o" };
FACE.ngeri = { eye: ["shock", "shock"], brow: [-10, -6], mouth: "wave" };
FACE.takut = { eye: ["shock", "shock"], brow: [-11, -4], mouth: "wave" };
FACE.kosong = { eye: ["dot", "dot"], brow: [0, 0], mouth: "dash" };
FACE.kedip = { eye: ["dash", "dash"], brow: [-6, -6], mouth: "dash" };
FACE.sedih = { eye: ["small", "small"], brow: [6, 6], mouth: "frown" };
FACE.pucat = { eye: ["dot", "dot"], brow: [-4, -4], mouth: "dash" };

/** Satu orang di dalam foto: bust sederhana, a = alpha (1 utuh, 0 hilang).
    o: {x, y(kepala), r, skin, cloth, hijab, bun, cap, stache, senyum} */
function orangFoto(p, o, a) {
  if (a <= 0.02) return;
  const { x, y, r } = o, C = (h) => rgba(h, a);
  // badan
  p.poly([...curve([x - r * 1.25, y + r * 2.6], [x - r * 1.15, y + r * 1.15], [x, y + r * 0.95], 10),
          ...curve([x, y + r * 0.95], [x + r * 1.15, y + r * 1.15], [x + r * 1.25, y + r * 2.6], 10)],
         C(o.cloth), 0);
  p.stroke(curve([x - r * 0.32, y + r * 1.02], [x, y + r * 1.38], [x + r * 0.32, y + r * 1.02], 8), 9, C("#ffffff"));
  if (o.hijab) { // hijab membingkai wajah, menjuntai ke dada
    p.ell(x, y, r * 1.18, r * 1.28, C(o.hijab), 0);
    p.poly([[x - r * 1.05, y + r * 0.5], [x + r * 1.05, y + r * 0.5], [x + r * 0.8, y + r * 1.9], [x - r * 0.8, y + r * 1.9]], C(o.hijab), 0);
  }
  p.ell(x, y, r * 0.86, r * 0.98, C(o.skin), 0);
  if (o.bun) { p.ell(x, y - r * 1.02, r * 0.42, r * 0.4, C(o.hair), 0);
    p.poly([...curve([x - r * 0.88, y - r * 0.25], [x - r * 0.8, y - r * 1.05], [x, y - r * 1.08], 10),
            ...curve([x, y - r * 1.08], [x + r * 0.8, y - r * 1.05], [x + r * 0.88, y - r * 0.25], 10),
            [x + r * 0.55, y - r * 0.55], [x, y - r * 0.78], [x - r * 0.55, y - r * 0.55]], C(o.hair), 0); }
  if (o.rambutPanjang) { // rambut panjang gadis di foto (bukan gadis pintu)
    p.poly([[x - r * 0.95, y - r * 0.7], [x - r * 1.0, y + r * 1.7], [x - r * 0.55, y + r * 1.7], [x - r * 0.6, y - r * 0.2]], C(o.hair), 0);
    p.poly([[x + r * 0.95, y - r * 0.7], [x + r * 1.0, y + r * 1.7], [x + r * 0.55, y + r * 1.7], [x + r * 0.6, y - r * 0.2]], C(o.hair), 0);
    p.poly([...curve([x - r * 0.9, y - r * 0.3], [x - r * 0.75, y - r * 1.1], [x, y - r * 1.12], 10),
            ...curve([x, y - r * 1.12], [x + r * 0.75, y - r * 1.1], [x + r * 0.9, y - r * 0.3], 10),
            [x + r * 0.5, y - r * 0.62], [x, y - r * 0.82], [x - r * 0.5, y - r * 0.62]], C(o.hair), 0); }
  if (o.cap) { p.poly([...curve([x - r * 0.92, y - r * 0.42], [x - r * 0.7, y - r * 1.12], [x, y - r * 1.14], 10),
            ...curve([x, y - r * 1.14], [x + r * 0.7, y - r * 1.12], [x + r * 0.92, y - r * 0.42], 10)], C(o.cap), 0);
    p.poly(rrect(x - r * 0.95, y - r * 0.52, x + r * 0.95, y - r * 0.34, 8), C(o.cap), 0); }
  if (o.rambutPendek) p.poly([...curve([x - r * 0.88, y - r * 0.2], [x - r * 0.78, y - r * 1.05], [x, y - r * 1.08], 10),
            ...curve([x, y - r * 1.08], [x + r * 0.78, y - r * 1.05], [x + r * 0.88, y - r * 0.2], 10),
            [x + r * 0.6, y - r * 0.6], [x - r * 0.6, y - r * 0.6]], C(o.hair), 0);
  // wajah: mata titik + senyum foto (atau datar menatap kamera)
  for (const s of [-1, 1]) {
    p.ell(x + s * r * 0.34, y - r * 0.02, r * 0.09, r * (o.mataBesar ? 0.16 : 0.11), C("#241a2e"), 0);
    p.stroke(curve([x + s * r * 0.16, y - r * 0.34], [x + s * r * 0.34, y - r * 0.42], [x + s * r * 0.52, y - r * 0.34], 6), 7, C("#3a2c22"));
  }
  if (o.stache) p.stroke(curve([x - r * 0.34, y + r * 0.42], [x, y + r * 0.52], [x + r * 0.34, y + r * 0.42], 8), 13, C("#3a2c22"));
  if (o.datar) p.stroke([[x - r * 0.2, y + r * 0.48], [x + r * 0.2, y + r * 0.48]], 8, C("#8a4a3a"));
  else p.stroke(curve([x - r * 0.3, y + r * 0.38], [x, y + r * 0.62], [x + r * 0.3, y + r * 0.38], 8), 9, C("#8a4a3a"));
  for (const s of [-1, 1]) p.ell(x + s * r * 0.58, y + r * 0.3, r * 0.16, r * 0.1, rgba("#e88a7a", a * 0.55), 0);
}

/** Foto keluarga berbingkai. o.tahap 4|3|2|1 = siapa yang masih ada;
    o.pudar 0..1 = orang berikutnya sedang memudar; o.kelupas 0..1 = sudut wajah Sari terkelupas
    memperlihatkan wajah gadis lain di bawahnya; o.goyang = miring bingkai. */
export const fotoS = (p, o = {}) => {
  const tahap = o.tahap ?? 4, pudar = o.pudar ?? 0, kelupas = o.kelupas ?? 0;
  const X = 500, Y = 500;
  // bayangan + bingkai kayu gelap + matras putih + latar foto (ruang tamu hangat)
  p.poly(rrect(X - 452, Y - 352, X + 468, Y + 368, 26), "rgba(10,8,20,.45)", 0);
  p.poly(rrect(X - 460, Y - 360, X + 460, Y + 360, 24), "#4a3220", 14);
  p.poly(rrect(X - 428, Y - 328, X + 428, Y + 328, 16), "#8a5f36", 0);
  p.poly(rrect(X - 408, Y - 308, X + 408, Y + 308, 10), "#f4ead2", 0);
  p.poly(rrect(X - 382, Y - 282, X + 382, Y + 282, 6), "#d9b98a", 0);
  p.poly(rrect(X - 382, Y - 282, X + 382, Y + 60, 6), "#c9a878", 0);   // dinding foto
  p.poly([[X - 382, Y + 282], [X + 382, Y + 282], [X + 382, Y + 150], [X - 382, Y + 150]], "#a87f52", 0); // lantai
  // jendela + tirai di latar foto
  p.poly(rrect(X - 350, Y - 250, X - 190, Y - 40, 8), "#f7e3b8", 8);
  p.stroke([[X - 270, Y - 250], [X - 270, Y - 40]], 8, "#8a5f36");
  p.poly(rrect(X + 215, Y - 262, X + 345, Y - 130, 8), "#b98a5a", 8);
  p.ell(X + 280, Y - 196, 34, 34, "#e8d9b8", 6);
  const AYAH = { x: X - 238, y: Y - 118, r: 92, skin: "#d99a6c", cloth: "#3f6fb8", rambutPendek: 1, hair: "#2a2230", stache: 1 };
  const IBU  = { x: X - 28,  y: Y - 108, r: 88, skin: "#e2a878", cloth: "#f4efe2", hijab: "#c94f6d" };
  const SARI = { x: X + 178, y: Y - 100, r: 84, skin: "#e8b488", cloth: "#7a4a9e", bun: 1, hair: "#241a2e" };
  const BIMA = { x: X + 52,  y: Y + 92,  r: 66, skin: "#e8b488", cloth: "#f2b23a", cap: "#c9342c" };
  const GADIS = { x: SARI.x, y: SARI.y, r: 84, skin: "#f0c8a0", cloth: "#2e3d4a", rambutPanjang: 1, hair: "#101018", datar: 1, mataBesar: 1 };
  // urutan hilang: Ayah (4->3), Bima (3->2), Ibu (2->1). pudar = yang sedang hilang.
  const aAyah = tahap >= 4 ? 1 - pudar : 0;
  const aBima = tahap >= 3 ? (tahap === 3 ? 1 - pudar : 1) : 0;
  const aIbu  = tahap >= 2 ? (tahap === 2 ? 1 - pudar : 1) : 0;
  orangFoto(p, AYAH, aAyah);
  orangFoto(p, IBU, aIbu);
  if (kelupas > 0.02) orangFoto(p, GADIS, Math.min(1, kelupas * 1.6));
  orangFoto(p, SARI, 1 - kelupas * 0.92);
  orangFoto(p, BIMA, aBima);
  if (kelupas > 0.02) { // lembar tempelan wajah Sari terangkat dari sudut kanan atas
    const k = kelupas, fx = SARI.x + 78, fy = SARI.y - 92;
    const lipat = [[fx, fy], [fx - 150 * k, fy + 26 * k], [fx - 118 * k, fy + 128 * k], [fx - 6, fy + 96 * k]];
    p.poly(lipat, "#e8dcc2", 7);
    p.poly([[fx, fy], [fx - 150 * k, fy + 26 * k], [fx - 96 * k, fy + 62 * k]], "#cbb894", 0);
    p.stroke([[fx, fy + 96 * k], [fx - 118 * k, fy + 128 * k]], 6, "rgba(90,70,50,.7)");
  }
  // kilau kaca diagonal tipis
  p.poly([[X - 382, Y + 282], [X - 120, Y - 282], [X + 30, Y - 282], [X - 230, Y + 282]], "rgba(255,255,255,.07)", 0);
};

/** Genggaman tangan ECU: tangan Sari (kiri, lengan ungu) menggenggam tangan Ibu (kanan, lengan krem).
    o.hilang 0..1 tangan Ibu memudar sampai genggaman kosong; o.erat 0..1 remasan. */
export const genggamS = (p, o = {}) => {
  const hilang = o.hilang ?? 0, erat = o.erat ?? 0.5;
  const kulitS = "#e8b488", kulitI = "#e2a878";
  const aI = 1 - hilang;
  // lengan Ibu dari kanan atas
  if (aI > 0.02) {
    p.poly([[1000, 300], [700, 430], [640, 560], [1000, 560]], rgba("#f4efe2", aI), 0);
    p.poly(rrect(628, 428, 712, 566, 18), rgba("#c94f6d", aI), 0); // manset rose
    // tangan Ibu di dalam genggaman
    p.ell(560, 540, 118, 96, rgba(kulitI, aI), 0);
    for (let i = 0; i < 4; i++) p.stroke(curve([486 + i * 42, 596], [470 + i * 42, 668], [516 + i * 42, 690], 8), 34, rgba(kulitI, aI));
  }
  // lengan Sari dari kiri bawah
  p.poly([[0, 760], [330, 620], [420, 740], [0, 1000]], "#7a4a9e", 0);
  p.poly(rrect(318, 606, 428, 752, 18), "#5e3880", 0);
  // telapak + jari Sari melingkungi (atau menggenggam udara)
  const remas = hilang * 26 + erat * 8;
  p.ell(492, 566, 128, 104, kulitS, 11);
  for (let i = 0; i < 4; i++) {
    const fx = 420 + i * 52;
    p.stroke(curve([fx, 486], [fx + 66, 470 + remas], [fx + 92, 566 + remas * 0.6], 10), 40, kulitS);
    p.stroke(curve([fx, 486], [fx + 66, 470 + remas], [fx + 92, 566 + remas * 0.6], 10), 40, "rgba(0,0,0,0)");
  }
  p.stroke(curve([404, 640], [470, 712], [566, 700], 10), 44, kulitS); // ibu jari
  for (let i = 0; i < 4; i++) p.ell(508 + i * 52, 486 + remas, 17, 13, "#f7dcc0", 0); // kuku
  if (hilang > 0.5) { // garis getar tangan kosong
    for (const [x, y] of [[640, 430], [700, 540], [648, 660]])
      p.stroke(curve([x, y - 34], [x + 22, y], [x, y + 34], 8), 9, "rgba(180,200,255,.8)");
  }
};

/** Kaki basah anak perempuan di celah pintu: dua kaki telanjang + genangan + jejak basah.
    Wajah/tubuh tidak digambar. o.langkah 0..1 satu kaki maju; o.pudar alpha. */
export const kakiBasahS = (p, o = {}) => {
  const a = 1 - (o.pudar ?? 0), langkah = o.langkah ?? 0;
  if (a <= 0.02) return;
  const kulit = rgba("#d8a878", a), basah = rgba("#9fc4d8", a * 0.75);
  // genangan memantulkan cahaya celah
  p.ell(500, 912, 330, 62, rgba("#5a7a94", a * 0.55), 0);
  p.ell(500, 904, 240, 40, basah, 0);
  for (const [sx, maju] of [[-1, 0], [1, langkah]]) {
    const x = 500 + sx * 118, y = 880 + maju * 44, angkat = maju * 26;
    // betis naik ke gelap (terpotong bayangan pintu)
    p.poly([[x - 44, y - 330], [x + 44, y - 330], [x + 36, y - 120 - angkat], [x - 36, y - 120 - angkat]],
           rgba("#c89868", a * 0.9), 0);
    p.poly([[x - 46, y - 340], [x + 46, y - 340], [x + 44, y - 250], [x - 44, y - 250]], rgba("#2e3d4a", a), 0); // ujung rok/daster gelap
    // telapak kaki menghadap kamera, jari-jari
    p.ell(x, y - 66 - angkat, 58, 74, kulit, 9);
    for (let i = 0; i < 5; i++) {
      const tx = x - 44 + i * 22, tr = 15 - Math.abs(i - 1) * 2;
      p.ell(tx, y - 2 - angkat + (i === 0 ? 4 : 0), tr, tr + 5, kulit, 6);
    }
    p.ell(x - 14, y - 96 - angkat, 20, 30, rgba("#ffffff", a * 0.35), 0); // kilau basah
    // tetesan
    p.ell(x + 52, y - 30 - angkat, 7, 12, basah, 0);
    p.ell(x - 56, y - 58 - angkat, 6, 10, basah, 0);
  }
  // jejak kaki basah menjauh
  for (let i = 0; i < 3; i++) {
    const x = 500 + (i % 2 ? 90 : -90), y = 952 + i * 6;
    p.ell(x, y, 34 - i * 6, 12, rgba("#9fc4d8", a * (0.5 - i * 0.13)), 0);
  }
};

/** Cermin oval: wajah Sari di pantulan memudar. o.pudar 0..1. */
export const cerminS = (p, o = {}) => {
  const pudar = o.pudar ?? 0, X = 500, Y = 470;
  p.ell(X + 14, Y + 16, 318, 428, "rgba(8,8,18,.5)", 0);
  p.ell(X, Y, 322, 432, "#4a3220", 14);
  p.ell(X, Y, 292, 402, "#8a5f36", 0);
  p.ell(X, Y, 272, 382, "#22303e", 0);
  // pantulan: Sari bun ungu, memudar dari wajah
  const aBadan = 1 - pudar * 0.55, aWajah = 1 - pudar;
  orangFoto(p, { x: X, y: Y - 90, r: 150, skin: "#e8b488", cloth: "#7a4a9e", bun: 1, hair: "#241a2e", datar: pudar > 0.3 ? 1 : 0, mataBesar: 1 },
            Math.max(0, aWajah));
  if (pudar > 0.05) { // wajah larut jadi kabut pucat
    p.ell(X, Y - 90, 128, 148, rgba("#cfe0ea", pudar * 0.5), 0);
    p.ell(X, Y - 40, 170, 120, rgba("#cfe0ea", pudar * 0.28), 0);
  }
  // kilau kaca
  p.poly([[X - 210, Y + 330], [X - 60, Y - 360], [X + 40, Y - 360], [X - 110, Y + 330]], "rgba(255,255,255,.08)", 0);
  p.ell(X, Y - 448, 26, 26, "#c9a24a", 8); // hiasan atas bingkai
};
