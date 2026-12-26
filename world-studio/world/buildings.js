// buildings.js — builder bangunan parametrik tulisan Mat (2026-12-27).
// Teknik dipelajari (dibaca saja) dari threejs-procedural-architecture
// (lapisan massa→fasad→bukaan→atap→ornamen, dinding berketebalan,
// bukaan tembus, uji siluet/clay) dan procedural-lowpoly-building
// GameSkill (spec kecil, massing dulu, detail nempel massa, validator
// plot/tinggi/anggaran/siluet). Kode & gaya Indonesia di sini original.
//
// Urutan lapisan WAJIB: fondasi → massa → ritme bay fasad → bukaan
// recessed berketebalan → atap+lisplang → ornamen nempel massa → papan.
import * as THREE from 'three';
import { SCALE, CHAR_HEIGHT, POLY_BUDGET } from './palette.js';
import { mat, flat, mesh, box, rbox, cyl, ball, cone, sign, countPolys } from './kit.js';
import { surfMat } from './textures.js'; // tekstur prosedural (texture_material)

export const WALL_T = 0.42; // ketebalan dinding terbaca di bukaan

// Atap limasan (hip) original: 4 bidang miring + bubungan.
function hipRoof(w, h, d, material, ridgeRatio = 0.45) {
  const hw = w / 2, hd = d / 2, rw = hw * ridgeRatio;
  const v = [[-hw,0,hd],[hw,0,hd],[hw,0,-hd],[-hw,0,-hd],[-rw,h,0],[rw,h,0]];
  const faces = [[0,1,5,4],[2,3,4,5],[3,0,4],[1,2,5],[3,2,1,0]];
  const pos = [];
  for (const f of faces) {
    const idx = f.length === 4 ? [f[0],f[1],f[2], f[0],f[2],f[3]] : f;
    for (const i of idx) pos.push(...v[i]);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(
    pos.filter((_, i) => i % 3 !== 1).map(c => c / 4.8), 2));
  geo.computeVertexNormals();
  return mesh(geo, material);
}
function pyramidRoof(w, h, d, material) {
  const hw = w / 2, hd = d / 2;
  const v = [[-hw,0,hd],[hw,0,hd],[hw,0,-hd],[-hw,0,-hd],[0,h,0]];
  const faces = [[0,1,4],[1,2,4],[2,3,4],[3,0,4],[3,2,1],[3,1,0]];
  const pos = []; for (const f of faces) for (const i of f) pos.push(...v[i]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(
    pos.filter((_, i) => i % 3 !== 1).map(c => c / 4.8), 2));
  geo.computeVertexNormals();
  return mesh(geo, material);
}
// Pelana dengan segitiga gable dinding + bidang atap menjorok (eave).
function gableRoofLayer(w, h, d, roofMat, gableMat) {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  shape.moveTo(-w/2, 0); shape.lineTo(w/2, 0); shape.lineTo(0, h); shape.closePath();
  const gg = new THREE.ExtrudeGeometry(shape, { depth: d - WALL_T * 2, bevelEnabled: false });
  gg.translate(0, 0, -(d - WALL_T * 2) / 2);
  g.add(mesh(gg, gableMat));
  const slope = Math.hypot(w / 2 + 0.9, h + 0.25);
  const ang = Math.atan2(h + 0.25, w / 2 + 0.9);
  // baris genteng menuruni lereng: field diputar 90° terhadap UV panel
  const panelMat = surfMat('genteng', { base: roofMat.userData.baseColor || '#b5502f',
    surface: [d + 1.1, slope], rotation: Math.PI / 2, size: 512 });
  for (const s of [-1, 1]) {
    const panel = box(slope, 0.22, d + 1.1, panelMat, s * (w / 4 + 0.22), h / 2 + 0.18, 0);
    panel.rotation.z = -s * ang; g.add(panel);
    // genteng: garis baris tipis mengikuti bidang (detail nempel atap)
    for (let i = 1; i <= 3; i++) {
      const t = i / 4;
      const strip = box(0.16, 0.1, d + 1.12, panelMat,
        s * ((w / 2 + 0.9) * (1 - t) - 0.0), (h + 0.25) * t + 0.3, 0);
      strip.rotation.z = -s * ang; g.add(strip);
    }
  }
  const ridge = cyl(0.2, 0.2, d + 1.15, panelMat, 0, h + 0.32, 0, 8);
  ridge.rotation.x = Math.PI / 2; g.add(ridge);
  return g;
}

// Bukaan recessed: lubang gelap masuk sedalam WALL_T, kusen + ambang,
// bukan stiker di dinding. kind: door|window|open (warung).
function opening(P, { kind, w, h, lit, accent }) {
  const g = new THREE.Group();
  const depth = WALL_T + 0.35;
  const dark = box(w, h, 0.12, mat(kind === 'open' && lit ? '#ffca6a' : '#3a2c20',
    kind === 'open' && lit ? { emissive: '#ffca6a', emissiveIntensity: 0.7 } : {}), 0, h / 2, 0.04);
  dark.castShadow = false; g.add(dark);
  if (kind === 'window') {
    const glass = box(w - 0.15, h - 0.15, 0.08, lit
      ? mat(P.windowNight, { emissive: P.windowNight, emissiveIntensity: 1.1 })
      : mat(P.windowDay, { roughness: 0.18, clearcoat: 0.7 }), 0, h / 2, 0.12);
    glass.castShadow = false; g.add(glass);
    g.add(box(0.09, h, 0.1, mat('#ffffff'), 0, h / 2, 0.2));
    g.add(box(w, 0.09, 0.1, mat('#ffffff'), 0, h / 2, 0.2));
  }
  if (kind === 'door') {
    g.add(rbox(w - 0.2, h - 0.12, 0.14, surfMat('papan', { base: accent || P.door, repeat: [1.1, 2.4], rotation: Math.PI / 2 }), 0, h / 2, 0.1, 0.05));
    g.add(ball(0.13, mat('#e8a13a', { metalness: 0.5, roughness: 0.3 }), w / 2 - 0.45, 3.0, 0.26));
  }
  // kusen + jamb ketebalan dinding + ambang bawah
  const frame = mat('#ffffff');
  g.add(box(w + 0.36, 0.24, depth, frame, 0, h + 0.1, depth / 2 - 0.28));
  g.add(box(w + 0.44, 0.22, depth + 0.18, frame, 0, -0.02, depth / 2 - 0.22));
  for (const s of [-1, 1]) g.add(box(0.24, h, depth, frame, s * (w / 2 + 0.08), h / 2, depth / 2 - 0.28));
  return g;
}

export const BUILDING_PRESETS = {
  warung:  { kind: 'warung', w: 11, d: 7.5, floors: 1, floorH: 7.0, roof: 'gable', roofH: 3.4, label: 'WARUNG BU RUM', openFront: true, awning: true, bays: 3 },
  balai:   { kind: 'balai', w: 16, d: 9, floors: 2, floorH: 6.4, roof: 'hip', roofH: 4.6, label: 'BALAI KOTA', portico: true, bays: 5 },
  rumah:   { kind: 'rumah', w: 11.5, d: 8, floors: 1, floorH: 7.5, roof: 'gable', roofH: 3.8, label: "RUMAH SAPI'I", porch: true, bays: 3 },
  pos:     { kind: 'pos', w: 7, d: 6, floors: 1, floorH: 6.6, roof: 'hip', roofH: 2.8, label: 'POS RONDA', openFront: true, bays: 2 },
  musholla:{ kind: 'musholla', w: 11, d: 9, floors: 1, floorH: 7.2, roof: 'tier', roofH: 5.2, label: 'MUSHOLLA', bays: 3 },
  ruko:    { kind: 'ruko', w: 10, d: 8, floors: 2, floorH: 6.2, roof: 'flat', roofH: 1.0, label: 'TOKO BERKAH', openFront: true, awning: true, bays: 3 },
};

export function makeBuilding(P, specIn = {}) {
  const spec = { ...BUILDING_PRESETS[specIn.kind || 'rumah'], ...specIn };
  const { w, d, floors, floorH } = spec;
  const wallH = floors * floorH;
  const wallColor = spec.wall || P.walls[0];
  const roofColor = spec.roofColor || P.roofs[0];
  const wall = surfMat('plester', { base: wallColor, surface: [w, wallH], size: 512 });
  // UV extrude gable = koordinat bentuk, jadi repeat 1/tileWorld
  const gableWall = surfMat('plester', { base: wallColor, repeat: [1 / 6, 1 / 6], size: 512 });
  const roofMat = surfMat('genteng', { base: roofColor, repeat: [1, 1], size: 512 });
  roofMat.userData.baseColor = roofColor;
  const trimWhite = surfMat('plester', { base: '#ffffff', repeat: [1.2, 1.2] });
  const accent = spec.accent || (P.awning ? P.awning[0] : '#d94f3d');
  const g = new THREE.Group();
  g.userData.spec = spec;

  // 1) fondasi/plinth + tangga masuk (massa menapak tanah)
  g.add(box(w + 1.0, 0.7, d + 1.0, surfMat('bata', { base: '#b06a4a', surface: [w, 1.4] }), 0, 0.35, 0));
  g.add(box(3.6, 0.32, 1.5, surfMat('keramik', { base: '#d8c8a8', surface: [3.6, 1.5] }), 0, 0.16, d / 2 + 1.1));
  g.add(box(3.2, 0.32, 1.0, surfMat('keramik', { base: '#e4d8bc', surface: [3.2, 1] }), 0, 0.48, d / 2 + 0.85));

  // 2) massa utama + pilaster sudut + band antar lantai (ritme fasad)
  const mass = rbox(w, wallH, d, wall, 0, wallH / 2 + 0.65, 0, 0.08);
  mass.userData.layer = 'mass'; g.add(mass);
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    g.add(box(0.55, wallH, 0.55, trimWhite, sx * (w / 2 - 0.05), wallH / 2 + 0.65, sz * (d / 2 - 0.05)));
  for (let f = 1; f <= floors; f++)
    g.add(box(w + 0.35, 0.42, d + 0.35, trimWhite, 0, 0.65 + f * floorH - 0.2, 0)); // string course/cornice

  // 3) bukaan per bay: pintu tengah / bukaan warung, jendela ritme bay
  const bays = spec.bays || 3;
  const bayX = i => (i - (bays - 1) / 2) * (w / bays);
  const front = d / 2 + 0.02;
  if (spec.openFront) {
    const op = opening(P, { kind: 'open', w: w * 0.62, h: SCALE.doorH - 0.5, lit: spec.lit });
    op.position.set(0, 0.7, front); g.add(op);
    // etalase + gorengan di bukaan warung
    g.add(box(w * 0.66, 0.22, 1.3, surfMat('papan', { base: '#a9805a', surface: [w * 0.66, 1.3] }), 0, 1.55, front + 0.55));
    for (let i = 0; i < 6; i++) {
      const gor = mesh(new THREE.SphereGeometry(0.34, 10, 8), mat(i % 2 ? '#e8a13a' : '#d94f3d'), -w * 0.26 + i * w * 0.105, 1.95, front + 0.55); gor.scale.y = 0.8; g.add(gor); }
  } else {
    const door = opening(P, { kind: 'door', w: SCALE.doorW, h: SCALE.doorH, accent: P.door });
    door.position.set(0, 0.65, front); g.add(door);
  }
  for (let f = 0; f < floors; f++) {
    for (let i = 0; i < bays; i++) {
      if (f === 0 && (spec.openFront ? Math.abs(bayX(i)) < w * 0.36 : i === (bays - 1) / 2)) continue;
      const win = opening(P, { kind: 'window', w: 1.8, h: 2.3, lit: spec.lit && (i + f) % 2 === 0 });
      win.position.set(bayX(i), 0.65 + f * floorH + floorH * 0.42, front);
      g.add(win);
      // daun jendela/shutter aksen nempel dinding
      for (const s of [-1, 1])
        g.add(box(0.62, 2.3, 0.1, surfMat('kayu', { base: accent, repeat: [0.7, 1.6] }), bayX(i) + s * 1.35, win.position.y + 1.15, front + 0.08));
    }
    // jendela samping (fasad tidak kosong dari 3/4)
    for (const sx of [-1, 1]) {
      const win = opening(P, { kind: 'window', w: 1.7, h: 2.2, lit: spec.lit });
      win.position.set(sx * (w / 2 + 0.02), 0.65 + f * floorH + floorH * 0.42, 0);
      win.rotation.y = sx * Math.PI / 2; g.add(win);
    }
  }

  // 4) portico balai / teras rumah: tiang + atap kecil, nempel massa
  if (spec.portico || spec.porch) {
    const pw = spec.portico ? w * 0.72 : w * 0.86, pz = d / 2 + 2.1;
    g.add(box(pw, 0.35, 2.9, surfMat('keramik', { base: '#d8c8a8', surface: [pw, 2.9], size: 512 }), 0, 0.72, d / 2 + 1.45));
    const nCol = spec.portico ? 4 : 2;
    for (let i = 0; i < nCol; i++) {
      const x = (i - (nCol - 1) / 2) * (pw / Math.max(1, nCol - 1)) * 0.88;
      g.add(cyl(0.3, 0.36, floorH - 0.6, trimWhite, x, (floorH - 0.6) / 2 + 0.85, pz, 12));
      g.add(box(0.95, 0.4, 0.95, surfMat('kayu', { base: accent, repeat: [0.8, 0.8] }), x, floorH + 0.35, pz)); // kapital
    }
    const proof = hipRoof(pw + 1.2, 1.7, 4.0, roofMat, 0.55);
    proof.position.set(0, floorH + 0.55, d / 2 + 1.35); g.add(proof);
  }

  // 5) atap per jenis + lisplang
  const roofY = 0.65 + wallH;
  if (spec.roof === 'gable') {
    const r = gableRoofLayer(w, spec.roofH, d, roofMat, gableWall);
    r.position.y = roofY; g.add(r);
  } else if (spec.roof === 'hip') {
    const r = hipRoof(w + 1.8, spec.roofH, d + 1.8, roofMat);
    r.position.y = roofY; g.add(r);
    const ridge = cyl(0.2, 0.2, w * 0.45, roofMat, 0, roofY + spec.roofH + 0.05, 0, 8);
    ridge.rotation.z = Math.PI / 2; g.add(ridge);
  } else if (spec.roof === 'tier') { // musholla: atap tumpang + kubah kecil
    let y = roofY, tw = w + 1.6, td = d + 1.6;
    for (let i = 0; i < 3; i++) {
      const r = pyramidRoof(tw, spec.roofH / 2.6, td, roofMat);
      r.position.y = y; g.add(r);
      y += spec.roofH / 3.1; tw *= 0.68; td *= 0.68;
      g.add(box(tw + 0.5, 0.5, td + 0.5, trimWhite, 0, y, 0));
    }
    const dome = ball(1.25, surfMat('seng', { base: accent, repeat: [3, 1.4] }), 0, y + 0.9, 0, 1, 1.15, 1);
    g.add(dome);
    g.add(cone(0.32, 1.3, mat('#e8a13a', { metalness: 0.5 }), 0, y + 2.6, 0, 10));
  } else { // flat ruko: parapet + cornice tegas
    g.add(box(w + 0.7, 0.9, d + 0.7, surfMat('plester', { base: roofColor, surface: [w, 1.4] }), 0, roofY + 0.45, 0));
    g.add(box(w - 0.6, 0.5, d - 0.6, surfMat('beton', { base: '#9a958c', surface: [w, d] }), 0, roofY + 0.95, 0));
  }

  // 6) awning bertiang + papan nama (detail nempel, terbaca)
  if (spec.awning) {
    const aw = box(w * 0.9, 0.16, 3.1, surfMat('seng', { base: accent, surface: [w * 0.9, 3.1], size: 512 }), 0, 6.15, front + 1.45);
    aw.rotation.x = 0.3; g.add(aw);
    for (const s of [-1, 1])
      g.add(cyl(0.09, 0.09, 5.6, surfMat('kayu', { base: '#7a5a38', repeat: [0.6, 2] }), s * w * 0.42, 2.8, front + 2.75, 8));
  }
  if (spec.label) {
    const papan = sign(spec.label, Math.min(w * 0.88, 10.5), 1.6, P.signBg, P.signText);
    papan.position.set(0, roofY - 0.8, front + 0.3);
    if (spec.porch) papan.position.set(0, floorH - 0.15, front + 3.05);
    g.add(papan);
  }
  g.userData.height = roofY + (spec.roof === 'flat' ? 1.2 : spec.roofH + 0.4);
  return g;
}

// Validator spec+hasil: plot, tinggi vs karakter, pintu, poly, siluet.
export function validateBuilding(specIn, group) {
  const spec = { ...BUILDING_PRESETS[specIn.kind || 'rumah'], ...specIn };
  const bb = new THREE.Box3().setFromObject(group);
  const size = bb.getSize(new THREE.Vector3());
  const { tris } = countPolys(group);
  const checks = {
    plot: size.x <= (spec.plotW || spec.w + 4) && size.z <= (spec.plotD || spec.d + 7),
    doorTallerThanChar: SCALE.doorH > CHAR_HEIGHT,
    roofAboveHead: size.y > CHAR_HEIGHT * 1.9,
    polyBudget: tris <= POLY_BUDGET.building,
    grounded: bb.min.y >= -0.05,
    silhouetteFront: size.x > size.y * 0.55, // terbaca lebar dari depan
  };
  return { spec: spec.kind, size: { w: +size.x.toFixed(1), h: +size.y.toFixed(1), d: +size.z.toFixed(1) },
           tris, budget: POLY_BUDGET.building, checks,
           pass: Object.values(checks).every(Boolean) };
}
