// presets.js — karakter dasar sebagai data. SATU base body stylized
// (character.js makeCharacter) dipakai semua karakter; preset di sini
// hanya skin/parameter pembedanya. Karakter baru = entri preset baru,
// bukan body baru. Karakter = codebase:
// tambah karakter baru = tambah satu entri di sini (+ aksesori baru di character.js bila perlu).
// Format preset ini sama persis dengan ekspor Studio Generate Character,
// jadi preset dari studio bisa langsung dipakai pipeline render.

export const BASE_CHARACTERS = {
  'sapii': {
    name: "Sapi'i", base: 'sapii',
    skin: '#f0c096', shirt: '#d92b2b', shirtPattern: 'loreng',
    pants: '#1a1a1e', hair: '#141414', accessory: 'kopyah',
    expression: 'smile', pose: 'stand', scale: 1.0, skirt: false, footwear: 'sandal',
  },
  'sapii-kedua': {
    // Papan Nama: sama persis dengan Sapi'i, bedanya hanya senyum lebih lebar.
    name: "Sapi'i Kedua", base: 'sapii',
    skin: '#f0c096', shirt: '#d92b2b', shirtPattern: 'loreng',
    pants: '#1a1a1e', hair: '#141414', accessory: 'kopyah',
    expression: 'senyum-lebar', pose: 'stand', scale: 1.0, skirt: false, footwear: 'sandal',
  },
  'bu-rum': {
    name: 'Bu Rum', base: 'bu-rum',
    skin: '#eebd8f', shirt: '#7a4a9e', shirtPattern: 'bunga',
    pants: '#5b3a6e', hair: '#8e6bb5', accessory: 'hijab',
    expression: 'happy', pose: 'stand', scale: 0.97, skirt: true, apron: true, shoes: '#5b3a6e',
  },
  'polisi': {
    name: 'Polisi', base: 'polisi',
    skin: '#d69a68', shirt: '#2b4a8f', shirtPattern: 'solid',
    pants: '#22355e', hair: '#141414', accessory: 'topi-polisi',
    expression: 'deadpan', pose: 'stand', scale: 1.04, skirt: false, badge: true, shoes: '#1c1c20',
  },
  'wali-kota': {
    name: 'Wali Kota', base: 'wali-kota',
    skin: '#eebd8f', shirt: '#2e2e36', shirtPattern: 'jas',
    pants: '#23232a', hair: '#3a3a3a', accessory: 'none',
    expression: 'overconfident', pose: 'stand', scale: 1.02, skirt: false, tie: '#c0272d', shoes: '#1c1c20',
  },
  'ibu': {
    name: 'Ibu', base: 'ibu',
    skin: '#eebd8f', shirt: '#a8324a', shirtPattern: 'solid',
    pants: '#6e4a2f', hair: '#2a2a2a', accessory: 'sanggul',
    expression: 'smile', pose: 'stand', scale: 0.95, skirt: true, shoes: '#a8324a',
  },
  'warga-1': {
    name: 'Warga 1', base: 'warga',
    skin: '#f0c096', shirt: '#2f9e6e', shirtPattern: 'solid',
    pants: '#4a3b2a', hair: '#141414', accessory: 'cap',
    expression: 'smile', pose: 'stand', scale: 1.0, skirt: false, shoes: '#f2762e',
  },
  'warga-2': {
    name: 'Warga 2', base: 'warga',
    skin: '#c98a5a', shirt: '#f2b705', shirtPattern: 'solid',
    pants: '#33526e', hair: '#141414', accessory: 'none',
    expression: 'happy', pose: 'stand', scale: 0.93, skirt: false, shoes: '#2b4a8f',
  },
  'warga-hijab': {
    name: 'Warga Hijab', base: 'warga',
    skin: '#f0c096', shirt: '#e8e3d8', shirtPattern: 'solid',
    pants: '#8a5a7a', hair: '#d96b8a', accessory: 'hijab',
    expression: 'smile', pose: 'stand', scale: 0.94, skirt: true, shoes: '#f5f2ea',
  },

  // ---- KIT ROBLOX LAVA siap pakai (2026-12-27): tinggal pilih preset ----
  'mbut': {
    name: 'Mbut', base: 'mbut',
    skin: '#c98a5a', shirt: '#d92b2b', shirtPattern: 'loreng', outfit: 'loreng',
    pants: '#232b3d', hair: '#141414', accessory: 'beanie',
    expression: 'senang', pose: 'stand', scale: 1.0, skirt: false, shoes: '#d92b2b',
  },
  'mbut-hoodie': {
    name: 'Mbut Hoodie', base: 'mbut',
    skin: '#c98a5a', shirt: '#d92b2b', shirtPattern: 'solid', outfit: 'hoodie',
    pants: '#252b3d', hair: '#4a2f1d', accessory: 'beanie',
    expression: 'focus', pose: 'stand', scale: 1.0, skirt: false, shoes: '#d92b2b',
  },
  'budi-piyama': {
    name: 'Budi Piyama', base: 'budi-piyama',
    skin: '#f0c096', shirt: '#7ec8f7', shirtPattern: 'garis', outfit: 'piyama',
    pants: '#5aa8e0', hair: '#2a2a2a', accessory: 'rambut-acak',
    expression: 'ngantuk', pose: 'stand', scale: 1.0, skirt: false,
    footwear: 'sandal', shoes: '#f2762e',
  },
  'budi-presiden': {
    name: 'Budi Presiden', base: 'budi-presiden',
    skin: '#f0c096', shirt: '#22355e', shirtPattern: 'jas', outfit: 'jas-kebesaran',
    pants: '#1a2440', hair: '#2a2a2a', accessory: 'mahkota', tie: '#c0272d',
    expression: 'ngantuk', pose: 'stand', scale: 1.0, skirt: false, shoes: '#1c1c20',
  },
  'ajudan': {
    name: 'Ajudan', base: 'ajudan',
    skin: '#eebd8f', shirt: '#23232a', shirtPattern: 'jas', outfit: 'jas-ajudan',
    pants: '#1a1a20', hair: '#141414', accessory: 'none', tie: '#1c1c20',
    expression: 'deadpan', pose: 'stand', scale: 1.03, skirt: false, shoes: '#1c1c20',
  },
  'dewan-1': {
    name: 'Dewan 1', base: 'dewan-1',
    skin: '#d69a68', shirt: '#3a3a44', shirtPattern: 'jas', outfit: 'jas',
    pants: '#2a2a32', hair: '#6e6e6e', accessory: 'none', tie: '#2b4a8f',
    expression: 'ngantuk', pose: 'stand', scale: 1.0, skirt: false,
    glasses: 'kacamata-bulat', shoes: '#1c1c20',
  },
  'dewan-2': {
    name: 'Dewan 2', base: 'dewan-2',
    skin: '#f0c096', shirt: '#5b3a2a', shirtPattern: 'jas', outfit: 'jas',
    pants: '#3a2a1e', hair: '#2a2a2a', accessory: 'sanggul', tie: '#7a1e2e',
    expression: 'ngantuk', pose: 'stand', scale: 0.97, skirt: false, shoes: '#3a2a1e',
  },
  'dewan-3': {
    name: 'Dewan 3', base: 'dewan-3',
    skin: '#c98a5a', shirt: '#2e4a3a', shirtPattern: 'jas', outfit: 'jas',
    pants: '#223a2c', hair: '#141414', accessory: 'kopyah', tie: '#c9a06b',
    expression: 'tidur', pose: 'stand', scale: 1.02, skirt: false, shoes: '#1c1c20',
  },
  'pasukan-1': {
    name: 'Pasukan 1', base: 'pasukan-1',
    skin: '#d69a68', shirt: '#4a5d3a', shirtPattern: 'loreng-tni', outfit: 'seragam-tni',
    pants: '#3d4f30', hair: '#141414', accessory: 'helm-pasukan', accessoryColor: '#3d5a34',
    expression: 'focus', pose: 'stand', scale: 1.02, skirt: false, shoes: '#2a2a2a',
  },
  'pasukan-2': {
    name: 'Pasukan 2', base: 'pasukan-2',
    skin: '#8a5a3a', shirt: '#55663f', shirtPattern: 'loreng-tni', outfit: 'seragam-tni',
    pants: '#46543a', hair: '#141414', accessory: 'helm-pasukan', accessoryColor: '#46603c',
    expression: 'yell', pose: 'stand', scale: 0.99, skirt: false, shoes: '#2a2a2a',
  },
  'warga-3': {
    name: 'Warga 3', base: 'warga',
    skin: '#efa06f', shirt: '#ff5fa2', shirtPattern: 'garis', outfit: 'garis',
    pants: '#33526e', hair: '#f2b705', accessory: 'none',
    expression: 'senang', pose: 'stand', scale: 0.96, skirt: false,
    glasses: 'kacamata-bulat', shoes: '#ffffff',
  },
  'warga-4': {
    name: 'Warga 4', base: 'warga',
    skin: '#9a6238', shirt: '#12b5a5', shirtPattern: 'solid', outfit: 'kaos',
    pants: '#5b4632', hair: '#141414', accessory: 'cap', accessoryColor: '#f2762e',
    expression: 'happy', pose: 'stand', scale: 1.01, skirt: false, shoes: '#ffffff',
  },
  'kucing-bu-rum': {
    // Preset studio tinggal pakai (cat.js): blok plastik oranye segaya
    // kit, telinga segitiga, ekor goyang, mulut besar gerak satu kata.
    // Pose: duduk-tegak / menunjuk / meringkuk-tidur / diangkat.
    name: 'Kucing Bu Rum', base: 'kucing-bu-rum', cat: true,
    skin: '#f2762e', shirt: '#f2762e', shirtPattern: 'solid',
    pants: '#f2762e', hair: '#d95f1e', accessory: 'none',
    expression: 'diam', pose: 'duduk-tegak', scale: 0.88, skirt: false,
  },
  'nara-kurir': {
    // Karakter baru kode Mat sendiri (2026-12-29, belajar animasi):
    // kurir cewek kampung — hijab syar'i kain berlipatan (makeHijab,
    // diperbaiki 2026-12-29) tidak menutup wajah, jaket luaran,
    // tas kurir di punggung, paket di tangan kanan, ID card.
    name: 'Nara Kurir', base: 'nara-kurir',
    skin: '#f0c096', shirt: '#0e9594', shirtPattern: 'solid', outfit: 'kaos',
    outerItem: 'jaket', outerColor: '#0b6e6d',
    pants: '#232b3d', hair: '#e58bb1', accessory: 'hijab',
    bag: 'tas-kurir', bagColor: '#f2762e',
    prop: 'paket', propColor: '#c9a06b',
    neckItem: 'id-card',
    // mata pilihan Iyan 2026-12-29: oval besar kelopak setengah,
    // kaget/melongo/panik otomatis mata default lama melotot.
    eyeModel: 'oval-besar-setengah',
    expression: 'senang', pose: 'stand', scale: 0.97, skirt: false, shoes: '#ffffff',
  },
  'dimas-servis': {
    // Karakter cowok baru kode Mat sendiri (2026-12-29, belajar animasi):
    // montir muda kampung — rambut poni runcing menyapu samping (aset hair.js) + ikat merah tipis, wajah bebas, rompi kerja,
    // tas perkakas di punggung, sabuk perkakas, kunci inggris di tangan kanan.
    name: 'Dimas Servis', base: 'dimas-servis',
    skin: '#b97a4e', shirt: '#e8a13a', shirtPattern: 'solid', outfit: 'kaos',
    outerItem: 'rompi', outerColor: '#333a44',
    pants: '#4a3826', hair: '#1c1410', hairModel: 'poni-samping', accessory: 'rambut-ikat', accessoryColor: '#c0272d',
    bag: 'tas-perkakas', bagColor: '#6e4a2f',
    prop: 'kunci-inggris', propColor: '#c0c8d4', toolBelt: true,
    eyeModel: 'oval-besar-setengah', // pilihan Iyan 2026-12-29, lihat faces.js
    expression: 'senang', pose: 'stand', scale: 1.03, skirt: false, shoes: '#26221f',
  },
  'gurita': {
    name: 'Gurita Segmen', base: 'gurita',
    skin: '#8e5bb5', shirt: '#6e3f96', shirtPattern: 'solid',
    pants: '#5b2f7e', hair: '#141414', accessory: 'none',
    expression: 'shock', pose: 'stand', scale: 1.0, skirt: false, creature: true,
  },
};

const ITEM_SHIRT_PATTERN = { 'kaos-garis':'garis', 'kaos-loreng':'loreng',
  'seragam-tni':'loreng-tni', 'baju-bunga':'bunga', 'jas':'jas', 'piyama':'garis',
  'jas-kebesaran':'jas', 'jas-ajudan':'jas', 'seragam-pasukan':'loreng-tni', 'hoodie':'solid' };
const ITEM_ACCESSORY = { kopyah:'kopyah', peci:'kopyah', 'baret-hijau':'baret-hijau',
  'topi-polisi':'topi-polisi', 'topi-merah':'topi-merah', hijab:'hijab',
  sanggul:'sanggul', 'helm-kurir':'helm-kurir', cap:'cap', caping:'caping',
  mahkota:'mahkota', 'topi-koki':'topi-koki', 'helm-astronot':'helm-astronot',
  bandana:'bandana', 'rambut-ikat':'rambut-ikat', beanie:'beanie', 'helm-pasukan':'helm-pasukan', 'rambut-acak':'rambut-acak',
  'rambut-spiky':'rambut-spiky', 'rambut-poni-samping':'rambut-poni-samping', 'rambut-mohawk':'rambut-mohawk',
  'rambut-acak-natural':'rambut-acak-natural', 'rambut-undercut':'rambut-undercut' };

export function resolvePreset(preset) {
  // preset boleh string nama dasar, atau objek parsial hasil Studio (menimpa dasar).
  if (typeof preset === 'string') return { ...BASE_CHARACTERS[preset] };
  const base = BASE_CHARACTERS[preset.base] || BASE_CHARACTERS['warga-1'];
  const out = { ...base, ...preset };
  // Item studio (tab Baju) dipetakan ke field builder supaya preset ekspor
  // studio langsung terbaca pipeline: items.{baju,luaran,bawahan,sepatu,
  // topi,kacamata,masker,tas,leher,benda} = {id, color}.
  const it = preset.items || {};
  const has = (c) => it[c] && it[c].id && it[c].id !== 'kosong';
  if (has('baju')) {
    if (it.baju.color) out.shirt = it.baju.color;
    out.shirtPattern = ITEM_SHIRT_PATTERN[it.baju.id] || 'solid';
    out.shirtItem = it.baju.id;
    const OUTFIT_ITEM = { piyama:'piyama', 'jas-kebesaran':'jas-kebesaran',
      'jas-ajudan':'jas-ajudan', 'seragam-pasukan':'seragam-tni', hoodie:'hoodie',
      jas:'jas', 'kaos-loreng':'loreng', 'kaos-garis':'garis', 'baju-bunga':'bunga',
      'seragam-tni':'seragam-tni' };
    if (OUTFIT_ITEM[it.baju.id]) out.outfit = OUTFIT_ITEM[it.baju.id];
  }
  if (has('bawahan')) {
    if (it.bawahan.color) out.pants = it.bawahan.color;
    out.skirt = it.bawahan.id === 'rok-panjang';
    out.bottomItem = it.bawahan.id;
  }
  if (has('sepatu')) {
    out.footwear = it.sepatu.id === 'sandal' ? 'sandal' : 'sneakers';
    if (it.sepatu.color) out.shoes = it.sepatu.color;
    out.shoeItem = it.sepatu.id;
  }
  if (it.topi) {
    out.accessory = has('topi') ? (ITEM_ACCESSORY[it.topi.id] || 'none') : 'none';
    if (has('topi') && it.topi.color) out.accessoryColor = it.topi.color;
  }
  if (has('luaran')) { out.outerItem = it.luaran.id; out.outerColor = it.luaran.color; }
  if (has('kacamata')) { out.glasses = it.kacamata.id; out.glassesColor = it.kacamata.color; }
  if (has('masker')) { out.mask = it.masker.id; out.maskColor = it.masker.color; }
  if (has('tas')) { out.bag = it.tas.id; out.bagColor = it.tas.color; }
  if (has('leher')) { out.neckItem = it.leher.id; out.neckColor = it.leher.color; }
  if (has('benda')) { out.prop = it.benda.id; out.propColor = it.benda.color; }
  return out;
}
