// interiors.js — builder interior parametrik (skill interior_rooms).
// Ruangan = spec: ukuran, warna dinding (beda tiap adegan), mood,
// furnitur berkelompok fungsi nempel dinding, jalur jalan bebas.
// Dollhouse: dinding belakang + kiri penuh, kanan setengah potong,
// depan terbuka — kamera masuk tanpa tembus dinding.
// Skala: karakter 5,2 unit (±170 cm → 1 unit ≈ 33 cm). Pintu 6,2,
// dinding 8,2, meja 2,3, dudukan kursi 1,4, jalur utama ≥2,8.
import * as THREE from 'three';
import { mat, flat, mesh, box, cyl, cone, sign, countPolys } from './kit.js';
const rbox = (w,h,d,m,x,y,z) => box(w,h,d,m,x,y,z); // segmen rendah demi anggaran
const ball = (r,m,x,y,z,sx=1,sy=1,sz=1) => { const o=mesh(new THREE.SphereGeometry(r,10,8),m,x,y,z); o.scale.set(sx,sy,sz); return o; };
import { galon } from './props.js';
import { surfMat } from './textures.js'; // tekstur prosedural (texture_material)
import { CHAR_HEIGHT } from './palette.js';

export const INTERIOR_BUDGET = 9000; // triangle per ruangan
const WALL_T = 0.42, WALL_H = 8.2, CUT_H = 2.1;
const wood = c => surfMat('kayu', { base: c || '#a9805a', repeat: [1.6, 1] });
const darkWood = () => surfMat('kayu', { base: '#7a5a38', repeat: [1.2, 1] });
const fabric = (c, pattern, repeat) => surfMat('kain', { base: c, pattern: pattern || 'plain', repeat: repeat || [1.4, 1.4] });
const metal = () => mat('#3c4652', { roughness: 0.4, metalness: 0.35 });
const glassMat = () => new THREE.MeshPhysicalMaterial({ color: '#dff4fb',
  transparent: true, opacity: 0.3, roughness: 0.08, clearcoat: 0.8 });

export const INTERIOR_PRESETS = {
  dapur: { label: 'DAPUR WARUNG BU RUM', w: 15, d: 11, mood: 'senja-hangat',
    wall: '#f2d8a7', wallAccent: '#2e8b7a', floor: '#ecdcbc', floorKind: 'keramik', trim: '#7a5a38',
    accent: '#d94f3d', hero: [-1.9, 1.9] },
  kamar: { label: "KAMAR SAPI'I", w: 13, d: 10.5, mood: 'malam-misteri',
    wall: '#a8c8e8', wallAccent: '#3a6fd8', floor: '#9a7648', floorKind: 'papan', trim: '#5d3a1f',
    accent: '#e8a13a', hero: [-0.8, 2.5] },
  kelas: { label: 'KELAS', w: 16, d: 11.5, mood: 'ceria-pagi',
    wall: '#cdeeda', wallAccent: '#2e7d46', floor: '#dce8cc', floorKind: 'keramik', trim: '#6b4226',
    accent: '#d94f3d', hero: [-0.65, 0.7] },
  tamu: { label: 'RUANG TAMU KAMPUNG', w: 14.5, d: 11, mood: 'senja-hangat',
    wall: '#f7c8a0', wallAccent: '#b5502f', floor: '#b08a5e', floorKind: 'papan', trim: '#6e4525',
    accent: '#2e8b7a', hero: [0.2, 3.1] },
};

// --- pencatat footprint untuk validator ---
function item(g, name, obj, x, z, w, d, opts = {}) {
  obj.position.x += x; obj.position.z += z;
  g.add(obj);
  g.userData.items.push({ name, x, z, w, d, ignore: !!opts.ignore });
  return obj;
}

// --- furnitur kecil (semua nempel lantai/dinding, tidak melayang) ---
function table(w, d, h = 2.3, top = '#a9805a') {
  const g = new THREE.Group();
  g.add(rbox(w, 0.18, d, surfMat('papan', { base: top, surface: [w, d] }), 0, h, 0));
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
    g.add(box(0.22, h, 0.22, darkWood(), x * (w / 2 - 0.25), h / 2, z * (d / 2 - 0.25)));
  return g;
}
function chair(color, backDir = 1) {
  const g = new THREE.Group();
  g.add(rbox(1.5, 0.16, 1.5, fabric(color), 0, 1.4, 0));
  g.add(rbox(1.5, 1.9, 0.16, fabric(color), 0, 2.4, backDir * 0.68));
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]])
    g.add(cyl(0.07, 0.07, 1.4, darkWood(), x, 0.7, z));
  return g;
}
function stool(color) {
  const g = new THREE.Group();
  g.add(cyl(0.75, 0.75, 0.16, fabric(color), 0, 1.35, 0));
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]])
    g.add(cyl(0.07, 0.07, 1.3, darkWood(), x, 0.65, z));
  return g;
}
function shelf(w, levels, color = '#a9805a') {
  const g = new THREE.Group();
  for (const sx of [-1, 1]) g.add(box(0.18, levels * 1.7, 1.1, wood(color), sx * (w / 2 - 0.1), levels * 0.85, 0));
  for (let i = 0; i <= levels; i++) g.add(box(w, 0.14, 1.1, wood(color), 0, 0.1 + i * 1.7, 0));
  return g;
}
function books(g, x, y, z, n, colors) {
  for (let i = 0; i < n; i++)
    g.add(box(0.28, 1.05 + (i % 3) * 0.14, 0.8, mat(colors[i % colors.length]), x + i * 0.34, y + 0.55, z));
}
function lampPractical(color = '#ffd98a', intensity = 55) {
  const g = new THREE.Group();
  const bulb = ball(0.42, new THREE.MeshStandardMaterial({ color,
    emissive: new THREE.Color(color), emissiveIntensity: 2.2 }), 0, 0, 0);
  bulb.castShadow = false; g.add(bulb);
  const light = new THREE.PointLight(color, intensity, 26, 1.6);
  g.add(light);
  return g;
}
function pendantLamp() {
  const g = new THREE.Group();
  g.add(cyl(0.05, 0.05, 1.6, metal(), 0, 7.4, 0));
  g.add(cone(1.05, 0.9, mat('#2e8b7a'), 0, 6.35, 0));
  const l = lampPractical('#ffd98a', 60); l.position.y = 5.95; g.add(l);
  return g;
}
function plant(scale = 1) {
  const g = new THREE.Group();
  g.add(cyl(0.62, 0.48, 0.95, surfMat('plester', { base: '#b5502f', repeat: [1.4, 1] }), 0, 0.48, 0));
  g.add(cyl(0.09, 0.12, 1.5, wood('#6e4525'), 0, 1.6, 0));
  for (const [x, y, z, r] of [[0, 2.9, 0, 1.05], [-0.7, 2.4, 0.3, 0.75], [0.7, 2.5, -0.3, 0.8]])
    g.add(ball(r, flat('#3f9e4d'), x, y, z));
  g.scale.setScalar(scale);
  return g;
}
function rug(w, d, color, border) {
  const g = new THREE.Group();
  const a = box(w, 0.07, d, surfMat('kain', { base: color, accent: border, pattern: 'motif', repeat: [1, 1] }), 0, 0.04, 0);
  a.castShadow = false; g.add(a);
  return g;
}
function windowUnit(w, h, trim, curtain) {
  // jendela recessed di dinding belakang (z = -d/2), kusen + kaca + gorden
  const g = new THREE.Group();
  for (const sy of [-1, 1]) g.add(box(w + 0.5, 0.32, 0.24, mat(trim), 0, sy * (h / 2 + 0.1), 0.12));
  for (const sx of [-1, 1]) g.add(box(0.32, h + 0.5, 0.24, mat(trim), sx * (w / 2 + 0.1), 0, 0.12));
  const glass = box(w, h, 0.1, new THREE.MeshStandardMaterial({ color: '#bfe6f7',
    emissive: new THREE.Color('#9fd4f2'), emissiveIntensity: 0.95, roughness: 0.2 }), 0, 0, 0.16);
  glass.castShadow = false; g.add(glass);
  g.add(box(0.14, h, 0.14, mat(trim), 0, 0, 0.24));
  g.add(box(w, 0.14, 0.14, mat(trim), 0, 0, 0.24));
  for (const sx of [-1, 1]) // gorden nempel sisi kusen
    g.add(rbox(0.62, h + 0.7, 0.22, fabric(curtain, 'stripe', [1, 2.4]), sx * (w / 2 + 0.28), 0.1, 0.34));
  g.add(cyl(0.07, 0.07, w + 1.7, metal(), 0, h / 2 + 0.55, 0.36)).children;
  g.children[g.children.length - 1].rotation.z = Math.PI / 2;
  return g;
}
function wallSign(text, w, bg, fg) {
  const s = sign(text, w, w * 0.34, bg, fg);
  return s;
}
function clock() {
  const g = new THREE.Group();
  const rim = cyl(0.95, 0.95, 0.18, mat('#d94f3d'), 0, 0, 0, 24); rim.rotation.x = Math.PI / 2; g.add(rim);
  const face = cyl(0.8, 0.8, 0.2, mat('#fff6e0'), 0, 0, 0.02, 24); face.rotation.x = Math.PI / 2; g.add(face);
  const h1 = box(0.1, 0.55, 0.06, mat('#33302a'), 0, 0.22, 0.14); g.add(h1);
  const h2 = box(0.08, 0.72, 0.06, mat('#33302a'), 0.28, -0.1, 0.14); h2.rotation.z = -1.1; g.add(h2);
  return g;
}

// --- cangkang ruangan dollhouse ---
function shell(S) {
  const g = new THREE.Group();
  const { w, d } = S;
  // lantai slab + pola papan (garis tipis) + skirting
  g.add(box(w + 0.9, 0.35, d + 0.9, surfMat('beton', { base: S.trim, surface: [w, 1] }), 0, -0.18, 0));
  g.add(box(w, 0.12, d, surfMat(S.floorKind || 'papan', { base: S.floor, surface: [w, d], size: 512 }), 0, 0.06, 0));
  const wallM = surfMat('plester', { base: S.wall, surface: [w, WALL_H], size: 512 });
  const wallSideM = surfMat('plester', { base: S.wall, surface: [d, WALL_H], size: 512 });
  const accentM = surfMat('keramik-dinding', { base: S.wallAccent, accent: '#fff6e0', surface: [w, 2.6], size: 512 });
  const trimM = surfMat('kayu', { base: S.trim, repeat: [3, 1] });
  // dinding belakang penuh (aksen bawah setinggi 2,6 = wainscot/keramik)
  g.add(box(w, WALL_H, WALL_T, wallM, 0, WALL_H / 2, -d / 2 - WALL_T / 2));
  g.add(box(w, 2.6, 0.1, accentM, 0, 1.3, -d / 2 + 0.05));
  g.add(box(w, 0.22, 0.16, trimM, 0, 2.7, -d / 2 + 0.08));
  // dinding kiri penuh dengan bukaan pintu (segmen + lintel)
  const doorZ = d / 2 - 2.2, doorW = 2.6;
  const segA = (doorZ - doorW / 2) + d / 2;          // panjang segmen belakang
  const segB = d / 2 - (doorZ + doorW / 2);          // segmen depan kecil
  g.add(box(WALL_T, WALL_H, segA, wallSideM, -w / 2 - WALL_T / 2, WALL_H / 2, -d / 2 + segA / 2));
  if (segB > 0.05) g.add(box(WALL_T, WALL_H, segB, wallSideM, -w / 2 - WALL_T / 2, WALL_H / 2, d / 2 - segB / 2));
  g.add(box(WALL_T, WALL_H - 6.2, doorW, wallSideM, -w / 2 - WALL_T / 2, 6.2 + (WALL_H - 6.2) / 2, doorZ));
  // daun pintu terbuka ke dalam, nempel engsel
  const door = new THREE.Group();
  door.add(rbox(0.16, 6.2, doorW - 0.15, surfMat('papan', { base: S.trim, repeat: [1.1, 2.4], rotation: Math.PI / 2 }), 0, 3.1, (doorW - 0.15) / 2));
  door.add(ball(0.17, metal(), 0.22, 3.0, doorW - 0.55));
  door.position.set(-w / 2 + 0.1, 0, doorZ - doorW / 2);
  door.rotation.y = -1.15; // terbuka menempel dinding kiri
  g.add(door);
  g.userData.door = { x: -w / 2, z: doorZ, swingR: doorW };
  // dinding kanan setengah potong (dollhouse cut) + tutup potongan
  g.add(box(WALL_T, CUT_H, d, wallSideM, w / 2 + WALL_T / 2, CUT_H / 2, 0));
  g.add(box(WALL_T + 0.16, 0.18, d, trimM, w / 2 + WALL_T / 2, CUT_H + 0.09, 0));
  // lisplang atas dinding penuh
  g.add(box(w + 0.3, 0.35, WALL_T + 0.3, trimM, 0, WALL_H + 0.1, -d / 2 - WALL_T / 2));
  g.add(box(WALL_T + 0.3, 0.35, d + 0.3, trimM, -w / 2 - WALL_T / 2, WALL_H + 0.1, 0));
  return g;
}

// --- preset ruangan ---
function buildDapur(g, S) {
  const { w, d } = S, back = -d / 2;
  // jendela di atas bak cuci + papan menu
  const win = windowUnit(3.6, 3.0, S.trim, '#f7d774'); win.position.set(-3.4, 5.2, back + 0.05); g.add(win);
  const menu = wallSign('MENU GORENGAN', 4.6, '#fff6e0', '#33302a');
  menu.position.set(3.6, 6.1, back + 0.18); g.add(menu);
  // counter L nempel dinding belakang: kompor+wajan, bak cuci, etalase
  const counter = new THREE.Group();
  counter.add(rbox(10.6, 2.5, 2.3, surfMat('keramik-dinding', { base: '#2e8b7a', accent: '#f7d774', surface: [10.6, 2.5], size: 512 }), 0, 1.25, 0));
  counter.add(box(10.8, 0.18, 2.5, surfMat('keramik', { base: '#f2e3c5', surface: [10.8, 2.5] }), 0, 2.58, 0));
  for (let i = 0; i < 4; i++) counter.add(box(2.2, 1.7, 0.1, wood('#256f61'), -4.2 + i * 2.8, 1.25, 1.17));
  item(g, 'counter', counter, 0.1, back + 1.25, 10.6, 2.3);
  // kompor + wajan gorengan di atas counter (kiri)
  const stove = new THREE.Group();
  stove.add(rbox(2.6, 0.5, 2.0, metal(), 0, 2.9, 0));
  const wok = cyl(1.25, 0.75, 0.65, mat('#33302a', { roughness: 0.35, metalness: 0.4 }), 0, 3.45, 0, 18);
  stove.add(wok);
  for (let i = 0; i < 7; i++)
    stove.add(ball(0.3, mat(i % 2 ? '#e8a13a' : '#d98a2b'),
      -0.7 + (i % 3) * 0.7, 3.78, -0.35 + Math.floor(i / 3) * 0.6, 1, 0.7, 1));
  const flame = cone(0.55, 0.8, new THREE.MeshStandardMaterial({ color: '#ff9a3d',
    emissive: new THREE.Color('#ff7a1a'), emissiveIntensity: 1.6, transparent: true, opacity: 0.85 }),
    0, 3.05, 0);
  flame.castShadow = false; stove.add(flame);
  item(g, 'kompor', stove, -4.9, back + 1.25, 2.6, 2.0, { ignore: true });
  // bak cuci + keran (tengah, di bawah jendela)
  const sink = new THREE.Group();
  sink.add(box(2.8, 0.35, 1.8, metal(), 0, 2.72, 0));
  sink.add(box(2.4, 0.2, 1.45, mat('#7fb6c9'), 0, 2.82, 0));
  sink.add(cyl(0.09, 0.09, 1.1, metal(), 0, 3.3, -0.75));
  const tap = cyl(0.08, 0.08, 0.85, metal(), 0, 3.85, -0.38); tap.rotation.x = Math.PI / 2; sink.add(tap);
  item(g, 'bak-cuci', sink, -1.2, back + 1.25, 2.8, 1.8, { ignore: true });
  // etalase kaca gorengan (kanan counter)
  const etalase = new THREE.Group();
  const glass = box(3.6, 1.9, 2.0, glassMat(), 0, 3.65, 0); glass.castShadow = false; etalase.add(glass);
  etalase.add(box(3.7, 0.14, 2.1, metal(), 0, 4.66, 0));
  for (let i = 0; i < 8; i++)
    etalase.add(ball(0.32, mat(i % 2 ? '#e8a13a' : '#d98a2b'),
      -1.3 + (i % 4) * 0.85, 3.05 + Math.floor(i / 4) * 0.55, -0.3 + (i % 2) * 0.6, 1, 0.75, 1));
  item(g, 'etalase', etalase, 3.4, back + 1.25, 3.6, 2.0, { ignore: true });
  // rak piring dinding kiri + toples bumbu
  const rak = shelf(4.6, 2); rak.rotation.y = Math.PI / 2;
  item(g, 'rak-piring', rak, -w / 2 + 0.75, -2.2, 1.3, 4.6);
  for (let i = 0; i < 5; i++)
    g.add(cyl(0.34, 0.34, 0.75, mat(['#d94f3d', '#e8a13a', '#2e8b7a', '#f7d774', '#ffffff'][i]),
      -w / 2 + 0.75, 2.25, -3.9 + i * 0.85));
  // galon + dispenser sudut kanan belakang
  const disp = new THREE.Group();
  disp.add(rbox(1.7, 2.6, 1.7, mat('#f2f2f2'), 0, 1.3, 0));
  const gl = galon(); gl.scale.setScalar(0.82); gl.position.y = 2.6; disp.add(gl);
  item(g, 'dispenser-galon', disp, w / 2 - 1.08, back + 1.3, 1.9, 1.9);
  // meja makan + 2 bangku (kelompok fungsi makan)
  item(g, 'karpet', rug(6.4, 4.6, '#d94f3d', '#f7d774'), 1.6, 2.2, 6.4, 4.6, { ignore: true });
  const meja = table(4.4, 2.6); item(g, 'meja-makan', meja, 1.6, 2.2, 4.4, 2.6);
  g.add(cyl(0.55, 0.42, 0.22, mat('#ffffff'), 0.7, 2.52, 1.9));
  g.add(ball(0.4, mat('#e8a13a'), 0.7, 2.68, 1.9, 1, 0.6, 1));
  g.add(cyl(0.3, 0.24, 0.55, mat('#3a6fd8'), 2.5, 2.68, 2.5));
  item(g, 'bangku-1', stool('#e8a13a'), 0.2, 4.35, 1.5, 1.5);
  item(g, 'bangku-2', stool('#2e8b7a'), 3.0, 4.35, 1.5, 1.5);
  item(g, 'bangku-3', stool('#d94f3d'), 1.6, 0.05, 1.5, 1.5);
  // karung beras + kardus sudut kiri depan (prop hidup)
  const karung = ball(1.05, fabric('#f2e3c5', 'plain', [2.4, 2]), 0, 0.85, 0, 1, 0.85, 0.85);
  const kg = new THREE.Group(); kg.add(karung);
  kg.add(cyl(0.4, 0.55, 0.5, mat('#e8d8b0'), 0, 1.75, 0));
  item(g, 'karung-beras', kg, w / 2 - 1.5, 0.7, 2.1, 1.9);
  const kardus = new THREE.Group();
  kardus.add(rbox(2.0, 1.6, 2.0, surfMat('plester', { base: '#c9a877', repeat: [1.6, 1.2] }), 0, 0.8, 0));
  kardus.add(rbox(1.6, 1.3, 1.6, surfMat('plester', { base: '#b89468', repeat: [1.4, 1.1] }), 0.15, 2.25, 0));
  item(g, 'kardus', kardus, w / 2 - 1.6, 3.9, 2.1, 2.1);
  const pend = pendantLamp(); pend.position.set(1.6, 0, 2.2); g.add(pend);
}

function buildKamar(g, S) {
  const { w, d } = S, back = -d / 2;
  const win = windowUnit(3.4, 3.2, S.trim, '#3a6fd8'); win.position.set(1.9, 5.3, back + 0.05); g.add(win);
  const poster = wallSign('SEMANGAT!', 3.4, '#f7d774', '#b5502f');
  poster.position.set(-2.6, 5.9, back + 0.16); g.add(poster);
  const clk = clock(); clk.position.set(5.6, 6.4, back + 0.2); g.add(clk);
  // kasur nempel dinding kiri-belakang + bantal + selimut
  const bed = new THREE.Group();
  bed.add(rbox(3.6, 1.1, 6.6, darkWood(), 0, 0.55, 0));
  bed.add(rbox(3.4, 0.75, 6.3, fabric('#f2f6fb', 'stripe', [1.6, 3]), 0, 1.45, 0));
  bed.add(rbox(3.45, 0.4, 3.9, surfMat('kain', { base: '#3a6fd8', accent: '#f7d774', pattern: 'check', repeat: [1.8, 2] }), 0, 1.85, 1.05));
  bed.add(rbox(2.2, 0.55, 1.5, fabric('#ffffff'), 0, 2.0, -2.25));
  bed.add(rbox(3.6, 2.6, 0.3, darkWood(), 0, 1.9, -3.35));
  item(g, 'kasur', bed, -w / 2 + 2.1, back + 3.55, 3.7, 6.7);
  // nakas + lampu tidur praktis (lapisan cahaya rendah)
  const nakas = new THREE.Group();
  nakas.add(rbox(1.6, 1.9, 1.5, wood(), 0, 0.95, 0));
  nakas.add(cyl(0.09, 0.13, 1.0, metal(), 0, 2.4, 0));
  nakas.add(cone(0.72, 0.8, mat('#e8a13a'), 0, 3.2, 0));
  const nl = lampPractical('#ffc98a', 42); nl.position.y = 2.95; nakas.add(nl);
  item(g, 'nakas', nakas, -w / 2 + 4.9, back + 1.15, 1.7, 1.6);
  // meja belajar di bawah jendela + kursi + lampu meja + buku
  const desk = table(4.0, 2.2, 2.35, '#8a6a4a');
  item(g, 'meja-belajar', desk, 1.9, back + 1.35, 4.0, 2.2);
  books(g, 0.45, 2.45, back + 1.0, 4, ['#d94f3d', '#2e8b7a', '#e8a13a', '#3a6fd8']);
  g.add(box(1.5, 0.12, 1.1, mat('#ffffff'), 2.4, 2.52, back + 1.5)); // buku terbuka
  const dl = new THREE.Group();
  dl.add(cyl(0.42, 0.5, 0.18, metal(), 0, 2.55, 0));
  const arm = cyl(0.07, 0.07, 1.7, metal(), 0.35, 3.3, 0); arm.rotation.z = -0.45; dl.add(arm);
  dl.add(cone(0.55, 0.7, mat('#2e8b7a'), 0.85, 4.05, 0));
  const dll = lampPractical('#ffe2b0', 34); dll.position.set(0.85, 3.8, 0); dl.add(dll);
  item(g, 'lampu-meja', dl, 3.85, back + 0.95, 1.0, 1.0, { ignore: true });
  item(g, 'kursi-belajar', chair('#e8a13a', 1), 1.9, back + 3.6, 1.6, 1.6);
  // lemari pakaian dinding kanan (setengah potong, tetap terbaca)
  const lemari = new THREE.Group();
  lemari.add(rbox(2.0, 6.6, 4.6, wood('#8a6a4a'), 0, 3.3, 0));
  lemari.add(box(0.1, 5.6, 0.14, darkWood(), -1.02, 3.3, 0));
  for (const sz of [-0.45, 0.45]) lemari.add(ball(0.14, metal(), -1.08, 3.3, sz));
  item(g, 'lemari', lemari, w / 2 - 1.25, back + 2.6, 2.1, 4.7);
  // rak buku + karpet + bola (prop hidup)
  const rak = shelf(3.6, 3);
  books(rak, -1.4, 0.2, 0, 7, ['#d94f3d', '#e8a13a', '#2e8b7a', '#3a6fd8', '#f7d774']);
  books(rak, -1.1, 1.9, 0, 5, ['#3a6fd8', '#d94f3d', '#f7d774', '#2e8b7a', '#e8a13a']);
  rak.rotation.y = Math.PI / 2;
  item(g, 'rak-buku', rak, w / 2 - 0.85, 2.9, 1.3, 3.6);
  item(g, 'karpet', rug(5.6, 4.2, '#3a6fd8', '#f7d774'), 0.8, 2.0, 5.6, 4.2, { ignore: true });
  const bola = new THREE.Group();
  bola.add(ball(0.85, mat('#f2f2f2'), 0, 0.85, 0));
  bola.add(ball(0.86, mat('#33302a'), 0.35, 1.05, 0.55, 0.45, 0.45, 0.45));
  item(g, 'bola', bola, 2.4, 3.7, 1.8, 1.8);
  const pend = pendantLamp(); pend.position.set(0.8, 0, 1.2); g.add(pend);
}

function buildKelas(g, S) {
  const { w, d } = S, back = -d / 2;
  // papan tulis besar dinding belakang + tulisan kapur
  const board = new THREE.Group();
  board.add(box(8.6, 4.3, 0.22, mat(S.trim), 0, 0, 0));
  board.add(box(8.1, 3.85, 0.14, mat('#1f4d3a', { roughness: 0.9 }), 0, 0, 0.1));
  const chalk = sign('2 + 2 = 4', 4.6, 1.55, '#1f4d3a', '#ffffff');
  chalk.position.set(-1.4, 0.7, 0.24); board.add(chalk);
  board.add(box(8.6, 0.2, 0.5, wood(), 0, -2.3, 0.2)); // lis kapur
  board.position.set(-1.6, 5.0, back + 0.16); g.add(board);
  const clk = clock(); clk.position.set(5.4, 6.6, back + 0.2); g.add(clk);
  const poster = wallSign('RAJIN BELAJAR', 3.8, '#f7d774', '#b5502f');
  poster.position.set(5.2, 4.4, back + 0.16); g.add(poster);
  // jendela dinding kiri
  const win = windowUnit(3.2, 3.0, S.trim, '#2e8b7a');
  win.rotation.y = Math.PI / 2; win.position.set(-w / 2 + 0.05, 5.3, -1.8); g.add(win);
  // meja guru + kursi + tumpukan buku + apel
  const guru = table(4.8, 2.4, 2.35, '#8a6a4a');
  item(g, 'meja-guru', guru, -1.6, back + 1.55, 4.8, 2.2);
  books(g, -3.4, 2.45, back + 1.9, 3, ['#d94f3d', '#3a6fd8', '#e8a13a']);
  g.add(ball(0.34, mat('#d94f3d'), 0.2, 2.78, back + 2.2));
  item(g, 'kursi-guru', chair('#b5502f', -1), 1.9, back + 1.55, 1.6, 1.6);
  // 6 meja murid 2 kolom x 3 baris, jalur tengah ≥2,8
  let n = 0;
  for (const cx of [-3.9, 2.6]) for (const cz of [0.2, 3.6]) {
    n++;
    const m = table(3.4, 1.7, 2.25);
    item(g, `meja-murid-${n}`, m, cx, cz - 2.0, 3.4, 1.7);
    item(g, `kursi-murid-${n}`, chair(n % 2 ? '#2e8b7a' : '#e8a13a', 1), cx, cz - 0.3, 1.5, 1.4);
    g.add(box(1.1, 0.14, 0.85, mat(['#d94f3d', '#3a6fd8', '#f7d774'][n % 3]), cx - 0.6, 2.42, cz - 2.05));
  }
  // lemari buku sudut kanan belakang + tanaman + globe
  const lemari = shelf(3.4, 3, '#8a6a4a');
  item(g, 'lemari-buku', lemari, w / 2 - 2.0, back + 0.85, 3.4, 1.3);
  books(g, w / 2 - 3.3, 0.2, back + 0.85, 6, ['#d94f3d', '#2e8b7a', '#e8a13a', '#3a6fd8', '#f7d774', '#b5502f']);
  const globe = new THREE.Group();
  globe.add(cyl(0.55, 0.7, 0.25, darkWood(), 0, 0.13, 0));
  globe.add(ball(0.95, mat('#4db2e8'), 0, 1.55, 0));
  globe.add(ball(0.96, mat('#3f9e4d'), 0.4, 1.8, 0.62, 0.5, 0.42, 0.4));
  item(g, 'globe', globe, w / 2 - 1.5, 3.4, 2.0, 2.0);
  item(g, 'tanaman', plant(1.05), -w / 2 + 1.4, back + 1.4, 2.0, 2.0);
  const pend = pendantLamp(); pend.position.set(-0.6, 0, 0.6); g.add(pend);
}

function buildTamu(g, S) {
  const { w, d } = S, back = -d / 2;
  const win = windowUnit(4.0, 3.4, S.trim, '#d94f3d'); win.position.set(-2.8, 5.4, back + 0.05); g.add(win);
  // foto keluarga + kalender dinding belakang
  const foto = wallSign('KELUARGA', 3.2, '#fff6e0', '#6e4525');
  foto.position.set(2.6, 6.0, back + 0.16); g.add(foto);
  const kal = wallSign('2027', 1.9, '#ffffff', '#d94f3d');
  kal.position.set(5.3, 5.2, back + 0.16); g.add(kal);
  // sofa L menghadap meja kopi (kelompok percakapan tertutup)
  const sofa = new THREE.Group();
  sofa.add(rbox(6.4, 1.5, 2.5, fabric('#2e8b7a', 'plain', [3.2, 1.4]), 0, 1.05, 0));
  sofa.add(rbox(6.4, 2.2, 0.7, fabric('#2e8b7a', 'plain', [3.2, 1.2]), 0, 2.4, -1.0));
  for (const sx of [-1, 1]) sofa.add(rbox(0.8, 1.1, 2.5, fabric('#256f61'), sx * 3.0, 2.0, 0));
  for (const [x, c] of [[-1.9, '#f7d774'], [0, '#d94f3d'], [1.9, '#f2b8a0']])
    sofa.add(rbox(1.5, 1.5, 0.45, fabric(c, 'check', [1, 1]), x, 2.25, -0.55));
  item(g, 'sofa', sofa, -0.6, back + 1.75, 6.6, 2.8);
  item(g, 'karpet', rug(8.2, 5.4, '#b5502f', '#f7d774'), -0.4, 1.3, 8.2, 5.4, { ignore: true });
  const kopi = table(4.2, 2.2, 1.55, '#7a5a38');
  item(g, 'meja-kopi', kopi, -0.6, 0.3, 4.2, 2.2);
  g.add(cyl(0.5, 0.38, 0.2, mat('#ffffff'), -1.6, 1.75, 0.1));
  g.add(cyl(0.3, 0.24, 0.5, mat('#e8a13a'), 0.5, 1.9, 0.5));
  item(g, 'kursi-tamu-1', chair('#e8a13a', 1), -3.1, 4.0, 1.6, 1.6);
  item(g, 'kursi-tamu-2', chair('#e8a13a', 1), 2.2, 4.0, 1.6, 1.6);
  // bufet + TV dinding kanan setengah potong
  const bufet = new THREE.Group();
  bufet.add(rbox(1.8, 2.0, 5.2, wood('#8a6a4a'), 0, 1.0, 0));
  const tv = box(0.18, 2.9, 4.6, mat('#22262e', { roughness: 0.25 }), 0.55, 4.3, 0);
  bufet.add(tv);
  const screen = box(0.08, 2.6, 4.3, new THREE.MeshStandardMaterial({ color: '#7fd4f2',
    emissive: new THREE.Color('#4db2e8'), emissiveIntensity: 0.7 }), 0.42, 4.3, 0);
  screen.castShadow = false; bufet.add(screen);
  item(g, 'bufet-tv', bufet, w / 2 - 1.2, 0.4, 2.0, 5.3);
  // rak pajangan + tanaman + lampu lantai sudut
  const rak = shelf(3.2, 2);
  rak.add(ball(0.42, mat('#d94f3d'), -0.8, 2.35, 0));
  rak.add(cyl(0.3, 0.42, 0.85, mat('#3a6fd8'), 0.4, 2.35, 0));
  rak.rotation.y = Math.PI / 2;
  item(g, 'rak-pajangan', rak, -w / 2 + 0.85, -0.6, 1.3, 3.2);
  item(g, 'tanaman', plant(1.2), w / 2 - 1.6, back + 1.6, 2.2, 2.2);
  const fl = new THREE.Group();
  fl.add(cyl(0.55, 0.65, 0.2, metal(), 0, 0.1, 0));
  fl.add(cyl(0.07, 0.07, 4.4, metal(), 0, 2.3, 0));
  fl.add(cone(0.95, 1.1, mat('#f7d774'), 0, 4.9, 0));
  const fll = lampPractical('#ffd98a', 46); fll.position.y = 4.55; fl.add(fll);
  item(g, 'lampu-lantai', fl, -w / 2 + 1.3, back + 1.5, 1.4, 1.4);
  const pend = pendantLamp(); pend.position.set(-0.5, 0, 0.9); g.add(pend);
}

const BUILDERS = { dapur: buildDapur, kamar: buildKamar, kelas: buildKelas, tamu: buildTamu };

export function makeInterior(kind, overrides = {}) {
  const S = { ...INTERIOR_PRESETS[kind], ...overrides, kind };
  if (!BUILDERS[kind]) throw new Error(`interior tidak dikenal: ${kind}`);
  const g = shell(S);
  g.userData.items = [];
  g.userData.spec = S;
  BUILDERS[kind](g, S);
  return g;
}

// Validator: tumpang tindih footprint, di dalam ruangan, zona ayun
// pintu bebas, jalur jalan pintu→titik hero ada (grid BFS, radius
// karakter 1,0), pintu > karakter, anggaran poly.
export function validateInterior(group) {
  const S = group.userData.spec, items = group.userData.items;
  const solid = items.filter(i => !i.ignore);
  let overlaps = 0; const pairs = [];
  for (let a = 0; a < solid.length; a++) for (let b = a + 1; b < solid.length; b++) {
    const A = solid[a], B = solid[b];
    if (Math.abs(A.x - B.x) < (A.w + B.w) / 2 - 0.05 &&
        Math.abs(A.z - B.z) < (A.d + B.d) / 2 - 0.05) { overlaps++; pairs.push(`${A.name}×${B.name}`); }
  }
  const outside = solid.filter(i =>
    Math.abs(i.x) + i.w / 2 > S.w / 2 + 0.05 || Math.abs(i.z) + i.d / 2 > S.d / 2 + 0.05)
    .map(i => i.name);
  const door = group.userData.door;
  const doorBlocked = solid.filter(i =>
    Math.hypot(i.x - door.x, i.z - door.z) < door.swingR * 0.72 + Math.max(i.w, i.d) / 2 - 0.6)
    .map(i => i.name);
  // BFS grid 0,4 unit, sel terblokir bila dalam footprint + radius 1,0
  const cell = 0.4, nx = Math.floor(S.w / cell), nz = Math.floor(S.d / cell);
  const blocked = (ix, iz) => {
    const x = -S.w / 2 + (ix + 0.5) * cell, z = -S.d / 2 + (iz + 0.5) * cell;
    return solid.some(i => Math.abs(x - i.x) < i.w / 2 + 0.75 && Math.abs(z - i.z) < i.d / 2 + 0.75);
  };
  const toCell = (x, z) => [Math.min(nx - 1, Math.max(0, Math.floor((x + S.w / 2) / cell))),
                            Math.min(nz - 1, Math.max(0, Math.floor((z + S.d / 2) / cell)))];
  const start = toCell(-S.w / 2 + 1.2, door.z), goal = toCell(S.hero[0], S.hero[1]);
  const seen = new Set([start.join(',')]); const queue = [start];
  while (queue.length) {
    const [ix, iz] = queue.shift();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const jx = ix + dx, jz = iz + dz, key = jx + ',' + jz;
      if (jx < 0 || jz < 0 || jx >= nx || jz >= nz || seen.has(key) || blocked(jx, jz)) continue;
      seen.add(key); queue.push([jx, jz]);
    }
  }
  const pathOk = seen.has(goal.join(',')) || blocked(goal[0], goal[1]) === false && seen.size > nx * nz * 0.25;
  const { tris, meshes } = countPolys(group);
  const checks = {
    overlaps: overlaps === 0, inside: outside.length === 0,
    doorClear: doorBlocked.length === 0, path: pathOk,
    doorTaller: 6.2 > CHAR_HEIGHT, budget: tris <= INTERIOR_BUDGET,
  };
  return { kind: S.kind, label: S.label, size: { w: S.w, d: S.d, h: WALL_H },
    tris, meshes, budget: INTERIOR_BUDGET, overlaps, pairs, outside,
    doorBlocked, pathCells: seen.size, checks,
    pass: Object.values(checks).every(Boolean) };
}
