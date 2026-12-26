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
  'gurita': {
    name: 'Gurita Segmen', base: 'gurita',
    skin: '#8e5bb5', shirt: '#6e3f96', shirtPattern: 'solid',
    pants: '#5b2f7e', hair: '#141414', accessory: 'none',
    expression: 'shock', pose: 'stand', scale: 1.0, skirt: false, creature: true,
  },
};

const ITEM_SHIRT_PATTERN = { 'kaos-garis':'garis', 'kaos-loreng':'loreng',
  'seragam-tni':'loreng-tni', 'baju-bunga':'bunga', 'jas':'jas' };
const ITEM_ACCESSORY = { kopyah:'kopyah', peci:'kopyah', 'baret-hijau':'baret-hijau',
  'topi-polisi':'topi-polisi', 'topi-merah':'topi-merah', hijab:'hijab',
  sanggul:'sanggul', 'helm-kurir':'helm-kurir', cap:'cap', caping:'caping',
  mahkota:'mahkota', 'topi-koki':'topi-koki', 'helm-astronot':'helm-astronot',
  bandana:'bandana' };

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
