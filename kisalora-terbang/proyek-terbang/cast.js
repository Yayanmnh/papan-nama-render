// cast.js film "Semua Bisa Terbang, Kecuali Mbut": gambar khusus kita.
// Mbut: peci hitam, kaos loreng MERAH-PUTIH (perbaikan motif putih-kuning kemarin), celana panjang hitam, sandal hitam.
/** Motif badan: loreng merah di atas kaos putih */
HOOK.lorengMP = (p, x, o) => {
  for (let i = 0; i < 4; i++) { const y = 578 + i * 44; p.stroke(curve([x - 132, y - 10], [x, y + 12], [x + 132, y - 10], 12), 30, "#d93a2e"); }
  krah(p, x, o, "#d93a2e");
};
/** Kaki: celana panjang hitam sampai mata kaki + sandal hitam. o.sandalKananHilang: kaki kanan telanjang (sandalnya hilang) */
HOOK.celanaHitam = (p, x, o) => {
  const up = (s) => o.step === undefined ? 0 : Math.max(0, Math.sin(o.step + (s > 0 ? Math.PI : 0))) * 54;
  for (const s of [-1, 1]) {
    const u = x + s * 52, v = 975 - up(s);
    p.poly([[x + s * 8, 716], [x + s * 96, 716], [x + s * 84, 918], [x + s * 16, 918]], "#23202e", 10);
    p.stroke([[x + s * 18, 892], [x + s * 82, 892]], 7, "#4a4460");
    // kaki
    p.poly([...curve([u - 36, v - 14], [u - 36, v - 50], [u - 12, v - 62], 8), ...curve([u + 12, v - 62], [u + 36, v - 50], [u + 36, v - 14], 8)], o.skin || "#d99a6c", 9);
    if (!(s > 0 && o.sandalKananHilang)) {
      p.poly(rrect(u - 48, v - 14, u + 48, v + 4, 8), "#17131f", 9);
      p.stroke(curve([u - 34, v - 16], [u, v - 44], [u + 34, v - 16], 8), 13, "#17131f");
      p.stroke(curve([u - 34, v - 16], [u, v - 44], [u + 34, v - 16], 8), 6, "#d93a2e");
    }
  }
};
/** Sandal pemeran (tampak samping, hidup): o.c warna badan, o.strap warna tali, o.lonceng 1 = lonceng emas,
    o.mata 'dot'|'shock'|'lid'|'happy', o.lihat -1..1 arah mata, o.senyum 1 */
export const sandalS = (p, o = {}) => {
  const C = o.c || "#2b2140", ST = o.strap || "#d93a2e", x = 500, y = 975;
  // sol tebal melengkung, ujung depan (kanan) naik
  const sol = [...curve([x - 270, y - 110], [x - 120, y - 70], [x + 120, y - 70], 10), ...curve([x + 120, y - 70], [x + 250, y - 76], [x + 282, y - 150], 10), ...curve([x + 282, y - 150], [x + 288, y - 60], [x + 240, y - 2], 8), [x - 230, y - 2], ...curve([x - 230, y - 2], [x - 278, y - 10], [x - 270, y - 110], 8)];
  p.gradFill(sol, C, mul(C, [0.55, 0.52, 0.66]), DEF_LIGHT); p.poly(sol, null, 13);
  p.stroke(curve([x - 240, y - 72], [x, y - 44], [x + 230, y - 58], 10), 9, "rgba(255,244,224,.5)");
  // alas kaki dalam
  const alas = [...curve([x - 238, y - 116], [x - 60, y - 148], [x + 150, y - 138], 10), ...curve([x + 150, y - 138], [x + 238, y - 132], [x + 262, y - 158], 8), ...curve([x + 262, y - 158], [x + 240, y - 96], [x + 120, y - 88], 8), [x - 210, y - 88], ...curve([x - 210, y - 88], [x - 246, y - 90], [x - 238, y - 116], 6)];
  p.poly(alas, "#f4e3c2", 10);
  // tali jepit besar
  const tali = [...curve([x - 110, y - 120], [x - 84, y - 330], [x + 36, y - 368], 10), ...curve([x + 36, y - 368], [x + 158, y - 336], [x + 204, y - 140], 10), ...curve([x + 204, y - 140], [x + 124, y - 216], [x + 30, y - 238], 8), ...curve([x + 30, y - 238], [x - 48, y - 228], [x - 110, y - 120], 8)];
  p.gradFill(tali, ST, mul(ST, [0.58, 0.54, 0.68]), DEF_LIGHT); p.poly(tali, null, 12);
  // jepit depan + tali tumit: siluet terbaca sandal dari jauh
  p.stroke(curve([x + 196, y - 140], [x + 120, y - 250], [x + 52, y - 300], 8), 26, ST);
  p.stroke(curve([x - 110, y - 120], [x - 205, y - 190], [x - 238, y - 118], 8), 22, ST);
  // mata di tali
  const lx = (o.lihat || 0) * 14;
  for (const s of [-1, 1]) {
    const ex = x + 30 + s * 56, ey = y - 296;
    if (o.mata === "happy") p.stroke(curve([ex - 24, ey + 8], [ex, ey - 22], [ex + 24, ey + 8], 8), 11, "#fff3df");
    else if (o.mata === "lid") { p.ell(ex, ey, 25, 25, "#ffffff", 8); p.ell(ex + lx, ey + 8, 11, 11, "#241a2e", 0); p.poly(rrect(ex - 27, ey - 28, ex + 27, ey - 4, 6), ST, 0); }
    else { p.ell(ex, ey, o.mata === "shock" ? 30 : 25, o.mata === "shock" ? 34 : 28, "#ffffff", 8); p.ell(ex + lx, ey + 2, o.mata === "shock" ? 9 : 12, o.mata === "shock" ? 9 : 13, "#241a2e", 0); }
  }
  if (o.senyum) p.stroke(curve([x - 6, y - 216], [x + 30, y - 190], [x + 66, y - 216], 8), 11, "#fff3df");
  if (o.lonceng) {
    const bx = x - 138, by = y - 238;
    p.stroke([[x - 92, y - 220], [bx, by - 40]], 10, "#8a5a34");
    p.ell(bx, by, 44, 48, "#ffd23a", 11); p.stroke([[bx - 40, by + 18], [bx + 40, by + 18]], 9, "#c98a1a");
    p.ell(bx, by + 34, 10, 10, "#7a4a10", 0); p.ell(bx - 16, by - 20, 11, 15, "rgba(255,255,255,.75)", 0);
  }
};
/** Lonceng di tangan */
HOOK.loncengT = (p, x, y, s, o) => {
  p.stroke([[x, y], [x + 8 * s, y + 44]], 10, "#8a5a34");
  p.ell(x + 10 * s, y + 92, 40, 44, "#ffd23a", 11); p.stroke([[x + 10 * s - 36, y + 108], [x + 10 * s + 36, y + 108]], 8, "#c98a1a");
  p.ell(x + 10 * s, y + 122, 9, 9, "#7a4a10", 0);
};
FACE.melongo = { eye: ["shock", "shock"], brow: [-9, -9], mouth: "o" };
FACE.bangga = { eye: ["lid", "lid"], brow: [-6, -8], mouth: "smirk" };
FACE.kalah = { eye: ["small", "small"], brow: [4, 4], mouth: "frown" };
FACE.ngeri = { eye: ["shock", "shock"], brow: [-10, -6], mouth: "wave" };
FACE.kosong = { eye: ["dot", "dot"], brow: [0, 0], mouth: "dash" };
FACE.kedip = { eye: ["dash", "dash"], brow: [-6, -6], mouth: "dash" };
FACE.takut = { eye: ["shock", "shock"], brow: [-11, -4], mouth: "wave" };
FACE.jumawa = { eye: ["lid", "lid"], brow: [-7, -9], mouth: "smirk" };

/** Kucing Bu Rum (duduk/terbang): badan oranye, telinga segitiga, ekor melengkung.
    o.mata 'dot'|'shock'|'lid'|'happy', o.senyum 1 */
export const kucingS = (p, o = {}) => {
  const C = "#e8913a", CD = "#c96f24", x = 500, y = 975;
  p.stroke(curve([x + 210, y - 90], [x + 380, y - 160], [x + 360, y - 420], 14), 54, CD);
  p.stroke(curve([x + 210, y - 90], [x + 380, y - 160], [x + 360, y - 420], 14), 30, C);
  p.gradFill([...curve([x - 230, y - 20], [x - 250, y - 330], [x - 60, y - 470], 12), ...curve([x - 60, y - 470], [x + 150, y - 500], [x + 235, y - 300], 12), ...curve([x + 235, y - 300], [x + 250, y - 90], [x + 200, y - 20], 10)], C, mul(C, [0.62, 0.55, 0.6]), DEF_LIGHT);
  p.poly([...curve([x - 230, y - 20], [x - 250, y - 330], [x - 60, y - 470], 12), ...curve([x - 60, y - 470], [x + 150, y - 500], [x + 235, y - 300], 12), ...curve([x + 235, y - 300], [x + 250, y - 90], [x + 200, y - 20], 10)], null, 13);
  p.ell(x - 10, y - 250, 105, 150, "#f7e3c2", 0);
  for (const s of [-1, 1]) {
    p.poly([[x + s * 150 - 70, y - 640], [x + s * 185, y - 880], [x + s * 40, y - 740]], C, 12);
    p.poly([[x + s * 140 - 40, y - 680], [x + s * 165, y - 815], [x + s * 70, y - 725]], "#f2a7a0", 0);
    p.ell(x + s * 150, y - 28, 78, 34, CD, 10);
  }
  p.gradFill([...curve([x - 235, y - 560], [x - 220, y - 760], [x, y - 800], 12), ...curve([x, y - 800], [x + 220, y - 760], [x + 235, y - 560], 12), ...curve([x + 235, y - 560], [x + 180, y - 420], [x, y - 400], 12), ...curve([x, y - 400], [x - 180, y - 420], [x - 235, y - 560], 12)], C, mul(C, [0.66, 0.58, 0.62]), DEF_LIGHT);
  p.poly([...curve([x - 235, y - 560], [x - 220, y - 760], [x, y - 800], 12), ...curve([x, y - 800], [x + 220, y - 760], [x + 235, y - 560], 12), ...curve([x + 235, y - 560], [x + 180, y - 420], [x, y - 400], 12), ...curve([x, y - 400], [x - 180, y - 420], [x - 235, y - 560], 12)], null, 13);
  for (const dx of [-90, 0, 90]) p.stroke(curve([x + dx - 26, y - 770], [x + dx, y - 720], [x + dx + 26, y - 770], 8), 13, CD);
  for (const s of [-1, 1]) {
    const ex = x + s * 88, ey = y - 610;
    if (o.mata === "happy") p.stroke(curve([ex - 34, ey + 10], [ex, ey - 26], [ex + 34, ey + 10], 8), 12, "#241a2e");
    else if (o.mata === "lid") p.stroke(curve([ex - 36, ey], [ex, ey + 16], [ex + 36, ey], 8), 12, "#241a2e");
    else { p.ell(ex, ey, o.mata === "shock" ? 40 : 34, o.mata === "shock" ? 46 : 40, "#ffffff", 9); p.ell(ex, ey + 3, 13, 17, "#241a2e", 0); }
    p.stroke([[x + s * 120, y - 520], [x + s * 265, y - 545]], 7, "rgba(36,26,46,.55)");
    p.stroke([[x + s * 120, y - 495], [x + s * 260, y - 475]], 7, "rgba(36,26,46,.55)");
  }
  p.poly([[x - 24, y - 545], [x + 24, y - 545], [x, y - 512]], "#c94f6d", 8);
  if (o.senyum) p.stroke(curve([x - 52, y - 492], [x, y - 452], [x + 52, y - 492], 8), 11, "#241a2e");
  else p.stroke(curve([x - 30, y - 488], [x, y - 468], [x + 30, y - 488], 8), 10, "#241a2e");
};
