// character.js — KIT KARAKTER ROBLOX LAVA (standar studio 2026-12-27,
// arahan Iyan: "benerin dulu studionya pake sama persis sama kek roblox
// lava ... biar ga ngebug" + "studionya benerin dulu sesuai kit dari
// roblox lava. nanti tinggal bikin kek bajunya, aksesoris dll. pas
// tinggal pake aja").
//
// SATU base body blok plastik matte dipakai SEMUA karakter: kepala
// pendek-lebar tepi membulat, torso blok lebar, lengan blok + tangan
// kubus kulit, kaki blok tebal. Pembeda hanya preset: kulit, baju
// (outfit), bawahan, penutup kepala/rambut, aksesori, ekspresi, pose.
//
// ANTI-BUG (pelajaran film Presiden v1, dikunci):
// - Aksesori kepala (mahkota/helm/beanie/sanggul/kacamata/rambut) adalah
//   ANAK headGroup: mengikuti transform kepala di SEMUA pose. Tidak ada
//   offset Y tetap per pose — mahkota tidak bisa jadi kalung lagi.
// - Dasi/lapel/kantong anak torsoGroup; lengan jas anak bahu; manset
//   anak siku. Baju tidak lepas dari badan saat bergerak.
// - Pose duduk sungguhan: pinggul di permukaan kursi (seatY), paha
//   horizontal, betis vertikal, telapak datar di lantai. Lihat POSES.sit
//   + userData.seatY di bawah; tes lokal di pipeline/render-kit.mjs.
// - Tanpa outline (kunci Iyan 2026-12-27). Rambut/penutup kepala tidak
//   menutup wajah: garis bawah aksesori selalu di atas garis mata.
//
// Tulisan Mat sendiri dari pengamatan frame sampel lava yang disetujui
// Iyan (roblox-lava.mp4); kode repo claude-animation-skills TIDAK
// disalin/diinstall/dijalankan lokal.
//
// Pakai: const c = makeCharacter('budi-presiden'); scene.add(c.group);
//        c.setExpression('ngantuk'); c.applyPose(POSES.sit, t);

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { drawFace, drawFaceParams, expressionAt, validateExpressionChain } from './faces.js';
import { resolvePose } from './poses.js';
import { resolvePreset } from './presets.js';
import { makeHair, HAIR_MODELS } from './hair.js';

const D = Math.PI / 180;

// Proporsi kit lava hasil samakan ulang 2026-12-27 sesudah Iyan:
// "kok ga mirip". Diukur dari frame roblox-lava.mp4: kepala hampir
// selebar torso, pipi/jaw membulat berisi, torso tidak sebesar papan,
// lengan satu blok tebal, kaki satu blok panjang tanpa garis lutut.
// Tinggi total tetap ±5,0 supaya prop/kursi/seatY lama tidak berubah.
export const BASE_BODY = {
  totalHeight: 5.0,
  headW: 1.80, headH: 1.12, headD: 1.36, headCenterY: 4.38,
  torsoW: 1.92, torsoH: 1.52, torsoD: 1.02, hipY: 1.74, shoulderX: 1.16, shoulderY: 3.06,
  legX: 0.44, legW: 0.80, seatY: 0.84, // permukaan kursi untuk pose sit
};

function vivid(color) {
  // Sampel lava warnanya cerah jenuh; preset lama terbaca pucat di
  // bawah ACES. Naikkan saturasi secukupnya tanpa mengganti identitas
  // warna preset (kulit tetap kulit, navy tetap navy).
  const c = new THREE.Color(color);
  const hsl = {}; c.getHSL(hsl);
  if (hsl.s > 0.04) c.offsetHSL(0, Math.min(0.14, (1 - hsl.s) * 0.22), hsl.l < 0.55 ? 0.012 : 0.004);
  return c;
}
function plastic(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color: vivid(color), roughness: 0.5, metalness: 0.0, ...opts });
}
function shadeOf(color, f = 0.82) {
  const c = new THREE.Color(color); c.multiplyScalar(f); return c;
}
function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
// Blok tepi membulat khas kit lava. Radius lebih besar + segmen lebih
// rapat daripada versi pertama: siluetnya empuk seperti sampel, bukan
// kotak kaku bersudut tajam.
function block(w, h, d, mat, r = 0.13) {
  return mesh(new RoundedBoxGeometry(w, h, d, 5, Math.min(r, Math.min(w, h, d) / 2.05)), mat);
}
function ball(r, mat, sx = 1, sy = 1, sz = 1) {
  const m = mesh(new THREE.SphereGeometry(r, 28, 20), mat);
  m.scale.set(sx, sy, sz);
  return m;
}
function cyl(rTop, rBottom, h, mat, seg = 28) {
  return mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat);
}
// Panel datar bentuk bebas (kemeja segitiga, dasi, lapel) di bidang XY.
function flatShape(points, mat, depth = 0.05) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], i) => i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y));
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
  return mesh(geo, mat);
}
function labelTexture(draw, size = 512) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

// ---------- BAJU (outfit) ----------
// outfit menentukan torso + lengan + detail dada. Semua detail anak
// torsoGroup/bahu supaya nempel di semua pose.
const OUTFITS = {
  'kaos':        { torso: 'shirt', sleeve: 'shirt', fore: 'skin' },
  'hoodie':      { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', hoodie: true },
  'loreng':      { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', stripes: '#f5f0e8' },
  'garis':       { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', stripes: 'rgba(255,255,255,0.92)' },
  'piyama':      { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', stripes: '#ffffff', piyama: true },
  'jas':         { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', jas: true },
  'jas-kebesaran': { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', jas: true, oversized: true },
  'jas-ajudan':  { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', jas: true, ajudan: true },
  'seragam':     { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', seragam: true },
  'seragam-tni': { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', seragam: true, camo: true },
  'bunga':       { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', bunga: true },
  'kebaya':      { torso: 'shirt', sleeve: 'shirt', fore: 'shirt', kebaya: true },
};
export const OUTFIT_NAMES = Object.keys(OUTFITS);

function outfitOf(preset) {
  if (preset.outfit && OUTFITS[preset.outfit]) return preset.outfit;
  const p = preset.shirtPattern;
  if (p === 'loreng') return 'loreng';
  if (p === 'garis') return 'garis';
  if (p === 'jas') return 'jas';
  if (p === 'bunga') return 'bunga';
  if (p === 'loreng-tni') return 'seragam-tni';
  return 'kaos';
}

function torsoFrontTexture(preset, outfit) {
  // Tekstur panel depan torso: garis/bunga/kantong hoodie. Jas digambar
  // geometri (lapel+dasi) supaya terbaca 3D, bukan gambar datar.
  return labelTexture((ctx, S) => {
    ctx.fillStyle = preset.shirt; ctx.fillRect(0, 0, S, S);
    const def = OUTFITS[outfit];
    if (def.camo) {
      const cols = ['#3d4f30', '#5a6e42', '#2e3d24', '#718355'];
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = cols[i % cols.length];
        const x = (i * 173) % S, y = (i * 211) % S;
        ctx.beginPath(); ctx.ellipse(x, y, 42 + (i % 4) * 14, 20 + (i % 3) * 9, i, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (def.stripes) {
      ctx.fillStyle = def.stripes;
      const step = outfit === 'piyama' ? 86 : 128, h = outfit === 'piyama' ? 34 : 60; // 4 garis putih kit asli
      for (let y = 30; y < S; y += step) ctx.fillRect(0, y, S, h);
    }
    if (def.bunga) {
      for (let i = 0; i < 34; i++) {
        const x = (i * 131) % S, y = (i * 193) % S;
        ctx.fillStyle = 'rgba(255,220,240,0.9)';
        for (let p = 0; p < 5; p++) {
          const a = p / 5 * Math.PI * 2;
          ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 17, y + Math.sin(a) * 17, 14, 14, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#ffd94d';
        ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (def.hoodie) {
      // tali hoodie putih + kantong kanguru + petir (siluet sampel lava)
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 17; ctx.lineCap = 'round';
      for (const sx of [-58, 58]) {
        ctx.beginPath(); ctx.moveTo(S / 2 + sx, 96); ctx.lineTo(S / 2 + sx * 1.15, 238); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(S / 2 + sx * 1.15, 252, 17, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#1c1c22';
      ctx.beginPath();
      ctx.moveTo(S / 2 + 34, 150); ctx.lineTo(S / 2 - 42, 292); ctx.lineTo(S / 2 + 2, 292);
      ctx.lineTo(S / 2 - 30, 392); ctx.lineTo(S / 2 + 58, 238); ctx.lineTo(S / 2 + 12, 238);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 10;
      ctx.strokeRect(S / 2 - 150, 392, 300, 96);
    }
    if (def.piyama) {
      // kancing tengah + kantong dada: terbaca piyama, bukan kaos garis
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(S / 2, 92 + i * 104, 15, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = 'rgba(30,60,110,0.55)'; ctx.lineWidth = 8;
      ctx.strokeRect(S / 2 + 78, 150, 104, 96);
      ctx.beginPath(); ctx.moveTo(S / 2 - 70, 0); ctx.lineTo(S / 2, 84); ctx.lineTo(S / 2 + 70, 0); ctx.stroke();
    }
  });
}

// Lengan blok: bahu -> lengan atas (sleeve) -> siku -> lengan bawah ->
// tangan kubus kulit. Stripe/manset anak segmennya masing-masing.
function makeArm(side, preset, outfit, mats) {
  const def = OUTFITS[outfit];
  const over = def.oversized ? 1.22 : 1;
  const shoulder = new THREE.Group();
  shoulder.position.set(side * BASE_BODY.shoulderX, 1.30, 0); // relatif torsoGroup
  const sleeveMat = mats.shirt;
  // Lengan sampel lava terbaca SATU blok tebal bahu->pergelangan.
  // Segmen atas/bawah tetap ada untuk pose, tapi saling menelan dan
  // sama lebarnya, jadi tidak ada garis siku seperti versi pertama.
  const upper = block(0.78 * over, 1.02, 0.82 * over, sleeveMat, 0.18);
  upper.position.y = -0.42;
  shoulder.add(upper);
  if (def.seragam) { // epaulet bahu
    const ep = block(0.70, 0.14, 0.74, plastic(shadeOf(preset.shirt, 0.72)), 0.05);
    ep.position.y = 0.04; shoulder.add(ep);
  }
  const elbow = new THREE.Group();
  elbow.position.y = -0.78;
  shoulder.add(elbow);
  const foreMat = def.fore === 'skin' && !preset.undersleeve ? mats.skin
    : plastic(preset.undersleeve || preset.shirt);
  const fore = block(0.74 * over, 0.86, 0.78 * over, foreMat, 0.18);
  fore.position.y = -0.30;
  elbow.add(fore);
  if (def.stripes) {
    // garis putih melingkar lengan seperti kaos kit asli (shirt+stripe):
    // dua di lengan atas, dua di lengan bawah seirama garis torso
    for (const by of [-0.22, -0.62]) {
      const band = block(0.80 * over, 0.17, 0.84 * over, plastic('#ffffff'), 0.05);
      band.position.y = by; shoulder.add(band);
    }
    for (const by of [-0.18, -0.56]) {
      const band = block(0.76 * over, 0.16, 0.80 * over, plastic('#ffffff'), 0.05);
      band.position.y = by; elbow.add(band);
    }
  } else if (outfit === 'hoodie') {
    const band = block(0.78 * over, 0.14, 0.82 * over, plastic('#ffffff'), 0.05);
    band.position.y = -0.58; elbow.add(band);
  }
  if (def.jas) { // manset kemeja putih di ujung lengan jas
    const cuff = block(0.78 * over, 0.16, 0.82 * over, plastic('#f5f2ea'), 0.05);
    cuff.position.y = -0.66; elbow.add(cuff);
  }
  const wrist = new THREE.Group();
  wrist.position.y = -0.68;
  elbow.add(wrist);
  const hand = block(0.68, 0.66, 0.70, mats.skin, 0.17); // tangan kubus besar khas lava
  hand.position.y = -0.25;
  wrist.add(hand);
  return { shoulder, elbow, wrist };
}

// Kaki blok tebal: pinggul -> paha -> lutut -> betis -> sepatu/sandal.
// Pose sit: paha horizontal + betis vertikal + telapak datar (lihat poses).
function makeLeg(side, preset, outfit, mats) {
  const hip = new THREE.Group();
  hip.position.set(side * BASE_BODY.legX, BASE_BODY.hipY, 0);
  const pantsMat = mats.pants;
  // Kaki sampel = satu blok celana panjang; paha/betis saling menelan
  // sama lebar supaya garis lutut tidak terbaca saat berdiri/lompat.
  // Sendi lutut tetap bekerja untuk duduk/lari.
  const thigh = block(BASE_BODY.legW, 1.06, 0.86, pantsMat, 0.16);
  thigh.position.y = -0.46;
  hip.add(thigh);
  const knee = new THREE.Group();
  knee.position.y = -0.84;
  hip.add(knee);
  const shin = block(BASE_BODY.legW, 0.92, 0.86, pantsMat, 0.16);
  shin.position.y = -0.36;
  knee.add(shin);
  if (outfit === 'piyama') {
    const band = block(BASE_BODY.legW + 0.03, 0.16, 0.89, plastic('#ffffff'), 0.05);
    band.position.y = -0.68; knee.add(band);
  }
  const ankle = new THREE.Group();
  ankle.position.y = -0.72;
  knee.add(ankle);
  if (preset.footwear === 'sandal') {
    const sole = block(0.62, 0.16, 0.98, plastic('#1c1c20'), 0.06);
    sole.position.set(0, -0.06, 0.12); ankle.add(sole);
    const toes = block(0.56, 0.20, 0.42, mats.skin, 0.08);
    toes.position.set(0, 0.02, 0.38); ankle.add(toes);
    const strap = block(0.58, 0.14, 0.30, plastic('#1c1c20'), 0.05);
    strap.position.set(0, 0.12, 0.16); strap.rotation.x = -0.2; ankle.add(strap);
  } else {
    const shoeMat = plastic(preset.shoes || '#f2762e');
    const shoe = block(0.72, 0.30, 1.04, shoeMat, 0.13);
    shoe.position.set(0, 0.01, 0.14); ankle.add(shoe);
    const sole = block(0.76, 0.15, 1.10, plastic('#ffffff'), 0.06);
    sole.position.set(0, -0.11, 0.14); ankle.add(sole);
    for (let i = 0; i < 3; i++) {
      const lace = block(0.40, 0.07, 0.12, plastic('#ffffff'), 0.03);
      lace.position.set(0, 0.22 - i * 0.02, 0.44 - i * 0.17);
      lace.rotation.x = -0.3; ankle.add(lace);
    }
  }
  return { hip, knee, ankle };
}

// ---------- PENUTUP KEPALA / RAMBUT / AKSESORI KEPALA ----------
// Semua anak headGroup (pusat kepala di y=+0,70 dari headGroup).
// Garis bawah aksesori >= y +0,28 dari pusat kepala (di atas mata).
function hairCap(hairMat) {
  const g = new THREE.Group();
  // Rambut mengikuti kepala membulat: kubah pipih lebar, bukan papan
  // poni lurus seperti versi pertama. Garis depan tetap di atas alis.
  const cap = ball(0.98, hairMat, 1.02, 0.52, 0.86);
  cap.position.set(0, 0.58, -0.10); g.add(cap);
  const back = block(1.78, 0.82, 0.34, hairMat, 0.16);
  back.position.set(0, 0.20, -0.60); g.add(back);
  for (const s of [-1, 1]) {
    const side = block(0.20, 0.62, 0.82, hairMat, 0.09);
    side.position.set(s * 0.86, 0.26, -0.22); g.add(side);
  }
  return g;
}
// Rambut penuh menutupi kepala (permintaan Iyan 2026-12-29 untuk Dimas:
// "gabisakah rambutnya bagusin menutupi kepala"). Cangkang ellipsoid
// parametrik mengikuti bentuk kepala blok: garis rambut depan tinggi di
// atas alis, sisi turun menutup atas telinga, belakang turun ke tengkuk.
// Jambang ellipsoid menyatu dengan cap (bukan blok kotak = terbaca headset).
function fullHair(hairMat, preset) {
  const g = new THREE.Group();
  const shellMat = hairMat.clone(); shellMat.side = THREE.DoubleSide;
  const C = { x: 0, y: 0.14, z: -0.03 }, R = { x: 0.98, y: 0.68, z: 0.77 };
  const thetaMax = (a) => { // a=0 depan, ±π/2 samping, π belakang
    const c = Math.cos(a);
    return 1.78 - 0.80 * Math.max(c, 0) ** 1.4 + 0.35 * Math.max(-c, 0) ** 1.2;
  };
  const pointAt = (a, th, lift = 0) => {
    const w = 1 + 0.018 * Math.sin(a * 5 + th * 2.2); // gelombang halus, bukan helm mulus
    return new THREE.Vector3(
      C.x + (R.x + lift) * w * Math.sin(th) * Math.sin(a),
      C.y + (R.y + lift) * Math.cos(th),
      C.z + (R.z + lift) * w * Math.sin(th) * Math.cos(a));
  };
  const SEG_A = 72, SEG_T = 26, pos = [], idx = [];
  for (let i = 0; i <= SEG_A; i++) {
    const a = i / SEG_A * Math.PI * 2, tm = thetaMax(a);
    for (let j = 0; j <= SEG_T; j++) {
      const p = pointAt(a, j / SEG_T * tm);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < SEG_A; i++) for (let j = 0; j < SEG_T; j++) {
    const a0 = i * (SEG_T + 1) + j, b0 = a0 + SEG_T + 1;
    idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1);
  }
  const shellGeo = new THREE.BufferGeometry();
  shellGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  shellGeo.setIndex(idx); shellGeo.computeVertexNormals();
  g.add(mesh(shellGeo, shellMat));
  // tepi bawah cangkang diberi ketebalan: garis rambut rapi, bukan kertas
  const rimPts = [];
  for (let i = 0; i < SEG_A; i++) { const a = i / SEG_A * Math.PI * 2; rimPts.push(pointAt(a, thetaMax(a), -0.01)); }
  const rim = mesh(new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(rimPts, true), 140, 0.055, 8, true), hairMat);
  g.add(rim);
  // volume mahkota + poni menyapu ke samping (belah samping), ujung di atas alis
  const crown = ball(0.90, hairMat, 1.04, 0.56, 0.84);
  crown.position.set(0, 0.52, -0.12); g.add(crown);
  const fringe = [[-0.60, 0.50, 0.42, 0.30], [-0.30, 0.55, 0.52, 0.16], [0.02, 0.57, 0.55, 0.02],
    [0.34, 0.55, 0.52, -0.14], [0.62, 0.49, 0.40, -0.30]];
  for (const [x, y, z, rz] of fringe) {
    const lock = ball(0.34, hairMat, 1.18, 0.44, 0.58);
    lock.position.set(x, y, z); lock.rotation.z = rz; lock.rotation.y = -x * 0.55; g.add(lock);
  }
  // sisi + jambang menyatu, belakang sampai tengkuk
  for (const s of [-1, 1]) {
    const side = ball(0.46, hairMat, 0.26, 0.74, 1.28);
    side.position.set(s * 0.90, 0.10, -0.16); g.add(side);
    const burn = ball(0.24, hairMat, 0.42, 1.30, 0.55); // jambang runcing di depan telinga
    burn.position.set(s * 0.89, -0.08, 0.30); burn.rotation.x = 0.10; g.add(burn);
  }
  const back = ball(0.80, hairMat, 1.13, 0.80, 0.44);
  back.position.set(0, 0.02, -0.56); g.add(back);
  // alur helai di mahkota: garis tipis lebih terang mengikuti sapuan rambut
  const strandMat = plastic(shadeOf(preset.hair, 2.1), { roughness: 0.9 });
  for (const xo of [-0.55, -0.28, 0, 0.28, 0.55]) {
    const pts = [];
    for (let k = 0; k <= 10; k++) {
      const z = 0.52 - k / 10 * 1.12, x = xo * (1 - Math.abs(z) * 0.18) + z * -0.10;
      const q = Math.max(0.04, 1 - (x / R.x) ** 2 - ((z - C.z) / R.z) ** 2);
      pts.push(new THREE.Vector3(x, C.y + R.y * Math.sqrt(q) + 0.035, z));
    }
    g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.020, 6), strandMat));
  }
  return g;
}
function messyHair(hairMat) {
  const g = hairCap(hairMat);
  const spikes = [[-0.5, 0.78, 0.05, -0.45], [-0.18, 0.88, 0.15, -0.12], [0.16, 0.90, 0.0, 0.18],
    [0.5, 0.80, -0.08, 0.5], [0.02, 0.84, -0.4, 0.05], [-0.55, 0.72, -0.38, -0.6]];
  for (const [x, y, z, rz] of spikes) {
    const s = mesh(new THREE.ConeGeometry(0.19, 0.42, 8), hairMat, x, y, z);
    s.rotation.z = rz; g.add(s);
  }
  return g;
}


// Hijab syar'i kain (perbaikan Iyan 2026-12-29: "karakter cewe hijabnya
// benerin"). Mengganti tiga blok kaku lama (terbaca celemek/helm) dengan
// kain parametrik tulisan Mat sendiri: cangkang mengikuti kepala,
// bingkai wajah oval rapi, cape bahu menutup leher, drape dada dan
// punggung berlipatan lembut + tekstur kain + hem. Wajah bebas penuh,
// rambut/leher/dada tertutup, samping+belakang sampai bahu. Drape
// belakang berhenti di atas tas kurir dan ekor sampingnya di luar lebar
// tas, jadi tidak tembus tas/jaket. Anak headGroup: nempel semua pose.
// Dihaluskan (Iyan 2026-12-29: "bikin lebih smooth dong kerudungnya"):
// segmen geometri rapat + normal smooth, lipatan frekuensi rendah
// amplitudo kecil, tekstur pita lipatan kontras rendah, material sheen
// kain, panel samping melengkung mengikuti kepala->bahu (bukan tirai
// rata), hem drape rapi tanpa gelombang ruffle kasar.
function hijabFabricTexture(base) {
  const tex = labelTexture((ctx, size) => {
    const c = new THREE.Color(base);
    const css = (f) => { const d = c.clone().multiplyScalar(f).convertLinearToSRGB();
      return `rgb(${Math.min(255,d.r*255)|0},${Math.min(255,d.g*255)|0},${Math.min(255,d.b*255)|0})`; };
    ctx.fillStyle = css(1); ctx.fillRect(0, 0, size, size);
    // lipatan vertikal SANGAT lembut: gelombang lebar kontras rendah,
    // terbaca gradasi kain mulus, bukan pita bergaris
    for (let x = 0; x < size; x += 2) {
      const k = 0.972 + 0.045 * (0.5 + 0.5 * Math.sin(x / size * Math.PI * 5 + Math.sin(x*0.02)*0.5));
      ctx.fillStyle = css(k); ctx.fillRect(x, 0, 2, size);
    }
    // gradasi vertikal halus: atas sedikit terang, bawah sedikit dalam
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, 'rgba(255,255,255,0.07)');
    grad.addColorStop(1, 'rgba(0,0,0,0.06)');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size);
    // anyaman kain sangat halus
    ctx.globalAlpha = 0.045; ctx.fillStyle = css(0.78);
    for (let y = 0; y < size; y += 3) ctx.fillRect(0, y, size, 1);
    ctx.globalAlpha = 0.035; ctx.fillStyle = '#ffffff';
    for (let x = 0; x < size; x += 3) ctx.fillRect(x, 0, 1, size);
    ctx.globalAlpha = 1;
  }, 512);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 2);
  return tex;
}
function clothGrid(nx, ny, pointAt, mat) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const p = pointAt(i / nx, j / ny);
    pos.push(p.x, p.y, p.z); uv.push(i / nx, 1 - j / ny);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + nx + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return mesh(geo, mat);
}
function makeHijab(preset) {
  const g = new THREE.Group();
  const base = preset.hair || '#e58bb1';
  const fabric = new THREE.MeshPhysicalMaterial({
    map: hijabFabricTexture(base), roughness: 0.88, metalness: 0,
    sheen: 0.55, sheenRoughness: 0.6,
    sheenColor: new THREE.Color(base).lerp(new THREE.Color('#ffffff'), 0.45),
    flatShading: false, side: THREE.DoubleSide });
  const fabricDark = plastic(shadeOf(base, 0.78), { roughness: 0.92, side: THREE.DoubleSide });
  const fabricLight = plastic(shadeOf(base, 1.14), { roughness: 0.9 });
  const trimMat = plastic(shadeOf(base, 0.88), { roughness: 0.9 });

  // 1) Cangkang kepala: ellipsoid parametrik, depan berhenti di atas
  //    alis, samping turun menutup telinga, belakang ke tengkuk.
  const C = { y: 0.10, z: -0.04 }, R = { x: 1.07, y: 0.74, z: 0.85 }; // di luar sudut kepala blok: kulit tidak menyembul
  const thetaMax = (a) => { // a=0 depan, ±π/2 samping, π belakang
    const c = Math.cos(a);
    // depan dinaikkan (perbaikan Iyan 2026-12-29 "perbaiki bulat depan
    // wajahnya"): tepi cangkang di dahi harus di ATAS bukaan oval wajah,
    // kalau tidak ia menyembul di dalam oval terbaca poni bergelombang.
    return 2.08 - 1.30 * Math.max(c, 0) ** 1.35 + 0.40 * Math.max(-c, 0) ** 1.1;
  };
  const shellPoint = (a, th, lift = 0) => {
    const fold = 1 + 0.007 * Math.sin(a * 5 + th * 1.6) + 0.0035 * Math.sin(a * 11 - th * 1.2);
    return new THREE.Vector3(
      (R.x + lift) * fold * Math.sin(th) * Math.sin(a),
      C.y + (R.y + lift) * Math.cos(th),
      C.z + (R.z + lift) * fold * Math.sin(th) * Math.cos(a));
  };
  g.add(clothGrid(144, 52, (u, v) => {
    const a = u * Math.PI * 2;
    return shellPoint(a, v * thetaMax(a));
  }, fabric));
  // volume mahkota lembut di bawah cangkang (tidak ada celah kulit/rambut)
  const crown = ball(0.92, fabric, 1.14, 0.60, 0.84);
  crown.position.set(0, 0.48, -0.24); g.add(crown); // mundur: tidak menyembul di bukaan wajah
  // 2) Bingkai wajah: bidang kain PENUH berbentuk cincin oval mulus
  //    (perbaikan Iyan 2026-12-29 "perbaiki bulat depan wajahnya").
  //    Versi lama cuma tube cincin tipis melayang + inner cap dahi
  //    bergelombang terbaca poni/pita. Sekarang: elips dalam = bukaan
  //    wajah bulat rapi simetris (alis/mata/pipi bebas), elips luar
  //    melebar menyatu ke cangkang kepala di atas, panel samping di
  //    kiri-kanan (z mundur membungkus kepala), dan drape dada di
  //    bawah dagu. Tanpa gelombang: kurva elips murni.
  // Bukaan diperketat (Iyan 2026-12-29: "jangan keliatan kulitnya"):
  // oval lama (rx 0,78/ry 0,53) menyisakan dahi kulit lebar di atas
  // alis, pipi samping, dan dagu. Sekarang tepi kain rapat mengelilingi
  // fitur wajah saja (alis y~0,33, blush x~±0,71, mulut y~-0,22):
  // yang kelihatan hanya wajahnya, kulit sekeliling tertutup kain.
  const faceOval = { cy: -0.06, rx: 0.68, ry: 0.45, ryTop: 0.52, ryBot: 0.42 }; // bukaan rapat, atas lebih tinggi buat ciput
  const outerOval = { cy: 0.05, rx: 1.03, ry: 0.77 };  // tepi luar kain
  const ovalPoint = (t, v) => { // v: 0 tepi dalam -> 1 tepi luar
    const s = Math.sin(t), c = Math.cos(t);
    const rx = faceOval.rx + (outerOval.rx - faceOval.rx) * v;
    const ryIn = c > 0 ? faceOval.ryTop : faceOval.ryBot;
    const ry = ryIn + (outerOval.ry - ryIn) * v;
    const cy = faceOval.cy + (outerOval.cy - faceOval.cy) * v;
    // kain tetap DI DEPAN permukaan kepala (z depan kepala 0,68) sampai
    // melewati lebar kepala, baru membungkus mundur di tepi luar;
    // kalau mundur terlalu cepat pipi kulit menyembul di luar oval.
    const zIn = 0.76 - 0.05 * s * s;
    const zOut = 0.64 - 0.14 * s * s + 0.08 * Math.max(-c, 0);
    return new THREE.Vector3(s * rx, cy + c * ry,
      zIn + (zOut - zIn) * v + 0.035 * Math.sin(v * Math.PI));
  };
  g.add(clothGrid(176, 26, (u, v) => ovalPoint(u * Math.PI * 2, v), fabric));
  // hem tipis persis di tepi bukaan: garis oval bersih, bukan cincin lepas
  const hemOval = [];
  for (let i = 0; i < 128; i++) {
    const p = ovalPoint(i / 128 * Math.PI * 2, 0.02); p.z += 0.012; hemOval.push(p);
  }
  g.add(mesh(new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(hemOval, true), 256, 0.028, 16, true), trimMat));
  // Inner cap (ciput) menutup dahi atas + pelipis sampai tepi oval:
  // pita kain mengikuti busur atas-samping bukaan, tepi dalamnya sedikit
  // masuk ke dalam oval, jadi tidak ada kulit dahi/pelipis menyembul
  // di antara alis dan tepi hijab. Warna sedikit lebih gelap dari hijab.
  const ciputMat = plastic(shadeOf(base, 0.82), { roughness: 0.95, side: THREE.DoubleSide });
  g.add(clothGrid(112, 12, (u, v) => {
    const t = -0.95 + u * 1.90; // busur dahi saja, tidak turun menutup alis/pelipis
    const p = ovalPoint(t, 0);
    const pull = 1 - 0.075 * (1 - v) * Math.max(Math.cos(t), 0) ** 0.7
      - 0.05 * (1 - v) * Math.abs(Math.sin(t)); // tepi dalam di atas alis
    return new THREE.Vector3(p.x * pull,
      faceOval.cy + (p.y - faceOval.cy) * pull, p.z + 0.018 + v * 0.01);
  }, ciputMat));

  // 3) Cape bahu: kain melingkar menutup leher sampai bahu, berlipatan
  //    radial. Depan mulai di bawah dagu, belakang di atas tas kurir.
  g.add(clothGrid(144, 32, (u, v) => {
    const a = u * Math.PI * 2, front = Math.max(Math.cos(a), 0), back = Math.max(-Math.cos(a), 0);
    const yTop = -0.45 - 0.02 * front - 0.04 * back; // rapat di bawah dagu: leher tidak kelihatan
    const yBot = -0.94 - 0.04 * front + 0.16 * back; // cape bahu; drape dada/punggung yang panjang
    const sv = v * v * (3 - 2 * v); // smoothstep: jatuh kain tanpa kink
    const r = 0.86 + sv * 0.34 + 0.016 * Math.sin(a * 6 + v * 1.6) * v;
    return new THREE.Vector3(
      Math.sin(a) * r * 1.04,
      yTop + (yBot - yTop) * v - 0.05 * Math.sin(v * Math.PI),
      -0.03 + Math.cos(a) * r * 0.82);
  }, fabric));

  // 4) Drape dada syar'i: panel kain melengkung mengikuti dada, lipatan
  //    vertikal lembut, ujung bawah bergelombang meruncing di tengah.
  //    Berhenti di atas ID card, di depan jaket/strap (tidak tembus).
  const chestPoint = (u, v) => {
    const sv = v * v * (3 - 2 * v);
    const x = (u - 0.5) * (1.18 + sv * 0.42);
    const hemDip = 0.09 * (1 - Math.abs(u - 0.5) * 2) ** 2; // ujung tengah turun halus
    const y = -0.60 - sv * (0.78 + hemDip); // hem rapi, tanpa gelombang ruffle
    const z = 0.64 + 0.15 * Math.sin(sv * Math.PI * 0.72)
      + 0.020 * Math.sin(u * Math.PI * 5 + v * 1.1) * (0.25 + v)
      - 0.22 * Math.abs(u - 0.5) ** 1.6;
    return new THREE.Vector3(x, y, z);
  };
  g.add(clothGrid(80, 48, chestPoint, fabric));
  const hemPts = [];
  for (let i = 0; i <= 64; i++) hemPts.push(chestPoint(i / 64, 1));
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hemPts), 128, 0.024, 14), trimMat));
  // 5) Drape punggung: menutup bahu/punggung atas, ekor samping turun
  //    di luar lebar tas kurir, tengah berhenti di atas tas.
  const backPoint = (u, v) => {
    const side = Math.abs(u - 0.5) * 2;
    const sv = v * v * (3 - 2 * v);
    const x = (u - 0.5) * (1.45 + sv * 0.55);
    const y = -0.52 - sv * (0.34 + 0.52 * side ** 1.8); // hem rapi tanpa ruffle
    const z = -0.66 - 0.16 * Math.sin(sv * Math.PI * 0.7)
      - 0.018 * Math.sin(u * Math.PI * 5) * v + 0.18 * side ** 2;
    return new THREE.Vector3(x, y, z);
  };
  g.add(clothGrid(80, 44, backPoint, fabric));
  const backHem = [];
  for (let i = 0; i <= 64; i++) backHem.push(backPoint(i / 64, 1));
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(backHem), 128, 0.030, 14), trimMat));

  // 6) Panel samping + punggung atas: menutup pipi samping, telinga,
  //    dan belakang kepala (tidak ada kulit/rambut menyembul), menyatu
  //    dari cangkang ke cape bahu.
  // Panel samping+belakang SATU kain melingkar kontinu (smooth):
  // membungkus ellipsoid kepala dari sisi depan kiri, lewat samping
  // dan belakang, ke sisi depan kanan — tanpa sambungan/sirip lancip
  // antar panel. Atas menyempit masuk di bawah cangkang, ke bawah
  // melebar smoothstep mengikuti bahu, belakang berhenti di atas tas.
  g.add(clothGrid(160, 48, (u, v) => {
    const a = 1.02 + u * (Math.PI * 2 - 2.04); // 1,02 = sisi depan, π = belakang
    const sv = v * v * (3 - 2 * v);
    const yTop = 0.52 - 0.20 * Math.max(-Math.cos(a), 0) ** 1.2
      - 0.20 * Math.max(Math.cos(a), 0) ** 2;
    const yBot = -1.00 - 0.26 * Math.sin(a) ** 2 + 0.10 * Math.max(-Math.cos(a), 0);
    const y = yTop + (yBot - yTop) * sv;
    const ripple = 1 + 0.012 * Math.sin(a * 6 + v * 1.5) * v; // lipatan lembut
    const rx = (0.99 + (1.22 - 0.99) * sv) * ripple; // di luar lebar kepala: kulit tidak menyembul
    const rz = (0.84 + (0.98 - 0.84) * sv) * ripple;
    return new THREE.Vector3(Math.sin(a) * rx, y, -0.03 + Math.cos(a) * rz);
  }, fabric));
  for (const s of [-1, 1]) { // pengisi sisi kepala: tidak ada segitiga kulit
    const cheek = ball(0.52, fabric, 0.20, 0.95, 1.25);
    cheek.position.set(s * 0.88, -0.30, 0.02); g.add(cheek);
  }
  const brooch = ball(0.075, plastic('#fdf6ec', { roughness: 0.25 }), 1, 1, 0.55);
  brooch.position.set(0.60, -0.62, 0.78); g.add(brooch);
  const broochCore = ball(0.035, plastic('#e8b64c', { metalness: 0.5, roughness: 0.3 }), 1, 1, 0.6);
  broochCore.position.set(0.60, -0.62, 0.83); g.add(broochCore);
  return g;
}

function addHeadAccessory(headGroup, preset, mats) {
  const acc = preset.accessory;
  const col = preset.accessoryColor;
  const g = new THREE.Group();
  g.position.y = 0.70; // pusat kepala
  headGroup.add(g);
  // Aset rambut runcing bermodel (hair.js): preset.hairModel atau
  // accessory 'rambut-<model>'. Anak headGroup => nempel semua pose.
  const hairModel = HAIR_MODELS.includes(preset.hairModel) ? preset.hairModel
    : (typeof acc === 'string' && HAIR_MODELS.includes(acc.replace(/^rambut-/, ''))
        ? acc.replace(/^rambut-/, '') : null);
  if (hairModel) {
    g.add(makeHair(hairModel, preset.hair));
    if (acc === 'rambut-ikat') { // ikat merah tipis di atas rambut (Dimas)
      const ikatMat = plastic(col || '#c0272d', { roughness: 0.85 });
      const band = mesh(new THREE.TorusGeometry(0.92, 0.065, 10, 44), ikatMat, 0, 0.52, -0.05);
      band.rotation.x = Math.PI / 2 + 0.05; band.scale.set(1.08, 0.88, 1); g.add(band);
      const knot = ball(0.14, ikatMat, 1, 0.9, 1);
      knot.position.set(0.98, 0.52, 0.28); g.add(knot);
      for (const dz of [0.20, 0.42]) {
        const tail = block(0.14, 0.44, 0.07, ikatMat, 0.03);
        tail.position.set(1.04, 0.26, dz); tail.rotation.z = 0.16; g.add(tail);
      }
    }
  } else if (acc === 'beanie') {
    // Beanie hero sampel: kubah RENDAH melebar melewati sisi kepala,
    // brim ribbed tebal, pompom putih besar di tengah atas. Versi
    // pertama kubahnya terlalu tinggi/helm dan pompomnya nyempil.
    const beanieMat = plastic(col || '#17171c', { roughness: 0.92 });
    const dome = ball(1.0, beanieMat, 1.10, 0.38, 0.94);
    dome.position.set(0, 0.60, -0.04); g.add(dome);
    const brim = cyl(1.08, 1.12, 0.42, beanieMat, 40);
    brim.scale.z = 0.90; brim.position.y = 0.45; g.add(brim);
    for (let i = 0; i < 30; i++) { // rusuk rajutan rapat, terbaca di frame
      const a = i / 30 * Math.PI * 2;
      const rib = block(0.055, 0.38, 0.055,
        plastic(shadeOf(col || '#17171c', i % 2 ? 1.55 : 0.72), { roughness: 0.95 }), 0.025);
      rib.position.set(Math.sin(a) * 1.11, 0.45, Math.cos(a) * 1.0);
      rib.rotation.y = a; g.add(rib);
    }
    // gulungan samping brim khas beanie kit asli (tanpa pompom)
    for (const sd of [-1, 1]) {
      const roll = ball(0.24, beanieMat, 0.72, 0.95, 1.05);
      roll.position.set(sd * 1.02, 0.46, -0.02); g.add(roll);
    }
    // jambang rambut cokelat tipis di sisi (sampel: rambut terlihat di tepi)
    for (const s of [-1, 1]) {
      const lock = block(0.16, 0.48, 0.72, mats.hair, 0.07);
      lock.position.set(s * 0.88, 0.02, -0.18); g.add(lock);
    }
  } else if (acc === 'mahkota') {
    // Mahkota miring khas Budi presiden: band + 6 ruji + permata.
    // Anak headGroup => nempel di kepala di pose duduk/tidur/panik.
    const gold = plastic(col || '#f2b705', { metalness: 0.55, roughness: 0.32 });
    const crown = new THREE.Group();
    crown.position.set(0.10, 0.58, 0);
    crown.rotation.z = preset.crownTilt ?? -0.14;
    crown.rotation.x = -0.06;
    g.add(crown);
    const band = cyl(0.84, 0.90, 0.36, gold, 24);
    band.scale.z = 0.86; crown.add(band);
    const rim = mesh(new THREE.TorusGeometry(0.91, 0.06, 10, 32), gold, 0, -0.20, 0);
    rim.rotation.x = Math.PI / 2; rim.scale.y = 0.86; crown.add(rim);
    const gemCols = ['#c0272d', '#2b6e8f', '#2f9e6e'];
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      const spike = mesh(new THREE.ConeGeometry(0.17, 0.42, 4), gold,
        Math.sin(a) * 0.82, 0.38, Math.cos(a) * 0.70);
      spike.rotation.y = Math.PI / 4; crown.add(spike);
      const orb = ball(0.085, gold);
      orb.position.set(Math.sin(a) * 0.82, 0.63, Math.cos(a) * 0.70); crown.add(orb);
      if (i % 2 === 0) {
        const gem = ball(0.11, plastic(gemCols[(i / 2) % 3], { roughness: 0.2 }), 1, 1.25, 0.55);
        gem.position.set(Math.sin(a) * 0.92, 0, Math.cos(a) * 0.78); crown.add(gem);
      }
    }
    g.add(messyHair(mats.hair)); // rambut acak di bawah mahkota
  } else if (acc === 'helm-pasukan' || acc === 'helm') {
    const helmMat = plastic(col || '#3d5a34', { roughness: 0.45 });
    const dome = ball(0.96, helmMat, 1.02, 0.68, 0.94);
    dome.position.y = 0.42; g.add(dome);
    const brim = cyl(1.0, 1.04, 0.16, helmMat, 32);
    brim.scale.z = 0.92; brim.position.y = 0.30; g.add(brim);
    const ridge = block(0.22, 0.18, 1.15, plastic(shadeOf(col || '#3d5a34', 0.8)), 0.06);
    ridge.position.y = 0.92; g.add(ridge);
    const strap = block(1.30, 0.10, 0.08, plastic('#2a2a2a'), 0.03);
    strap.position.set(0, -0.28, 0.60); g.add(strap); // tali dagu di bawah mulut
  } else if (acc === 'helm-kurir') {
    const helmMat = plastic(col || '#1c1c20', { roughness: 0.3 });
    const shell = ball(0.92, helmMat, 1.0, 0.88, 0.96);
    shell.position.set(0, 0.38, -0.14); g.add(shell);
    const visor = ball(0.62, plastic('#2a2f3a', { roughness: 0.15 }), 1.15, 0.40, 0.7);
    visor.position.set(0, 0.52, 0.66); g.add(visor);
  } else if (acc === 'kopyah' || acc === 'peci') {
    const k = cyl(0.78, 0.86, 0.62, plastic(col || '#15151a', { roughness: 0.8 }), 28);
    k.scale.z = 0.88; k.position.y = 0.66; k.rotation.z = 0.03; g.add(k);
    const top = ball(0.78, plastic(col || '#15151a', { roughness: 0.8 }), 1, 0.30, 0.88);
    top.position.y = 0.96; g.add(top);
  } else if (acc === 'topi-polisi') {
    const capMat = plastic(col || '#22355e');
    const cap = cyl(0.82, 0.92, 0.55, capMat, 28);
    cap.scale.z = 0.9; cap.position.y = 0.64; g.add(cap);
    const brim = block(1.05, 0.12, 0.62, plastic('#15151f'), 0.05);
    brim.position.set(0, 0.40, 0.82); g.add(brim);
    const badge = ball(0.19, plastic('#f2b705', { metalness: 0.5, roughness: 0.35 }), 1, 1.15, 0.4);
    badge.position.set(0, 0.70, 0.80); g.add(badge);
  } else if (acc === 'hijab') {
    g.add(makeHijab(preset)); // kain syar'i berlipatan, lihat makeHijab
  } else if (acc === 'sanggul') {
    g.add(hairCap(mats.hair));
    const bun = ball(0.40, mats.hair, 1, 0.92, 1);
    bun.position.set(0, 0.86, -0.72); g.add(bun);
    const pin = ball(0.09, plastic('#f2b705', { metalness: 0.5, roughness: 0.3 }));
    pin.position.set(0.30, 0.92, -0.55); g.add(pin);
  } else if (acc === 'cap' || acc === 'topi-merah') {
    const capMat = plastic(col || (acc === 'topi-merah' ? '#c0272d' : '#2b6e8f'));
    const dome = ball(0.88, capMat, 1.0, 0.66, 0.96);
    dome.position.y = 0.60; g.add(dome);
    const brim = block(1.0, 0.12, 0.66, capMat, 0.05);
    brim.position.set(0, 0.36, 0.86); g.add(brim);
  } else if (acc === 'rambut-ikat') {
    // Rambut hitam penuh menutupi kepala + ikat merah tipis di atas rambut
    // (pengganti bandana kubah Dimas; wajah tetap kelihatan penuh).
    g.add(fullHair(mats.hair, preset));
    const ikatMat = plastic(col || '#c0272d', { roughness: 0.85 });
    const band = mesh(new THREE.TorusGeometry(0.88, 0.085, 10, 44), ikatMat, 0, 0.44, -0.03);
    band.rotation.x = Math.PI / 2 + 0.05; band.scale.set(1.08, 0.88, 1); g.add(band);
    const knot = ball(0.15, ikatMat, 1, 0.9, 1);
    knot.position.set(0.94, 0.44, 0.30); g.add(knot);
    for (const dz of [0.20, 0.42]) {
      const tail = block(0.15, 0.48, 0.07, ikatMat, 0.03);
      tail.position.set(1.00, 0.16, dz); tail.rotation.z = 0.16; g.add(tail);
    }
  } else if (acc === 'baret-hijau' || acc === 'bandana') {
    const capMat = plastic(col || (acc === 'baret-hijau' ? '#2f6e3e' : '#1c1c20'));
    const dome = ball(0.86, capMat, 1.06, 0.48, 0.98);
    dome.position.set(0.08, 0.56, 0); dome.rotation.z = -0.08; g.add(dome);
    const band = cyl(0.84, 0.88, 0.22, capMat, 28);
    band.scale.z = 0.9; band.position.y = 0.38; g.add(band);
    if (acc === 'baret-hijau') {
      const emblem = ball(0.12, plastic('#f2b705', { metalness: 0.5, roughness: 0.3 }), 1, 1.2, 0.4);
      emblem.position.set(0.46, 0.56, 0.72); g.add(emblem);
    }
    if (acc === 'bandana') { // simpul + dua ekor kain di samping, wajah bebas
      const knot = ball(0.17, capMat, 1, 0.9, 1);
      knot.position.set(0.86, 0.42, 0.28); g.add(knot);
      for (const dz of [0.16, 0.42]) {
        const tail = block(0.16, 0.55, 0.07, capMat, 0.03);
        tail.position.set(0.94, 0.10, dz); tail.rotation.z = 0.18; g.add(tail);
      }
      for (const sd of [-1, 1]) { // jambang rambut hitam di bawah bandana
        const lock = block(0.16, 0.52, 0.70, mats.hair, 0.07);
        lock.position.set(sd * 0.88, 0.02, -0.16); g.add(lock);
      }
    }
  } else if (acc === 'caping') {
    const cone = mesh(new THREE.ConeGeometry(1.45, 0.58, 32), plastic(col || '#d9b36b', { roughness: 0.9 }));
    cone.position.y = 0.72; g.add(cone);
  } else if (acc === 'topi-koki') {
    const band = cyl(0.80, 0.86, 0.36, plastic('#ffffff'), 28);
    band.scale.z = 0.9; band.position.y = 0.56; g.add(band);
    const puff = ball(0.86, plastic('#ffffff', { roughness: 0.9 }), 1.05, 0.74, 0.98);
    puff.position.y = 1.0; g.add(puff);
  } else if (acc === 'helm-astronot') {
    const bubble = ball(1.05, new THREE.MeshPhysicalMaterial({ color: '#cfe8f7',
      transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0 }), 1, 1.05, 0.98);
    bubble.position.y = 0.08; g.add(bubble);
    const ring = mesh(new THREE.TorusGeometry(0.82, 0.10, 10, 32), plastic('#d4dae4'), 0, -0.78, 0);
    ring.rotation.x = Math.PI / 2; g.add(ring);
  } else if (acc === 'rambut-acak') {
    g.add(messyHair(mats.hair));
  } else if (acc === 'none' || !acc) {
    g.add(hairCap(mats.hair));
  } else {
    g.add(hairCap(mats.hair));
  }
  return g;
}
export const HEAD_ACCESSORIES = ['beanie', 'mahkota', 'helm-pasukan', 'helm-kurir',
  'kopyah', 'topi-polisi', 'hijab', 'sanggul', 'cap', 'topi-merah', 'baret-hijau',
  'bandana', 'rambut-ikat', 'caping', 'topi-koki', 'helm-astronot', 'rambut-acak',
  'rambut-spiky', 'rambut-poni-samping', 'rambut-mohawk', 'rambut-acak-natural',
  'rambut-undercut', 'none'];

// Detail dada jas: kemeja putih segitiga + lapel + dasi geometri.
// Anak torsoGroup: nempel di semua pose, tidak jadi lempeng datar.
function addJasDetail(torsoGroup, preset, outfit) {
  const def = OUTFITS[outfit];
  const z = BASE_BODY.torsoD / 2;
  const shirtPanel = flatShape([[-0.42, 0.72], [0.42, 0.72], [0.20, -0.55], [-0.20, -0.55]],
    plastic('#f5f2ea', { roughness: 0.8 }), 0.04);
  shirtPanel.position.set(0, 0.72, z - 0.01);
  torsoGroup.add(shirtPanel);
  for (const s of [-1, 1]) { // lapel miring
    const lapel = flatShape([[0, 0.72], [s * 0.46, 0.60], [s * 0.30, -0.30], [s * 0.10, -0.62]],
      plastic(shadeOf(preset.shirt, 0.78)), 0.06);
    lapel.position.set(0, 0.72, z + 0.02);
    torsoGroup.add(lapel);
    const pocket = block(0.34, 0.10, 0.06, plastic(shadeOf(preset.shirt, 0.8)), 0.03);
    pocket.position.set(s * 0.55, 0.28, z + 0.02); torsoGroup.add(pocket);
  }
  // dasi: simpul + bilah meruncing, miring sedikit bila kebesaran
  const tieMat = plastic(preset.tie || '#c0272d', { roughness: 0.5 });
  const tie = new THREE.Group();
  tie.position.set(0, 1.38, z + 0.07);
  tie.rotation.z = def.oversized ? (preset.tieTilt ?? -0.10) : (preset.tieTilt ?? 0);
  const knot = block(0.24, 0.26, 0.12, tieMat, 0.05);
  knot.position.y = -0.06; tie.add(knot);
  const blade = flatShape([[-0.13, -0.16], [0.13, -0.16], [0.17, -0.78], [0, -0.98], [-0.17, -0.78]],
    tieMat, 0.07);
  tie.add(blade);
  torsoGroup.add(tie);
  // kancing jas + ekor jas belakang/samping (kebesaran: lebih panjang)
  for (let i = 0; i < 2; i++) {
    const btn = ball(0.07, plastic('#1c1c22'), 1, 1, 0.5);
    btn.position.set(0.30, 0.18 - i * 0.34, z + 0.04); torsoGroup.add(btn);
  }
  const tailLen = def.oversized ? 0.95 : 0.62;
  const tail = block(BASE_BODY.torsoW * (def.oversized ? 1.04 : 0.98), tailLen, 0.14,
    plastic(preset.shirt), 0.06);
  tail.position.set(0, -tailLen / 2 + 0.18, -z - 0.04);
  tail.rotation.x = 0.08;
  torsoGroup.add(tail);
  if (def.ajudan) { // name tag + pin bendera kecil: terbaca ajudan rapi
    const tag = block(0.34, 0.13, 0.05, plastic('#f2b705', { metalness: 0.4, roughness: 0.4 }), 0.02);
    tag.position.set(-0.52, 1.05, z + 0.03); torsoGroup.add(tag);
  }
}

export function makeCharacter(presetInput) {
  const preset = resolvePreset(presetInput);
  const outfit = outfitOf(preset);
  const def = OUTFITS[outfit];
  const mats = {
    skin: plastic(preset.skin, { roughness: 0.52 }),
    hair: plastic(preset.hair, { roughness: 0.82 }),
    shirt: plastic(preset.shirt),
    pants: plastic(preset.pants),
  };

  const group = new THREE.Group();
  const body = new THREE.Group(); // rootY/squash pose diterapkan di sini
  group.add(body);

  // kaki + pinggul blok
  const legL = makeLeg(-1, preset, outfit, mats);
  const legR = makeLeg(1, preset, outfit, mats);
  body.add(legL.hip, legR.hip);
  const hips = block(1.72, 0.52, 0.98, mats.pants, 0.12);
  hips.position.y = BASE_BODY.hipY + 0.10;
  body.add(hips);
  if (preset.skirt) {
    const skirt = cyl(0.78, 1.12, 1.55, mats.pants, 28);
    skirt.scale.z = 0.82; skirt.position.y = 0.95; body.add(skirt);
  }

  // torso blok lebar; panel depan bertekstur untuk garis/bunga/hoodie/piyama
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = BASE_BODY.hipY + 0.22;
  body.add(torsoGroup);
  const torsoScale = def.oversized ? 1.14 : 1;
  const torso = block(BASE_BODY.torsoW * torsoScale, BASE_BODY.torsoH, BASE_BODY.torsoD, mats.shirt, 0.22);
  torso.position.y = 0.75;
  torsoGroup.add(torso);
  // perut/bidang depan sedikit menonjol membulat seperti hoodie sampel,
  // bukan papan datar (detail jas/seragam tetap geometri di atasnya)
  if (!def.jas && !def.seragam) {
    const belly = ball(0.86, mats.shirt, 1.02 * torsoScale, 0.82, 0.34);
    belly.position.set(0, 0.69, BASE_BODY.torsoD / 2 - 0.28);
    torsoGroup.add(belly);
  }
  const front = new THREE.Mesh(new THREE.PlaneGeometry(BASE_BODY.torsoW * torsoScale - 0.06, BASE_BODY.torsoH - 0.06),
    new THREE.MeshStandardMaterial({ map: torsoFrontTexture(preset, outfit), roughness: 0.62 }));
  front.position.set(0, 0.75, BASE_BODY.torsoD / 2 + 0.012);
  front.receiveShadow = true;
  torsoGroup.add(front);
  if (def.stripes) { // garis melingkar badan (samping + belakang ikut)
    for (const fy of [0.10, 0.50, 0.90, 1.30]) {
      const band = block(BASE_BODY.torsoW * torsoScale + 0.03, 0.19, BASE_BODY.torsoD + 0.03,
        plastic('#ffffff'), 0.06);
      band.position.y = fy; torsoGroup.add(band);
    }
    // panel depan digambar ulang di atas band supaya kancing/kantong utuh
    front.position.z = BASE_BODY.torsoD / 2 + 0.045;
  }
  const collar = block(0.86, 0.24, 0.80, plastic(shadeOf(preset.shirt, 0.85)), 0.09);
  collar.position.y = 1.54;
  torsoGroup.add(collar);
  if (def.hoodie) {
    // kerah hoodie tinggi melingkar + kantong kanguru timbul, dua
    // siluet yang paling terbaca dari hero sampel selain beanie
    const hoodCollar = mesh(new THREE.TorusGeometry(0.54, 0.15, 14, 32),
      plastic(shadeOf(preset.shirt, 0.94)), 0, 1.54, 0.02);
    hoodCollar.rotation.x = Math.PI / 2 - 0.18;
    hoodCollar.scale.set(1.12, 0.92, 1);
    torsoGroup.add(hoodCollar);
    const pocket = flatShape([[-0.52, 0.22], [0.52, 0.22], [0.42, -0.26], [-0.42, -0.26]],
      plastic(shadeOf(preset.shirt, 0.92)), 0.10);
    pocket.position.set(0, 0.30, BASE_BODY.torsoD / 2 + 0.015);
    torsoGroup.add(pocket);
  }
  if (def.jas) addJasDetail(torsoGroup, preset, outfit);
  if (def.seragam) {
    const belt = block(BASE_BODY.torsoW + 0.04, 0.24, BASE_BODY.torsoD + 0.04, plastic('#2a2a2a'), 0.05);
    belt.position.y = 0.10; torsoGroup.add(belt);
    const buckle = block(0.30, 0.18, 0.06, plastic('#f2b705', { metalness: 0.5, roughness: 0.35 }), 0.02);
    buckle.position.set(0, 0.10, BASE_BODY.torsoD / 2 + 0.05); torsoGroup.add(buckle);
    for (const s of [-1, 1]) {
      const pocket = block(0.42, 0.36, 0.08, plastic(shadeOf(preset.shirt, 0.82)), 0.04);
      pocket.position.set(s * 0.48, 0.62, BASE_BODY.torsoD / 2 + 0.03); torsoGroup.add(pocket);
      const chest = block(0.40, 0.30, 0.08, plastic(shadeOf(preset.shirt, 0.82)), 0.04);
      chest.position.set(s * 0.48, 1.14, BASE_BODY.torsoD / 2 + 0.03); torsoGroup.add(chest);
    }
    const strap = block(0.20, 1.55, 0.06, plastic('#5b4632'), 0.03);
    strap.position.set(0.05, 0.78, BASE_BODY.torsoD / 2 + 0.06);
    strap.rotation.z = 0.62; torsoGroup.add(strap); // selempang pasukan
  }
  if (preset.apron) {
    const apron = block(1.45, 1.45, 0.12, plastic(preset.outerColor || '#f2e6d8'), 0.06);
    apron.position.set(0, 0.48, BASE_BODY.torsoD / 2 + 0.07);
    torsoGroup.add(apron);
    const pocket = block(0.62, 0.46, 0.07, plastic('#d9b98c'), 0.04);
    pocket.position.set(0, 0.30, BASE_BODY.torsoD / 2 + 0.15);
    torsoGroup.add(pocket);
  }
  if (preset.badge) {
    const badge = ball(0.20, plastic('#f2b705', { metalness: 0.5, roughness: 0.35 }), 1, 1.15, 0.4);
    badge.position.set(-0.48, 1.08, BASE_BODY.torsoD / 2 + 0.05);
    torsoGroup.add(badge);
  }
  if (preset.outerItem && preset.outerItem !== 'apron') {
    const outer = block(BASE_BODY.torsoW + 0.14, 1.28, BASE_BODY.torsoD + 0.14,
      plastic(preset.outerColor || '#3d4f30'), 0.12);
    outer.position.y = 0.78; torsoGroup.add(outer);
    // panel depan baju tetap terlihat di atas luaran terbuka
    front.position.z = BASE_BODY.torsoD / 2 + 0.10;
    if (preset.outerItem === 'rompi') { // panel rompi terbuka: kaos tetap kelihatan di tengah
      const rompiMat = plastic(preset.outerColor || '#333a44');
      for (const sd of [-1, 1]) {
        const panel = block(0.62, 1.30, 0.10, rompiMat, 0.05);
        panel.position.set(sd * 0.58, 0.78, BASE_BODY.torsoD / 2 + 0.13); torsoGroup.add(panel);
        const pocket = block(0.44, 0.40, 0.09, plastic(shadeOf(preset.outerColor || '#333a44', 1.45)), 0.04);
        pocket.position.set(sd * 0.58, 0.92, BASE_BODY.torsoD / 2 + 0.20); torsoGroup.add(pocket);
        const flap = block(0.46, 0.13, 0.10, plastic(shadeOf(preset.outerColor || '#333a44', 0.7)), 0.03);
        flap.position.set(sd * 0.58, 1.15, BASE_BODY.torsoD / 2 + 0.20); torsoGroup.add(flap);
        const stripe = block(0.62, 0.15, 0.11, plastic('#f2d13d', { roughness: 0.35 }), 0.03);
        stripe.position.set(sd * 0.58, 0.34, BASE_BODY.torsoD / 2 + 0.14); torsoGroup.add(stripe);
      }
    }
  }
  if (preset.toolBelt) { // sabuk perkakas: ikat pinggang + kantong + gagang obeng
    const belt = block(BASE_BODY.torsoW + 0.10, 0.26, BASE_BODY.torsoD + 0.10,
      plastic('#5b3a22', { roughness: 0.8 }), 0.05);
    belt.position.y = 0.06; torsoGroup.add(belt);
    const buckle = block(0.34, 0.20, 0.07, plastic('#c0c8d4', { metalness: 0.5, roughness: 0.3 }), 0.02);
    buckle.position.set(0, 0.06, BASE_BODY.torsoD / 2 + 0.08); torsoGroup.add(buckle);
    for (const sd of [-1, 1]) {
      const pouch = block(0.42, 0.52, 0.26, plastic('#7a5230', { roughness: 0.85 }), 0.06);
      pouch.position.set(sd * 0.72, -0.16, 0.52); torsoGroup.add(pouch);
      const grip = cyl(0.07, 0.07, 0.34, plastic(sd < 0 ? '#c0272d' : '#2b6e8f'));
      grip.position.set(sd * 0.72, 0.24, 0.52); grip.rotation.z = sd * 0.15; torsoGroup.add(grip);
    }
  }

  // lengan
  const armL = makeArm(-1, preset, outfit, mats);
  const armR = makeArm(1, preset, outfit, mats);
  torsoGroup.add(armL.shoulder, armR.shoulder);

  // kepala blok pendek-lebar; wajah plane di bidang depan
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.62;
  torsoGroup.add(headGroup);
  const neck = block(0.52, 0.34, 0.52, mats.skin, 0.10);
  neck.position.y = 0.02; headGroup.add(neck);
  // Kepala membulat berisi: blok radius besar + pipi/rahang ellipsoid
  // menyatu di bawah. Ini beda utama dari kepala kotak versi pertama.
  const head = block(BASE_BODY.headW, BASE_BODY.headH, BASE_BODY.headD, mats.skin, 0.34);
  head.position.y = 0.72; headGroup.add(head);
  // rahang menyatu di dalam siluet kepala (tidak menonjol ke depan
  // bidang wajah, tidak jadi kantong pipi)
  const jaw = ball(0.82, mats.skin, 1.04, 0.54, 0.78);
  jaw.position.set(0, 0.36, -0.02); headGroup.add(jaw);
  for (const s of [-1, 1]) {
    if (preset.accessory === 'hijab' || preset.accessory === 'rambut-ikat') continue; // rambut penuh menutup telinga
    const ear = block(0.16, 0.34, 0.34, mats.skin, 0.08);
    ear.position.set(s * (BASE_BODY.headW / 2 + 0.02), 0.64, 0);
    headGroup.add(ear);
  }
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = faceCanvas.height = 384;
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  faceTex.anisotropy = 4;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 1.16),
    new THREE.MeshBasicMaterial({ map: faceTex, transparent: true }));
  face.position.set(0, 0.68, BASE_BODY.headD / 2 + 0.045);
  headGroup.add(face);

  addHeadAccessory(headGroup, preset, mats);

  // kacamata: anak headGroup, lensa sejajar mata, gagang ke telinga
  if (preset.glasses) {
    const gMat = plastic(preset.glassesColor || '#1c1c20', { roughness: 0.3 });
    for (const s of [-1, 1]) {
      const lens = mesh(new THREE.TorusGeometry(0.27, 0.05, 10, 28), gMat, s * 0.38, 0.82, 0.76);
      headGroup.add(lens);
      if (preset.glasses === 'kacamata-hitam') {
        const glass = ball(0.25, plastic('#15151f', { roughness: 0.12 }), 1, 1, 0.25);
        glass.position.set(s * 0.38, 0.82, 0.75); headGroup.add(glass);
      }
      const temple = block(0.06, 0.06, 0.95, gMat, 0.02);
      temple.position.set(s * 0.86, 0.94, 0.24); headGroup.add(temple);
    }
    const bridge = block(0.26, 0.06, 0.06, gMat, 0.02);
    bridge.position.set(0, 0.90, 0.76); headGroup.add(bridge);
  }
  if (preset.mask === 'masker-medis' || preset.mask === 'masker-kain') {
    const m = block(0.95, 0.55, 0.16, plastic(preset.maskColor || '#a8dcf5'), 0.09);
    m.position.set(0, 0.38, 0.72); headGroup.add(m);
  }
  if (preset.mask === 'penutup-mata') {
    const patch = ball(0.28, plastic(preset.maskColor || '#1c1c20'), 1, 1, 0.35);
    patch.position.set(0.38, 0.82, 0.74); headGroup.add(patch);
  }
  // tas punggung / selempang (anak torso)
  if (preset.bag === 'ransel' || preset.bag === 'tas-kurir') {
    const pack = block(1.15, 1.45, 0.60, plastic(preset.bagColor || '#8a5a2b'), 0.16);
    pack.position.set(0, 0.85, -0.82); torsoGroup.add(pack);
    for (const s of [-1, 1]) {
      const strapB = block(0.16, 1.25, 0.07, plastic(preset.bagColor || '#8a5a2b'), 0.03);
      strapB.position.set(s * 0.52, 0.85, BASE_BODY.torsoD / 2 + 0.05); torsoGroup.add(strapB);
    }
  } else if (preset.bag === 'tas-perkakas') {
    const pack = block(1.30, 1.25, 0.62, plastic(preset.bagColor || '#6e4a2f', { roughness: 0.85 }), 0.12);
    pack.position.set(0, 0.72, -0.84); torsoGroup.add(pack);
    const flap = block(1.34, 0.42, 0.66, plastic(shadeOf(preset.bagColor || '#6e4a2f', 0.72), { roughness: 0.85 }), 0.08);
    flap.position.set(0, 1.22, -0.84); torsoGroup.add(flap);
    const handle = mesh(new THREE.TorusGeometry(0.34, 0.07, 10, 24, Math.PI),
      plastic('#3a2a1a', { roughness: 0.7 }), 0, 1.42, -0.84);
    torsoGroup.add(handle);
    for (const sd of [-1, 1]) { // perkakas menyembul dari tas
      const shaft = cyl(0.05, 0.05, 0.62, plastic('#c0c8d4', { metalness: 0.5, roughness: 0.3 }));
      shaft.position.set(sd * 0.42, 1.58, -0.84); shaft.rotation.z = sd * 0.22; torsoGroup.add(shaft);
      const grip = cyl(0.09, 0.09, 0.30, plastic(sd < 0 ? '#c0272d' : '#e8a13a'));
      grip.position.set(sd * 0.49, 1.86, -0.84); grip.rotation.z = sd * 0.22; torsoGroup.add(grip);
      const strapB = block(0.17, 1.25, 0.07, plastic(preset.bagColor || '#6e4a2f'), 0.03);
      strapB.position.set(sd * 0.54, 0.85, BASE_BODY.torsoD / 2 + 0.16); torsoGroup.add(strapB);
    }
  } else if (preset.bag === 'tas-selempang') {
    const pouch = block(0.80, 0.62, 0.34, plastic(preset.bagColor || '#8a5a2b'), 0.10);
    pouch.position.set(0.72, 0.30, 0.42); torsoGroup.add(pouch);
    const strapS = block(0.13, 1.9, 0.06, plastic(preset.bagColor || '#8a5a2b'), 0.02);
    strapS.position.set(0.08, 0.85, BASE_BODY.torsoD / 2 + 0.06);
    strapS.rotation.z = 0.60; torsoGroup.add(strapS);
  }
  // leher: dasi lepas/syal/medali (jas sudah punya dasi sendiri)
  if (preset.neckItem === 'dasi' && !def.jas) {
    const tieMat = plastic(preset.neckColor || '#c0272d');
    const knot = block(0.24, 0.26, 0.12, tieMat, 0.05);
    knot.position.set(0, 1.32, BASE_BODY.torsoD / 2 + 0.06); torsoGroup.add(knot);
    const blade = flatShape([[-0.13, 0], [0.13, 0], [0.17, -0.62], [0, -0.82], [-0.17, -0.62]], tieMat, 0.07);
    blade.position.set(0, 1.20, BASE_BODY.torsoD / 2 + 0.05); torsoGroup.add(blade);
  } else if (preset.neckItem === 'syal') {
    const scarf = mesh(new THREE.TorusGeometry(0.46, 0.16, 12, 28),
      plastic(preset.neckColor || '#c0272d'), 0, 1.48, 0.04);
    scarf.rotation.x = Math.PI / 2 - 0.2; torsoGroup.add(scarf);
    const tail = block(0.34, 0.85, 0.08, plastic(preset.neckColor || '#c0272d'), 0.04);
    tail.position.set(0.34, 0.95, BASE_BODY.torsoD / 2 + 0.06); tail.rotation.z = 0.12;
    torsoGroup.add(tail);
  } else if (preset.neckItem === 'medali' || preset.neckItem === 'id-card') {
    const ribbon = mesh(new THREE.TorusGeometry(0.44, 0.04, 8, 28),
      plastic(preset.neckItem === 'medali' ? '#c0272d' : '#2b4a8f'), 0, 1.22, 0.20);
    ribbon.rotation.x = Math.PI / 2 - 0.55; torsoGroup.add(ribbon);
    const pendant = preset.neckItem === 'medali'
      ? ball(0.19, plastic(preset.neckColor || '#f2b705', { metalness: 0.55, roughness: 0.3 }), 1, 1, 0.4)
      : block(0.38, 0.50, 0.06, plastic('#f5f2ea'), 0.03);
    pendant.position.set(0, 0.80, BASE_BODY.torsoD / 2 + 0.08); torsoGroup.add(pendant);
  }
  // benda di tangan kanan: anak pergelangan, mengikuti lengan
  if (preset.prop) {
    const holder = new THREE.Group();
    holder.position.set(0, -0.28, 0.22);
    if (preset.prop === 'mikrofon') holder.rotation.x = -1.15;
    if (preset.prop === 'payung') holder.rotation.z = 0.18;
    armR.wrist.add(holder);
    const propMat = plastic(preset.propColor || '#c9a06b');
    const id = preset.prop;
    if (id === 'buku') {
      const book = block(0.58, 0.74, 0.16, propMat, 0.04); book.position.y = -0.1; holder.add(book);
      const pages = block(0.50, 0.66, 0.06, plastic('#ffffff'), 0.02); pages.position.set(0, -0.1, 0.09); holder.add(pages);
    } else if (id === 'hp') {
      const phone = block(0.38, 0.68, 0.09, plastic('#1c1c20', { roughness: 0.2 }), 0.05);
      phone.rotation.x = -0.3; holder.add(phone);
      const screen = block(0.31, 0.57, 0.03, plastic('#a8dcf5', { roughness: 0.1 }), 0.02);
      screen.position.set(0, 0.02, 0.06); screen.rotation.x = -0.3; holder.add(screen);
    } else if (id === 'payung') {
      const shaft = cyl(0.04, 0.04, 4.0, plastic('#3a3a42')); shaft.position.y = 1.55; holder.add(shaft);
      const canopy = mesh(new THREE.CylinderGeometry(0.08, 1.45, 0.66, 24), propMat);
      canopy.position.y = 3.75; holder.add(canopy);
      const tip = ball(0.09, plastic('#3a3a42')); tip.position.y = 4.16; holder.add(tip);
    } else if (id === 'bola') {
      const b = ball(0.46, plastic(preset.propColor || '#ffffff')); b.position.y = -0.28; holder.add(b);
    } else if (id === 'paket') {
      const box = block(0.80, 0.64, 0.64, propMat, 0.05); box.position.y = -0.22; holder.add(box);
      const tape = block(0.82, 0.14, 0.66, plastic('#a87f4f'), 0.02); tape.position.y = -0.22; holder.add(tape);
    } else if (id === 'kunci-inggris') {
      holder.position.set(0.10, -0.30, 0.42); holder.rotation.z = -0.42;
      const steel = plastic(preset.propColor || '#c0c8d4', { metalness: 0.55, roughness: 0.28 });
      const handleK = block(0.23, 1.25, 0.14, steel, 0.06);
      handleK.position.y = 0.34; holder.add(handleK);
      const hole = ball(0.09, plastic('#8a94a4', { metalness: 0.5, roughness: 0.3 }), 1, 1, 0.6);
      hole.position.set(0, -0.18, 0.04); holder.add(hole);
      const jaw = mesh(new THREE.TorusGeometry(0.34, 0.14, 12, 28, Math.PI * 1.45), steel, 0, 1.18, 0);
      jaw.rotation.z = Math.PI * 0.78; holder.add(jaw);
      const jawTip = block(0.20, 0.30, 0.12, steel, 0.04);
      jawTip.position.set(0.30, 1.34, 0); jawTip.rotation.z = -0.35; holder.add(jawTip);
      const screw = cyl(0.10, 0.10, 0.16, plastic('#8a94a4', { metalness: 0.5, roughness: 0.3 }));
      screw.rotation.x = Math.PI / 2; screw.position.set(0, 0.86, 0.06); holder.add(screw);
    } else if (id === 'wajan') {
      const pan = cyl(0.52, 0.44, 0.16, plastic('#2e2e36', { roughness: 0.35 }));
      pan.position.set(0, -0.12, 0.42); holder.add(pan);
      const handleW = block(0.11, 0.08, 0.68, plastic('#1c1c20'), 0.03);
      handleW.position.set(0, -0.08, -0.05); holder.add(handleW);
    } else if (id === 'mikrofon') {
      const handleM = cyl(0.07, 0.09, 0.85, plastic('#2a2a32', { roughness: 0.35 }));
      handleM.position.y = 0.18; holder.add(handleM);
      const headM = ball(0.24, plastic('#3a3a44', { roughness: 0.6 }), 1, 1.1, 1);
      headM.position.y = 0.72; holder.add(headM);
      const ringM = cyl(0.16, 0.16, 0.12, plastic('#f2b705', { metalness: 0.4, roughness: 0.4 }));
      ringM.position.y = 0.48; holder.add(ringM);
    } else if (['sapu', 'tongkat', 'pedang-mainan', 'senapan-mainan', 'obor'].includes(id)) {
      const shaft = cyl(0.05, 0.05, 2.0, id === 'pedang-mainan'
        ? plastic('#c0c8d4', { metalness: 0.4, roughness: 0.3 }) : propMat);
      shaft.position.y = 0.5; holder.add(shaft);
      if (id === 'sapu') {
        const brush = mesh(new THREE.ConeGeometry(0.38, 0.82, 16), plastic('#d9b36b'));
        brush.position.y = -0.82; brush.rotation.x = Math.PI; holder.add(brush);
      }
      if (id === 'obor') {
        const flame = ball(0.28, new THREE.MeshBasicMaterial({ color: '#f2762e' }), 0.8, 1.35, 0.8);
        flame.position.y = 1.78; holder.add(flame);
      }
      if (id === 'senapan-mainan') {
        const bodyS = block(0.16, 0.26, 1.30, plastic('#3d4f30'), 0.05);
        bodyS.position.set(0, 0.12, 0.5); holder.add(bodyS);
      }
    } else if (id === 'stetoskop') {
      const tubeS = mesh(new THREE.TorusGeometry(0.38, 0.05, 8, 28, Math.PI * 1.3),
        plastic('#2a2a3a'), 0, 1.18, 0.52);
      tubeS.rotation.z = Math.PI * 0.85; torsoGroup.add(tubeS);
      const chest = ball(0.15, plastic('#c0c8d4', { metalness: 0.5, roughness: 0.3 }), 1, 1, 0.5);
      chest.position.set(0.34, 0.82, BASE_BODY.torsoD / 2 + 0.08); torsoGroup.add(chest);
    }
  }

  group.scale.setScalar(preset.scale || 1);
  group.userData = { seatY: BASE_BODY.seatY * (preset.scale || 1),
    height: BASE_BODY.totalHeight * (preset.scale || 1), outfit };

  // ekspresi berantai (facial acting) — API sama seperti sebelumnya
  let exprChain = null, exprChainOpts = {}, lastFaceKey = '';
  const drawParams = (params, key) => {
    if (key === lastFaceKey) return;
    lastFaceKey = key;
    drawFaceParams(faceCanvas, params);
    faceTex.needsUpdate = true;
  };
  const api = {
    group, preset, outfit,
    joints: { body, torsoGroup, headGroup, armL, armR, legL, legR },
    setExpression(name) {
      exprChain = null; lastFaceKey = '';
      drawFace(faceCanvas, name, { ...preset.face, eyeModel: preset.eyeModel, eyeColor: preset.eyeColor, bandage: preset.bandage ? 1 : 0 });
      faceTex.needsUpdate = true;
      api.expression = name;
      api.expressionState = { face: name, fromFace: name, k: 1, settled: true };
    },
    setExpressionChain(chain, opts = {}) {
      exprChain = chain;
      exprChainOpts = { parts: { ...preset.face, eyeModel: preset.eyeModel, eyeColor: preset.eyeColor, bandage: preset.bandage ? 1 : 0 }, ...opts };
      lastFaceKey = '';
      api.updateExpression(opts.t ?? 0);
      return validateExpressionChain(chain, opts);
    },
    transitionToExpression(name, { t0 = 0, trigger, dur, kind, intensity } = {}) {
      return api.setExpressionChain([
        { face: api.expression || 'smile', t: Math.min(0, t0 - 1), phase: 'baseline' },
        { face: name, t: t0, trigger, dur, kind, intensity, phase: kind === 'apex' ? 'apex' : 'recognition' },
      ], { t: t0 });
    },
    updateExpression(t) {
      if (!exprChain) return api.expressionState;
      const s = expressionAt(exprChain, t, exprChainOpts);
      const key = Object.values(s.params).map((v) => typeof v === 'number' ? v.toFixed(3) : v).join(',');
      drawParams(s.params, key);
      api.expression = s.face;
      api.expressionState = s;
      return s;
    },
    applyPose(poseInput, t = 0) {
      const p = resolvePose(poseInput, t);
      body.position.y = p.rootY;
      const sq = p.squash ?? 1, rest = 1 / Math.sqrt(sq);
      body.scale.set(rest, sq, rest);
      body.rotation.y = (p.hipYaw ?? 0) * D;
      body.rotation.z = (p.hipRoll ?? 0) * D;
      torsoGroup.rotation.x = p.torso * D;
      torsoGroup.rotation.y = (p.torsoYaw ?? 0) * D;
      headGroup.rotation.x = p.head[0] * D;
      headGroup.rotation.z = p.head[1] * D;
      headGroup.rotation.y = -(p.torsoYaw ?? 0) * 0.45 * D;
      armL.shoulder.rotation.x = -p.armL[0] * D;
      armL.shoulder.rotation.z = -p.armL[1] * D;
      armR.shoulder.rotation.x = -p.armR[0] * D;
      armR.shoulder.rotation.z = p.armR[1] * D;
      armL.elbow.rotation.x = p.elbowL * D;
      armR.elbow.rotation.x = p.elbowR * D;
      armL.wrist.rotation.x = p.elbowL * 0.25 * D;
      armR.wrist.rotation.x = p.elbowR * 0.25 * D;
      legL.hip.rotation.x = -p.legL * D;
      legR.hip.rotation.x = -p.legR * D;
      legL.knee.rotation.x = (p.kneeL ?? 0) * D;
      legR.knee.rotation.x = (p.kneeR ?? 0) * D;
      legL.ankle.rotation.x = (p.ankleL ?? -(p.kneeL ?? 0) * 0.35) * D;
      legR.ankle.rotation.x = (p.ankleR ?? -(p.kneeR ?? 0) * 0.35) * D;
    },
  };
  api.setExpression(preset.expression || 'smile');
  return api;
}
