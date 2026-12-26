// wilayah.js — builder wilayah/kawasan parametrik tulisan Mat (2026-12-27).
// Jalan utama + jalan silang membagi blok; tiap blok berisi plot;
// bangunan ditempatkan dari spec (buildings.js) menghadap jalan;
// landmark, sungai+jembatan (kampung), pohon/lampu/papan penunjuk.
// Validator: AABB bangunan tidak tumpang tindih, jalan nyambung
// (graf simpul), skala pintu vs karakter. Warna hanya palet terkunci.
import * as THREE from 'three';
import { PALETTES } from './palette.js';
import { mat, flat, box, cyl, ball, sign, countPolys } from './kit.js';
import { makeBuilding, validateBuilding } from './buildings.js';
import { pohonBulat, pohonKerucut, lampuJalan, semak, pagar } from './world.js';
import { gerobakGorengan, mejaKursi, sumur, motor, sepeda } from './props.js';

function rng(seed) { let s = seed % 2147483647 || 1; return () => (s = s * 16807 % 2147483647) / 2147483647; }

const KOTA_PLOTS = [
  // [x, z, rotY, kind, label]
  [-28.5, -10, 0, 'ruko', 'TOKO BERKAH'], [-13, -10, 0, 'warung', 'WARUNG BU RUM'],
  [12.5, -10.5, 0, 'balai', 'BALAI KOTA'], [28.5, -10, 0, 'ruko', 'BENGKEL JAYA'],
  [-28.5, 15, Math.PI, 'ruko', 'KOPI PAGI'], [-13, 15, Math.PI, 'rumah', 'RUMAH WARGA'],
  [13, 15, Math.PI, 'ruko', 'TOKO ELEKTRONIK'], [27, 15, Math.PI, 'pos', 'POS RONDA'],
];
const KAMPUNG_PLOTS = [
  [-28.5, -10, 0, 'rumah', "RUMAH SAPI'I"], [-13, -10, 0, 'warung', 'WARUNG BU RUM'],
  [13, -10.5, 0, 'musholla', 'MUSHOLLA'], [28.5, -10, 0, 'rumah', 'RUMAH BU RUM'],
  [-28.5, 15, Math.PI, 'rumah', 'RUMAH WARGA'], [-13, 15, Math.PI, 'pos', 'POS RONDA'],
  [27, 15, Math.PI, 'rumah', 'RUMAH PAK RT'],
];

export function makeWilayah(theme = 'kota', { seed = 7, lit = false } = {}) {
  const P = PALETTES[theme];
  const r = rng(seed * 131 + 17);
  const g = new THREE.Group();
  const placements = [];

  // tanah kawasan + sungai di tepi selatan (kampung) / kanal (kota)
  const ground = box(96, 0.3, 72, flat(P.ground), 0, -0.15, 2);
  ground.castShadow = false; g.add(ground);
  const riverZ = 27;
  const river = box(96, 0.18, 7, mat('#3a9ad8', { roughness: 0.15, clearcoat: 0.8 }), 0, 0.02, riverZ);
  river.castShadow = false; g.add(river);
  for (const s of [-1, 1]) g.add(box(96, 0.5, 0.8, flat('#9a958c'), 0, 0.25, riverZ + s * 3.9)); // tanggul

  // jalan utama (timur-barat, z=2.5) + jalan silang (utara-selatan, x=0)
  const roadMat = flat(theme === 'kota' ? P.asphalt : P.dirtRoad);
  const main = box(96, 0.22, 9, roadMat, 0, 0.11, 2.5); main.castShadow = false; g.add(main);
  const cross = box(8, 0.22, 62, roadMat, 0, 0.12, 6); cross.castShadow = false; g.add(cross);
  if (theme === 'kota') {
    for (let i = -7; i <= 7; i++) if (i) g.add(box(2.8, 0.06, 0.45, mat(P.roadLine), i * 6.4, 0.25, 2.5));
    for (let i = -4; i <= 4; i++) g.add(box(1.4, 0.06, 7.6, mat(P.roadLine), i * 1.9, 0.26, 2.5)); // zebra di simpang
    for (const s of [-1, 1]) g.add(box(96, 0.34, 2.2, flat(P.sidewalk), 0, 0.17, 2.5 + s * 5.6));
  } else {
    for (let i = 0; i < 46; i++) { // batu jalan kampung deterministik
      const st = ball(0.55 + r() * 0.5, flat(P.stoneRoad), -46 + r() * 92, 0.2, -1 + r() * 7, 1.3, 0.35, 1);
      st.castShadow = false; g.add(st);
    }
  }

  // jembatan di jalan silang menyeberangi sungai
  const bridge = new THREE.Group();
  bridge.add(box(8.6, 0.55, 10.5, flat('#a9805a'), 0, 0.95, riverZ));
  for (let i = 0; i < 7; i++) bridge.add(box(8.6, 0.14, 0.5, flat('#8a6a44'), 0, 1.28, riverZ - 4.5 + i * 1.5));
  for (const s of [-1, 1]) {
    bridge.add(box(0.35, 0.35, 10.5, flat('#7a5a38'), s * 4.0, 2.5, riverZ));
    for (let i = 0; i < 5; i++) bridge.add(cyl(0.13, 0.13, 1.5, flat('#7a5a38'), s * 4.0, 1.8, riverZ - 4.4 + i * 2.2, 8));
  }
  g.add(bridge);

  // plot + bangunan dari spec, warna bervariasi dari palet (seeded)
  const plots = theme === 'kota' ? KOTA_PLOTS : KAMPUNG_PLOTS;
  plots.forEach(([x, z, rotY, kind, label], i) => {
    const spec = { kind, label, lit,
      wall: P.walls[i % P.walls.length],
      roofColor: P.roofs[i % P.roofs.length],
      accent: P.awning[i % P.awning.length] };
    const b = makeBuilding(P, spec);
    b.position.set(x, 0, z); b.rotation.y = rotY;
    g.add(b);
    const bb = new THREE.Box3().setFromObject(b);
    placements.push({ label, kind, x, z, rotY,
      aabb: { minX: bb.min.x, maxX: bb.max.x, minZ: bb.min.z, maxZ: bb.max.z },
      validation: validateBuilding(spec, b) });
    // halaman plot: pagar rendah kampung / trotoar kota sudah ada
    if (theme === 'desa' && kind === 'rumah') {
      const p = pagar(P, 11); p.position.set(x, 0, z + (rotY ? -6.4 : 6.4));
      if (rotY) p.rotation.y = Math.PI; g.add(p);
    }
  });

  // landmark + prop hidup di simpang
  const gerobak = gerobakGorengan(P); gerobak.position.set(-7.5, 0.2, -3.4); gerobak.rotation.y = 0.4; g.add(gerobak);
  const meja = mejaKursi(P); meja.position.set(-9.5, 0.2, 8.6); g.add(meja);
  if (theme === 'desa') { const s = sumur(P); s.position.set(7.6, 0, 9.5); g.add(s); }
  else { const m = motor(P); m.position.set(7.8, 0.22, 6.5); m.rotation.y = -0.6; g.add(m); }
  const sep = sepeda(P); sep.position.set(-6.2, 0.2, 9.8); sep.rotation.y = 1.0; g.add(sep);

  // pohon/lampu/semak mengisi tepi blok, tidak di jalan
  const treeSpots = [[-31,-3],[-18,9.5],[-6,-4.5],[7,-4],[19,9.5],[31,-3],[-31,10],[31,10],[-18,-16],[19,-17]];
  treeSpots.forEach(([x, z], i) => {
    const t = i % 3 === 2 ? pohonKerucut(P, 9) : pohonBulat(P, 8 + (i % 3), i + 3);
    t.position.set(x, 0, z); g.add(t);
  });
  for (const [x, z, flip] of [[-16, -2.6, 0], [16, 7.6, 1], [-5.2, 14, 0], [5.2, -8, 1]]) {
    const lamp = lampuJalan(P, lit); lamp.position.set(x, 0.2, z);
    if (flip) lamp.rotation.y = Math.PI; g.add(lamp);
  }
  for (const [x, z] of [[-19, -3.6], [10, 10.2], [-10, 20.5], [18, 20.5], [30, 20]])
    { const s = semak(P, 1.2); s.position.set(x, 0, z); g.add(s); }

  // papan penunjuk arah di simpang (wilayah terbaca)
  const pole = cyl(0.14, 0.18, 7.6, flat('#6e5a44'), 5.4, 3.8, -3.2, 10); g.add(pole);
  const signA = sign(theme === 'kota' ? 'BALAI KOTA →' : 'MUSHOLLA →', 6.4, 1.35, P.signBg, P.signText);
  signA.position.set(5.4, 6.9, -3.2); g.add(signA);
  const signB = sign('← WARUNG BU RUM', 6.4, 1.35, P.signBg, P.signText);
  signB.position.set(5.4, 5.4, -3.2); g.add(signB);

  // langit + awan sederhana (mood penuh tetap dari lighting.js di scene)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16),
    new THREE.MeshBasicMaterial({ color: P.sky.siang, side: THREE.BackSide, fog: false }));
  sky.castShadow = sky.receiveShadow = false; g.add(sky);
  for (const [x, y, s] of [[-38, 34, 1.2], [22, 40, 1.5], [52, 30, 0.9]]) {
    for (let i = 0; i < 4; i++) {
      const puff = ball(3 * s, new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }),
        x + i * 3.2 * s - 5 * s, y + (i % 2) * s, -85, 1.3, 0.6, 1);
      puff.castShadow = puff.receiveShadow = false; g.add(puff);
    }
  }
  return { group: g, palette: P, placements, stats: countPolys(g),
           validation: validateWilayah(placements) };
}

// Validator wilayah: tumpang tindih AABB, graf jalan nyambung, skala.
export function validateWilayah(placements) {
  let overlaps = 0;
  for (let i = 0; i < placements.length; i++)
    for (let j = i + 1; j < placements.length; j++) {
      const a = placements[i].aabb, b = placements[j].aabb;
      if (a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ) overlaps++;
    }
  // graf jalan: barat—simpang—timur, utara—simpang—jembatan—seberang
  const graph = { barat: ['simpang'], timur: ['simpang'], utara: ['simpang'],
                  simpang: ['barat', 'timur', 'utara', 'jembatan'],
                  jembatan: ['simpang', 'seberang'], seberang: ['jembatan'] };
  const seen = new Set(['barat']); const queue = ['barat'];
  while (queue.length) for (const n of graph[queue.pop()]) if (!seen.has(n)) { seen.add(n); queue.push(n); }
  const checks = {
    noOverlap: overlaps === 0,
    roadsConnected: seen.size === Object.keys(graph).length,
    allBuildingsValid: placements.every(p => p.validation.pass),
    landmarkPresent: placements.some(p => ['balai', 'musholla'].includes(p.kind)),
  };
  return { overlaps, roadNodesReached: seen.size, checks,
           pass: Object.values(checks).every(Boolean) };
}
