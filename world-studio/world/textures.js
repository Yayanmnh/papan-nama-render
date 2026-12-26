// textures.js — library tekstur prosedural tulisan Mat (skill
// texture_material, dikunci 2026-12-27). Teknik dipelajari (dibaca
// saja) dari threejs-procedural-materials (scottstts: satu sebab
// permukaan menggerakkan SEMUA channel PBR, bukan noise terpisah per
// channel; roughness bukan skalar tempelan) dan materials-procedural
// (acpdk: tileable, ukuran tile dunia nyata, nilai PBR masuk akal,
// varian dari satu resep parameter, preview tiled cek seam/repetisi).
//
// Cara kerja: tiap bahan = satu FIELD periodik f(u,v) -> [tinggi,
// campuran warna, roughness, campuran aksen]. Warna, roughness map,
// dan normal map (turunan gradien tinggi) semuanya dihitung dari
// field yang sama, jadi nat keramik yang gelap juga kasar dan cekung,
// serat kayu yang gelap juga lebih kasar, karat seng juga matte.
// Deterministik (hash seed, tanpa Math.random) dan periodik persis
// (lattice noise wrap + pola modulo) -> tileable tanpa seam, aman
// render chunk paralel. Canvas 256 (kecil/jauh) / 512 (hero dekat).
import * as THREE from 'three';

// ---------- noise deterministik periodik ----------
function hash2(ix, iy, seed) {
  let h = (ix * 374761393 + iy * 668265263 + seed * 974634211) | 0;
  h = Math.imul(h ^ (h >> 13), 1274126177);
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}
// value noise dengan lattice wrap fx×fy -> periodik persis di u,v∈[0,1)
function vnoise(u, v, fx, fy, seed) {
  const x = u * fx, y = v * fy;
  const ix = Math.floor(x), iy = Math.floor(y);
  const tx = x - ix, ty = y - iy;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const w = (a, b) => hash2(((a % fx) + fx) % fx, ((b % fy) + fy) % fy, seed);
  const top = w(ix, iy) + (w(ix + 1, iy) - w(ix, iy)) * sx;
  const bot = w(ix, iy + 1) + (w(ix + 1, iy + 1) - w(ix, iy + 1)) * sx;
  return top + (bot - top) * sy;
}
function fbm(u, v, fx, fy, oct, seed) {
  let sum = 0, amp = 0.55, norm = 0;
  for (let o = 0; o < oct; o++) {
    sum += amp * vnoise(u, v, fx << o, fy << o, seed + o * 17);
    norm += amp; amp *= 0.55;
  }
  return sum / norm;
}
const clamp01 = x => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const frac = x => x - Math.floor(x);
// jarak periodik ke titik (untuk simpul kayu / kerikil)
function pdist(u, v, cx, cy) {
  let dx = Math.abs(u - cx); dx = Math.min(dx, 1 - dx);
  let dy = Math.abs(v - cy); dy = Math.min(dy, 1 - dy);
  return Math.hypot(dx, dy);
}

// ---------- field per bahan: [h, mix, rough, accentMix] ----------
// mix: 0=warna dasar, 1=warna alt (nat/mortar/celah/gelap).
// accentMix: campuran ke warna aksen (lumut, karat, motif).
const FIELDS = {
  // plester dinding: bercak lembap + butir pasir + retak rambut + noda vertikal
  plester(u, v, seed) {
    const blotch = fbm(u, v, 3, 3, 4, seed);
    const grain = fbm(u, v, 48, 48, 2, seed + 5);
    const streak = fbm(u, v, 28, 2, 2, seed + 9);       // noda mengalir ke bawah
    const crackN = fbm(u, v, 5, 5, 3, seed + 13);
    const crack = 1 - smooth(0.0, 0.035, Math.abs(crackN - 0.52));
    const h = 0.5 + (grain - 0.5) * 0.55 + (blotch - 0.5) * 0.3 - crack * 0.45;
    const mix = clamp01(0.38 + (blotch - 0.5) * 1.35 + (grain - 0.5) * 0.55 + (streak - 0.55) * 0.6 + crack * 0.65);
    return [h, mix, 0.8 + blotch * 0.12 - grain * 0.06 + crack * 0.05, 0];
  },
  // keramik lantai 4×4 per tile: nat cekung kasar, keping mengkilap,
  // tint per keping beda (anti-repetisi), bevel tepi
  keramik(u, v, seed) { return tileField(u, v, seed, 4, false); },
  // keramik dinding 6×6 + motif titik tengah (wainscot dapur/kamar mandi)
  'keramik-dinding'(u, v, seed) { return tileField(u, v, seed, 6, true); },
  // papan lantai: 6 papan per tile, serat memanjang, simpul, celah gelap
  papan(u, v, seed) { return woodField(u, v, seed, 6, true); },
  // kayu furnitur: serat halus tanpa celah papan
  kayu(u, v, seed) { return woodField(u, v, seed, 1, false); },
  // bata ekspos: baris selang-seling, mortar cekung, tint per bata
  bata(u, v, seed) {
    const rows = 8, cols = 4;
    const row = Math.floor(v * rows), off = (row % 2) * 0.5;
    const col = Math.floor(u * cols + off);
    const fu = frac(u * cols + off), fv = frac(v * rows);
    const mortar = Math.min(smooth(0, 0.09, fu) * smooth(1, 0.91, fu),
                            smooth(0, 0.14, fv) * smooth(1, 0.86, fv));
    const tint = hash2(col, row, seed);
    const grain = fbm(u, v, 40, 40, 2, seed + 3);
    const h = 0.25 + mortar * 0.65 + (grain - 0.5) * 0.18;
    const mix = clamp01((1 - mortar) * 0.95 + tint * 0.38 * mortar + (grain - 0.5) * 0.25);
    return [h, mix, 0.84 + tint * 0.08 - mortar * 0.04 + (1 - mortar) * 0.06, 0];
  },
  // genteng tanah liat: baris tumpang-tindih, lengkung per keping,
  // bayangan bibir bawah, bercak lumut aksen
  genteng(u, v, seed) {
    const rows = 5, cols = 6;
    const row = Math.floor(v * rows), off = (row % 2) * 0.5;
    const col = Math.floor(u * cols + off);
    const fu = frac(u * cols + off), fv = frac(v * rows);
    const arc = Math.sin(fu * Math.PI);                    // lengkung keping
    const lip = smooth(0.78, 1.0, fv);                    // bibir bawah menonjol
    const shadow = smooth(0.0, 0.16, fv);                 // bayangan di bawah bibir baris atas
    const tint = hash2(col, row, seed);
    const grain = fbm(u, v, 36, 36, 2, seed + 4);
    const moss = smooth(0.62, 0.8, fbm(u, v, 4, 4, 3, seed + 21)) * 0.55;
    const h = 0.3 + arc * 0.32 + lip * 0.45 - (1 - shadow) * 0.45 + (grain - 0.5) * 0.12;
    const mix = clamp01(tint * 0.42 * arc * shadow + (1 - shadow) * 0.72 + lip * -0.12 + (grain - 0.5) * 0.3 + (1 - arc) * 0.12);
    return [h, mix, 0.85 - arc * 0.12 + moss * 0.1, moss];
  },
  // kain: anyaman plain-weave; pattern stripe/check dari parameter
  kain(u, v, seed, pattern) {
    const weave = ((Math.floor(u * 72) + Math.floor(v * 72)) % 2) * 0.5
                + fbm(u, v, 24, 24, 2, seed) * 0.5;
    let mix = 0.12 + (weave - 0.5) * 0.35, accent = 0;
    if (pattern === 'stripe') {
      const s = frac(u * 4);
      accent = (s < 0.22 ? 0.85 : 0) + (s > 0.3 && s < 0.38 ? 0.5 : 0);
    } else if (pattern === 'check') {
      const a = Math.floor(u * 4) % 2, b = Math.floor(v * 4) % 2;
      accent = (a ^ b) ? 0.55 : 0.08;
    } else if (pattern === 'motif') {                      // karpet: bingkai + belah ketupat
      const du = Math.abs(u - 0.5), dv = Math.abs(v - 0.5);
      accent = (Math.abs(du + dv - 0.34) < 0.045 || Math.max(du, dv) > 0.44) ? 0.8 : 0.05;
    }
    return [0.45 + weave * 0.35, clamp01(mix), 0.92 + weave * 0.06, clamp01(accent)];
  },
  // seng gelombang: rusuk sinus, karat aksen di lembah, goresan vertikal
  seng(u, v, seed) {
    const rib = 0.5 + 0.5 * Math.sin(u * Math.PI * 2 * 8);
    const rustN = fbm(u, v, 5, 3, 3, seed + 7);
    const rust = smooth(0.58, 0.78, rustN) * (1.15 - rib);
    const streak = fbm(u, v, 40, 2, 2, seed + 11);
    const h = 0.25 + rib * 0.7 + (streak - 0.5) * 0.08;
    const mix = clamp01(0.25 + (1 - rib) * 0.4 + (streak - 0.5) * 0.35);
    return [h, mix, 0.38 + (1 - rib) * 0.18 + rust * 0.45, clamp01(rust)];
  },
  // aspal: agregat kerikil, tambalan gelap, retak
  aspal(u, v, seed) {
    const patch = fbm(u, v, 3, 3, 3, seed);
    const cell = 90, cx = Math.floor(u * cell), cy = Math.floor(v * cell);
    const pebble = hash2(cx, cy, seed + 2);
    const crackN = fbm(u, v, 4, 4, 3, seed + 6);
    const crack = 1 - smooth(0, 0.03, Math.abs(crackN - 0.5));
    const h = 0.45 + (pebble - 0.5) * 0.5 + (patch - 0.5) * 0.25 - crack * 0.4;
    const mix = clamp01(0.38 + (patch - 0.5) * 1.1 + (pebble > 0.82 ? -0.4 : 0) + crack * 0.55);
    return [h, mix, 0.83 + patch * 0.15 - (pebble > 0.82 ? 0.14 : 0) + crack * 0.04, 0];
  },
  // tanah halaman: bercak kering, kerikil, retak tanah
  tanah(u, v, seed) {
    const blotch = fbm(u, v, 4, 4, 4, seed);
    const cell = 64, pebble = hash2(Math.floor(u * cell), Math.floor(v * cell), seed + 2);
    const crackN = fbm(u, v, 6, 6, 3, seed + 8);
    const crack = 1 - smooth(0, 0.045, Math.abs(crackN - 0.5));
    const h = 0.5 + (blotch - 0.5) * 0.5 + (pebble > 0.9 ? 0.3 : 0) - crack * 0.45;
    const mix = clamp01(0.34 + (blotch - 0.5) * 1.3 + crack * 0.6 + (pebble > 0.9 ? -0.35 : 0));
    return [h, mix, 0.86 + blotch * 0.15 - (pebble > 0.9 ? 0.1 : 0), smooth(0.66, 0.85, fbm(u, v, 5, 5, 2, seed + 15)) * 0.4];
  },
  // beton polos: bercak + lubang udara kecil (fondasi, trotoar)
  beton(u, v, seed) {
    const blotch = fbm(u, v, 3, 3, 3, seed);
    const cell = 56, hole = hash2(Math.floor(u * cell), Math.floor(v * cell), seed + 3);
    const pit = hole > 0.94 ? 1 : 0;
    const h = 0.55 + (blotch - 0.5) * 0.35 - pit * 0.5;
    return [h, clamp01(0.2 + (blotch - 0.5) * 0.7 + pit * 0.6), 0.8 + blotch * 0.14 + pit * 0.05, 0];
  },
};

function tileField(u, v, seed, n, motif) {
  const col = Math.floor(u * n), row = Math.floor(v * n);
  const fu = frac(u * n), fv = frac(v * n);
  const grout = Math.min(smooth(0, 0.07, fu) * smooth(1, 0.93, fu),
                         smooth(0, 0.07, fv) * smooth(1, 0.93, fv));
  const tint = hash2(col, row, seed);
  const glaze = fbm(u, v, 18, 18, 2, seed + 4);
  const h = 0.2 + grout * 0.75 + (glaze - 0.5) * 0.06;
  let mix = clamp01((1 - grout) * 0.92 + tint * 0.3 * grout + (glaze - 0.5) * 0.22);
  let accent = 0;
  if (motif) {
    const d = Math.hypot(fu - 0.5, fv - 0.5);
    accent = (d < 0.1 ? 0.55 : 0) + (Math.abs(d - 0.3) < 0.03 ? 0.32 : 0);
    accent *= grout;
  }
  // keping mengkilap (rough rendah), nat kasar — dari field yang sama
  return [h, mix, 0.16 + (1 - grout) * 0.62 + tint * 0.08, accent];
}

function woodField(u, v, seed, planks, gaps) {
  const row = Math.floor(v * planks), fv = frac(v * planks);
  const tint = gaps ? 0.5 + 0.42 * Math.sin(row * 2.39 + seed) : 0.5; // urutan tint menyambung di tepi tile
  // serat: gelombang memanjang x, dibelokkan noise (warp periodik)
  const warp = (fbm(u, v, 3, 6, 3, seed + 2) - 0.5) * 0.35;
  const grain = 0.5 + 0.5 * Math.sin((v * planks * 7 + warp * 6 + fbm(u, v, 2, 24, 2, seed + 5) * 2.2) * Math.PI * 2);
  const fine = fbm(u, v, 6, 64, 2, seed + 8);
  // simpul kayu: 2 titik tetap per tile, cincin konsentris
  let knot = 0;
  for (const [kx, ky] of [[0.28, 0.32], [0.74, 0.78]]) {
    const d = pdist(u, v, kx, ky);
    knot = Math.max(knot, smooth(0.09, 0.02, d) * (0.6 + 0.4 * Math.sin(d * 220)));
  }
  const gap = gaps ? Math.min(smooth(0, 0.045, fv), smooth(1, 0.955, fv)) : 1;
  const endJoint = gaps ? smooth(0, 0.012, Math.abs(frac(u + row * 0.37) - 0.5)) : 1;
  const h = 0.35 + grain * 0.3 + (fine - 0.5) * 0.15 - knot * 0.25 - (1 - gap) * 0.55 - (1 - endJoint) * 0.4;
  const mix = clamp01(0.16 + grain * 0.42 + (tint - 0.5) * 0.3 + knot * 0.55
    + (1 - gap) * 0.85 + (1 - endJoint) * 0.7 + (fine - 0.5) * 0.2);
  return [h, mix, Math.min(0.97, 0.62 + grain * 0.16 + (1 - gap) * 0.25), 0];
}

// metadata bahan: tileWorld = ukuran dunia nyata 1 tile (unit, karakter
// 5,2 ≈ 170 cm → 1 unit ≈ 33 cm), rough = rentang roughness masuk akal,
// normal = kekuatan relief, clearcoat/sheen/metalness identitas bahan.
export const SURFACE_LIBRARY = {
  plester:         { tileWorld: 6.0, rough: [0.78, 0.95], normal: 1.6, clearcoat: 0.05, label: 'Plester dinding berwarna' },
  keramik:         { tileWorld: 4.8, rough: [0.14, 0.86], normal: 2.2, clearcoat: 0.55, label: 'Keramik lantai 40cm' },
  'keramik-dinding': { tileWorld: 3.6, rough: [0.14, 0.86], normal: 2.0, clearcoat: 0.55, label: 'Keramik dinding bermotif' },
  papan:           { tileWorld: 6.0, rough: [0.6, 0.92], normal: 2.4, clearcoat: 0.12, label: 'Papan kayu lantai' },
  kayu:            { tileWorld: 3.0, rough: [0.55, 0.85], normal: 1.8, clearcoat: 0.18, label: 'Kayu furnitur' },
  bata:            { tileWorld: 6.0, rough: [0.82, 0.95], normal: 3.0, clearcoat: 0.0, label: 'Bata ekspos' },
  genteng:         { tileWorld: 4.8, rough: [0.7, 0.95], normal: 3.4, clearcoat: 0.05, label: 'Genteng tanah liat' },
  kain:            { tileWorld: 2.4, rough: [0.92, 1.0], normal: 1.2, clearcoat: 0.0, sheen: 0.6, label: 'Kain kasur/sofa/karpet' },
  seng:            { tileWorld: 4.8, rough: [0.35, 0.9], normal: 3.2, clearcoat: 0.25, metalness: 0.55, label: 'Seng gelombang berkarat' },
  aspal:           { tileWorld: 9.0, rough: [0.8, 0.98], normal: 2.0, clearcoat: 0.0, label: 'Aspal jalan' },
  tanah:           { tileWorld: 9.0, rough: [0.95, 1.0], normal: 2.4, clearcoat: 0.0, label: 'Tanah halaman' },
  beton:           { tileWorld: 6.0, rough: [0.85, 0.95], normal: 1.6, clearcoat: 0.0, label: 'Beton polos' },
};
// warna aksen bawaan per bahan (lumut, karat, rumput kering)
const DEFAULT_ACCENT = { genteng: '#4d7a3a', seng: '#9a4a26', tanah: '#7a9a4d', kain: '#fff6e0' };

function shade(hex, f) { // f<1 gelap, f>1 terang
  const c = new THREE.Color(hex);
  c.r = clamp01(c.r * f); c.g = clamp01(c.g * f); c.b = clamp01(c.b * f);
  return c;
}

// ---------- render maps dari satu field ----------
const mapCache = new Map();
function makeMaps(name, { base, alt, accent, seed, pattern, size }) {
  const key = [name, base, alt, accent, seed, pattern, size].join('|');
  if (mapCache.has(key)) return mapCache.get(key);
  const field = FIELDS[name], meta = SURFACE_LIBRARY[name];
  const cBase = new THREE.Color(base), cAlt = new THREE.Color(alt), cAcc = new THREE.Color(accent);
  const heights = new Float32Array(size * size);
  const colorData = new Uint8ClampedArray(size * size * 4);
  const roughData = new Uint8ClampedArray(size * size * 4);
  const tmp = new THREE.Color();
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = (x + 0.5) / size, v = (y + 0.5) / size;
    const [h, mix, rough, acc] = field(u, v, seed, pattern);
    const i = y * size + x;
    heights[i] = h;
    tmp.copy(cBase).lerp(cAlt, clamp01(mix));
    if (acc > 0) tmp.lerp(cAcc, clamp01(acc));
    const ao = 0.92 + clamp01(h) * 0.12;     // celah sedikit gelap, bukan baked lighting
    const l2s = c => c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
    colorData[i * 4] = l2s(clamp01(tmp.r * ao)) * 255;
    colorData[i * 4 + 1] = l2s(clamp01(tmp.g * ao)) * 255;
    colorData[i * 4 + 2] = l2s(clamp01(tmp.b * ao)) * 255;
    colorData[i * 4 + 3] = 255;
    const r = clamp01(rough) * 255;
    roughData[i * 4] = roughData[i * 4 + 1] = roughData[i * 4 + 2] = r;
    roughData[i * 4 + 3] = 255;
  }
  // normal dari gradien tinggi yang sama, wrap di tepi (seamless)
  const normalData = new Uint8ClampedArray(size * size * 4);
  const s = meta.normal * (256 / size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x;
    const dx = (heights[y * size + ((x + 1) % size)] - heights[y * size + ((x - 1 + size) % size)]) * s;
    const dy = (heights[((y + 1) % size) * size + x] - heights[((y - 1 + size) % size) * size + x]) * s;
    const inv = 1 / Math.hypot(dx, dy, 1);
    normalData[i * 4] = (-dx * inv * 0.5 + 0.5) * 255;
    normalData[i * 4 + 1] = (dy * inv * 0.5 + 0.5) * 255;
    normalData[i * 4 + 2] = (inv * 0.5 + 0.5) * 255;
    normalData[i * 4 + 3] = 255;
  }
  const toTex = (data, srgb) => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    c.getContext('2d').putImageData(new ImageData(data, size, size), 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const maps = { map: toTex(colorData, true), normalMap: toTex(normalData, false),
                 roughnessMap: toTex(roughData, false), size };
  mapCache.set(key, maps);
  return maps;
}

// surfMat('keramik', {base:'#f2e3c5', surface:[15,11]}) — repeat otomatis
// dari ukuran permukaan / tileWorld supaya skala dunia nyata konsisten.
// opts: base, alt, accent, seed, pattern (kain), size 256|512,
// surface [w,h] atau repeat [x,y], rotation, roughness skala, metalness.
export function surfMat(name, opts = {}) {
  const meta = SURFACE_LIBRARY[name];
  if (!meta || !FIELDS[name]) throw new Error(`bahan tidak dikenal: ${name}`);
  const base = opts.base || '#c9a877';
  const alt = opts.alt || '#' + shade(base, 0.55).getHexString();
  const accent = opts.accent || DEFAULT_ACCENT[name] || '#ffffff';
  const maps = makeMaps(name, { base, alt, accent, seed: opts.seed ?? 7,
    pattern: opts.pattern || '', size: opts.size || 256 });
  const repeat = opts.repeat || (opts.surface
    ? [Math.max(0.25, opts.surface[0] / meta.tileWorld),
       Math.max(0.25, opts.surface[1] / meta.tileWorld)] : [1, 1]);
  const clone = t => {
    const c = t.clone();
    c.repeat.set(repeat[0], repeat[1]);
    if (opts.rotation) { c.center.set(0.5, 0.5); c.rotation = opts.rotation; }
    c.needsUpdate = true;
    return c;
  };
  return new THREE.MeshPhysicalMaterial({
    map: clone(maps.map), normalMap: clone(maps.normalMap),
    roughnessMap: clone(maps.roughnessMap),
    normalScale: new THREE.Vector2(opts.normalScale ?? 1, opts.normalScale ?? 1),
    roughness: opts.roughness ?? 1, metalness: opts.metalness ?? meta.metalness ?? 0,
    clearcoat: opts.clearcoat ?? meta.clearcoat ?? 0.1, clearcoatRoughness: 0.55,
    sheen: opts.sheen ?? meta.sheen ?? 0.15,
    sheenColor: new THREE.Color('#ffffff'),
  });
}

// Validator bahan: periodik persis (seam 0), roughness dalam rentang
// masuk akal, tidak ada channel konstan (roughness bukan skalar).
export function validateSurfaces() {
  const report = {};
  for (const name of Object.keys(FIELDS)) {
    const f = FIELDS[name];
    // Seam = lompatan pasangan piksel tepi (kolom terakhir->pertama)
    // melebihi lompatan antar-piksel internal terbesar. Nat, bibir
    // genteng, celah papan memang tajam juga di dalam tile; yang
    // dicari adalah ketidaksinambungan KHAS tepi.
    const N = 128, grid = [];
    for (let y = 0; y < N; y++) { grid.push([]);
      for (let x = 0; x < N; x++) grid[y].push(f((x + 0.5) / N, (y + 0.5) / N, 7, '')); }
    const jump = (p, q) => Math.max(...p.map((val, k) => Math.abs(val - q[k])));
    let internal = 0, boundary = 0, rMin = 1, rMax = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      rMin = Math.min(rMin, grid[y][x][2]); rMax = Math.max(rMax, grid[y][x][2]);
      if (x + 1 < N) internal = Math.max(internal, jump(grid[y][x], grid[y][x + 1]));
      if (y + 1 < N) internal = Math.max(internal, jump(grid[y][x], grid[y + 1][x]));
    }
    for (let i = 0; i < N; i++) boundary = Math.max(boundary,
      jump(grid[i][N - 1], grid[i][0]), jump(grid[N - 1][i], grid[0][i]));
    const seam = boundary - internal;
    report[name] = { seam: +seam.toFixed(5), roughMin: +rMin.toFixed(2),
      roughMax: +rMax.toFixed(2), tileWorld: SURFACE_LIBRARY[name].tileWorld,
      pass: seam < 0.08 && rMax - rMin > 0.04 && rMin > 0.05 && rMax <= 1 };
  }
  return report;
}
export function surfaceCacheStats() {
  let bytes = 0;
  for (const m of mapCache.values()) bytes += m.size * m.size * 4 * 3 * 1.33; // +mipmap
  return { sets: mapCache.size, approxMB: +(bytes / 1048576).toFixed(1) };
}
