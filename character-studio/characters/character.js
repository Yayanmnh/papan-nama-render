// character.js — builder karakter BODY STYLIZED MEMBULAT (standar baru
// 2026-12-26, referensi gambar Iyan "CONVENIENCE KID — STYLIZED 3D
// CHARACTER"): kepala besar membulat halus ±1/3 tinggi badan, wajah datar
// sederhana, telinga kecil menonjol, rambut pendek mengikuti kepala, leher
// pendek, torso kaos oversized membulat lengan pendek lebar, lengan bawah
// panjang warna cream/kulit, tangan membulat, celana baggy jatuh lurus
// menutup sebagian sepatu, sneakers besar membulat. Material matte lembut,
// warna flat jenuh. Menggantikan body blok plastik sebelumnya.
//
// ARSITEKTUR (klarifikasi Iyan 2026-12-26: "1 body bisa digunain banyak
// charakter"): SATU base body stylized ini — satu rig, satu proporsi, satu
// mesh builder (makeCharacter) — dipakai SEMUA karakter manusia. Tidak ada
// body terpisah per karakter. Yang membedakan karakter hanya skin/parameter
// preset: warna kulit, rambut/penutup kepala (kopyah/hijab/topi polisi/
// sanggul/cap), pola+warna baju, celana/rok, sepatu/sandal, aksesori
// (badge, dasi, apron), ekspresi, pose. Karakter baru = preset baru di
// presets.js, bukan body baru. Studio Generate Character mengutak-atik
// parameter body yang satu ini.
//
// Identitas tiap karakter tetap dari preset (Sapi'i kopyah + loreng +
// celana hitam + sandal, Bu Rum hijab + apron, Polisi topi + badge,
// Wali Kota jas + dasi, Ibu sanggul, Warga varian). Ekspresi 14 (faces.js)
// dan pose 18 (poses.js) tetap jalan di body ini. Tulisan Mat sendiri;
// kode repo claude-animation-skills tidak dipakai lokal sama sekali.
//
// Pakai: const c = makeCharacter(preset); scene.add(c.group);
//        c.setExpression('shock'); c.applyPose(POSES.point, t);

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { drawFace, drawFaceParams, expressionAt, validateExpressionChain } from './faces.js';
import { resolvePose } from './poses.js';
import { resolvePreset } from './presets.js';

const D = Math.PI / 180;

// Proporsi base body tunggal (satuan dunia, tinggi total ±4,9, kepala ±1/3).
export const BASE_BODY = {
  // Proporsi referensi Character Studio: kepala bola besar tinggi, badan
  // kecil ramping membulat, kaki terlihat, siluet bersih outline stiker.
  headRadius: 1.02, headCenterY: 4.22, earX: 1.04,
  torsoTopY: 3.05, torsoWidth: 1.48, shoulderX: 0.72, shoulderY: 2.73,
  hipY: 1.55, legX: 0.30, shoeY: 0.17,
};

function matte(color, opts = {}) {
  // material vinyl/kain lembut: clearcoat tipis + sheen, tidak ada abu default
  return new THREE.MeshPhysicalMaterial({ color, roughness: 0.46, metalness: 0.0,
    clearcoat: 0.35, clearcoatRoughness: 0.55, sheen: 0.35,
    sheenColor: new THREE.Color('#ffffff'), ...opts });
}
function shadeOf(color, f = 0.82) { // warna lipatan: lebih gelap dari warna dasar
  const c = new THREE.Color(color); c.multiplyScalar(f); return c;
}

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function ball(r, mat, sx = 1, sy = 1, sz = 1) {
  const m = mesh(new THREE.SphereGeometry(r, 36, 28), mat);
  m.scale.set(sx, sy, sz);
  return m;
}

function capsule(r, len, mat) {
  return mesh(new THREE.CapsuleGeometry(r, len, 8, 24), mat);
}

function tube(rTop, rBottom, h, mat, seg = 36) {
  return mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat);
}

function rbox(w, h, d, mat, r = 0.12) {
  return mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, Math.min(w, h, d) / 2.2)), mat);
}

function shirtTexture(preset) {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = preset.shirt;
  ctx.fillRect(0, 0, 512, 512);
  if (preset.shirtPattern === 'loreng') {
    // kaos loreng merah-putih Sapi'i: garis horizontal bergelombang
    ctx.fillStyle = '#f5f0e8';
    for (let y = 36; y < 512; y += 104) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 512; x += 32) ctx.lineTo(x, y + Math.sin(x / 80) * 14);
      ctx.lineTo(512, y + 52); ctx.lineTo(0, y + 52);
      ctx.closePath(); ctx.fill();
    }
  } else if (preset.shirtPattern === 'garis') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let y = 20; y < 512; y += 64) ctx.fillRect(0, y, 512, 26);
  } else if (preset.shirtPattern === 'loreng-tni') {
    const cols = ['#3d4f30', '#5a6e42', '#2e3d24', '#718355'];
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = cols[i % cols.length];
      const x = (i * 173) % 512, y = (i * 211) % 512;
      ctx.beginPath(); ctx.ellipse(x, y, 34 + (i % 4) * 12, 16 + (i % 3) * 8, i, 0, Math.PI * 2); ctx.fill();
    }
  } else if (preset.shirtPattern === 'bunga') {
    ctx.fillStyle = 'rgba(255,220,240,0.85)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 131) % 512, y = (i * 193) % 512;
      for (let p = 0; p < 5; p++) {
        const a = p / 5 * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 13, 13, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,240,0.85)';
    }
  } else if (preset.shirtPattern === 'jas') {
    // kemeja putih + dasi di tengah depan (u=0.5 pada silinder torso), jas di sisi
    ctx.fillStyle = '#f5f2ea';
    ctx.fillRect(196, 0, 120, 512);
    if (preset.tie) {
      ctx.fillStyle = preset.tie;
      ctx.beginPath();
      ctx.moveTo(238, 0); ctx.lineTo(274, 0); ctx.lineTo(266, 240); ctx.lineTo(256, 300); ctx.lineTo(246, 240);
      ctx.closePath(); ctx.fill();
    }
  }
  weaveOverlay(ctx, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Anyaman kain halus (texture_material: satu pola menggerakkan warna;
// roughness kain tinggi 0,92). Deterministik, tanpa Math.random.
function weaveOverlay(ctx, S) {
  ctx.save();
  for (let i = 0; i < S; i += 4) {
    ctx.fillStyle = (i / 4) % 2 ? 'rgba(0,0,0,0.055)' : 'rgba(255,255,255,0.045)';
    ctx.fillRect(i, 0, 2, S);
    ctx.fillRect(0, i, S, 2);
  }
  ctx.restore();
}
function clothMat(color, opts = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = typeof color === 'string' ? color : '#888888';
  ctx.fillRect(0, 0, 256, 256);
  weaveOverlay(ctx, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.92, metalness: 0,
    sheen: 0.5, sheenColor: new THREE.Color('#ffffff'), ...opts });
}

// Lengan referensi: lengan pendek lebar (sleeve oversized) + lengan bawah
// panjang cream/kulit + tangan bola membulat.
function makeArm(side, shirtMat, foreMat, skinMat) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.72, 1.18, 0); // relatif torsoGroup
  const sleeve = tube(0.195, 0.22, 0.58, shirtMat);
  sleeve.position.set(side * 0.05, -0.24, 0);
  sleeve.rotation.z = side * 0.18;
  shoulder.add(sleeve);
  const sleeveHem = mesh(new THREE.TorusGeometry(0.24, 0.04, 12, 32), shirtMat, side * 0.09, -0.52, 0);
  sleeveHem.rotation.x = Math.PI / 2;
  sleeveHem.rotation.y = side * 0.18;
  shoulder.add(sleeveHem);
  const elbow = new THREE.Group();
  elbow.position.set(side * 0.10, -0.52, 0);
  shoulder.add(elbow);
  const fore = capsule(0.175, 0.58, foreMat);
  fore.position.y = -0.42;
  elbow.add(fore);
  const wrist = new THREE.Group();          // sendi pergelangan (pivot anatomis)
  wrist.position.y = -0.86;
  elbow.add(wrist);
  const hand = ball(0.215, skinMat, 0.92, 1.08, 0.92);
  hand.position.y = -0.10;
  wrist.add(hand);
  return { shoulder, elbow, wrist };
}

// Kaki referensi: celana baggy jatuh lurus menutup sebagian sepatu,
// sneakers besar membulat (Sapi'i: sandal hitam + jari kaki).
function makeLeg(side, preset, pantsMat, skinMat) {
  // Rig sendi lengkap (teknik dipelajari dari ai-3d-animator-skill,
  // ditulis ulang sendiri): pivot di sendi anatomis — pinggul, lutut,
  // pergelangan — supaya tekukan lutut saat walk/run/crouch beneran.
  const hip = new THREE.Group();
  hip.position.set(side * 0.30, 1.55, 0);
  const thigh = tube(0.27, 0.29, 0.78, pantsMat);       // paha celana baggy
  thigh.scale.z = 0.88; thigh.position.y = -0.38;
  hip.add(thigh);
  const knee = new THREE.Group();
  knee.position.y = -0.76;
  hip.add(knee);
  const kneeBall = ball(0.27, pantsMat, 1, 0.9, 0.88);  // lutut membulat, tanpa celah
  knee.add(kneeBall);
  const shin = tube(0.26, 0.31, 0.66, pantsMat);        // betis baggy jatuh lurus
  shin.scale.z = 0.88; shin.position.y = -0.34;
  knee.add(shin);
  // lipatan kain di atas cuff (dua ring gelap tipis)
  for (const [fy, fr] of [[-0.52, 0.30], [-0.62, 0.315]]) {
    const fold = mesh(new THREE.TorusGeometry(fr, 0.022, 8, 32),
      matte(shadeOf(preset.pants, 0.78)), 0, fy, 0);
    fold.rotation.x = Math.PI / 2; fold.scale.y = 0.88; fold.userData.noOutline = true;
    knee.add(fold);
  }
  const cuff = mesh(new THREE.TorusGeometry(0.31, 0.05, 12, 32), pantsMat, 0, -0.68, 0);
  cuff.rotation.x = Math.PI / 2; cuff.scale.y = 0.88;
  knee.add(cuff);
  const ankle = new THREE.Group();                      // sendi pergelangan kaki
  ankle.position.y = -0.72;
  knee.add(ankle);
  if (preset.footwear === 'sandal') {
    const sole = rbox(0.50, 0.12, 0.86, matte('#1c1c20'), 0.06);
    sole.position.set(0, -0.07, 0.14); ankle.add(sole);
    const toes = ball(0.22, skinMat, 1.05, 0.55, 1.15);
    toes.position.set(0, -0.02, 0.34); ankle.add(toes);
    const strap = rbox(0.46, 0.11, 0.28, matte('#1c1c20'), 0.05);
    strap.position.set(0, 0.08, 0.18); strap.rotation.x = -0.25; ankle.add(strap);
  } else {
    const shoeMat = matte(preset.shoes || '#f2762e');
    const shoe = rbox(0.54, 0.32, 0.94, shoeMat, 0.15);
    shoe.position.set(0, 0.04, 0.16); ankle.add(shoe);
    const toe = ball(0.27, shoeMat, 1.0, 0.62, 1.0);
    toe.position.set(0, 0.0, 0.58); ankle.add(toe);
    const sole = rbox(0.58, 0.13, 1.0, matte('#f5f2ea'), 0.06);
    sole.position.set(0, -0.10, 0.16); ankle.add(sole);
    for (let i = 0; i < 3; i++) {
      const lace = rbox(0.32, 0.055, 0.10, matte('#ffffff'), 0.025);
      lace.position.set(0, 0.20 - i * 0.02, 0.42 - i * 0.16);
      lace.rotation.x = -0.35; ankle.add(lace);
    }
  }
  return { hip, knee, ankle };
}

function hairCap(hairMat, r = 1.04) {
  // Rambut pendek mengikuti kepala, WAJAH TIDAK BOLEH TERTUTUP (koreksi
  // Iyan 2026-12-26: "perbaiki rambut, wajahnya ga keliatan"). Garis rambut
  // depan berhenti di atas alis (alis di y≈+0,38 dari pusat kepala): cap
  // hanya 0,40π dari puncak sehingga tepi depannya di y≈+0,47, poni swoop
  // kecil di dahi atas (bawahnya y≈+0,57), sisi rambut di x≈±0,95 di luar
  // pipi/blush. Shell outline 1,07 tetap di atas alis karena tepi rambut
  // sudah cukup tinggi.
  const g = new THREE.Group();
  const cap = mesh(new THREE.SphereGeometry(r, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.42), hairMat, 0, 0.16, -0.08);
  cap.scale.set(1.03, 0.96, 0.99);
  g.add(cap);
  const fringe = ball(0.50, hairMat, 1.35, 0.34, 0.45); // poni swoop menyatu cap, di dahi atas
  fringe.position.set(0.06, 0.67, 0.62);
  fringe.rotation.z = -0.10;
  g.add(fringe);
  const back = ball(0.95, hairMat, 0.98, 1.0, 0.82); // rambut belakang, tidak maju ke pipi
  back.position.set(0, 0.05, -0.34);
  g.add(back);
  for (const side of [-1, 1]) { // jambang pendek di sisi, di luar pipi
    const lock = ball(0.32, hairMat, 0.35, 0.85, 0.60);
    lock.position.set(side * 0.95, 0.34, 0.02);
    g.add(lock);
  }
  return g;
}

function addAccessory(headGroup, preset, mats) {
  const acc = preset.accessory;
  if (acc === 'kopyah') {
    const k = tube(0.74, 0.82, 0.58, matte(preset.accessoryColor || '#15151a'));
    k.position.y = 0.92;
    k.rotation.z = 0.03;
    headGroup.add(k);
    const top = ball(0.74, matte(preset.accessoryColor || '#15151a'), 1, 0.34, 1);
    top.position.y = 1.20;
    top.rotation.z = 0.03;
    headGroup.add(top);
    const rim = mesh(new THREE.TorusGeometry(0.81, 0.06, 12, 40), matte('#26262f'), 0, 0.64, 0);
    rim.rotation.x = Math.PI / 2;
    headGroup.add(rim);
  } else if (acc === 'topi-polisi') {
    const cap = tube(0.80, 0.90, 0.52, matte(preset.accessoryColor || '#22355e'));
    cap.position.y = 0.90;
    headGroup.add(cap);
    const top = ball(0.80, matte(preset.accessoryColor || '#22355e'), 1, 0.36, 1);
    top.position.y = 1.15;
    headGroup.add(top);
    const brim = ball(0.52, matte('#15151f'), 1.12, 0.14, 0.85);
    brim.position.set(0, 0.66, 0.88);
    headGroup.add(brim);
    const badge = ball(0.20, matte('#f2b705', { metalness: 0.5, roughness: 0.35 }), 1, 1, 0.4);
    badge.position.set(0, 0.96, 0.86);
    headGroup.add(badge);
  } else if (acc === 'hijab') {
    const hijabMat = clothMat(preset.hair);
    const cover = ball(1.10, hijabMat, 1.0, 1.14, 0.98);
    cover.position.set(0, 0.04, -0.28); // wajah menonjol keluar di depan
    headGroup.add(cover);
    const ring = mesh(new THREE.TorusGeometry(0.80, 0.15, 14, 40), hijabMat, 0, 0.0, 0.60);
    ring.scale.y = 1.12;
    headGroup.add(ring);
    const drape = tube(0.55, 0.80, 1.15, hijabMat); // menutup dada (syar'i)
    drape.scale.z = 0.78;
    drape.position.set(0, -1.38, 0.02);
    headGroup.add(drape);
  } else if (acc === 'sanggul') {
    headGroup.add(hairCap(mats.hair));
    const bun = ball(0.36, mats.hair);
    bun.position.set(0, 1.02, -0.78);
    headGroup.add(bun);
  } else if (acc === 'cap') {
    // topi duduk di atas garis rambut: kubah tidak turun menutup alis/mata
    const cap = ball(1.02, matte(preset.accessoryColor || '#c0272d'), 1.0, 0.60, 0.98);
    cap.position.y = 0.78;
    headGroup.add(cap);
    const brim = ball(0.50, matte(preset.accessoryColor || '#8f1d22'), 1.1, 0.14, 0.9);
    brim.position.set(0, 0.62, 0.94);
    headGroup.add(brim);
  } else if (acc === 'baret-hijau' || acc === 'topi-merah' || acc === 'bandana') {
    const col = preset.accessoryColor || (acc === 'baret-hijau' ? '#2f6e3e' : acc === 'topi-merah' ? '#c0272d' : '#1c1c20');
    const cap = ball(1.0, matte(col), 1.06, 0.52, 1.02);
    cap.position.set(0.06, 0.78, 0); cap.rotation.z = -0.08;
    headGroup.add(cap);
    const band = tube(0.92, 0.96, 0.20, matte(col));
    band.position.y = 0.58; headGroup.add(band);
    if (acc === 'baret-hijau') {
      const emblem = ball(0.11, matte('#f2b705', { metalness: 0.5, roughness: 0.3 }), 1, 1.2, 0.4);
      emblem.position.set(0.42, 0.78, 0.88); headGroup.add(emblem);
    }
    if (acc === 'topi-merah') {
      const brim = ball(0.48, matte(col), 1.1, 0.13, 0.85);
      brim.position.set(0, 0.54, 0.92); headGroup.add(brim);
      const dot = ball(0.10, matte('#ffffff'), 1, 1, 0.4);
      dot.position.set(0, 0.86, 0.90); headGroup.add(dot);
    }
  } else if (acc === 'helm-kurir') {
    const col = preset.accessoryColor || '#1c1c20';
    // helm di atas + belakang kepala; bukaan wajah bebas (shell tidak maju
    // melewati bidang wajah, visor di atas alis)
    const shell = ball(1.08, matte(col, { roughness: 0.25 }), 1.02, 0.92, 0.95);
    shell.position.set(0, 0.62, -0.18); headGroup.add(shell);
    const visor = ball(0.62, matte('#2a2f3a', { roughness: 0.15 }), 1.15, 0.42, 0.7);
    visor.position.set(0, 0.74, 0.72); headGroup.add(visor);
  } else if (acc === 'caping') {
    const cone = mesh(new THREE.ConeGeometry(1.45, 0.55, 40), matte(preset.accessoryColor || '#d9b36b'));
    cone.position.y = 0.92; headGroup.add(cone);
  } else if (acc === 'mahkota') {
    const col = preset.accessoryColor || '#f2b705';
    const band = tube(0.78, 0.84, 0.42, matte(col, { metalness: 0.55, roughness: 0.3 }));
    band.position.y = 0.92; headGroup.add(band);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      const spike = mesh(new THREE.ConeGeometry(0.16, 0.42, 10), matte(col, { metalness: 0.55, roughness: 0.3 }));
      spike.position.set(Math.sin(a) * 0.78, 1.30, Math.cos(a) * 0.78);
      headGroup.add(spike);
    }
  } else if (acc === 'topi-koki') {
    const band = tube(0.80, 0.86, 0.34, matte('#ffffff'));
    band.position.y = 0.82; headGroup.add(band);
    const puff = ball(0.86, matte('#ffffff'), 1.05, 0.72, 1.0);
    puff.position.y = 1.22; headGroup.add(puff);
  } else if (acc === 'helm-astronot') {
    const bubble = ball(1.22, new THREE.MeshPhysicalMaterial({ color: '#cfe8f7',
      transparent: true, opacity: 0.28, roughness: 0.08, metalness: 0 }), 1, 1.08, 1);
    bubble.position.y = 0.10; headGroup.add(bubble);
    const ring = mesh(new THREE.TorusGeometry(0.92, 0.10, 12, 40), matte('#d4dae4'), 0, -0.82, 0);
    ring.rotation.x = Math.PI / 2; headGroup.add(ring);
  } else {
    headGroup.add(hairCap(mats.hair));
  }
}

export function makeCharacter(presetInput) {
  const preset = resolvePreset(presetInput);
  const skinMat = new THREE.MeshPhysicalMaterial({ color: preset.skin, roughness: 0.48, clearcoat: 0.28, clearcoatRoughness: 0.6 });
  const hairMat = matte(preset.hair);
  const pantsMat = clothMat(preset.pants);
  const shirtMat = new THREE.MeshPhysicalMaterial({
    map: shirtTexture(preset), roughness: 0.88, metalness: 0, sheen: 0.5, sheenColor: new THREE.Color('#ffffff'),
  });
  // lengan bawah: cream (referensi) untuk laki-laki, warna baju untuk
  // karakter berhijab/ibu (lengan panjang tertutup), bisa ditimpa preset.
  const foreMat = preset.undersleeve
    ? matte(preset.undersleeve)
    : (preset.accessory === 'hijab' || preset.accessory === 'sanggul')
      ? matte(preset.shirt)
      : matte('#f2e6d8');

  const group = new THREE.Group();
  const body = new THREE.Group(); // rootY pose diterapkan di sini
  group.add(body);

  // kaki / rok
  const legL = makeLeg(-1, preset, pantsMat, skinMat);
  const legR = makeLeg(1, preset, pantsMat, skinMat);
  body.add(legL.hip, legR.hip);
  if (preset.skirt) {
    const skirt = tube(0.66, 1.02, 1.55, pantsMat, 40);
    skirt.scale.z = 0.82;
    skirt.position.y = 1.02;
    body.add(skirt);
    const skirtHem = mesh(new THREE.TorusGeometry(0.98, 0.07, 12, 44), pantsMat, 0, 0.28, 0);
    skirtHem.rotation.x = Math.PI / 2;
    skirtHem.scale.y = 0.82;
    body.add(skirtHem);
  }
  // pinggul celana baggy
  const hips = ball(0.62, pantsMat, 1.05, 0.72, 0.80);
  hips.position.y = 1.58;
  body.add(hips);

  // torso kaos oversized membulat
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.55;
  body.add(torsoGroup);
  const torso = tube(0.62, 0.74, 1.50, shirtMat, 44);
  torso.rotation.y = Math.PI; // tengah tekstur (jas/dasi) menghadap depan
  torso.scale.z = 0.74;
  torso.position.y = 0.75;
  torsoGroup.add(torso);
  const shoulders = ball(0.62, shirtMat, 1.12, 0.34, 0.72);
  shoulders.position.y = 1.44;
  torsoGroup.add(shoulders);
  const hem = mesh(new THREE.TorusGeometry(0.73, 0.06, 14, 48), shirtMat, 0, 0.04, 0);
  hem.rotation.x = Math.PI / 2;
  hem.scale.y = 0.74;
  torsoGroup.add(hem);
  for (const fy of [0.16, 0.26]) { // lipatan kain di atas hem kaos
    const fold = mesh(new THREE.TorusGeometry(0.735, 0.02, 8, 48),
      matte(shadeOf(preset.shirt, 0.8)), 0, fy, 0);
    fold.rotation.x = Math.PI / 2; fold.scale.y = 0.74; fold.userData.noOutline = true;
    torsoGroup.add(fold);
  }
  const collar = mesh(new THREE.TorusGeometry(0.26, 0.04, 12, 32), shirtMat, 0, 1.54, 0.03); collar.scale.y = 0.8;
  collar.rotation.x = Math.PI / 2 - 0.25;
  torsoGroup.add(collar);
  if (preset.apron) {
    const apron = rbox(0.98, 1.08, 0.12, clothMat(preset.outerColor || '#f2e6d8'), 0.06);
    apron.position.set(0, 0.48, 0.53);
    apron.rotation.x = 0.06;
    torsoGroup.add(apron);
    const pocket = rbox(0.48, 0.38, 0.07, clothMat('#d9b98c'), 0.04);
    pocket.position.set(0, 0.24, 0.61);
    torsoGroup.add(pocket);
    for (const sx of [-0.30, 0.30]) { // tali celemek ke bahu
      const strap = rbox(0.11, 0.62, 0.05, clothMat('#d9b98c'), 0.02);
      strap.position.set(sx, 1.22, 0.50); strap.rotation.x = -0.18;
      torsoGroup.add(strap);
    }
  }
  if (preset.badge) {
    const badge = ball(0.20, matte('#f2b705', { metalness: 0.5, roughness: 0.35 }), 1, 1.15, 0.4);
    badge.position.set(-0.36, 1.12, 0.48);
    torsoGroup.add(badge);
    const belt = tube(0.75, 0.77, 0.22, matte('#15151f'), 44);
    belt.scale.z = 0.75;
    belt.position.y = 0.10;
    torsoGroup.add(belt);
  }

  // lengan
  const armL = makeArm(-1, shirtMat, foreMat, skinMat);
  const armR = makeArm(1, shirtMat, foreMat, skinMat);
  torsoGroup.add(armL.shoulder, armR.shoulder);

  // leher pendek + kepala bola besar
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.62;
  torsoGroup.add(headGroup);
  const neck = tube(0.24, 0.28, 0.40, skinMat);
  neck.position.y = 0.02;
  headGroup.add(neck);
  const head = ball(1.02, skinMat, 1.0, 1.12, 0.95);
  head.position.y = 1.05;
  headGroup.add(head);
  if (preset.accessory !== 'hijab') {
    for (const side of [-1, 1]) { // telinga kecil menonjol khas referensi
      const ear = ball(0.19, skinMat, 0.55, 1.0, 0.85);
      ear.position.set(side * 1.03, 0.98, 0);
      headGroup.add(ear);
    }
  }

  if (preset.accessory !== 'hijab') for (const side of [-1, 1]) { // blush pipi
    const cheek = ball(0.17, new THREE.MeshStandardMaterial({ color: '#ff9eb5',
      roughness: 0.6, transparent: true, opacity: 0.5 }), 1.3, 0.7, 0.4);
    cheek.position.set(side * 0.58, 0.78, 0.82); cheek.userData.noOutline = true;
    headGroup.add(cheek);
  }
  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = faceCanvas.height = 256;
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(1.46, 1.46),
    new THREE.MeshBasicMaterial({ map: faceTex, transparent: true }));
  // bidang wajah cukup di depan permukaan kepala (z≈0,97) dan di depan
  // tepi rambut/penutup kepala, supaya mata/alis/mulut tidak tertutup
  // rambut, shell outline, atau bayangan (koreksi Iyan 2026-12-26)
  face.position.set(0, 1.02, 1.04);
  headGroup.add(face);

  // aksesori digeser supaya duduk di kepala bola (pusat kepala y=0.90)
  const accGroup = new THREE.Group();
  accGroup.position.y = 1.05;
  headGroup.add(accGroup);
  addAccessory(accGroup, preset, { hair: hairMat });


  // --- detail pakaian: kancing + kantong dada (terbaca seperti referensi)
  if (preset.shirtItem !== 'kosong') {
    for (let i = 0; i < 3; i++) {
      const btn = ball(0.045, matte('#f5f2ea'), 1, 1, 0.5);
      btn.position.set(0, 1.28 - i * 0.34, 0.545 - i * 0.012); btn.userData.noOutline = true;
      torsoGroup.add(btn);
    }
    const chestPocket = rbox(0.30, 0.26, 0.05, shirtMat, 0.03);
    chestPocket.position.set(0.34, 1.08, 0.50);
    chestPocket.rotation.y = 0.35; chestPocket.userData.noOutline = true;
    torsoGroup.add(chestPocket);
  }
  // --- luaran studio: rompi/jaket/mantel/apron
  if (preset.outerItem && preset.outerItem !== 'apron') {
    const outerMat = matte(preset.outerColor || '#3d4f30');
    const vest = tube(0.68, 0.80, 1.18, outerMat, 44);
    vest.scale.z = 0.76; vest.position.y = 0.82;
    torsoGroup.add(vest);
    for (const sx of [-0.34, 0.34]) { // kantong rompi
      const pk = rbox(0.34, 0.30, 0.08, outerMat, 0.04);
      pk.position.set(sx, 0.52, 0.56); pk.rotation.y = sx > 0 ? 0.3 : -0.3;
      torsoGroup.add(pk);
    }
    if (preset.outerItem === 'rompi-reflektif') {
      for (const y of [0.62, 1.02]) {
        const stripe = tube(0.81, 0.81, 0.10, matte('#e8f2f7', { roughness: 0.25 }), 44);
        stripe.scale.z = 0.77; stripe.position.y = y;
        torsoGroup.add(stripe);
      }
    }
  }
  if (preset.outerItem === 'apron' && !preset.apron) {
    const apron2 = rbox(0.98, 1.08, 0.12, matte(preset.outerColor || '#f2e6d8'), 0.06);
    apron2.position.set(0, 0.48, 0.53);
    torsoGroup.add(apron2);
  }
  // --- kacamata / masker (di kepala)
  if (preset.glasses) {
    const gMat = matte(preset.glassesColor || '#1c1c20', { roughness: 0.25 });
    for (const sx of [-0.34, 0.34]) {
      const lens = mesh(new THREE.TorusGeometry(0.26, 0.045, 10, 32), gMat, sx, 1.10, 0.94);
      headGroup.add(lens);
      if (preset.glasses === 'kacamata-hitam') {
        const glass = ball(0.24, matte('#15151f', { roughness: 0.12 }), 1, 1, 0.25);
        glass.position.set(sx, 1.10, 0.93); headGroup.add(glass);
      }
      const temple = rbox(0.05, 0.05, 0.85, gMat, 0.02);
      temple.position.set(sx * 2.55, 1.22, 0.55); headGroup.add(temple);
    }
    const bridge = rbox(0.24, 0.05, 0.05, gMat, 0.02);
    bridge.position.set(0, 1.16, 0.96); headGroup.add(bridge);
  }
  if (preset.mask === 'masker-medis' || preset.mask === 'masker-kain') {
    const m = rbox(0.78, 0.52, 0.16, matte(preset.maskColor || '#a8dcf5'), 0.09);
    m.position.set(0, 0.62, 0.88); m.rotation.x = 0.12;
    headGroup.add(m);
  }
  if (preset.mask === 'penutup-mata') {
    const patch = ball(0.27, matte(preset.maskColor || '#1c1c20'), 1, 1, 0.35);
    patch.position.set(0.34, 1.10, 0.94); headGroup.add(patch);
    const strapM = mesh(new THREE.TorusGeometry(1.04, 0.035, 8, 40), matte('#1c1c20'), 0, 1.12, 0);
    strapM.rotation.x = Math.PI / 2 - 0.35; strapM.scale.y = 0.95;
    headGroup.add(strapM);
  }
  // --- tas
  if (preset.bag) {
    const bagMat = matte(preset.bagColor || '#8a5a2b');
    if (preset.bag === 'ransel' || preset.bag === 'tas-kurir') {
      const pack = rbox(0.95, 1.25, 0.55, bagMat, 0.18);
      pack.position.set(0, 0.95, -0.72); torsoGroup.add(pack);
      const flap = rbox(0.80, 0.45, 0.10, bagMat, 0.06);
      flap.position.set(0, 1.28, -1.02); torsoGroup.add(flap);
      for (const sx of [-0.42, 0.42]) {
        const strapB = rbox(0.13, 1.05, 0.06, bagMat, 0.03);
        strapB.position.set(sx, 0.95, 0.52); strapB.rotation.y = sx > 0 ? 0.25 : -0.25;
        torsoGroup.add(strapB);
      }
    } else if (preset.bag === 'tas-selempang') {
      const pouch = rbox(0.72, 0.58, 0.30, bagMat, 0.10);
      pouch.position.set(0.62, 0.35, 0.42); pouch.rotation.z = 0.1;
      torsoGroup.add(pouch);
      const strapS = rbox(0.11, 1.7, 0.05, bagMat, 0.02);
      strapS.position.set(0.1, 0.95, 0.56); strapS.rotation.z = 0.62;
      torsoGroup.add(strapS);
    } else if (preset.bag === 'koper') {
      const caseM = rbox(0.78, 1.0, 0.34, bagMat, 0.09);
      caseM.position.set(1.15, -1.05, 0.25); torsoGroup.add(caseM);
      const handle = mesh(new THREE.TorusGeometry(0.20, 0.04, 8, 24, Math.PI), matte('#3a3a42'), 1.15, -0.52, 0.25);
      torsoGroup.add(handle);
    }
  }
  // --- leher: dasi/syal/medali/id-card
  if (preset.neckItem === 'dasi') {
    const tie = rbox(0.20, 0.85, 0.06, matte(preset.neckColor || '#c0272d'), 0.03);
    tie.position.set(0, 1.05, 0.58); torsoGroup.add(tie);
  } else if (preset.neckItem === 'syal') {
    const scarf = mesh(new THREE.TorusGeometry(0.42, 0.14, 12, 36), matte(preset.neckColor || '#c0272d'), 0, 1.52, 0.05);
    scarf.rotation.x = Math.PI / 2 - 0.2; torsoGroup.add(scarf);
    const tail = rbox(0.30, 0.75, 0.07, matte(preset.neckColor || '#c0272d'), 0.04);
    tail.position.set(0.30, 1.05, 0.55); tail.rotation.z = 0.12; torsoGroup.add(tail);
  } else if (preset.neckItem === 'medali' || preset.neckItem === 'id-card') {
    const ribbon = mesh(new THREE.TorusGeometry(0.40, 0.035, 8, 36),
      matte(preset.neckItem === 'medali' ? '#c0272d' : '#2b4a8f'), 0, 1.30, 0.18);
    ribbon.rotation.x = Math.PI / 2 - 0.55; torsoGroup.add(ribbon);
    const pendant = preset.neckItem === 'medali'
      ? ball(0.17, matte(preset.neckColor || '#f2b705', { metalness: 0.55, roughness: 0.3 }), 1, 1, 0.4)
      : rbox(0.34, 0.46, 0.05, matte('#f5f2ea'), 0.03);
    pendant.position.set(0, 0.88, 0.60); torsoGroup.add(pendant);
  }
  // --- benda di tangan kanan (mengikuti lengan kanan)
  if (preset.prop) {
    const propMat = matte(preset.propColor || '#c9a06b');
    const holder = new THREE.Group();
    holder.position.set(0, -0.10, 0.10);
    armR.wrist.add(holder);
    const id = preset.prop;
    if (id === 'buku') {
      const book = rbox(0.52, 0.68, 0.13, propMat, 0.04); book.position.y = -0.1; holder.add(book);
      const pages = rbox(0.46, 0.60, 0.05, matte('#ffffff'), 0.02); pages.position.set(0, -0.1, 0.08); holder.add(pages);
    } else if (id === 'hp') {
      const phone = rbox(0.34, 0.62, 0.07, matte('#1c1c20', { roughness: 0.2 }), 0.05);
      phone.position.y = -0.05; phone.rotation.x = -0.3; holder.add(phone);
      const screen = rbox(0.28, 0.52, 0.02, matte('#a8dcf5', { roughness: 0.1 }), 0.02);
      screen.position.set(0, -0.03, 0.05); screen.rotation.x = -0.3; holder.add(screen);
    } else if (id === 'payung') {
      const shaft = tube(0.035, 0.035, 1.9, matte('#3a3a42')); shaft.position.y = 0.55; holder.add(shaft);
      const canopy = mesh(new THREE.ConeGeometry(1.05, 0.55, 28), propMat);
      canopy.position.y = 1.55; holder.add(canopy);
    } else if (id === 'bola') {
      const b = ball(0.42, matte(preset.propColor || '#ffffff')); b.position.y = -0.25; holder.add(b);
      for (let i = 0; i < 5; i++) {
        const spot = ball(0.13, matte('#1c1c20'), 1, 1, 0.4);
        const a = i / 5 * Math.PI * 2;
        spot.position.set(Math.sin(a) * 0.36, -0.25 + Math.cos(a) * 0.3, 0.30);
        holder.add(spot);
      }
    } else if (id === 'paket') {
      const box = rbox(0.72, 0.58, 0.58, propMat, 0.05); box.position.y = -0.2; holder.add(box);
      const tape = rbox(0.74, 0.12, 0.60, matte('#a87f4f'), 0.02); tape.position.y = -0.2; holder.add(tape);
    } else if (id === 'wajan') {
      const pan = tube(0.48, 0.40, 0.14, matte('#2e2e36', { roughness: 0.35 })); pan.position.set(0, -0.15, 0.35); holder.add(pan);
      const handleW = rbox(0.10, 0.07, 0.62, matte('#1c1c20'), 0.03); handleW.position.set(0, -0.12, -0.1); holder.add(handleW);
    } else if (id === 'sapu' || id === 'tongkat' || id === 'pedang-mainan' || id === 'senapan-mainan' || id === 'obor') {
      const shaft = tube(0.045, 0.045, 1.9, id === 'pedang-mainan' ? matte('#c0c8d4', { metalness: 0.4, roughness: 0.3 }) : propMat);
      shaft.position.y = 0.45; holder.add(shaft);
      if (id === 'sapu') {
        const brush = mesh(new THREE.ConeGeometry(0.34, 0.75, 18), matte('#d9b36b'));
        brush.position.y = -0.75; brush.rotation.x = Math.PI; holder.add(brush);
      }
      if (id === 'obor') {
        const flame = ball(0.26, new THREE.MeshBasicMaterial({ color: '#f2762e' }), 0.8, 1.35, 0.8);
        flame.position.y = 1.62; holder.add(flame);
        const core = ball(0.14, new THREE.MeshBasicMaterial({ color: '#ffd94d' }), 0.8, 1.3, 0.8);
        core.position.y = 1.58; holder.add(core);
      }
      if (id === 'senapan-mainan') {
        const bodyS = rbox(0.14, 0.22, 1.15, matte('#3d4f30'), 0.05);
        bodyS.position.set(0, 0.1, 0.45); holder.add(bodyS);
      }
    } else if (id === 'stetoskop') {
      const tubeS = mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 32, Math.PI * 1.3), matte('#2a2a3a'), 0, 1.28, 0.45);
      tubeS.rotation.z = Math.PI * 0.85; torsoGroup.add(tubeS);
      const chest = ball(0.13, matte('#c0c8d4', { metalness: 0.5, roughness: 0.3 }), 1, 1, 0.5);
      chest.position.set(0.30, 0.92, 0.60); torsoGroup.add(chest);
    }
  }
  // --- TANPA outline (aturan terkunci Iyan 2026-12-27: "model karakter
  // tanpa outline ya"). Tidak ada garis tepi hitam/toon/stiker secara
  // default; shell hanya dibuat bila preset eksplisit meminta
  // outline:'stiker'|'per-bagian' (opsi studio lama).
  if (preset.outline === 'stiker' || preset.outline === 'per-bagian') {
    const outlineMat = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide });
    const shells = [];
    group.traverse((o) => { if (o.isMesh && o !== face && !o.userData.noOutline && o.material && !o.material.transparent) shells.push(o); });
    for (const m of shells) {
      const shell = new THREE.Mesh(m.geometry, outlineMat);
      shell.scale.setScalar(1.07);
      shell.raycast = () => {};
      m.add(shell);
    }
  }

  group.scale.setScalar(preset.scale || 1);

  // --- ekspresi berantai (facial acting): blend alis->mata->mulut, bukan
  // teleport. setExpression tetap instan untuk studio/sheet/preset lama.
  let exprChain = null, exprChainOpts = {}, lastFaceKey = '';
  const drawParams = (params, key) => {
    if (key === lastFaceKey) return; // diam = tidak gambar ulang canvas
    lastFaceKey = key;
    drawFaceParams(faceCanvas, params);
    faceTex.needsUpdate = true;
  };
  const api = {
    group, preset,
    setExpression(name) {
      exprChain = null; lastFaceKey = '';
      drawFace(faceCanvas, name, preset.face);
      faceTex.needsUpdate = true;
      api.expression = name;
      api.expressionState = { face: name, fromFace: name, k: 1, settled: true };
    },
    // Rantai emosi satu shot/beat: [{face:'smile',t:0},
    // {face:'shock',t:1.2,trigger:'hilang',phase:'apex'}, ...]
    // t = detik kata pemicu VO; panggil updateExpression(t) tiap frame.
    // Mengembalikan peringatan QA rantai (hold kurang, tanpa pemicu, dst).
    setExpressionChain(chain, opts = {}) {
      exprChain = chain; exprChainOpts = { parts: preset.face, ...opts };
      lastFaceKey = '';
      api.updateExpression(opts.t ?? 0);
      return validateExpressionChain(chain, opts);
    },
    // Transisi tunggal dari wajah sekarang ke wajah baru mulai di t0
    // (detik kata pemicu), durasi/kind opsional.
    transitionToExpression(name, { t0 = 0, trigger, dur, kind, intensity } = {}) {
      return api.setExpressionChain([
        { face: api.expression || 'smile', t: Math.min(0, t0 - 1), phase: 'baseline' },
        { face: name, t: t0, trigger, dur, kind, intensity, phase: kind === 'apex' ? 'apex' : 'recognition' },
      ], { t: t0 });
    },
    updateExpression(t) {
      if (!exprChain) return api.expressionState;
      const s = expressionAt(exprChain, t, exprChainOpts);
      const key = Object.values(s.params).map((v) => v.toFixed(3)).join(',');
      drawParams(s.params, key);
      api.expression = s.face;
      api.expressionState = s;
      return s;
    },
    applyPose(poseInput, t = 0) {
      const p = resolvePose(poseInput, t);
      body.position.y = p.rootY;
      // squash & stretch volume-preserving dari titik kontak (kaki):
      // scaleY = s, scaleX/Z = 1/sqrt(s)
      const sq = p.squash ?? 1, rest = 1 / Math.sqrt(sq);
      body.scale.set(rest, sq, rest);
      body.rotation.y = (p.hipYaw ?? 0) * D;
      body.rotation.z = (p.hipRoll ?? 0) * D;
      torsoGroup.rotation.x = p.torso * D;
      torsoGroup.rotation.y = (p.torsoYaw ?? 0) * D;
      headGroup.rotation.x = p.head[0] * D;
      headGroup.rotation.z = p.head[1] * D;
      headGroup.rotation.y = -(p.torsoYaw ?? 0) * 0.45 * D; // kepala menstabilkan arah
      armL.shoulder.rotation.x = -p.armL[0] * D;
      armL.shoulder.rotation.z = -p.armL[1] * D;
      armR.shoulder.rotation.x = -p.armR[0] * D;
      armR.shoulder.rotation.z = p.armR[1] * D;
      armL.elbow.rotation.x = p.elbowL * D;
      armR.elbow.rotation.x = p.elbowR * D;
      armL.wrist.rotation.x = p.elbowL * 0.25 * D;  // follow-through pergelangan
      armR.wrist.rotation.x = p.elbowR * 0.25 * D;
      // sendi kaki beneran: pinggul swing, lutut tekuk ke belakang,
      // pergelangan kompensasi supaya kaki nyaris datar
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
