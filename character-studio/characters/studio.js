// studio.js — katalog Studio Generate Character (upgrade detail ala
// referensi video Character Studio Iyan, 2026-12-26; tulisan Mat sendiri).
// Satu body untuk semua karakter: yang membedakan hanya item/parameter di
// katalog ini. Dipakai studio (Space) dan pipeline (validasi preset JSON).

export const ITEM_CATEGORIES = [
  { id: 'baju', label: 'Baju', items: [
    ['kosong','Kosong'],['kaos-polos','Kaos polos'],['kaos-garis','Kaos garis'],
    ['kaos-polo','Kaos polo'],['jersey-bola','Jersey bola'],['hoodie','Hoodie'],
    ['kemeja','Kemeja'],['jas','Jas'],['kebaya','Kebaya'],
    ['seragam-tni','Seragam TNI loreng'],['rompi-reflektif','Rompi reflektif'],
    ['jas-hujan','Jas hujan'],['baju-koki','Baju koki'],['baju-dokter','Baju dokter'],
    ['kaos-loreng','Kaos loreng merah-putih'],['baju-bunga','Baju bunga'],
    ['piyama','Piyama garis'],['jas-kebesaran','Jas kebesaran presiden'],
    ['jas-ajudan','Jas ajudan rapi'],['seragam-pasukan','Seragam pasukan'],
  ]},
  { id: 'luaran', label: 'Luaran', items: [
    ['kosong','Kosong'],['jaket','Jaket'],['rompi-tempur','Rompi tempur'],
    ['rompi-pelampung','Rompi pelampung'],['blazer','Blazer'],['mantel-hujan','Mantel hujan'],
    ['apron','Apron'],
  ]},
  { id: 'bawahan', label: 'Bawahan', items: [
    ['kosong','Kosong'],['celana-panjang','Celana panjang'],['celana-pendek','Celana pendek'],
    ['celana-loreng','Celana loreng'],['rok-panjang','Rok panjang'],['sarung','Sarung'],
    ['celana-olahraga','Celana olahraga'],
  ]},
  { id: 'sepatu', label: 'Sepatu', items: [
    ['kosong','Kosong'],['sneakers','Sneakers'],['sandal','Sandal'],
    ['boots','Sepatu boots'],['pantofel','Sepatu pantofel'],['sepatu-bola','Sepatu bola'],
  ]},
  { id: 'topi', label: 'Topi', items: [
    ['kosong','Kosong'],['kopyah','Kopyah'],['baret-hijau','Baret hijau'],
    ['topi-polisi','Topi polisi'],['topi-merah','Topi merah sekolah'],['hijab','Hijab'],
    ['sanggul','Sanggul'],['helm-kurir','Helm kurir'],['cap','Cap'],['caping','Caping'],
    ['mahkota','Mahkota'],['topi-koki','Topi koki'],['helm-astronot','Helm astronot'],
    ['peci','Peci'],['bandana','Bandana'],['beanie','Beanie lava'],
    ['helm-pasukan','Helm pasukan'],['rambut-acak','Rambut acak bangun tidur'],
    ['rambut-spiky','Rambut spiky natural'],['rambut-poni-samping','Rambut poni samping'],
    ['rambut-mohawk','Rambut mohawk'],['rambut-acak-natural','Rambut acak natural'],
    ['rambut-undercut','Rambut undercut jambul'],
  ]},
  { id: 'kacamata', label: 'Kacamata', items: [
    ['kosong','Kosong'],['kacamata-bulat','Kacamata bulat'],
    ['kacamata-hitam','Kacamata hitam'],['kacamata-renang','Kacamata renang'],
  ]},
  { id: 'masker', label: 'Masker', items: [
    ['kosong','Kosong'],['masker-medis','Masker medis'],['masker-kain','Masker kain'],
    ['penutup-mata','Penutup mata bajak laut'],
  ]},
  { id: 'tas', label: 'Tas', items: [
    ['kosong','Kosong'],['ransel','Ransel'],['tas-selempang','Tas selempang'],
    ['tas-kurir','Tas kurir'],['koper','Koper'],
  ]},
  { id: 'leher', label: 'Leher', items: [
    ['kosong','Kosong'],['dasi','Dasi'],['syal','Syal'],
    ['medali','Kalung medali'],['id-card','ID card'],
  ]},
  { id: 'benda', label: 'Benda', items: [
    ['kosong','Kosong'],['buku','Buku'],['hp','HP'],['payung','Payung'],['mikrofon','Mikrofon'],
    ['sapu','Sapu'],['wajan','Wajan'],['bola','Bola'],['tongkat','Tongkat'],
    ['pedang-mainan','Pedang mainan'],['paket','Paket'],['obor','Obor'],
    ['stetoskop','Stetoskop'],['senapan-mainan','Senapan mainan'],
  ]},
];

export const BROWS = ['netral','cemas','panik','fokus','lega','marah','berpikir',
  'senang','sedih','terkejut','ngantuk','puas'];
export const BROW_LABELS = { netral:'Netral', cemas:'Cemas', panik:'Panik', fokus:'Fokus',
  lega:'Lega', marah:'Marah', berpikir:'Berpikir', senang:'Senang', sedih:'Sedih',
  terkejut:'Terkejut', ngantuk:'Ngantuk', puas:'Puas' };
export const EYES = ['titik','lebar','tertutup-senang','melotot','mengantuk','bintang'];
export const MOUTHS = ['senyum-kecil','grin','lurus','terbuka-kaget','cemberut','gigi'];

export const POSE_LABELS_ID = {
  stand:'Diam', wave:'Melambai', think:'Berpikir', panic:'Kaget',
  'angry-point':'Marah menunjuk', block:'Menghadang', scratch:'Garuk kepala',
  hold:'Memegang benda', phone:'Main HP', salute:'Hormat militer', run:'Berlari',
  leap:'Melompat', crouch:'Jongkok', bow:'Membungkuk', cheer:'Bersorak',
  point:'Menunjuk', carry:'Mengangkat', climb:'Memanjat', count:'Menghitung',
  sit:'Duduk sungguhan', 'sit-sleep':'Duduk tidur', slump:'Merosot kalah',
  'stand-sleep':'Berdiri tidur', sleep:'Tidur', dance:'Menari', pray:'Berdoa', walk:'Berjalan',
  shrug:'Mengangkat bahu', yell:'Berteriak', land:'Mendarat',
  'lava-jump':'Lompat lava', 'lava-step':'Langkah lava',
  'lava-cheer-jump':'Sorak lompat lava', 'lava-arms-out':'Tangan terbuka lava',
};

export const VIEWS = ['depan','serong','samping','belakang','atas','wajah'];
export const DISPLAY = {
  bentuk: ['3d','2d-kertas','keduanya'],
  warnaPanggung: { kuning:'#f7c948', langit:'#a8dcf5', daun:'#b7e3b0',
    jambu:'#f7c8dd', pasir:'#efe0c0', malam:'#23263d' },
  bahan: ['kain','lempung','vinil','kartun'],
  outline: ['stiker','per-bagian','tanpa'],
  mutu: ['hemat','otomatis','tinggi'],
};

// Template karakter Indonesia: preset parsial di atas satu body yang sama.
export const TEMPLATES = [
  { id:'mbut', name:'Mbut (kit lava)', tags:['mbut','beanie','loreng','lava'],
    preset:{ base:'mbut' } },
  { id:'budi-piyama', name:'Budi piyama', tags:['budi','piyama','ngantuk','presiden'],
    preset:{ base:'budi-piyama' } },
  { id:'budi-presiden', name:'Budi presiden', tags:['budi','presiden','mahkota','jas'],
    preset:{ base:'budi-presiden' } },
  { id:'ajudan', name:'Ajudan', tags:['ajudan','jas','istana'],
    preset:{ base:'ajudan' } },
  { id:'dewan', name:'Dewan ngantuk', tags:['dewan','rapat','ngantuk'],
    preset:{ base:'dewan-1' } },
  { id:'pasukan', name:'Pasukan helm', tags:['pasukan','helm','perang'],
    preset:{ base:'pasukan-1' } },

  { id:'sapii', name:"Sapi'i", tags:['kopyah','loreng','anak'], preset:{ base:'sapii' } },
  { id:'bu-rum', name:'Bu Rum', tags:['hijab','warung','ibu'], preset:{ base:'bu-rum' } },
  { id:'polisi', name:'Polisi', tags:['seragam','keamanan'], preset:{ base:'polisi' } },
  { id:'wali-kota', name:'Wali Kota', tags:['jas','pejabat'], preset:{ base:'wali-kota' } },
  { id:'ibu', name:'Ibu', tags:['sanggul','kebaya'], preset:{ base:'ibu' } },
  { id:'ali-perantau', name:'Ali perantau muda', tags:['perantau','ransel','muda'],
    preset:{ base:'warga-1', shirt:'#2f7a5e', items:{ tas:{id:'ransel',color:'#8a5a2b'}, benda:{id:'koper',color:'#7a4a2b'} } } },
  { id:'anggota-guild', name:'Anggota guild', tags:['guild','pedang','fantasi'],
    preset:{ base:'warga-2', shirt:'#5b3a8e', items:{ luaran:{id:'jaket',color:'#3a2a5e'}, benda:{id:'pedang-mainan',color:'#c0c8d4'} } } },
  { id:'awak-kapal', name:'Awak kapal berjas hujan', tags:['kapal','hujan','nelayan'],
    preset:{ base:'warga-1', shirt:'#f2b705', shirtPattern:'solid',
      items:{ baju:{id:'jas-hujan',color:'#f2b705'}, luaran:{id:'rompi-pelampung',color:'#f2762e'} } } },
  { id:'awak-meriam-tni', name:'Awak meriam TNI AD', tags:['tni','tentara','militer'],
    preset:{ base:'warga-1', shirt:'#4a5d3a', shirtPattern:'loreng-tni', pants:'#4a5d3a',
      accessory:'baret-hijau', pose:'salute',
      items:{ topi:{id:'baret-hijau',color:'#2f6e3e'}, luaran:{id:'rompi-tempur',color:'#3d4f30'},
        bawahan:{id:'celana-loreng',color:'#4a5d3a'}, sepatu:{id:'boots',color:'#2a2a2a'} } } },
  { id:'bapak-penumpang', name:'Bapak penumpang', tags:['bapak','penumpang','koper'],
    preset:{ base:'warga-2', shirt:'#8a6a4a', items:{ tas:{id:'koper',color:'#5b4a3a'}, topi:{id:'peci',color:'#1c1c20'} } } },
  { id:'siswa', name:'Siswa', tags:['pelajar','sekolah','siswa'],
    preset:{ base:'warga-1', skin:'#f2e8dc', shirt:'#f5f2ea', shirtPattern:'solid', pants:'#c0272d',
      accessory:'topi-merah', shoes:'#1c1c20',
      items:{ topi:{id:'topi-merah',color:'#c0272d'}, tas:{id:'ransel',color:'#8a4a2b'}, benda:{id:'buku',color:'#2f9e6e'} } } },
  { id:'siswi', name:'Siswi', tags:['pelajar','sekolah','siswi','hijab'],
    preset:{ base:'warga-hijab', shirt:'#f5f2ea', shirtPattern:'solid', pants:'#c0272d',
      items:{ tas:{id:'ransel',color:'#d96b8a'}, benda:{id:'buku',color:'#2b4a8f'} } } },
  { id:'kurir-paket', name:'Kurir paket', tags:['kurir','paket','helm'],
    preset:{ base:'warga-1', shirt:'#2f9e8e', accessory:'helm-kurir',
      items:{ topi:{id:'helm-kurir',color:'#1c1c20'}, luaran:{id:'rompi-reflektif',color:'#b8e62e'},
        tas:{id:'tas-kurir',color:'#2f7a5e'}, benda:{id:'paket',color:'#c9a06b'} } } },
  { id:'dokter-jaga', name:'Dokter jaga', tags:['dokter','medis'],
    preset:{ base:'warga-1', shirt:'#f5f2ea', shirtPattern:'solid',
      items:{ baju:{id:'baju-dokter',color:'#f5f2ea'}, masker:{id:'masker-medis',color:'#a8dcf5'},
        benda:{id:'stetoskop',color:'#2a2a3a'} } } },
  { id:'koki-warung', name:'Koki warung', tags:['koki','warung','masak'],
    preset:{ base:'warga-2', shirt:'#f5f2ea', shirtPattern:'solid', accessory:'topi-koki',
      items:{ topi:{id:'topi-koki',color:'#ffffff'}, luaran:{id:'apron',color:'#c0272d'}, benda:{id:'wajan',color:'#3a3a42'} } } },
  { id:'nelayan', name:'Nelayan', tags:['nelayan','laut','caping'],
    preset:{ base:'warga-2', shirt:'#2b6e8f', accessory:'caping',
      items:{ topi:{id:'caping',color:'#d9b36b'} } } },
  { id:'petani', name:'Petani', tags:['petani','sawah','caping'],
    preset:{ base:'warga-1', shirt:'#6e8f3a', accessory:'caping',
      items:{ topi:{id:'caping',color:'#d9b36b'}, benda:{id:'sapu',color:'#c9a06b'} } } },
  { id:'guru', name:'Guru', tags:['guru','sekolah'],
    preset:{ base:'ibu', shirt:'#2b4a8f', items:{ benda:{id:'buku',color:'#c0272d'}, kacamata:{id:'kacamata-bulat',color:'#1c1c20'} } } },
  { id:'santri', name:'Santri', tags:['santri','kopyah','peci'],
    preset:{ base:'sapii', shirt:'#f5f2ea', shirtPattern:'solid',
      items:{ bawahan:{id:'sarung',color:'#2f6e3e'} } } },
  { id:'atlet-bola', name:'Atlet bola', tags:['atlet','bola','jersey'],
    preset:{ base:'warga-1', shirt:'#c0272d', shirtPattern:'solid', pants:'#f5f2ea',
      items:{ baju:{id:'jersey-bola',color:'#c0272d'}, bawahan:{id:'celana-pendek',color:'#f5f2ea'},
        sepatu:{id:'sepatu-bola',color:'#1c1c20'}, benda:{id:'bola',color:'#ffffff'} } } },
  { id:'pemadam', name:'Pemadam kebakaran', tags:['pemadam','api'],
    preset:{ base:'warga-1', shirt:'#c94a1e', accessory:'helm-kurir',
      items:{ topi:{id:'helm-kurir',color:'#f2b705'}, sepatu:{id:'boots',color:'#1c1c20'} } } },
  { id:'astronot', name:'Astronot', tags:['astronot','luar angkasa'],
    preset:{ base:'warga-1', skin:'#f2e8dc', shirt:'#e8ecf2', shirtPattern:'solid', pants:'#d4dae4',
      accessory:'helm-astronot', items:{ topi:{id:'helm-astronot',color:'#e8ecf2'}, tas:{id:'ransel',color:'#b8c4d4'} } } },
  { id:'bajak-laut', name:'Bajak laut', tags:['bajak laut','laut'],
    preset:{ base:'warga-2', shirt:'#7a2b22', accessory:'bandana',
      items:{ topi:{id:'bandana',color:'#1c1c20'}, masker:{id:'penutup-mata',color:'#1c1c20'},
        benda:{id:'pedang-mainan',color:'#c0c8d4'} } } },
  { id:'raja', name:'Raja', tags:['raja','mahkota'],
    preset:{ base:'wali-kota', shirt:'#7a1e2e', accessory:'mahkota',
      items:{ topi:{id:'mahkota',color:'#f2b705'}, leher:{id:'medali',color:'#f2b705'} } } },
];

// "Buat dari kata": kata kunci -> preset + keterangan bagian terpasang.
const WORD_RULES = [
  { keys:['presiden','mahkota'], template:'budi-presiden',
    dipasang:'Jas kebesaran, dasi merah miring, mahkota emas miring' },
  { keys:['piyama','bangun tidur','kesiangan'], template:'budi-piyama',
    dipasang:'Piyama garis biru, rambut acak, sandal oranye, wajah ngantuk' },
  { keys:['ajudan'], template:'ajudan', dipasang:'Jas hitam rapi, dasi hitam, name tag' },
  { keys:['dewan','rapat kabinet'], template:'dewan', dipasang:'Jas dewan, kacamata, wajah ngantuk' },
  { keys:['pasukan','serdadu'], template:'pasukan', dipasang:'Helm pasukan, seragam loreng, selempang' },
  { keys:['mbut','beanie'], template:'mbut', dipasang:'Beanie hitam pompom, kaos loreng merah-putih, celana hitam' },
  { keys:['tentara','tni','militer','prajurit'], template:'awak-meriam-tni',
    dipasang:'Baret hijau, seragam loreng TNI, rompi tempur, celana loreng, boots, hormat militer' },
  { keys:['pelajar','siswa','sekolah','murid'], template:'siswa',
    dipasang:'Topi merah sekolah, kemeja putih, celana merah, ransel, buku' },
  { keys:['siswi'], template:'siswi', dipasang:'Hijab, kemeja putih, rok merah, ransel, buku' },
  { keys:['kurir','paket','antar'], template:'kurir-paket',
    dipasang:'Helm kurir, rompi reflektif, tas kurir, paket' },
  { keys:['polisi','keamanan'], template:'polisi', dipasang:'Topi polisi, seragam biru, badge' },
  { keys:['dokter','medis','perawat'], template:'dokter-jaga',
    dipasang:'Baju dokter, masker medis, stetoskop' },
  { keys:['koki','masak','warung'], template:'koki-warung',
    dipasang:'Topi koki, apron, wajan' },
  { keys:['nelayan','laut','kapal'], template:'nelayan', dipasang:'Caping, baju biru laut' },
  { keys:['petani','sawah','kebun'], template:'petani', dipasang:'Caping, baju hijau, sapu' },
  { keys:['guru','pengajar'], template:'guru', dipasang:'Kacamata bulat, buku' },
  { keys:['santri','kopyah','peci','ngaji'], template:'santri',
    dipasang:'Kopyah, kemeja putih, sarung hijau' },
  { keys:['ibu','hijab','emak'], template:'bu-rum', dipasang:'Hijab, baju bunga, apron, rok' },
  { keys:['wali kota','pejabat','jas'], template:'wali-kota', dipasang:'Jas, dasi merah' },
  { keys:['atlet','bola','pemain'], template:'atlet-bola',
    dipasang:'Jersey bola, celana pendek, sepatu bola, bola' },
  { keys:['pemadam','api','kebakaran'], template:'pemadam', dipasang:'Helm kuning, baju oranye, boots' },
  { keys:['astronot','antariksa','bulan'], template:'astronot',
    dipasang:'Helm astronot, baju putih, ransel oksigen' },
  { keys:['bajak laut','perompak'], template:'bajak-laut',
    dipasang:'Bandana, penutup mata, pedang mainan' },
  { keys:['raja','ratu','kerajaan'], template:'raja', dipasang:'Mahkota, jas merah, medali' },
];
const MOOD_RULES = [
  { keys:['panik','kaget','takut'], face:{ alis:'panik', mata:'melotot', mulut:'terbuka-kaget' },
    expression:'shock', pose:'panic', label:'wajah panik' },
  { keys:['kehujanan','hujan','basah'], extra:{ luaran:{id:'mantel-hujan',color:'#f2b705'} },
    label:'mantel hujan kuning' },
  { keys:['senang','gembira','ceria'], face:{ alis:'senang', mata:'tertutup-senang', mulut:'grin' },
    expression:'happy', pose:'cheer', label:'wajah senang' },
  { keys:['sedih','menangis'], face:{ alis:'sedih', mata:'titik', mulut:'cemberut' },
    expression:'sad', label:'wajah sedih' },
  { keys:['marah','kesal'], face:{ alis:'marah', mata:'lebar', mulut:'gigi' },
    expression:'yell', pose:'angry-point', label:'wajah marah menunjuk' },
  { keys:['ngantuk','tidur','lelah'], face:{ alis:'ngantuk', mata:'mengantuk', mulut:'lurus' },
    expression:'blink', pose:'sleep', label:'wajah ngantuk' },
];

export function characterFromWords(text) {
  const q = String(text || '').toLowerCase();
  const rule = WORD_RULES.find(r => r.keys.some(k => q.includes(k)));
  const moods = MOOD_RULES.filter(r => r.keys.some(k => q.includes(k)));
  if (!rule && !moods.length) {
    return { preset: null,
      keterangan: 'Belum ada kata yang cocok. Sebut pekerjaan, tempat, cuaca, atau perasaan.' };
  }
  const tpl = TEMPLATES.find(t => t.id === (rule ? rule.template : 'sapii'));
  const preset = JSON.parse(JSON.stringify(tpl.preset));
  preset.name = tpl.name;
  preset.items = preset.items || {};
  const parts = rule ? [rule.dipasang] : [];
  for (const m of moods) {
    if (m.face) preset.face = { ...(preset.face || {}), ...m.face };
    if (m.expression) preset.expression = m.expression;
    if (m.pose) preset.pose = m.pose;
    if (m.extra) Object.assign(preset.items, m.extra);
    parts.push(m.label);
  }
  return { preset, keterangan: 'Dipasang: ' + parts.join(', ') + '.' };
}

export function validateStudioPreset(p) {
  const problems = [];
  if (!p || typeof p !== 'object') return ['preset bukan objek'];
  const cats = Object.fromEntries(ITEM_CATEGORIES.map(c => [c.id, c.items.map(i => i[0])]));
  for (const [cat, item] of Object.entries(p.items || {})) {
    if (!cats[cat]) problems.push(`kategori tidak dikenal: ${cat}`);
    else if (item && item.id && !cats[cat].includes(item.id))
      problems.push(`item tidak dikenal: ${cat}/${item.id}`);
  }
  if (p.face) {
    if (p.face.alis && !BROWS.includes(p.face.alis)) problems.push(`alis tidak dikenal: ${p.face.alis}`);
    if (p.face.mata && !EYES.includes(p.face.mata)) problems.push(`mata tidak dikenal: ${p.face.mata}`);
    if (p.face.mulut && !MOUTHS.includes(p.face.mulut)) problems.push(`mulut tidak dikenal: ${p.face.mulut}`);
  }
  if (p.view && !VIEWS.includes(p.view)) problems.push(`sudut tidak dikenal: ${p.view}`);
  if (!p.items?.bawahan || p.items.bawahan.id === 'kosong') problems.push('peringatan: tanpa bawahan');
  if (!p.items?.sepatu || p.items.sepatu.id === 'kosong') problems.push('peringatan: tanpa sepatu');
  return problems;
}
