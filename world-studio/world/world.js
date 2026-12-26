// world.js — builder dunia modular dua tema: kota kecil Indonesia &
// desa/kampung. Warna hanya dari palet, cahaya dari preset data,
// skala terhadap karakter 5,2 unit (pintu 6,2 · atap jauh di atas kepala).
import * as THREE from 'three';
import { PALETTES, SCALE } from './palette.js';
import { mat, flat, mesh, rbox, box, cyl, ball, cone, sign, gableRoof, countPolys } from './kit.js';
import { resolveLightPreset, applyMood } from './lighting.js';
import { gerobakGorengan, mejaKursi, payung, sepeda, motor, sumur, kardus, galon } from './props.js';

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// --- elemen kunci bersama -------------------------------------------------
export function pohonBulat(P, h = 8.5, seed = 1) {
  const g = new THREE.Group(); const r = rng(seed * 977 + 13);
  g.add(cyl(0.32, 0.48, h * 0.52, flat(P.trunk), 0, h * 0.26, 0, 10));
  const clumps = 5;
  for (let i = 0; i < clumps; i++) {
    const a = (i / clumps) * Math.PI * 2 + r();
    const rad = i === 0 ? 0 : 1.35;
    const leaf = mesh(new THREE.IcosahedronGeometry(1.9 - i * 0.14, 1),
      flat(P.treeLeaf[i % P.treeLeaf.length]),
      Math.cos(a) * rad, h * 0.72 + (i === 0 ? 1.15 : r() * 0.7), Math.sin(a) * rad);
    leaf.scale.y = 0.88; g.add(leaf);
  }
  return g;
}
export function pohonKerucut(P, h = 9) {
  const g = new THREE.Group();
  g.add(cyl(0.28, 0.42, h * 0.3, flat(P.trunk), 0, h * 0.15, 0, 10));
  for (let i = 0; i < 3; i++)
    g.add(cone(2.1 - i * 0.55, h * 0.42, flat(P.treeLeaf[i % P.treeLeaf.length]),
      0, h * (0.42 + i * 0.24), 0, 10));
  return g;
}
export function semak(P, s = 1) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const b = mesh(new THREE.IcosahedronGeometry(0.85 * s, 1),
      flat(P.treeLeaf[i % P.treeLeaf.length]), (i - 1) * 0.95 * s, 0.62 * s, (i % 2) * 0.4);
    b.scale.y = 0.72; g.add(b);
  }
  return g;
}
export function lampuJalan(P, lit) {
  const g = new THREE.Group();
  g.add(cyl(0.13, 0.18, SCALE.lampH, mat(P.lampPost || '#3c4652', { metalness: 0.3, roughness: 0.4 }), 0, SCALE.lampH / 2, 0, 10));
  const arm = cyl(0.09, 0.09, 2.2, mat(P.lampPost || '#3c4652'), 0.95, SCALE.lampH - 0.15, 0, 8);
  arm.rotation.z = Math.PI / 2 - 0.18; g.add(arm);
  const bulb = ball(0.42, mat('#fff6e0', lit
    ? { emissive: P.lampGlow || '#ffd98a', emissiveIntensity: 2.2 } : {}), 1.95, SCALE.lampH - 0.45, 0);
  bulb.castShadow = false; g.add(bulb);
  if (lit) {
    const glow = ball(1.15, new THREE.MeshBasicMaterial({ color: P.lampGlow || '#ffd98a',
      transparent: true, opacity: 0.16, depthWrite: false }), 1.95, SCALE.lampH - 0.45, 0);
    glow.castShadow = glow.receiveShadow = false; g.add(glow);
    const pl = new THREE.PointLight(P.lampGlow || '#ffd98a', 60, 26, 1.8);
    pl.position.set(1.95, SCALE.lampH - 0.6, 0); g.add(pl);
  }
  return g;
}
export function tiangListrik(P) {
  const g = new THREE.Group();
  g.add(cyl(0.2, 0.28, SCALE.poleH, flat('#6e5a44'), 0, SCALE.poleH / 2, 0, 10));
  g.add(box(3.6, 0.22, 0.22, flat('#6e5a44'), 0, SCALE.poleH - 0.7, 0));
  g.add(box(2.8, 0.2, 0.2, flat('#6e5a44'), 0, SCALE.poleH - 1.9, 0));
  return g;
}
function kabel(points) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const m = mesh(new THREE.TubeGeometry(curve, 20, 0.045, 5), mat('#2b2b2b'));
  m.castShadow = false; return m;
}

// Jendela berbingkai; menyala kuning saat preset windowsLit.
function jendela(P, lit, w = 1.7, h = 2.1) {
  const g = new THREE.Group();
  g.add(box(w + 0.28, h + 0.28, 0.14, mat('#ffffff'), 0, 0, 0));
  const glass = box(w, h, 0.18, lit
    ? mat(P.windowNight, { emissive: P.windowNight, emissiveIntensity: 1.15 })
    : mat(P.windowDay, { roughness: 0.18, clearcoat: 0.7 }), 0, 0, 0.02);
  glass.castShadow = false; g.add(glass);
  g.add(box(0.09, h, 0.2, mat('#ffffff'), 0, 0, 0.04));
  g.add(box(w, 0.09, 0.2, mat('#ffffff'), 0, 0, 0.04));
  return g;
}
function pintu(P, color) {
  const g = new THREE.Group();
  g.add(box(SCALE.doorW + 0.34, SCALE.doorH + 0.3, 0.16, mat('#ffffff'), 0, SCALE.doorH / 2, 0));
  g.add(rbox(SCALE.doorW, SCALE.doorH, 0.2, mat(color || P.door), 0, SCALE.doorH / 2, 0.03, 0.06));
  g.add(ball(0.14, mat('#e8a13a', { metalness: 0.5, roughness: 0.3 }), SCALE.doorW / 2 - 0.42, 3.1, 0.2));
  return g;
}

// --- bangunan ---------------------------------------------------------------
export function ruko(P, lit, { w = 9, h = 11, wall, awning, label } = {}) {
  const g = new THREE.Group();
  g.add(rbox(w, h, 7, mat(wall), 0, h / 2, 0, 0.12));
  g.add(box(w + 0.7, 0.55, 7.7, mat(P.roofs[2]), 0, h + 0.27, 0));        // parapet/atap datar
  g.add(box(w + 0.4, 0.5, 7.4, mat('#ffffff'), 0, 0.25, 0));              // fondasi
  const d = pintu(P); d.position.set(-w / 4, 0, 3.55); g.add(d);
  const etalase = jendela(P, lit, 3.1, 3.4); etalase.position.set(w / 4.4, 2.6, 3.55); g.add(etalase);
  const tenda = box(w * 0.92, 0.16, 2.6, mat(awning), 0, 6.9, 4.4); tenda.rotation.x = 0.32; g.add(tenda);
  const floors = Math.max(1, Math.round((h - 7.5) / 3.6));
  for (let f = 0; f < floors; f++)
    for (const wx of [-w / 3.4, 0, w / 3.4]) {
      const win = jendela(P, lit && (f + (wx > 0 ? 1 : 0)) % 2 === 0, 1.6, 2.0);
      win.position.set(wx, 8.6 + f * 3.6, 3.55); if (win.position.y < h - 0.8) g.add(win);
    }
  if (label) {
    const papan = sign(label, Math.min(w * 0.94, 8.4), 1.55, P.signBg, P.signText);
    papan.position.set(0, 7.75, 3.72); g.add(papan);
  }
  g.add(rbox(1.5, 1.1, 0.7, mat('#cfd6dd'), w / 2 - 1.2, 8.3, 3.7, 0.1)); // AC
  return g;
}

export function rumahDesa(P, lit, { w = 10, wall, roof, label } = {}) {
  const g = new THREE.Group();
  g.add(box(w + 0.5, 0.7, 8, flat('#9a958c'), 0, 0.35, 0));               // fondasi batu
  g.add(rbox(w, SCALE.houseWallH, 7.4, mat(wall), 0, SCALE.houseWallH / 2 + 0.6, 0, 0.1));
  const atap = gableRoof(w + 2.2, SCALE.houseRoofTop - SCALE.houseWallH - 0.4, 9.2, mat(roof));
  atap.position.y = SCALE.houseWallH + 0.55; g.add(atap);
  const d = pintu(P); d.position.set(0, 0.6, 3.75); g.add(d);
  for (const wx of [-w / 3.3, w / 3.3]) {
    const win = jendela(P, lit, 1.8, 2.2); win.position.set(wx, 4.6, 3.75); g.add(win);
  }
  // teras: tiang + lantai, ciri rumah kampung
  g.add(box(w * 0.9, 0.35, 2.6, flat('#b8ab94'), 0, 0.75, 4.9));
  for (const px of [-w / 2.6, w / 2.6]) g.add(cyl(0.14, 0.14, 6.4, flat('#7a5a38'), px, 3.9, 5.9, 10));
  if (label) {
    const papan = sign(label, 5.2, 1.3, P.signBg, P.signText);
    papan.position.set(0, 7.6, 4.05); g.add(papan);
  }
  return g;
}

export function warung(P, lit, label = 'WARUNG BU RUM') {
  const g = new THREE.Group();
  g.add(rbox(8.5, SCALE.warungH, 6.5, mat(P.walls[0]), 0, SCALE.warungH / 2, 0, 0.1));
  const atap = gableRoof(10, 3.1, 8.2, mat(P.roofs[0])); atap.position.y = SCALE.warungH; g.add(atap);
  const bukaan = box(6.4, 4.4, 0.2, mat('#4a3826'), 0, 2.9, 3.3); g.add(bukaan); // bukaan warung gelap hangat
  if (lit) {
    const glow = box(6.0, 4.0, 0.1, mat('#ffca6a', { emissive: '#ffca6a', emissiveIntensity: 0.85 }), 0, 2.9, 3.42);
    glow.castShadow = false; g.add(glow);
  }
  g.add(box(6.8, 0.22, 1.5, mat('#a9805a'), 0, 1.15, 3.9));               // meja etalase depan
  for (let i = 0; i < 5; i++) g.add(ball(0.34, mat(i % 2 ? '#e8a13a' : '#d94f3d'), -2.4 + i * 1.2, 1.6, 3.9, 1, 0.8, 1));
  const papan = sign(label, 7.6, 1.6, P.signBg, P.signText);
  papan.position.set(0, 6.1, 3.55); g.add(papan);
  const tenda = box(8.8, 0.15, 3.0, mat(P.awning[0]), 0, 5.15, 4.6); tenda.rotation.x = 0.3; g.add(tenda);
  return g;
}

export function pagar(P, len = 12) {
  const g = new THREE.Group();
  const n = Math.floor(len / 1.5);
  for (let i = 0; i <= n; i++)
    g.add(rbox(0.34, 2.6, 0.14, flat(P.fence), -len / 2 + i * 1.5, 1.3, 0, 0.05));
  for (const y of [0.85, 2.0]) g.add(box(len, 0.24, 0.1, flat(P.fence), 0, y, 0.12));
  return g;
}

// --- dunia utuh ---------------------------------------------------------------
function tanah(w, d, color, x, y, z) {
  const m = box(w, 0.3, d, flat(color), x, y - 0.15, z);
  m.castShadow = false; return m;
}

export function makeWorld(theme = 'kota', time = 'siang') {
  // time boleh preset lama (siang/senja/malam) ATAU nama mood
  // (ceria-pagi/senja-hangat/malam-misteri/horor-sumur/neon-kota);
  // mood menentukan baseTime langit + windowsLit/lampsOn + warna langit.
  const P = PALETTES[theme]; const L = resolveLightPreset(time);
  time = L.baseTime;
  const g = new THREE.Group();
  const lit = L.windowsLit;

  if (theme === 'kota') {
    g.add(tanah(90, 60, P.ground, 0, 0, -8));
    g.add(tanah(90, 11, P.asphalt, 0, 0.02, 7.5));                        // jalan
    g.add(tanah(90, 4.6, P.sidewalk, 0, 0.14, 0.2));                     // trotoar
    g.add(box(90, 0.34, 0.5, flat(P.curb), 0, 0.17, 2.6));
    for (let i = -4; i <= 4; i++)                                        // zebra cross
      g.add(box(1.5, 0.06, 8.6, mat(P.roadLine), i * 2.5, 0.06, 7.5));
    for (let i = -6; i <= 6; i++) if (Math.abs(i) > 2)                   // garis tengah
      g.add(box(2.6, 0.05, 0.4, mat(P.roadLine), i * 6.5, 0.05, 7.5));
    const shops = [
      { x: -21, w: 10, h: 13, wall: P.walls[2], awning: P.awning[1], label: 'TOKO BERKAH' },
      { x: -10.5, w: 9, h: 10, wall: P.walls[1], awning: P.awning[0], label: 'WARUNG BU RUM' },
      { x: 0, w: 10, h: 12, wall: P.walls[3], awning: P.awning[2], label: 'KOPI PAGI' },
      { x: 10.5, w: 9, h: 9.5, wall: P.walls[4], awning: P.awning[3], label: 'BENGKEL JAYA' },
      { x: 21, w: 10, h: 14, wall: P.walls[0], awning: P.awning[0], label: 'TOKO ELEKTRONIK' },
    ];
    for (const s of shops) { const r = ruko(P, lit, s); r.position.set(s.x, 0, -6.2); g.add(r); }
    for (const [x, z, s] of [[-16, -17, 1], [14, -19, 2], [26, -16, 3]]) { // gedung latar
      const bg = rbox(11, 20 + s * 3, 9, mat(P.walls[s % 5]), x, 10 + s * 1.5, z, 0.15);
      g.add(bg);
      for (let f = 0; f < 5; f++) for (let cxi = 0; cxi < 3; cxi++) {
        const win = jendela(P, lit && (f + cxi + s) % 2 === 0, 1.7, 2.2);
        win.position.set(x - 3.4 + cxi * 3.4, 5 + f * 4.2, z + 4.55); g.add(win);
      }
    }
    const gerobak = gerobakGorengan(P); gerobak.position.set(-8.6, 0.28, 1.6); gerobak.rotation.y = 0.35; g.add(gerobak);
    const meja = mejaKursi(P); meja.position.set(-13.5, 0.28, 1.2); g.add(meja);
    const pay = payung(P); pay.position.set(8.8, 0.28, 1.4); g.add(pay);
    const mot = motor(P); mot.position.set(13.8, 0.05, 4.6); mot.rotation.y = -0.5; g.add(mot);
    const sep = sepeda(P); sep.position.set(-17.5, 0.28, 1.8); sep.rotation.y = 0.9; g.add(sep);
    for (const [x, flip] of [[-14, 1], [15, -1]]) {
      const lamp = lampuJalan(P, L.lampsOn); lamp.position.set(x, 0.28, 2.2);
      if (flip < 0) lamp.rotation.y = Math.PI; g.add(lamp);
    }
    for (const [x, h, seed] of [[-25, 9, 3], [25.5, 8, 5], [-5.5, 7.5, 7]])
      { const t = pohonBulat(P, h, seed); t.position.set(x, 0.28, 0.6); g.add(t); }
    const kerucut = pohonKerucut(P, 9.5); kerucut.position.set(19.5, 0.28, 0.4); g.add(kerucut);
    for (const x of [-24, 24]) { const pole = tiangListrik(P); pole.position.set(x, 0, -1.6); g.add(pole); }
    g.add(kabel([[-24, 11.3, -1.6], [-12, 9.6, -1.6], [0, 10.4, -1.6], [12, 9.6, -1.6], [24, 11.3, -1.6]]));
    g.add(kabel([[-24, 10.1, -1.6], [0, 8.8, -1.6], [24, 10.1, -1.6]]));
  } else {
    g.add(tanah(95, 62, P.ground, 0, 0, -8));
    // jalan batu: tekstur canvas batu acak deterministik
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const ctx = c.getContext('2d'); ctx.fillStyle = P.dirtRoad; ctx.fillRect(0, 0, 256, 256);
    const r = rng(4242);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = ['#b8ab94', '#a89a80', '#c9bda3'][i % 3];
      ctx.beginPath(); ctx.ellipse(r() * 256, r() * 256, 14 + r() * 22, 10 + r() * 14, r() * 3, 0, 7); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(10, 1.4);
    const road = mesh(new THREE.BoxGeometry(95, 0.24, 10),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), 0, 0, 7);
    road.castShadow = false; g.add(road);
    for (const [x, z, s] of [[-30, -26, 16], [8, -30, 20], [34, -24, 14]]) { // bukit latar
      const hill = ball(s, flat('#5d9e5f'), x, -s * 0.45, z, 1.4, 0.62, 1); hill.castShadow = false; g.add(hill);
    }
    const houses = [
      { x: -20, wall: P.walls[1], roof: P.roofs[1] },
      { x: -9.5, wall: P.walls[0], roof: P.roofs[0], label: 'RUMAH SAPI\'I' },
      { x: 9.5, wall: P.walls[2], roof: P.roofs[2] },
      { x: 20, wall: P.walls[3], roof: P.roofs[0] },
    ];
    for (const hs of houses) { const rm = rumahDesa(P, lit, hs); rm.position.set(hs.x, 0, -6.4); g.add(rm); }
    const wr = warung(P, lit); wr.position.set(0, 0, -6.8); g.add(wr);
    for (const [x, len] of [[-15, 13], [15, 13]]) { const p = pagar(P, len); p.position.set(x, 0, 1.6); g.add(p); }
    const smr = sumur(P); smr.position.set(-6.8, 0, 2.6); g.add(smr);
    const gerobak = gerobakGorengan(P); gerobak.position.set(7.2, 0.1, 2.2); gerobak.rotation.y = -0.4; g.add(gerobak);
    const kard = kardus(); kard.position.set(11.6, 0.1, 3.4); kard.rotation.y = 0.5; g.add(kard);
    const gal = galon(); gal.position.set(-11.8, 0, 3.2); g.add(gal);
    const sep = sepeda(P, '#d94f3d'); sep.position.set(16.5, 0, 3.6); sep.rotation.y = -1.1; g.add(sep);
    for (const [x, h, seed] of [[-26, 9.5, 2], [26, 8.5, 4], [-14.5, 7.5, 6]])
      { const t = pohonBulat(P, h, seed); t.position.set(x, 0, 0.2); g.add(t); }
    for (const [x, h] of [[-24, 10], [23, 9]]) { const t = pohonKerucut(P, h); t.position.set(x, 0, -2.5); g.add(t); }
    for (const x of [-18, -3.5, 4.2, 18.5]) { const s = semak(P, 1.15); s.position.set(x, 0, 1.9); g.add(s); }
    const lamp = lampuJalan(P, L.lampsOn); lamp.position.set(-12.5, 0, 2.4); g.add(lamp);
  }

  // langit: kubah warna preset + matahari/bulan + awan/bintang
  const sky = mesh(new THREE.SphereGeometry(120, 24, 16),
    new THREE.MeshBasicMaterial({ color: L.sky || P.sky[time], side: THREE.BackSide, fog: false }));
  sky.castShadow = sky.receiveShadow = false; g.add(sky);
  if (time === 'malam') {
    const r = rng(777);
    for (let i = 0; i < 90; i++) {
      const star = box(0.55, 0.55, 0.1, new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }),
        (r() - 0.5) * 150, 26 + r() * 42, -70 - r() * 25);
      star.castShadow = star.receiveShadow = false; g.add(star);
    }
    const moon = ball(3.4, new THREE.MeshBasicMaterial({ color: '#fdf6d8', fog: false }), 34, 38, -80);
    moon.castShadow = moon.receiveShadow = false; g.add(moon);
  } else {
    const sunBall = ball(time === 'senja' ? 5 : 4.2,
      new THREE.MeshBasicMaterial({ color: time === 'senja' ? '#ff8a3d' : '#fff3b0', fog: false }),
      time === 'senja' ? -52 : 42, time === 'senja' ? 13 : 40, -85);
    sunBall.castShadow = sunBall.receiveShadow = false; g.add(sunBall);
    for (const [x, y, s] of [[-30, 30, 1], [18, 36, 1.3], [44, 27, 0.8]]) {
      const cloud = new THREE.Group();
      for (let i = 0; i < 4; i++) {
        const puff = ball(2.6 * s, new THREE.MeshBasicMaterial({
          color: time === 'senja' ? '#ffd9c4' : '#ffffff', fog: false }),
          i * 2.6 * s - 4 * s, (i % 2) * 0.9 * s, 0, 1.25, 0.62, 1);
        puff.castShadow = puff.receiveShadow = false; cloud.add(puff);
      }
      cloud.position.set(x, y, -78); g.add(cloud);
    }
  }
  return { group: g, palette: P, light: L, stats: countPolys(g) };
}

// Terapkan preset cahaya/mood ke scene (data, bukan angka lepas).
// Nama lama siang/senja/malam = rig persis sebelumnya; nama mood =
// rig + faceFill + practicals (lihat lighting.js / skill lighting_color).
// opts.target = titik wajah subjek untuk faceFill/practical mood.
export function applyLighting(scene, time, opts) {
  return applyMood(scene, time, opts);
}
