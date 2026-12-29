// hair.js — ASET RAMBUT RUNCING BERMODEL (2026-12-29, permintaan Iyan:
// "bisa bikin aset rambut ga ya? yg runcing runcing gitu bermodel" +
// "lakaynya rambut manusia" = layaknya rambut manusia).
//
// Rambut runcing tapi tetap terbaca RAMBUT MANUSIA asli, bukan duri
// landak/anime: tiap jambul adalah gumpalan helai (clump) pipih yang
// meruncing ke ujung, arah tumbuh masuk akal dari kulit kepala, volume
// kepala manusia, warna hitam/coklat natural. Bukan kerucut blok.
//
// Aset tinggal pakai: makeHair(model, warna) -> Group dalam koordinat
// pusat kepala (origin = pusat kepala, wajah ke +Z). Pasang sebagai
// anak headGroup (di character.js lewat preset.hairModel atau
// preset.accessory 'rambut-<model>') supaya nempel di semua pose.
// Garis rambut depan selalu di atas alis, wajah tidak tertutup.
//
// Model: 'spiky' | 'poni-samping' | 'mohawk' | 'acak-natural' | 'undercut'
import * as THREE from 'three';

export const HAIR_MODELS = ['spiky', 'poni-samping', 'mohawk', 'acak-natural', 'undercut',
  'cewek-panjang-gelombang', 'cewek-belah-tengah', 'cewek-poni-panjang', 'cewek-bob', 'cewek-kuncir'];
export const HAIR_LABELS = {
  'spiky': '1. Spiky ke atas (natural)',
  'poni-samping': '2. Poni runcing menyapu samping',
  'mohawk': '3. Mohawk runcing (sisi fade)',
  'acak-natural': '4. Runcing acak natural (tousled)',
  'undercut': '5. Undercut jambul runcing depan',
  'cewek-panjang-gelombang': '1. Panjang bergelombang (belah samping)',
  'cewek-belah-tengah': '2. Panjang lurus belah tengah',
  'cewek-poni-panjang': '3. Poni depan + rambut panjang',
  'cewek-bob': '4. Bob smooth sebahu',
  'cewek-kuncir': '5. Kuncir kuda tinggi',
};

function hairMaterial(color, f = 1) {
  const c = new THREE.Color(color); c.multiplyScalar(f);
  return new THREE.MeshStandardMaterial({ color: c, roughness: 0.82, metalness: 0 });
}
function mesh(geo, mat) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// Satu gumpalan helai: tabung pipih mengikuti kurva kuadratik dari akar
// (di dalam kulit kepala) ke ujung RUNCING. Penampang elips (lebar >
// tebal) supaya terbaca jambul rambut manusia, bukan duri/kerucut.
function lockGeo(root, tip, r, bend = 0.16) {
  const mid = root.clone().lerp(tip, 0.45);
  // lengkung keluar mengikuti arah tumbuh: kontrol digeser menjauhi pusat kepala
  const out = mid.clone().sub(V(0, 0.05, -0.05)).normalize();
  mid.add(out.multiplyScalar(bend));
  const curve = new THREE.QuadraticBezierCurve3(root, mid, tip);
  const RINGS = 8, RAD = 9, pos = [], idx = [];
  for (let i = 0; i <= RINGS; i++) {
    const t = i / RINGS;
    const p = curve.getPoint(t), tan = curve.getTangent(t).normalize();
    const ref = Math.abs(tan.y) > 0.85 ? V(0, 0, 1) : V(0, 1, 0);
    const side = V(0, 0, 0).crossVectors(tan, ref).normalize();   // lebar jambul
    const thick = V(0, 0, 0).crossVectors(side, tan).normalize(); // tebal jambul
    const rr = Math.max(0.008, r * Math.pow(1 - t, 0.72) * (1 + 0.25 * Math.sin(t * Math.PI)));
    for (let j = 0; j <= RAD; j++) {
      const a = j / RAD * Math.PI * 2;
      const q = p.clone()
        .add(side.clone().multiplyScalar(Math.cos(a) * rr * 1.35))
        .add(thick.clone().multiplyScalar(Math.sin(a) * rr * 0.58));
      pos.push(q.x, q.y, q.z);
    }
  }
  for (let i = 0; i < RINGS; i++) for (let j = 0; j < RAD; j++) {
    const a = i * (RAD + 1) + j, b = a + RAD + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

// BASE CAP RAMBUT PENUH (perbaikan 2026-12-29, Iyan: "di kepalanya
// tanpa ada celah botakanya ya"): di bawah jambul runcing selalu ada
// lapisan rambut utuh menutupi kepala — depan (garis rambut di atas
// alis), pelipis, sisi, belakang sampai tengkuk, dan atas di antara
// jambul. Tidak ada kulit kepala terlihat dari sudut mana pun.
// fade=true (mohawk/undercut): sisi/belakang tetap tertutup lapisan
// rambut tipis rapat ala buzz-cut, bukan botak polos.
function scalp(mat, { fade = false } = {}) {
  const g = new THREE.Group();
  const shellMat = mat.clone(); shellMat.side = THREE.DoubleSide;
  const C = { y: 0.08, z: -0.02 }, R = { x: 1.00, y: 0.68, z: 0.80 };
  // tinggi tepi bawah cap per arah: depan di atas alis, pelipis turun
  // mengisi sudut dahi-sisi, sisi menutup atas telinga, belakang tengkuk
  const edgeY = (a) => { // a=0 depan, ±π/2 samping, π belakang
    const c = Math.cos(a);
    const front = 0.50, side = fade ? -0.04 : -0.20, back = fade ? -0.24 : -0.36;
    return side + (front - side) * Math.max(c, 0) ** 2.1
      + (back - side) * Math.max(-c, 0) ** 1.7;
  };
  const thetaMax = (a) => Math.acos(Math.max(-1, Math.min(1, (edgeY(a) - C.y) / R.y)));
  const pointAt = (a, th, lift = 0) => V(
    (R.x + lift) * Math.sin(th) * Math.sin(a),
    C.y + (R.y + lift) * Math.cos(th),
    C.z + (R.z + lift) * Math.sin(th) * Math.cos(a));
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
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  g.add(mesh(geo, shellMat));
  // tepi cap diberi ketebalan: garis rambut tegas, bukan cangkang kertas
  const rimPts = [];
  for (let i = 0; i < SEG_A; i++) { const a = i / SEG_A * Math.PI * 2; rimPts.push(pointAt(a, thetaMax(a), 0.005)); }
  g.add(mesh(new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(rimPts, true), 160, 0.062, 8, true), mat));
  // massa rambut di bawah jambul: mahkota penuh mengisi celah antar jambul
  const crown = mesh(new THREE.SphereGeometry(0.92, 28, 20), mat);
  crown.scale.set(1.04, 0.60, 0.86); crown.position.set(0, 0.48, -0.16); g.add(crown);
  const under = mesh(new THREE.SphereGeometry(0.90, 28, 20), mat);
  under.scale.set(1.05, 0.66, 0.82); under.position.set(0, 0.30, -0.12); g.add(under);
  // pelipis: baji rambut di sudut dahi-sisi, titik celah botak versi lama
  for (const s of [-1, 1]) {
    const temple = mesh(new THREE.SphereGeometry(0.34, 22, 16), mat);
    temple.scale.set(0.52, 0.95, 0.95);
    temple.position.set(s * 0.84, 0.26, 0.36); temple.rotation.z = s * 0.22; g.add(temple);
  }
  // sisi + belakang selalu tertutup; fade = lapisan tipis rapat (buzz)
  for (const s of [-1, 1]) {
    const side = mesh(new THREE.SphereGeometry(0.46, 24, 18), mat);
    side.scale.set(fade ? 0.20 : 0.28, fade ? 0.72 : 0.84, 1.32);
    side.position.set(s * 0.91, fade ? 0.06 : 0.04, -0.14); g.add(side);
    const burn = mesh(new THREE.SphereGeometry(0.23, 20, 14), mat);
    burn.scale.set(0.42, fade ? 1.05 : 1.38, 0.55);
    burn.position.set(s * 0.90, fade ? -0.04 : -0.12, 0.30); g.add(burn);
  }
  const back = mesh(new THREE.SphereGeometry(0.80, 28, 20), mat);
  back.scale.set(1.15, fade ? 0.72 : 0.86, fade ? 0.36 : 0.46);
  back.position.set(0, fade ? 0.04 : -0.02, -0.58); g.add(back);
  if (fade) {
    // helai buzz pendek rapat di sisi+belakang: terbaca rambut tipis,
    // bukan kulit botak. Warna turunan cap, arah tumbuh ke bawah.
    const hex = '#' + mat.color.getHexString();
    const L = [];
    for (const s of [-1, 1])
      for (const z of [0.34, 0.14, -0.06, -0.26, -0.46])
        for (const y of [0.34, 0.14])
          L.push([[s * 0.94, y + 0.08, z], [s * 1.0, y - 0.10, z - 0.02], 0.058, 0.02]);
    for (const x of [-0.6, -0.3, 0, 0.3, 0.6])
      for (const y of [0.36, 0.14])
        L.push([[x, y + 0.08, -0.72], [x * 1.05, y - 0.12, -0.78], 0.06, 0.02]);
    addLocks(g, hex, L);
  }
  return g;
}

// Tambah jambul dari daftar [akar, ujung, jari-jari]; warna divariasi
// tipis per jambul (deterministik) supaya terbaca helai, bukan plastik rata.
function addLocks(g, color, locks) {
  locks.forEach(([root, tip, r, bend], i) => {
    const f = 0.82 + ((i * 37) % 10) / 10 * 0.55; // 0.82..1.32
    g.add(mesh(lockGeo(V(...root), V(...tip), r, bend ?? 0.16), hairMaterial(color, f)));
  });
}
// Jambul sisi/belakang turun natural (dipakai model non-fade)
function sideBackLocks() {
  const L = [];
  for (const s of [-1, 1]) {
    L.push([[s * 0.82, 0.42, 0.28], [s * 0.98, -0.02, 0.34], 0.13, 0.05]); // jambang runcing
    L.push([[s * 0.86, 0.48, -0.05], [s * 1.0, 0.02, -0.08], 0.15, 0.05]);
    L.push([[s * 0.80, 0.46, -0.38], [s * 0.94, -0.04, -0.48], 0.15, 0.05]);
  }
  for (const x of [-0.55, -0.28, 0, 0.28, 0.55])
    L.push([[x, 0.44, -0.58], [x * 1.08, -0.10, -0.74], 0.16, 0.05]); // belakang ke tengkuk
  return L;
}

const BUILDERS = {
  // 1) Spiky ke atas natural: jambul mahkota tumbuh ke atas & sedikit
  //    ke belakang, panjang sedang seperti rambut cowok di-styling.
  'spiky'(g, color) {
    g.add(scalp(hairMaterial(color, 0.72)));
    const L = [...sideBackLocks()];
    const rows = [ // [z akar, y ujung, miring belakang]
      [0.48, 0.94, -0.10], [0.28, 1.12, -0.16], [0.02, 1.20, -0.22],
      [-0.26, 1.12, -0.30], [-0.48, 0.94, -0.36]];
    for (const [z, ty, back] of rows)
      for (const x of [-0.58, -0.30, 0, 0.30, 0.58]) {
        const edge = Math.abs(x) > 0.4 ? 0.82 : 1; // tepi lebih pendek
        L.push([[x, 0.52 - Math.abs(z) * 0.18, z],
          [x * 1.22, ty * edge + 0.12, z + back], 0.19, 0.10]);
      }
    addLocks(g, color, L);
  },
  // 2) Poni runcing menyapu samping: belah samping, poni berlapis
  //    menyapu ke satu sisi, ujung runcing berhenti di atas alis.
  'poni-samping'(g, color) {
    g.add(scalp(hairMaterial(color, 0.72)));
    const L = [...sideBackLocks()];
    // mahkota menyapu ke kanan karakter (+x) dan ke belakang
    for (const z of [0.30, 0.05, -0.22, -0.45])
      for (const x of [-0.55, -0.25, 0.05, 0.35])
        L.push([[x, 0.58, z], [x + 0.42, 0.86 - Math.abs(z) * 0.22, z - 0.20], 0.18, 0.12]);
    // poni depan berlapis: akar garis rambut kiri -> ujung runcing kanan
    const fringe = [
      [[-0.66, 0.56, 0.42], [0.34, 0.36, 0.70], 0.20],
      [[-0.40, 0.63, 0.52], [0.58, 0.40, 0.68], 0.21],
      [[-0.10, 0.66, 0.56], [0.76, 0.46, 0.60], 0.20],
      [[0.20, 0.63, 0.54], [0.88, 0.54, 0.44], 0.17],
      [[-0.74, 0.48, 0.32], [-0.02, 0.30, 0.66], 0.16], // lapisan bawah lebih pendek
      [[-0.32, 0.54, 0.52], [0.46, 0.32, 0.70], 0.16],
      [[0.02, 0.58, 0.58], [0.66, 0.38, 0.66], 0.15],
    ];
    for (const [r, t, rad] of fringe) L.push([r, t, rad, 0.06]);
    addLocks(g, color, L);
  },
  // 3) Mohawk runcing: jalur tengah jambul tegak dari dahi ke tengkuk,
  //    sisi fade rapat. Tetap jambul pipih, bukan sirip/duri.
  'mohawk'(g, color) {
    g.add(scalp(hairMaterial(color, 0.78), { fade: true }));
    const L = [];
    const spine = [ // [z akar, y ujung, z ujung]
      [0.52, 1.06, 0.40], [0.34, 1.30, 0.20], [0.12, 1.42, -0.02],
      [-0.12, 1.40, -0.26], [-0.36, 1.26, -0.50], [-0.56, 1.02, -0.68]];
    for (const [z, ty, tz] of spine)
      for (const x of [-0.16, 0, 0.16])
        L.push([[x, 0.56, z], [x * 0.7, ty - Math.abs(x) * 0.55, tz], 0.17, 0.10]);
    addLocks(g, color, L);
  },
  // 4) Runcing acak natural (tousled): jambul ke berbagai arah yang
  //    masih masuk akal, sebagian poni jatuh runcing di atas alis.
  'acak-natural'(g, color) {
    g.add(scalp(hairMaterial(color, 0.72)));
    const L = [...sideBackLocks(),
      [[-0.55, 0.55, 0.42], [-0.78, 0.92, 0.30], 0.16, 0.12],
      [[-0.28, 0.60, 0.50], [-0.30, 1.08, 0.34], 0.17, 0.12],
      [[0.02, 0.62, 0.52], [0.22, 1.02, 0.30], 0.17, 0.12],
      [[0.32, 0.58, 0.46], [0.66, 0.88, 0.26], 0.16, 0.12],
      [[0.60, 0.50, 0.34], [0.92, 0.72, 0.10], 0.15, 0.10],
      [[-0.45, 0.60, 0.08], [-0.72, 1.02, -0.12], 0.17, 0.12],
      [[-0.12, 0.66, 0.10], [-0.05, 1.22, -0.14], 0.18, 0.12],
      [[0.24, 0.64, 0.06], [0.48, 1.10, -0.18], 0.17, 0.12],
      [[-0.30, 0.62, -0.30], [-0.44, 1.08, -0.52], 0.17, 0.12],
      [[0.10, 0.64, -0.32], [0.16, 1.16, -0.56], 0.18, 0.12],
      [[0.48, 0.56, -0.34], [0.76, 0.94, -0.54], 0.16, 0.12],
      // poni jatuh runcing, berhenti di atas alis
      [[-0.42, 0.54, 0.50], [-0.52, 0.36, 0.66], 0.13, 0.04],
      [[-0.05, 0.58, 0.56], [0.02, 0.38, 0.70], 0.13, 0.04],
      [[0.34, 0.54, 0.50], [0.50, 0.40, 0.64], 0.13, 0.04],
    ];
    addLocks(g, color, L);
  },
  // 5) Undercut jambul depan (quiff): jambul depan besar naik lalu
  //    menyapu ke belakang, mahkota mengikuti, sisi fade rapat.
  'undercut'(g, color) {
    g.add(scalp(hairMaterial(color, 0.78), { fade: true }));
    const L = [];
    // jambul depan berlapis
    const quiff = [
      [[-0.48, 0.52, 0.48], [-0.52, 1.16, 0.10], 0.19],
      [[-0.18, 0.58, 0.54], [-0.16, 1.32, 0.02], 0.20],
      [[0.14, 0.58, 0.54], [0.20, 1.30, 0.0], 0.20],
      [[0.46, 0.52, 0.46], [0.56, 1.12, 0.08], 0.18],
      [[-0.32, 0.56, 0.52], [-0.30, 1.08, 0.22], 0.16],
      [[0.30, 0.56, 0.52], [0.36, 1.06, 0.20], 0.16],
    ];
    for (const [r, t, rad] of quiff) L.push([r, t, rad, 0.18]);
    // mahkota menyapu ke belakang makin pendek
    for (const [z, ty] of [[0.18, 1.14], [-0.08, 1.06], [-0.34, 0.94], [-0.54, 0.80]])
      for (const x of [-0.42, -0.14, 0.14, 0.42])
        L.push([[x, 0.58, z], [x * 1.05, ty, z - 0.34], 0.17, 0.14]);
    addLocks(g, color, L);
  },
};


// ===== RAMBUT CEWEK SMOOTH (2026-12-29, Iyan: "kalo yg ga kerudungan?"
// sesudah kerudung smooth) =====
// Rambut panjang smooth natural: tirai kain rambut parametrik melingkar
// sisi+belakang jatuh ke bahu/punggung/dada, gelombang lembut, hem
// bergelombang halus, base scalp penuh di bawahnya (tanpa celah botak),
// wajah bebas (bukaan depan lebar, garis rambut di atas alis).
function smoothMat(color, f = 1) {
  const c = new THREE.Color(color); c.multiplyScalar(f);
  return new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.52, metalness: 0,
    sheen: 0.7, sheenRoughness: 0.55, sheenColor: new THREE.Color(color).multiplyScalar(1.9),
    side: THREE.DoubleSide });
}
// Tirai rambut: a=0 depan; bukaan wajah |a|<open. Jatuh dari mahkota
// ke yBot (negatif = di bawah pusat kepala), gelombang radial lembut.
function curtain(color, { len = 1.9, open = 0.92, wave = 0.045, waveFreq = 7,
    frontLift = 0.55, taper = 0.05 } = {}) {
  const SEG_A = 110, SEG_T = 30, pos = [], idx = [];
  for (let i = 0; i <= SEG_A; i++) {
    const a = open + (i / SEG_A) * (Math.PI * 2 - open * 2);
    const frontness = Math.max(0, Math.cos(a));           // 1 di tepi depan
    const yTop = 0.50 - 0.16 * Math.max(0, -Math.cos(a)); // belakang mulai lebih rendah
    const yBot = -len + frontLift * frontness ** 2 + 0.07 * Math.sin(a * 13);
    for (let j = 0; j <= SEG_T; j++) {
      const t = j / SEG_T, e = t * t * (3 - 2 * t);
      const y = yTop + (yBot - yTop) * e;
      const bulge = 1 + 0.09 * Math.sin(Math.min(1, t * 1.15) * Math.PI) - taper * t * t;
      const wob = wave * Math.sin(a * waveFreq + t * 7.0) * t
                + wave * 0.6 * Math.sin(a * waveFreq * 2.3 - t * 11.0) * t;
      const rx = (1.00 * bulge + wob), rz = (0.85 * bulge + wob);
      pos.push(Math.sin(a) * rx, y, -0.04 + Math.cos(a) * rz);
    }
  }
  for (let i = 0; i < SEG_A; i++) for (let j = 0; j < SEG_T; j++) {
    const a0 = i * (SEG_T + 1) + j, b0 = a0 + SEG_T + 1;
    idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  return mesh(geo, smoothMat(color, 0.96));
}
// Helai framing wajah: jambul pipih lebar jatuh di samping pipi ke dada.
function faceStrands(g, color, { len = 1.55, wave = 0 } = {}) {
  const L = [];
  for (const s of [-1, 1]) {
    L.push([[s * 0.72, 0.52, 0.42], [s * 0.94, -len, 0.52 + wave], 0.21, 0.10]);
    L.push([[s * 0.86, 0.40, 0.30], [s * 1.02, -len + 0.22, 0.40], 0.17, 0.08]);
  }
  addLocks(g, color, L);
}
// Massa atas smooth: dua belahan mahkota (belah tengah/samping terbaca).
function crownMass(g, color, partX = 0) {
  for (const s of [-1, 1]) {
    const m = mesh(new THREE.SphereGeometry(0.88, 36, 26), smoothMat(color, s < 0 ? 1.02 : 0.94));
    m.scale.set(0.60, 0.42, 0.90);
    m.position.set(partX + s * 0.40, 0.48, -0.10);
    m.rotation.z = -s * 0.16; g.add(m);
  }
}
Object.assign(BUILDERS, {
  // 1) Panjang bergelombang belah samping: gelombang lembut ke dada/punggung
  'cewek-panjang-gelombang'(g, color) {
    g.add(scalp(hairMaterial(color, 0.78)));
    crownMass(g, color, -0.22);
    g.add(curtain(color, { len: 1.95, wave: 0.055, waveFreq: 6 }));
    faceStrands(g, color, { len: 1.6, wave: 0.06 });
    // sapuan belah samping di dahi atas, di atas alis
    addLocks(g, color, [
      [[-0.62, 0.60, 0.40], [0.42, 0.50, 0.62], 0.19, 0.05],
      [[-0.30, 0.66, 0.48], [0.66, 0.56, 0.52], 0.18, 0.05],
    ]);
  },
  // 2) Panjang lurus belah tengah: tirai lurus smooth, belahan tengah jelas
  'cewek-belah-tengah'(g, color) {
    g.add(scalp(hairMaterial(color, 0.66)));
    crownMass(g, color, 0);
    g.add(curtain(color, { len: 2.1, wave: 0.016, waveFreq: 9, frontLift: 0.35 }));
    faceStrands(g, color, { len: 1.75 });
  },
  // 3) Poni depan rata smooth di atas alis + rambut panjang bergelombang tipis
  'cewek-poni-panjang'(g, color) {
    g.add(scalp(hairMaterial(color, 0.78)));
    crownMass(g, color, 0);
    g.add(curtain(color, { len: 1.9, wave: 0.04, waveFreq: 7 }));
    faceStrands(g, color, { len: 1.55 });
    // poni: bidang kain melengkung melintasi dahi, bawah di atas alis
    const SEG = 40, ROW = 10, pos = [], idx = [];
    for (let i = 0; i <= SEG; i++) {
      const a = -0.98 + (i / SEG) * 1.96;
      for (let j = 0; j <= ROW; j++) {
        const t = j / ROW;
        const y = 0.78 - t * 0.34 + 0.05 * Math.cos(a * 2);
        const r = 0.86 + 0.10 * Math.sin(t * Math.PI);
        pos.push(Math.sin(a) * 1.0 * r / 0.86 * 0.92, y, -0.02 + Math.cos(a) * r);
      }
    }
    for (let i = 0; i < SEG; i++) for (let j = 0; j < ROW; j++) {
      const a0 = i * (ROW + 1) + j, b0 = a0 + ROW + 1;
      idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    g.add(mesh(geo, smoothMat(color, 1.0)));
  },
  // 4) Bob smooth sebahu: tirai pendek hem melengkung masuk
  'cewek-bob'(g, color) {
    g.add(scalp(hairMaterial(color, 0.78)));
    crownMass(g, color, -0.18);
    g.add(curtain(color, { len: 0.92, wave: 0.02, waveFreq: 8, frontLift: 0.28, taper: 0.16 }));
    faceStrands(g, color, { len: 0.72 });
    addLocks(g, color, [
      [[-0.58, 0.60, 0.42], [0.40, 0.52, 0.62], 0.18, 0.05],
    ]);
  },
  // 5) Kuncir kuda tinggi: mahkota ditarik ke belakang, ekor bergelombang
  'cewek-kuncir'(g, color) {
    g.add(scalp(hairMaterial(color, 0.78)));
    crownMass(g, color, 0);
    // sisi/belakang pendek rapat ke arah kuncir
    g.add(curtain(color, { len: 0.55, wave: 0.015, waveFreq: 8, frontLift: 0.2, taper: 0.22 }));
    const tie = mesh(new THREE.TorusGeometry(0.20, 0.09, 12, 28),
      new THREE.MeshStandardMaterial({ color: '#e58bb1', roughness: 0.6 }));
    tie.position.set(0, 0.72, -0.74); tie.rotation.x = 0.7; g.add(tie);
    const L = [
      [[0, 0.74, -0.72], [0.05, -1.55, -1.12], 0.34, 0.22],
      [[-0.14, 0.70, -0.70], [-0.30, -1.35, -1.05], 0.22, 0.20],
      [[0.14, 0.70, -0.70], [0.34, -1.42, -1.08], 0.22, 0.20],
      [[-0.70, 0.50, 0.40], [-0.88, -0.25, 0.48], 0.11, 0.05], // wisps samping wajah
      [[0.70, 0.50, 0.40], [0.88, -0.25, 0.48], 0.11, 0.05],
    ];
    addLocks(g, color, L);
  },
});

export function makeHair(model = 'poni-samping', color = '#1c1410') {
  const g = new THREE.Group();
  g.name = `rambut-${model}`;
  (BUILDERS[model] || BUILDERS['poni-samping'])(g, color);
  return g;
}
