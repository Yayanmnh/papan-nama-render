// palette.js — KONTRAK VISUAL world & prop (skill world_prop_building).
// Semua warna dunia/prop WAJIB dari palet ini. Warna di luar palet =
// pelanggaran kontrak, kecuali aksen kecil yang dicatat di skill.
// Karakter: tinggi ±5,2 unit (BASE_BODY character-studio). Skala dunia
// diturunkan dari situ: pintu 6,2 · dinding rumah 7,5 · atap 10–12.

export const CHAR_HEIGHT = 5.2;
export const SCALE = {
  doorH: 6.2, doorW: 2.6,          // pintu lebih tinggi dari orang
  houseWallH: 7.5, houseRoofTop: 11,
  rukoH: [9, 11, 13],              // ruko 2–3 lantai
  warungH: 6.8, lampH: 9, treeH: [7, 9.5], poleH: 12,
};

export const PALETTES = {
  kota: {
    name: 'Kota Kecil Indonesia',
    sky: { siang: '#8fd3f4', senja: '#f7a56b', malam: '#1d2a52' },
    ground: '#9db38a', asphalt: '#4a4f57', roadLine: '#f5f2e4',
    sidewalk: '#cfc8b8', curb: '#8f887a',
    walls: ['#f6e3c5', '#f2b8a0', '#a8d8c8', '#f7d774', '#c5d7f2'],
    roofs: ['#b5502f', '#8a4a3a', '#5d6b7a'],
    awning: ['#d94f3d', '#2e8b7a', '#e8a13a', '#3a6fd8'],
    treeLeaf: ['#3f9e4d', '#57b25e', '#2e7d46'], trunk: '#7a4a2b',
    lampPost: '#3c4652', lampGlow: '#ffd98a',
    windowDay: '#bfe6f7', windowNight: '#ffca6a', door: '#6b4226',
    signBg: '#fff6e0', signText: '#33302a',
    accent: ['#d94f3d', '#e8a13a', '#2e8b7a', '#3a6fd8'],
  },
  desa: {
    name: 'Desa / Kampung',
    sky: { siang: '#a5dcf5', senja: '#f9b183', malam: '#1a2748' },
    ground: '#7fb069', dirtRoad: '#c9a877', stoneRoad: '#b8ab94',
    walls: ['#fdf3d8', '#f7e3b8', '#e8f0d8', '#fde8d7'],
    roofs: ['#c1442e', '#a0522d', '#8a5a33'],
    awning: ['#d94f3d', '#e8a13a'],
    treeLeaf: ['#3f9e4d', '#6abe30', '#2e7d46'], trunk: '#6e4525',
    fence: '#a9805a', wellStone: '#9a958c',
    windowDay: '#cdeefb', windowNight: '#ffc95e', door: '#5d3a1f',
    signBg: '#fff6e0', signText: '#33302a',
    accent: ['#d94f3d', '#e8a13a', '#3f9e4d'],
  },
};

// Preset cahaya sebagai DATA (bukan diatur ulang tiap adegan).
export const LIGHT_PRESETS = {
  siang: { hemiSky: '#dff3ff', hemiGround: '#8a9a6a', hemi: 0.95,
           sun: '#fff2d8', sunI: 2.4, sunPos: [18, 30, 16],
           fill: '#cfe6ff', fillI: 0.5, rim: '#ffffff', rimI: 0.7,
           exposure: 1.12, fog: null, windowsLit: false, lampsOn: false },
  senja: { hemiSky: '#ffd9b0', hemiGround: '#7a5a4a', hemi: 0.75,
           sun: '#ff9a4d', sunI: 2.0, sunPos: [-24, 9, 14],
           fill: '#b0c4e8', fillI: 0.35, rim: '#ffb37a', rimI: 0.9,
           exposure: 1.08, fog: '#f2b183', windowsLit: true, lampsOn: true },
  malam: { hemiSky: '#3a4a7a', hemiGround: '#2a3040', hemi: 0.55,
           sun: '#bcd2ff', sunI: 0.85, sunPos: [-14, 26, 10],
           fill: '#5a6ea8', fillI: 0.3, rim: '#ffd98a', rimI: 0.8,
           exposure: 1.05, fog: '#1d2a52', windowsLit: true, lampsOn: true },
};

// Anggaran poly (triangle) per kelas aset — kontrak teknis.
// Generator wajib melapor bila hasil melampaui anggaran.
export const POLY_BUDGET = {
  heroProp: 6000,    // gerobak gorengan, motor — dekat kamera, detail
  prop: 2500,        // meja, payung, tangga, sepeda, sumur
  building: 4000,    // satu rumah/ruko utuh
  background: 1500,  // pohon, lampu, tiang, semak per elemen
  sceneTotal: 120000 // satu adegan penuh siap render film
};

export const KEY_ELEMENTS = {
  kota: ['jalan aspal + zebra cross', 'trotoar + curb', 'ruko 2–3 lantai',
    'warung/lapak + tenda', 'lampu jalan', 'pohon bulat', 'pohon kerucut',
    'tiang listrik + kabel', 'papan nama toko'],
  desa: ['jalan batu/tanah', 'rumah atap merah/cokelat', 'pagar kayu',
    'pohon bulat', 'pohon kerucut', 'semak', 'sumur', 'gerobak',
    'bukit latar'],
};
