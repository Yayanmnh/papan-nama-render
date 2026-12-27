// props.js — STUDIO PROP siap pakai ulang (arahan Iyan 2026-12-27:
// "sama kek propnya bikin lah studionya. biar enak buat dulu. nanti
// tinggal pakai").
//
// Katalog prop film kita sebagai preset teruji lokal: skala benar
// terhadap karakter kit lava (tinggi ±5,0; seatY duduk 1,0), kontak
// terbaca, label huruf terbaca utuh, tidak tembus. Tinggal pilih:
//   import { makeProp } from '../props/props.js';
//   const kursi = makeProp('kursi-presiden'); scene.add(kursi);
//   kursi.userData = { name, label, height, seatY?, contacts }
// Kontak: titik pegangan/duduk/berdiri dalam koordinat lokal prop,
// supaya staging film menempelkan karakter/prop lain tanpa menebak.
//
// Standar anti-bug (bedah Presiden v1): teks prop satu bidang sendiri,
// tidak tumpang tindih prop lain; huruf dicek di frame katalog;
// bendera/bunting nempel tali; bantal empuk tebal bukan piring;
// mobil cukup besar terhadap karakter dan utuh masuk frame katalog.
// Tulisan Mat sendiri, gaya blok plastik matte sama dengan karakter.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

function plastic(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.0, ...opts });
}
function shadeOf(color, f = 0.82) {
  const c = new THREE.Color(color); c.multiplyScalar(f); return c;
}
function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function block(w, h, d, mat, r = 0.08) {
  return mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, Math.min(w, h, d) / 2.05)), mat);
}
function ball(r, mat, sx = 1, sy = 1, sz = 1) {
  const m = mesh(new THREE.SphereGeometry(r, 28, 20), mat);
  m.scale.set(sx, sy, sz);
  return m;
}
function cyl(rTop, rBottom, h, mat, seg = 28) {
  return mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), mat);
}
// Papan label huruf terbaca: canvas besar, huruf tebal, kontras tinggi.
function labelPlane(text, w, h, { bg = '#f7ead2', fg = '#1c1c22', border = '#7a4a2b' } = {}) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = Math.round(1024 * h / w);
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = border; ctx.lineWidth = 26;
  ctx.strokeRect(13, 13, c.width - 26, c.height - 26);
  const lines = String(text).split('\n');
  const fs = Math.min(c.height * 0.72 / lines.length, c.width * 1.55 / Math.max(...lines.map(l => l.length)));
  ctx.fillStyle = fg;
  ctx.font = `900 ${fs}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    ctx.fillText(line, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * fs * 1.08);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
  m.receiveShadow = true;
  return m;
}
function gorengan(mat) {
  // gorengan: bola pipih keemasan bertekstur bintik, terbaca makanan goreng
  const g = new THREE.Group();
  const body = ball(0.30, mat, 1.15, 0.62, 0.95);
  g.add(body);
  for (let i = 0; i < 7; i++) {
    const bump = ball(0.09, plastic(shadeOf('#e8a33d', 0.85 + (i % 3) * 0.12)), 1, 0.7, 1);
    const a = i / 7 * Math.PI * 2;
    bump.position.set(Math.cos(a) * 0.20, 0.12, Math.sin(a) * 0.16);
    g.add(bump);
  }
  return g;
}

const BUILDERS = {
  'kursi-presiden': (o) => {
    const g = new THREE.Group();
    const red = plastic(o.color || '#a31e2e', { roughness: 0.75 });
    const gold = plastic('#c9a227', { metalness: 0.5, roughness: 0.4 });
    const seat = block(2.3, 0.42, 2.0, red, 0.14); seat.position.y = 0.63; g.add(seat); // atas seat = 0,84 = seatY karakter
    const back = block(2.3, 3.1, 0.42, red, 0.16); back.position.set(0, 2.55, -0.85); g.add(back);
    const crest = cyl(0.52, 0.52, 0.18, gold, 24);
    crest.rotation.x = Math.PI / 2; crest.position.set(0, 3.85, -0.60); g.add(crest);
    const star = ball(0.26, plastic('#f2b705', { metalness: 0.5, roughness: 0.3 }), 1, 1, 0.45);
    star.position.set(0, 3.85, -0.48); g.add(star);
    for (const s of [-1, 1]) {
      const arm = block(0.42, 0.34, 1.9, gold, 0.10); arm.position.set(s * 1.18, 1.72, 0); g.add(arm);
      const post = block(0.36, 0.85, 0.36, gold, 0.08); post.position.set(s * 1.18, 1.20, 0.72); g.add(post);
      const legF = block(0.34, 0.62, 0.34, gold, 0.07); legF.position.set(s * 0.95, 0.31, 0.78); g.add(legF);
      const legB = block(0.34, 0.62, 0.34, gold, 0.07); legB.position.set(s * 0.95, 0.31, -0.78); g.add(legB);
      const finial = ball(0.24, gold); finial.position.set(s * 1.18, 4.22, -0.85); g.add(finial);
    }
    const skirt = block(2.45, 0.30, 2.15, gold, 0.08); skirt.position.y = 0.52; g.add(skirt);
    return { group: g, height: 4.45, seatY: 0.84, contacts: { duduk: [0, 0.84, 0.1] } };
  },
  'kursi': (o) => {
    const g = new THREE.Group();
    const wood = plastic(o.color || '#a9713f');
    const seat = block(1.9, 0.30, 1.7, wood, 0.08); seat.position.y = 0.69; g.add(seat);
    const back = block(1.9, 1.7, 0.26, wood, 0.08); back.position.set(0, 1.85, -0.75); g.add(back);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = block(0.26, 0.72, 0.26, plastic(shadeOf(o.color || '#a9713f', 0.8)), 0.05);
      leg.position.set(sx * 0.78, 0.36, sz * 0.66); g.add(leg);
    }
    return { group: g, height: 2.7, seatY: 0.84, contacts: { duduk: [0, 0.84, 0.05] } };
  },
  'mobil-konvoi': (o) => {
    const g = new THREE.Group();
    const bodyMat = plastic(o.color || '#1c1e26', { roughness: 0.28, metalness: 0.25 });
    const body = block(5.6, 1.15, 2.5, bodyMat, 0.28); body.position.y = 1.05; g.add(body);
    const cabin = block(3.1, 1.15, 2.25, bodyMat, 0.30); cabin.position.set(-0.25, 2.05, 0); g.add(cabin);
    const glass = plastic('#9fd4e8', { roughness: 0.12, metalness: 0.1 });
    const winF = block(0.14, 0.85, 1.95, glass, 0.05); winF.position.set(1.34, 2.08, 0); winF.rotation.z = -0.28; g.add(winF);
    const winB = block(0.14, 0.85, 1.95, glass, 0.05); winB.position.set(-1.84, 2.08, 0); winB.rotation.z = 0.28; g.add(winB);
    for (const s of [-1, 1]) {
      const winS = block(2.7, 0.80, 0.10, glass, 0.04); winS.position.set(-0.25, 2.12, s * 1.14); g.add(winS);
      const trim = block(5.65, 0.16, 0.08, plastic('#c9ccd4', { metalness: 0.6, roughness: 0.3 }), 0.03);
      trim.position.set(0, 0.72, s * 1.27); g.add(trim);
      const handle = block(0.55, 0.12, 0.08, plastic('#c9ccd4', { metalness: 0.6, roughness: 0.3 }), 0.03);
      handle.position.set(-0.7, 1.42, s * 1.27); g.add(handle);
    }
    for (const sx of [-1.85, 1.85]) for (const sz of [-1.18, 1.18]) {
      const wheel = cyl(0.62, 0.62, 0.42, plastic('#15151a', { roughness: 0.85 }), 24);
      wheel.rotation.x = Math.PI / 2; wheel.position.set(sx, 0.62, sz); g.add(wheel);
      const hub = cyl(0.30, 0.30, 0.46, plastic('#c9ccd4', { metalness: 0.6, roughness: 0.3 }), 18);
      hub.rotation.x = Math.PI / 2; hub.position.set(sx, 0.62, sz); g.add(hub);
    }
    for (const s of [-1, 1]) {
      const lamp = ball(0.24, plastic('#fff3b0', { roughness: 0.2 }), 0.55, 0.8, 1.3);
      lamp.position.set(2.82, 1.18, s * 0.82); g.add(lamp);
      const tail = block(0.12, 0.30, 0.62, plastic('#c0272d', { roughness: 0.3 }), 0.05);
      tail.position.set(-2.82, 1.22, s * 0.82); g.add(tail);
    }
    const plate = labelPlane(o.plate || 'RI 1', 1.15, 0.42, { bg: '#1c1c22', fg: '#ffffff', border: '#f2b705' });
    plate.position.set(2.86, 0.78, 0); plate.rotation.y = Math.PI / 2; g.add(plate);
    const flagPole = cyl(0.035, 0.035, 1.15, plastic('#c9ccd4', { metalness: 0.6, roughness: 0.3 }));
    flagPole.position.set(2.45, 2.05, -1.05); g.add(flagPole);
    const flagR = block(0.72, 0.24, 0.05, plastic('#c0272d'), 0.02);
    flagR.position.set(2.10, 2.50, -1.05); g.add(flagR);
    const flagW = block(0.72, 0.24, 0.05, plastic('#ffffff'), 0.02);
    flagW.position.set(2.10, 2.26, -1.05); g.add(flagW);
    g.scale.setScalar(1.32);
    return { group: g, height: 3.5, contacts: { pintu: [-0.92, 0, 2.3], depan: [4.5, 0, 0] } };
  },
  'jam-dinding': (o) => {
    const g = new THREE.Group();
    const rim = cyl(1.05, 1.05, 0.22, plastic(o.color || '#c0272d'), 36);
    rim.rotation.x = Math.PI / 2; g.add(rim);
    const faceC = document.createElement('canvas'); faceC.width = faceC.height = 512;
    const ctx = faceC.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(256, 256, 250, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1c22'; ctx.font = '900 64px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) {
      const a = i / 12 * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(i), 256 + Math.cos(a) * 192, 256 + Math.sin(a) * 192);
    }
    const hour = o.hour ?? 15, minute = o.minute ?? 0;
    const hand = (ang, len, wdt, col) => {
      ctx.strokeStyle = col; ctx.lineWidth = wdt; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(256, 256);
      ctx.lineTo(256 + Math.sin(ang) * len, 256 - Math.cos(ang) * len); ctx.stroke();
    };
    hand(((hour % 12) + minute / 60) / 12 * Math.PI * 2, 118, 26, '#1c1c22');
    hand(minute / 60 * Math.PI * 2, 172, 17, '#1c1c22');
    ctx.fillStyle = '#c0272d'; ctx.beginPath(); ctx.arc(256, 256, 22, 0, Math.PI * 2); ctx.fill();
    const tex = new THREE.CanvasTexture(faceC); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.94, 36),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, transparent: true }));
    face.position.z = 0.12; g.add(face);
    g.position.y = o.y ?? 0;
    return { group: g, height: 2.1, contacts: { gantung: [0, 1.05, 0] } };
  },
  'alarm': (o) => {
    const g = new THREE.Group();
    const red = plastic(o.color || '#c0272d', { roughness: 0.4 });
    const body = cyl(0.78, 0.78, 0.42, red, 32);
    body.rotation.x = Math.PI / 2; body.position.y = 0.92; g.add(body);
    const faceC = document.createElement('canvas'); faceC.width = faceC.height = 384;
    const ctx = faceC.getContext('2d');
    ctx.fillStyle = '#fff8e8'; ctx.beginPath(); ctx.arc(192, 192, 186, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1c22'; ctx.font = '900 52px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const [n, a] of [[12, -Math.PI / 2], [3, 0], [6, Math.PI / 2], [9, Math.PI]]) {
      ctx.fillText(String(n), 192 + Math.cos(a) * 138, 192 + Math.sin(a) * 138);
    }
    const hand = (ang, len, wdt) => {
      ctx.strokeStyle = '#1c1c22'; ctx.lineWidth = wdt; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(192, 192);
      ctx.lineTo(192 + Math.sin(ang) * len, 192 - Math.cos(ang) * len); ctx.stroke();
    };
    hand(((o.hour ?? 15) % 12) / 12 * Math.PI * 2, 88, 20);
    hand(0, 128, 13);
    const tex = new THREE.CanvasTexture(faceC); tex.colorSpace = THREE.SRGBColorSpace;
    const face = new THREE.Mesh(new THREE.CircleGeometry(0.68, 32),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, transparent: true }));
    face.position.set(0, 0.92, 0.22); g.add(face);
    for (const s of [-1, 1]) {
      const bell = ball(0.34, plastic('#f2b705', { metalness: 0.55, roughness: 0.3 }), 1, 0.75, 1);
      bell.position.set(s * 0.58, 1.72, 0); bell.rotation.z = s * -0.5; g.add(bell);
      const leg = cyl(0.06, 0.06, 0.42, plastic('#3a3a42', { metalness: 0.5, roughness: 0.4 }));
      leg.position.set(s * 0.48, 0.20, 0); leg.rotation.z = s * 0.35; g.add(leg);
    }
    const hammer = ball(0.13, plastic('#3a3a42', { metalness: 0.5, roughness: 0.4 }));
    hammer.position.y = 1.86; g.add(hammer);
    const handle = mesh(new THREE.TorusGeometry(0.42, 0.06, 10, 24, Math.PI),
      plastic('#3a3a42', { metalness: 0.5, roughness: 0.4 }), 0, 1.78, 0);
    g.add(handle);
    return { group: g, height: 2.1, contacts: { meja: [0, 0, 0] } };
  },
  'mikrofon': (o) => {
    const g = new THREE.Group();
    const handle = cyl(0.09, 0.12, 1.05, plastic('#2a2a32', { roughness: 0.35 }));
    handle.position.y = 0.55; g.add(handle);
    const ring = cyl(0.20, 0.20, 0.16, plastic(o.color || '#f2b705', { metalness: 0.4, roughness: 0.4 }));
    ring.position.y = 1.10; g.add(ring);
    const head = ball(0.34, plastic('#3a3a44', { roughness: 0.65 }), 1, 1.12, 1);
    head.position.y = 1.52; g.add(head);
    const flag = block(0.62, 0.44, 0.62, plastic('#22355e'), 0.06);
    flag.position.y = 0.82; g.add(flag);
    const logo = labelPlane(o.text || 'TV', 0.5, 0.34, { bg: '#22355e', fg: '#ffffff', border: '#22355e' });
    logo.position.set(0, 0.82, 0.32); g.add(logo);
    return { group: g, height: 1.9, contacts: { genggam: [0, 0.35, 0] } };
  },
  'bantal': (o) => {
    const g = new THREE.Group();
    const mat = plastic(o.color || '#f7c8dd', { roughness: 0.95 });
    const body = block(1.85, 0.72, 1.30, mat, 0.34); // empuk tebal, bukan piring
    body.position.y = 0.36; g.add(body);
    const top = ball(0.85, mat, 1.05, 0.26, 0.72);
    top.position.y = 0.62; g.add(top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const corner = ball(0.24, mat, 1, 0.8, 1);
      corner.position.set(sx * 0.88, 0.36, sz * 0.60); g.add(corner);
    }
    const button = ball(0.11, plastic(shadeOf(o.color || '#f7c8dd', 0.75)), 1, 0.5, 1);
    button.position.y = 0.88; g.add(button);
    const seam = mesh(new THREE.TorusGeometry(0.92, 0.035, 8, 36),
      plastic(shadeOf(o.color || '#f7c8dd', 0.8), { roughness: 0.95 }), 0, 0.36, 0);
    seam.rotation.x = Math.PI / 2; seam.scale.y = 0.72; g.add(seam);
    return { group: g, height: 0.95, contacts: { tumpuk: [0, 0.95, 0], kepala: [0, 0.9, 0] } };
  },
  'meja-rapat': (o) => {
    const g = new THREE.Group();
    const wood = plastic(o.color || '#6e4a2f');
    const top = block(6.4, 0.34, 2.6, wood, 0.10); top.position.y = 1.72; g.add(top);
    const edge = block(6.5, 0.16, 2.7, plastic(shadeOf(o.color || '#6e4a2f', 0.75)), 0.05);
    edge.position.y = 1.52; g.add(edge);
    for (const sx of [-2.8, 2.8]) for (const sz of [-1, 1]) {
      const leg = block(0.42, 1.55, 0.42, plastic(shadeOf(o.color || '#6e4a2f', 0.7)), 0.07);
      leg.position.set(sx, 0.78, sz * 1.0); g.add(leg);
    }
    const runner = block(5.6, 0.06, 0.85, plastic('#a31e2e', { roughness: 0.9 }), 0.03);
    runner.position.y = 1.92; g.add(runner);
    for (let i = -2; i <= 2; i++) { // kertas rapat rata di meja, tidak melayang
      const paper = block(0.78, 0.035, 1.05, plastic('#ffffff', { roughness: 0.9 }), 0.015);
      paper.position.set(i * 1.25, 1.97, 0.72); paper.rotation.y = (i % 2 ? 0.14 : -0.10); g.add(paper);
      const glass = cyl(0.13, 0.11, 0.34, plastic('#cfe8f7', { roughness: 0.15 }), 16);
      glass.position.set(i * 1.25 + 0.52, 2.12, 0.35); g.add(glass);
    }
    const mic = BUILDERS['mikrofon']({ text: 'TV' }).group;
    mic.scale.setScalar(0.8); mic.position.set(-2.35, 1.95, -0.55); mic.rotation.x = -0.25; g.add(mic);
    return { group: g, height: 1.95, seatY: 1.95, contacts: { permukaan: [0, 1.95, 0], dudukBelakang: [0, 0.84, -2.1] } };
  },
  'papan-nama': (o) => {
    const g = new THREE.Group();
    const board = block(3.6, 1.7, 0.20, plastic('#7a4a2b'), 0.07);
    board.position.y = 2.75; g.add(board);
    const label = labelPlane(o.text || 'TOKO BUDI', 3.35, 1.45,
      { bg: o.bg || '#ffd94d', fg: o.fg || '#1c1c22', border: '#7a4a2b' });
    label.position.set(0, 2.75, 0.11); g.add(label);
    for (const s of [-1, 1]) {
      const post = block(0.30, 2.1, 0.30, plastic('#5b3a22'), 0.06);
      post.position.set(s * 1.45, 1.05, 0); g.add(post);
    }
    return { group: g, height: 3.6, contacts: { depan: [0, 0, 1.2] } };
  },
  'kalender': (o) => {
    const g = new THREE.Group();
    const page = block(1.9, 2.5, 0.10, plastic('#ffffff', { roughness: 0.9 }), 0.04);
    g.add(page);
    const head = labelPlane(o.text || '2019', 1.78, 0.85, { bg: '#c0272d', fg: '#ffffff', border: '#c0272d' });
    head.position.set(0, 0.78, 0.06); g.add(head);
    const c = document.createElement('canvas'); c.width = 512; c.height = 380;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 512, 380);
    ctx.font = '700 40px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let day = 1;
    for (let r = 0; r < 5 && day <= 31; r++) for (let col = 0; col < 7 && day <= 31; col++) {
      ctx.fillStyle = col === 0 ? '#c0272d' : '#3a3a44';
      ctx.fillText(String(day++), 44 + col * 71, 44 + r * 72);
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const grid = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.32),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    grid.position.set(0, -0.48, 0.06); g.add(grid);
    for (let i = 0; i < 5; i++) {
      const ring = mesh(new THREE.TorusGeometry(0.09, 0.025, 8, 16),
        plastic('#8a8f9a', { metalness: 0.6, roughness: 0.35 }), -0.68 + i * 0.34, 1.28, 0);
      g.add(ring);
    }
    return { group: g, height: 2.5, contacts: { gantung: [0, 1.3, 0] } };
  },
  'bendera': (o) => {
    const g = new THREE.Group();
    const pole = cyl(0.09, 0.11, 7.6, plastic('#c9ccd4', { metalness: 0.55, roughness: 0.35 }), 16);
    pole.position.y = 3.8; g.add(pole);
    const finial = ball(0.20, plastic('#f2b705', { metalness: 0.55, roughness: 0.3 }));
    finial.position.y = 7.75; g.add(finial);
    const base = cyl(0.85, 1.05, 0.55, plastic('#8a8f9a'), 20);
    base.position.y = 0.28; g.add(base);
    const cols = o.colors || ['#c0272d', '#ffffff'];
    cols.forEach((col, i) => {
      const stripe = block(2.9, 0.82, 0.07, plastic(col, { roughness: 0.85 }), 0.03);
      stripe.position.set(1.52, 7.05 - i * 0.84, 0);
      stripe.rotation.y = 0.10;
      g.add(stripe);
      const tip = block(0.5, 0.82, 0.07, plastic(col, { roughness: 0.85 }), 0.03);
      tip.position.set(3.12, 7.05 - i * 0.84, -0.22);
      tip.rotation.y = 0.55;
      g.add(tip);
    });
    return { group: g, height: 7.9, contacts: { dasar: [0, 0, 0] } };
  },
  'bunting': (o) => {
    const g = new THREE.Group();
    const span = o.span || 9, sag = 0.85, topY = 4.6;
    const cols = ['#ffd23e', '#3ddc68', '#ff7ab8', '#3a86ff', '#ff4040']; // warna bunting kit asli
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const x = -span / 2 + span * i / 24;
      const y = topY - sag * (1 - Math.pow(2 * i / 24 - 1, 2));
      pts.push(new THREE.Vector3(x, y, 0));
    }
    const rope = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.035, 6),
      plastic('#5b4632', { roughness: 0.9 }));
    g.add(rope); // bunting NEMPEL tali, bukan kotak melayang
    for (let i = 0; i < 11; i++) {
      const k = (i + 0.5) / 11;
      const x = -span / 2 + span * k;
      const y = topY - sag * (1 - Math.pow(2 * k - 1, 2));
      const tri = new THREE.Shape();
      tri.moveTo(-0.36, 0); tri.lineTo(0.36, 0); tri.lineTo(0, -0.78); tri.closePath();
      const flag = mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.045, bevelEnabled: false }),
        plastic(cols[i % cols.length], { roughness: 0.85 }), x, y - 0.02, 0);
      g.add(flag);
    }
    for (const s of [-1, 1]) {
      const post = cyl(0.09, 0.11, topY, plastic('#7a4a2b'), 12);
      post.position.set(s * span / 2, topY / 2, 0); g.add(post);
    }
    return { group: g, height: topY, contacts: { bawah: [0, 0, 0] } };
  },
  'gerobak': (o) => {
    const g = new THREE.Group();
    const wood = plastic(o.color || '#a9713f');
    const bed = block(3.6, 0.30, 2.0, wood, 0.07); bed.position.y = 1.55; g.add(bed);
    for (const s of [-1, 1]) {
      const side = block(3.6, 0.85, 0.16, wood, 0.06); side.position.set(0, 2.05, s * 0.94); g.add(side);
      const wheel = cyl(0.78, 0.78, 0.24, plastic('#3a2a1e', { roughness: 0.85 }), 22);
      wheel.rotation.x = Math.PI / 2; wheel.position.set(-0.7, 0.78, s * 1.08); g.add(wheel);
      const hub = cyl(0.28, 0.28, 0.30, plastic('#c9a06b'), 16);
      hub.rotation.x = Math.PI / 2; hub.position.set(-0.7, 0.78, s * 1.08); g.add(hub);
      const handle = cyl(0.08, 0.08, 2.3, plastic('#7a4a2b'), 10);
      handle.rotation.z = Math.PI / 2 - 0.32; handle.position.set(2.55, 1.35, s * 0.78); g.add(handle);
      const leg = block(0.24, 1.45, 0.24, plastic('#7a4a2b'), 0.05);
      leg.position.set(1.55, 0.72, s * 0.80); g.add(leg);
    }
    const canopyPost = (x, z) => {
      const p = cyl(0.07, 0.07, 2.2, plastic('#7a4a2b'), 10);
      p.position.set(x, 3.15, z); g.add(p);
    };
    canopyPost(-1.6, -0.85); canopyPost(-1.6, 0.85); canopyPost(1.6, -0.85); canopyPost(1.6, 0.85);
    const canopy = block(4.1, 0.22, 2.5, plastic(o.canopy || '#2f7a5e'), 0.08);
    canopy.position.y = 4.32; canopy.rotation.z = 0.05; g.add(canopy);
    const sign = labelPlane(o.text || 'GORENGAN', 2.9, 0.72, { bg: '#ffd94d', fg: '#1c1c22', border: '#7a4a2b' });
    sign.position.set(0, 3.78, 1.02); g.add(sign);
    const tray = BUILDERS['nampan-gorengan']({}).group;
    tray.scale.setScalar(0.70); tray.position.set(-0.6, 1.72, 0); g.add(tray);
    const jar = cyl(0.34, 0.34, 0.85, plastic('#cfe8f7', { roughness: 0.15 }), 18);
    jar.position.set(1.25, 2.12, -0.45); g.add(jar);
    const jarLid = cyl(0.38, 0.38, 0.14, plastic('#c0272d'), 18);
    jarLid.position.set(1.25, 2.60, -0.45); g.add(jarLid);
    const contacts = { dorong: [3.55, 1.05, 0], jualan: [0, 0, 2.2], roda: [-0.7, 0.78, 1.08] };
    if (o.pengganjal) {
      // Pengganjal roda (film Kucing Bu Rum): baji merah-kuning menempel
      // sisi bawah roda depan (-x = sisi turunan), kontak terbaca.
      // Muka miring baji nyaris singgung lingkaran roda (pusat -0,7/0,78 r 0,78).
      const wedge = new THREE.Shape();
      wedge.moveTo(-2.12, 0); wedge.lineTo(-1.00, 0); wedge.lineTo(-1.40, 0.58); wedge.closePath();
      const chock = mesh(new THREE.ExtrudeGeometry(wedge,
        { depth: 0.52, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }),
        plastic('#c0272d', { roughness: 0.7 }), 0, 0, 1.08 - 0.26);
      g.add(chock);
      const stripe = block(0.68, 0.16, 0.56, plastic('#ffd23e', { roughness: 0.7 }), 0.03);
      stripe.position.set(-1.60, 0.10, 1.08); g.add(stripe);
      contacts.pengganjal = [-1.28, 0.34, 1.08];
    }
    return { group: g, height: 4.45, contacts };
  },
  'warung': (o) => {
    const g = new THREE.Group();
    const wall = block(7.2, 4.6, 0.5, plastic(o.color || '#f7ead2'), 0.10);
    wall.position.set(0, 2.3, -1.9); g.add(wall);
    for (const s of [-1, 1]) {
      const sideWall = block(0.5, 4.6, 4.2, plastic(shadeOf(o.color || '#f7ead2', 0.92)), 0.10);
      sideWall.position.set(s * 3.6, 2.3, 0); g.add(sideWall);
      const post = block(0.42, 4.9, 0.42, plastic('#7a4a2b'), 0.08);
      post.position.set(s * 3.45, 2.45, 2.05); g.add(post);
    }
    const roof = block(8.4, 0.42, 5.6, plastic(o.roof || '#b84a39'), 0.12);
    roof.position.set(0, 5.05, 0.1); roof.rotation.x = 0.10; g.add(roof);
    const roof2 = block(6.2, 0.38, 4.2, plastic(shadeOf(o.roof || '#b84a39', 0.85)), 0.12);
    roof2.position.set(0, 5.62, -0.2); roof2.rotation.x = 0.10; g.add(roof2);
    const counter = block(6.6, 1.55, 1.5, plastic('#a9713f'), 0.10);
    counter.position.set(0, 0.78, 1.55); g.add(counter);
    const counterTop = block(6.9, 0.22, 1.8, plastic('#c9a06b'), 0.06);
    counterTop.position.set(0, 1.66, 1.55); g.add(counterTop);
    const sign = labelPlane(o.text || 'WARUNG BU RUM', 5.6, 1.15, { bg: '#2f7a5e', fg: '#ffffff', border: '#1e523e' });
    sign.position.set(0, 4.05, 2.18); g.add(sign);
    const shelf = block(5.8, 0.18, 0.7, plastic('#a9713f'), 0.05);
    shelf.position.set(0, 2.85, -1.45); g.add(shelf);
    const jarCols = ['#e85d9e', '#f2b705', '#2f9e6e', '#e8a33d', '#7ec8f7', '#c0272d'];
    jarCols.forEach((col, i) => {
      const jar = cyl(0.34, 0.34, 0.95, plastic('#eef6fa', { roughness: 0.15 }), 16);
      jar.position.set(-2.5 + i * 1.0, 3.42, -1.45); g.add(jar);
      const fill = cyl(0.30, 0.30, 0.62, plastic(col), 16);
      fill.position.set(-2.5 + i * 1.0, 3.28, -1.45); g.add(fill);
      const lid = cyl(0.38, 0.38, 0.15, plastic('#c0272d'), 16);
      lid.position.set(-2.5 + i * 1.0, 3.96, -1.45); g.add(lid);
    });
    const tray = BUILDERS['nampan-gorengan']({}).group;
    tray.position.set(-1.7, 1.78, 1.55); g.add(tray);
    const stove = cyl(0.62, 0.70, 0.75, plastic('#3a3a44', { roughness: 0.45 }), 20);
    stove.position.set(2.0, 2.15, 1.55); g.add(stove);
    const wok = cyl(0.85, 0.55, 0.42, plastic('#2e2e36', { roughness: 0.35 }), 24);
    wok.position.set(2.0, 2.72, 1.55); g.add(wok);
    const oil = cyl(0.72, 0.72, 0.08, plastic('#e8a33d', { roughness: 0.15 }), 24);
    oil.position.set(2.0, 2.88, 1.55); g.add(oil);
    return { group: g, height: 5.85, contacts: { pembeli: [0, 0, 3.6], penjual: [0, 0, 0.2] } };
  },
  'tiang-ukur': (o) => {
    const g = new THREE.Group();
    const post = block(0.55, 6.4, 0.55, plastic('#f5f2ea'), 0.07);
    post.position.y = 3.2; g.add(post);
    for (let i = 0; i <= 12; i++) {
      const tick = block(i % 2 === 0 ? 0.62 : 0.42, 0.09, 0.08,
        plastic(i % 2 === 0 ? '#c0272d' : '#1c1c22'), 0.02);
      tick.position.set(0, 0.45 + i * 0.48, 0.30); g.add(tick);
    }
    const head = labelPlane(o.text || 'UKUR', 1.5, 0.62, { bg: '#2b6e8f', fg: '#ffffff', border: '#1c4a63' });
    head.position.set(0, 6.75, 0.10); g.add(head);
    const base = block(1.7, 0.30, 1.7, plastic('#8a8f9a'), 0.08);
    base.position.y = 0.15; g.add(base);
    const arm = block(1.5, 0.16, 0.5, plastic('#f2b705'), 0.05);
    arm.position.set(0.75, o.markY ?? 5.0, 0); g.add(arm);
    return { group: g, height: 7.1, contacts: { berdiri: [1.15, 0, 0] } };
  },
  'nampan-gorengan': (o) => {
    const g = new THREE.Group();
    const tray = cyl(1.35, 1.12, 0.24, plastic(o.color || '#c9ccd4', { metalness: 0.55, roughness: 0.35 }), 32);
    tray.position.y = 0.12; g.add(tray);
    const rim = mesh(new THREE.TorusGeometry(1.34, 0.07, 10, 40),
      plastic('#aab0bc', { metalness: 0.55, roughness: 0.35 }), 0, 0.26, 0);
    rim.rotation.x = Math.PI / 2; g.add(rim);
    const mat = plastic('#e8a33d', { roughness: 0.8 });
    const spots = [[0, 0], [-0.62, 0.30], [0.62, 0.28], [-0.45, -0.48], [0.48, -0.45], [0, 0.68], [-0.05, -0.78]];
    spots.forEach(([x, z], i) => {
      const item = gorengan(mat);
      item.position.set(x, 0.38 + (i === 0 ? 0.16 : 0), z);
      item.rotation.y = i * 1.1;
      g.add(item);
    });
    // penjepit nempel di tepi nampan
    for (const s of [-1, 1]) {
      const tong = block(0.09, 0.05, 1.15, plastic('#8a8f9a', { metalness: 0.6, roughness: 0.3 }), 0.02);
      tong.position.set(1.05 + s * 0.10, 0.42, 0.55);
      tong.rotation.y = 0.5 + s * 0.08;
      g.add(tong);
    }
    return { group: g, height: 0.75, contacts: { pegangBawah: [0, 0, 0], atas: [0, 0.75, 0] } };
  },
  'payung': (o) => {
    const g = new THREE.Group();
    const shaft = cyl(0.055, 0.055, 3.6, plastic('#3a3a42', { metalness: 0.4, roughness: 0.4 }), 12);
    shaft.position.y = 1.8; g.add(shaft);
    const cols = o.colors || ['#c0272d', '#f5f2ea'];
    for (let i = 0; i < 8; i++) {
      const seg = mesh(new THREE.CylinderGeometry(0.10, 2.05, 0.95, 6, 1, false, i * Math.PI / 4, Math.PI / 4),
        plastic(cols[i % cols.length], { roughness: 0.8, side: THREE.DoubleSide }), 0, 3.55, 0);
      g.add(seg);
    }
    const tip = ball(0.13, plastic('#f2b705', { metalness: 0.4, roughness: 0.4 }));
    tip.position.y = 4.12; g.add(tip);
    const hook = mesh(new THREE.TorusGeometry(0.30, 0.06, 10, 20, Math.PI),
      plastic('#7a4a2b'), 0.28, 0.08, 0);
    hook.rotation.z = Math.PI; g.add(hook);
    return { group: g, height: 4.25, contacts: { genggam: [0, 0.55, 0] } };
  },
  'galon': (o) => {
    const g = new THREE.Group();
    const blue = plastic(o.color || '#3a9ad9', { roughness: 0.22 });
    const body = cyl(0.78, 0.84, 2.15, blue, 28);
    body.position.y = 1.22; g.add(body);
    for (const fy of [0.55, 1.15, 1.75]) {
      const rib = mesh(new THREE.TorusGeometry(0.82, 0.07, 10, 32), plastic(shadeOf(o.color || '#3a9ad9', 0.85), { roughness: 0.3 }), 0, fy, 0);
      rib.rotation.x = Math.PI / 2; g.add(rib);
    }
    const shoulder = ball(0.78, blue, 1, 0.55, 1);
    shoulder.position.y = 2.30; g.add(shoulder);
    const neck = cyl(0.30, 0.36, 0.55, blue, 20);
    neck.position.y = 2.78; g.add(neck);
    const cap = cyl(0.34, 0.34, 0.24, plastic('#f5f2ea'), 20);
    cap.position.y = 3.12; g.add(cap);
    const label = labelPlane(o.text || 'AIR', 1.05, 0.62, { bg: '#ffffff', fg: '#2b6e8f', border: '#3a9ad9' });
    label.position.set(0, 1.30, 0.83); g.add(label);
    return { group: g, height: 3.25, contacts: { angkat: [0, 2.6, 0] } };
  },
  'pohon': (o) => {
    // pohon kit asli: batang cokelat ramping + kanopi blob hijau cerah
    const g = new THREE.Group();
    const trunk = cyl(0.22, 0.34, 3.1, plastic('#8a5a35', { roughness: 0.85 }), 12);
    trunk.position.y = 1.55; g.add(trunk);
    const greens = ['#3ddc68', '#2fbf52', '#57e884'];
    [[0, 4.9, 0, 1.75], [-1.05, 4.15, 0.25, 1.15], [1.05, 4.25, -0.2, 1.2], [0.2, 5.75, -0.3, 1.05]]
      .forEach(([x, y, z, r], i) => {
        const blob = ball(r, plastic(greens[i % 3], { roughness: 0.7 }), 1, 0.92, 1);
        blob.position.set(x, y, z); g.add(blob);
      });
    return { group: g, height: 6.8, contacts: { bawah: [1.8, 0, 0] } };
  },
  'lampu-jalan': (o) => {
    const g = new THREE.Group();
    const pole = cyl(0.13, 0.18, 6.6, plastic('#3a3f4a', { metalness: 0.45, roughness: 0.45 }), 14);
    pole.position.y = 3.3; g.add(pole);
    const arm = cyl(0.10, 0.10, 2.2, plastic('#3a3f4a', { metalness: 0.45, roughness: 0.45 }), 12);
    arm.rotation.z = Math.PI / 2 - 0.18; arm.position.set(1.0, 6.55, 0); g.add(arm);
    const head = block(1.15, 0.34, 0.62, plastic('#2a2e38'), 0.10);
    head.position.set(2.05, 6.72, 0); g.add(head);
    const bulb = ball(0.30, new THREE.MeshBasicMaterial({ color: '#ffe9a8' }), 1.5, 0.55, 0.85);
    bulb.position.set(2.05, 6.52, 0); g.add(bulb);
    const base = cyl(0.55, 0.75, 0.8, plastic('#8a8f9a'), 16);
    base.position.y = 0.4; g.add(base);
    return { group: g, height: 6.9, contacts: { cahaya: [2.05, 6.5, 0] } };
  },
  'ruko': (o) => {
    const g = new THREE.Group();
    const wallMat = plastic(o.color || '#f2d8a8');
    const body = block(6.4, 7.6, 4.6, wallMat, 0.12);
    body.position.set(0, 3.8, -0.6); g.add(body);
    const roof = block(7.0, 0.55, 5.4, plastic(o.roof || '#8f4a32'), 0.12);
    roof.position.set(0, 7.85, -0.6); g.add(roof);
    const sign = labelPlane(o.text || 'TOKO BUDI', 5.9, 1.25, { bg: o.signBg || '#c0272d', fg: '#ffffff', border: '#7a1e2e' });
    sign.position.set(0, 6.55, 1.78); g.add(sign);
    const awning = block(6.2, 0.22, 1.9, plastic(o.awning || '#2f7a5e'), 0.07);
    awning.position.set(0, 4.35, 2.15); awning.rotation.x = 0.32; g.add(awning);
    for (let i = 0; i < 6; i++) {
      const stripe = block(0.52, 0.24, 1.92, plastic(i % 2 ? '#f5f2ea' : (o.awning || '#2f7a5e')), 0.06);
      stripe.position.set(-2.6 + i * 1.04, 4.37, 2.15); stripe.rotation.x = 0.32; g.add(stripe);
    }
    const door = block(1.7, 3.6, 0.18, plastic('#5b3a22'), 0.06);
    door.position.set(-1.85, 1.8, 1.78); g.add(door);
    const knob = ball(0.12, plastic('#f2b705', { metalness: 0.5, roughness: 0.3 }));
    knob.position.set(-1.25, 1.8, 1.92); g.add(knob);
    const etalase = block(3.1, 2.7, 0.16, plastic('#9fd4e8', { roughness: 0.15 }), 0.05);
    etalase.position.set(1.25, 2.15, 1.78); g.add(etalase);
    for (let i = 0; i < 3; i++) {
      const shelfItem = block(0.62, 0.85, 0.3, plastic(['#e85d9e', '#f2b705', '#2f9e6e'][i]), 0.07);
      shelfItem.position.set(0.35 + i * 0.95, 1.55, 1.72); g.add(shelfItem);
    }
    for (const sx of [-1.9, 0, 1.9]) { // jendela lantai 2, orang < bangunan jelas
      const win = block(1.25, 1.55, 0.16, plastic('#9fd4e8', { roughness: 0.15 }), 0.05);
      win.position.set(sx, 5.35, 1.78); g.add(win);
      const frame = block(1.45, 0.16, 0.20, plastic('#ffffff'), 0.04);
      frame.position.set(sx, 4.52, 1.78); g.add(frame);
    }
    const step = block(6.8, 0.32, 1.6, plastic('#b8bcc4'), 0.06);
    step.position.set(0, 0.16, 2.35); g.add(step);
    return { group: g, height: 8.15, contacts: { pintu: [-1.85, 0, 3.0], depan: [0, 0, 3.6] } };
  },
  'istana': (o) => {
    const g = new THREE.Group();
    const cream = plastic(o.color || '#f7ead2');
    const body = block(11.5, 7.2, 3.2, cream, 0.14);
    body.position.set(0, 3.6, -2.2); g.add(body);
    const tri = new THREE.Shape();
    tri.moveTo(-4.6, 0); tri.lineTo(4.6, 0); tri.lineTo(0, 1.9); tri.closePath();
    const pediment = mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.55, bevelEnabled: false }),
      plastic('#e8d9b8'), 0, 7.75, -0.85);
    g.add(pediment);
    const roofBand = block(12.1, 0.65, 4.4, plastic('#c9a227', { metalness: 0.35, roughness: 0.45 }), 0.10);
    roofBand.position.set(0, 7.45, -1.7); g.add(roofBand);
    const sign = labelPlane(o.text || 'ISTANA', 4.6, 0.82, { bg: '#22355e', fg: '#f2b705', border: '#c9a227' });
    sign.position.set(0, 7.45, 0.56); g.add(sign);
    for (let i = 0; i < 6; i++) { // kolom jauh lebih tinggi dari karakter
      const x = -5.0 + i * 2.0;
      const col = cyl(0.42, 0.48, 6.3, plastic('#ffffff'), 20);
      col.position.set(x, 3.55, 0.55); g.add(col);
      const cap = block(1.15, 0.42, 1.15, plastic('#e8d9b8'), 0.07);
      cap.position.set(x, 6.85, 0.55); g.add(cap);
      const foot = block(1.15, 0.42, 1.15, plastic('#e8d9b8'), 0.07);
      foot.position.set(x, 0.62, 0.55); g.add(foot);
    }
    const door = block(2.5, 4.6, 0.22, plastic('#5b3a22'), 0.08);
    door.position.set(0, 2.7, -0.55); g.add(door);
    const doorSplit = block(0.10, 4.6, 0.26, plastic('#3a2415'), 0.03);
    doorSplit.position.set(0, 2.7, -0.55); g.add(doorSplit);
    for (const s of [-1, 1]) {
      const knob = ball(0.15, plastic('#f2b705', { metalness: 0.55, roughness: 0.3 }));
      knob.position.set(s * 0.32, 2.7, -0.38); g.add(knob);
      for (const wy of [2.6, 4.9]) {
        const win = block(1.35, 1.9, 0.18, plastic('#9fd4e8', { roughness: 0.15 }), 0.06);
        win.position.set(s * 3.6, wy, -0.55); g.add(win);
        const arch = cyl(0.68, 0.68, 0.18, plastic('#9fd4e8', { roughness: 0.15 }), 20);
        arch.rotation.x = Math.PI / 2; arch.position.set(s * 3.6, wy + 0.95, -0.55); g.add(arch);
      }
    }
    for (let i = 0; i < 3; i++) { // tangga lebar
      const step = block(8.6 - i * 0.9, 0.34, 1.05, plastic('#d8d2c4'), 0.06);
      step.position.set(0, 0.17 + i * 0.34, 1.85 - i * 0.55); g.add(step);
    }
    const flag = BUILDERS['bendera']({}).group;
    flag.scale.setScalar(0.62); flag.position.set(0, 8.9, -2.2); g.add(flag);
    return { group: g, height: 13.8, contacts: { pintu: [0, 1.0, 1.2], tangga: [0, 0, 3.4] } };
  },
  'tank': (o) => {
    const g = new THREE.Group();
    const green = plastic(o.color || '#4a5d3a', { roughness: 0.55 });
    const hull = block(5.4, 1.25, 2.9, green, 0.22); hull.position.y = 1.15; g.add(hull);
    const turret = block(2.5, 1.05, 2.2, plastic(shadeOf(o.color || '#4a5d3a', 0.9)), 0.30);
    turret.position.set(-0.5, 2.25, 0); g.add(turret);
    const barrel = cyl(0.17, 0.21, 3.4, plastic('#3a3f4a', { metalness: 0.4, roughness: 0.4 }), 14);
    barrel.rotation.z = Math.PI / 2 - 0.06; barrel.position.set(2.55, 2.42, 0); g.add(barrel);
    const muzzle = cyl(0.26, 0.26, 0.55, plastic('#3a3f4a', { metalness: 0.4, roughness: 0.4 }), 14);
    muzzle.rotation.z = Math.PI / 2 - 0.06; muzzle.position.set(4.05, 2.52, 0); g.add(muzzle);
    for (const s of [-1, 1]) {
      const track = block(5.7, 1.05, 0.72, plastic('#2a2a2e', { roughness: 0.9 }), 0.32);
      track.position.set(0, 0.62, s * 1.38); g.add(track);
      for (let i = 0; i < 5; i++) {
        const wheel = cyl(0.42, 0.42, 0.78, plastic('#3d4f30'), 18);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(-2.1 + i * 1.05, 0.62, s * 1.38); g.add(wheel);
      }
    }
    const hatch = cyl(0.52, 0.52, 0.20, plastic(shadeOf(o.color || '#4a5d3a', 0.75)), 20);
    hatch.position.set(-0.9, 2.88, 0); g.add(hatch);
    const star = labelPlane('★', 0.95, 0.95, { bg: '#4a5d3a', fg: '#f2b705', border: '#4a5d3a' });
    star.position.set(-0.5, 2.25, 1.12); g.add(star);
    g.scale.setScalar(1.22);
    return { group: g, height: 3.65, contacts: { depan: [5.6, 0, 0] } };
  },
  'ranjang': (o) => {
    const g = new THREE.Group();
    const wood = plastic('#7a4a2b');
    const frame = block(3.1, 0.55, 5.6, wood, 0.10); frame.position.y = 0.72; g.add(frame);
    const mattress = block(2.95, 0.55, 5.45, plastic(o.color || '#7ec8f7', { roughness: 0.9 }), 0.18);
    mattress.position.y = 1.22; g.add(mattress); // atas kasur ±1,5
    const blanket = block(3.0, 0.34, 3.3, plastic('#2b6e8f', { roughness: 0.95 }), 0.16);
    blanket.position.set(0, 1.42, 0.95); g.add(blanket);
    const headboard = block(3.1, 2.5, 0.32, wood, 0.10);
    headboard.position.set(0, 1.85, -2.75); g.add(headboard);
    const pillow = BUILDERS['bantal']({ color: '#ffffff' }).group;
    pillow.scale.setScalar(0.92); pillow.position.set(0, 1.48, -2.05); g.add(pillow);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = block(0.32, 0.55, 0.32, plastic('#5b3a22'), 0.06);
      leg.position.set(sx * 1.35, 0.28, sz * 2.55); g.add(leg);
    }
    return { group: g, height: 3.1, seatY: 1.5, contacts: { tidur: [0, 1.5, -0.6], dudukTepi: [0, 1.5, 2.2] } };
  },
  'meja-kecil': (o) => {
    const g = new THREE.Group();
    const top = block(2.6, 0.26, 1.8, plastic(o.color || '#a9713f'), 0.07);
    top.position.y = 1.62; g.add(top);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = block(0.28, 1.5, 0.28, plastic('#7a4a2b'), 0.05);
      leg.position.set(sx * 1.1, 0.75, sz * 0.7); g.add(leg);
    }
    return { group: g, height: 1.75, seatY: 1.75, contacts: { permukaan: [0, 1.75, 0] } };
  },

  // ---- prop gaya skill lava (diukur dari render kit asli di GitHub) ----
  'kursi-sekolah': (o) => {
    const g = new THREE.Group();
    const col = plastic(o.color || '#2ec4b6');
    const metal = plastic('#9aa3ad', { roughness: 0.35, metalness: 0.55 });
    const seat = block(1.75, 0.20, 1.55, col, 0.08); seat.position.y = 1.42; g.add(seat);
    const back = block(1.75, 1.05, 0.18, col, 0.08); back.position.set(0, 2.45, -0.72); g.add(back);
    for (const sx of [-1, 1]) {
      const legF = cyl(0.07, 0.07, 1.42, metal, 10); legF.position.set(sx * 0.78, 0.71, 0.66); g.add(legF);
      const legB = cyl(0.07, 0.07, 2.95, metal, 10); legB.position.set(sx * 0.78, 1.48, -0.72); g.add(legB);
      const foot = block(0.16, 0.10, 1.65, metal, 0.04); foot.position.set(sx * 0.78, 0.05, -0.02); g.add(foot);
    }
    return { group: g, height: 3.0, seatY: 1.52, contacts: { duduk: [0, 1.52, 0.05] } };
  },
  'meja-sekolah': (o) => {
    const g = new THREE.Group();
    const top = block(2.9, 0.20, 1.8, plastic(o.color || '#f2d38a'), 0.07); top.position.y = 2.05; g.add(top);
    const metal = plastic('#9aa3ad', { roughness: 0.35, metalness: 0.55 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = cyl(0.07, 0.07, 2.0, metal, 10); leg.position.set(sx * 1.32, 1.0, sz * 0.76); g.add(leg);
    }
    const shelf = block(2.6, 0.12, 1.5, plastic('#e8c87a'), 0.05); shelf.position.y = 1.55; g.add(shelf);
    return { group: g, height: 2.15, seatY: 2.15, contacts: { permukaan: [0, 2.15, 0] } };
  },
  'meja-guru': (o) => {
    const g = new THREE.Group();
    const wood = plastic(o.color || '#b07a45');
    const top = block(4.6, 0.26, 2.2, plastic('#c98d54'), 0.08); top.position.y = 2.2; g.add(top);
    for (const s of [-1, 1]) {
      const side = block(1.25, 2.05, 2.0, wood, 0.08); side.position.set(s * 1.6, 1.05, 0); g.add(side);
      for (let i = 0; i < 2; i++) {
        const drawer = block(1.05, 0.62, 0.08, plastic('#9a683a'), 0.04);
        drawer.position.set(s * 1.6, 1.55 - i * 0.78, 1.02); g.add(drawer);
        const knob = ball(0.09, plastic('#f2b705', { metalness: 0.5, roughness: 0.35 }));
        knob.position.set(s * 1.6, 1.55 - i * 0.78, 1.10); g.add(knob);
      }
    }
    return { group: g, height: 2.33, seatY: 2.33, contacts: { permukaan: [0, 2.33, 0] } };
  },
  'globe': (o) => {
    const g = new THREE.Group();
    const base = cyl(0.85, 1.0, 0.28, plastic('#7a4a2b'), 24); base.position.y = 0.14; g.add(base);
    const stem = cyl(0.12, 0.12, 0.7, plastic('#9aa3ad', { metalness: 0.5, roughness: 0.35 }), 12);
    stem.position.y = 0.6; g.add(stem);
    const earth = ball(1.05, plastic('#3a86ff', { roughness: 0.35 })); earth.position.y = 2.0; earth.rotation.z = 0.41; g.add(earth);
    for (const [x, y, z, r] of [[-0.45, 2.35, 0.82, 0.42], [0.5, 1.75, 0.85, 0.36], [0.15, 2.6, 0.78, 0.3], [-0.7, 1.7, 0.68, 0.3]]) {
      const land = ball(r, plastic('#3ddc68', { roughness: 0.5 }), 1, 0.8, 0.45);
      land.position.set(x, y, z); g.add(land);
    }
    const ring = mesh(new THREE.TorusGeometry(1.18, 0.06, 10, 40),
      plastic('#c9a227', { metalness: 0.55, roughness: 0.35 }), 0, 2.0, 0);
    ring.rotation.z = 0.41; g.add(ring);
    return { group: g, height: 3.2, contacts: { bawah: [0, 0, 0] } };
  },
  'apel': (o) => {
    const g = new THREE.Group();
    const body = ball(0.62, plastic(o.color || '#e8262d', { roughness: 0.3 }), 1, 0.92, 1);
    body.position.y = 0.58; g.add(body);
    const stem = cyl(0.05, 0.07, 0.42, plastic('#7a4a2b'), 8);
    stem.position.set(0.08, 1.28, 0); stem.rotation.z = -0.25; g.add(stem);
    const leaf = ball(0.30, plastic('#3ddc68'), 1.25, 0.35, 0.6);
    leaf.position.set(0.38, 1.34, 0); leaf.rotation.z = -0.4; g.add(leaf);
    return { group: g, height: 1.5, contacts: { pegang: [0, 0.6, 0] } };
  },
  'buku': (o) => {
    const g = new THREE.Group();
    const cols = ['#e8262d', '#3a86ff', '#ffd23e', '#3ddc68'];
    cols.forEach((c, i) => {
      const b = block(1.15 - i * 0.08, 0.26, 1.55 - i * 0.07, plastic(c), 0.05);
      b.position.set((i % 2 ? 0.07 : -0.05), 0.14 + i * 0.27, 0); b.rotation.y = (i - 1.5) * 0.07; g.add(b);
      const pages = block(1.02 - i * 0.08, 0.17, 1.44 - i * 0.07, plastic('#ffffff', { roughness: 0.85 }), 0.03);
      pages.position.set(b.position.x + 0.05, b.position.y, 0); pages.rotation.y = b.rotation.y; g.add(pages);
    });
    return { group: g, height: 1.1, contacts: { atas: [0, 1.1, 0] } };
  },
  'cangkir': (o) => {
    const g = new THREE.Group();
    const cup = cyl(0.52, 0.42, 0.85, plastic(o.color || '#2ec4b6', { roughness: 0.35 }), 24);
    cup.position.y = 0.45; g.add(cup);
    const tea = cyl(0.46, 0.46, 0.06, plastic('#8a5a2b', { roughness: 0.25 }), 24);
    tea.position.y = 0.86; g.add(tea);
    const handle = mesh(new THREE.TorusGeometry(0.34, 0.09, 10, 24), plastic(o.color || '#2ec4b6'), 0.58, 0.48, 0);
    g.add(handle);
    return { group: g, height: 0.92, contacts: { pegang: [0.58, 0.48, 0] } };
  },
  'ransel': (o) => {
    const g = new THREE.Group();
    const col = plastic(o.color || '#3a86ff');
    const body = block(1.7, 2.2, 0.95, col, 0.30); body.position.y = 1.12; g.add(body);
    const flap = block(1.5, 0.85, 0.22, plastic('#2b6e8f'), 0.14); flap.position.set(0, 1.78, 0.52); g.add(flap);
    const pocket = block(1.05, 0.95, 0.30, plastic('#ffd23e'), 0.14); pocket.position.set(0, 0.78, 0.55); g.add(pocket);
    for (const s of [-1, 1]) {
      const strap = mesh(new THREE.TorusGeometry(0.52, 0.10, 10, 24, Math.PI), plastic('#2b6e8f'), s * 0.45, 1.55, -0.52);
      strap.rotation.z = Math.PI; g.add(strap);
    }
    const loop = mesh(new THREE.TorusGeometry(0.30, 0.08, 10, 24, Math.PI), plastic('#2b6e8f'), 0, 2.24, 0);
    g.add(loop);
    return { group: g, height: 2.55, contacts: { punggung: [0, 1.4, -0.55] } };
  },
  'poster': (o) => {
    const g = new THREE.Group();
    const frame = block(3.1, 4.1, 0.16, plastic('#ffffff'), 0.05); frame.position.y = 2.05; g.add(frame);
    const art = labelPlane(o.text || 'AYO\nBELAJAR', 2.8, 3.8,
      { bg: o.color || '#3a86ff', fg: '#ffffff', border: '#ffd23e' });
    art.position.set(0, 2.05, 0.10); g.add(art);
    return { group: g, height: 4.1, contacts: { dinding: [0, 2.05, -0.1] } };
  },
  'rak-buku': (o) => {
    const g = new THREE.Group();
    const wood = plastic(o.color || '#b07a45');
    for (const s of [-1, 1]) {
      const side = block(0.24, 4.6, 1.15, wood, 0.06); side.position.set(s * 1.85, 2.3, 0); g.add(side);
    }
    const cols = ['#e8262d', '#3a86ff', '#ffd23e', '#3ddc68', '#ff7ab8', '#2ec4b6'];
    for (let r = 0; r < 3; r++) {
      const shelf = block(3.9, 0.22, 1.15, wood, 0.06); shelf.position.y = 0.35 + r * 1.5; g.add(shelf);
      for (let i = 0; i < 7; i++) {
        const h = 0.95 + ((i + r) % 3) * 0.14;
        const book = block(0.34, h, 0.85, plastic(cols[(i + r * 2) % cols.length]), 0.04);
        book.position.set(-1.45 + i * 0.47, 0.46 + r * 1.5 + h / 2, 0.05);
        if (i === 6) book.rotation.z = -0.16;
        g.add(book);
      }
    }
    const top = block(3.9, 0.24, 1.15, wood, 0.06); top.position.y = 4.72; g.add(top);
    return { group: g, height: 4.85, contacts: { depan: [0, 0, 1.2] } };
  },
  'semak': (o) => {
    const g = new THREE.Group();
    const greens = ['#3ddc68', '#2fbf52', '#57e884'];
    [[0, 0.62, 0, 0.85], [-0.72, 0.48, 0.15, 0.62], [0.72, 0.5, -0.1, 0.66], [0.1, 0.95, -0.2, 0.6]]
      .forEach(([x, y, z, r], i) => {
        const b = ball(r, plastic(greens[i % 3], { roughness: 0.7 }), 1, 0.82, 1);
        b.position.set(x, y, z); g.add(b);
      });
    return { group: g, height: 1.55, contacts: { samping: [1.4, 0, 0] } };
  },
  'awan': (o) => {
    const g = new THREE.Group();
    const mat = plastic(o.color || '#ffffff', { roughness: 0.95 });
    [[0, 0, 0, 1.15], [-1.15, -0.18, 0, 0.85], [1.15, -0.15, 0, 0.9], [0.35, 0.42, 0, 0.8]]
      .forEach(([x, y, z, r]) => {
        const b = ball(r, mat, 1.25, 0.72, 0.9); b.position.set(x, y, z); g.add(b);
      });
    return { group: g, height: 1.9, contacts: { tengah: [0, 0, 0] } };
  },
  'jendela': (o) => {
    const g = new THREE.Group();
    const frame = block(3.0, 3.6, 0.22, plastic('#ffffff'), 0.06); frame.position.y = 1.8; g.add(frame);
    const sky = block(2.65, 3.25, 0.10, plastic('#7ec8f7', { roughness: 0.25 }), 0.04);
    sky.position.set(0, 1.8, 0.08); g.add(sky);
    const grass = block(2.65, 0.85, 0.12, plastic('#3ddc68'), 0.04); grass.position.set(0, 0.62, 0.10); g.add(grass);
    for (const [x, y, r] of [[-0.6, 2.75, 0.42], [0.75, 2.2, 0.34]]) {
      const cl = ball(r, plastic('#ffffff', { roughness: 0.95 }), 1.5, 0.62, 0.3);
      cl.position.set(x, y, 0.16); g.add(cl);
    }
    const mullV = block(0.14, 3.25, 0.14, plastic('#ffffff'), 0.03); mullV.position.set(0, 1.8, 0.14); g.add(mullV);
    const mullH = block(2.65, 0.14, 0.14, plastic('#ffffff'), 0.03); mullH.position.set(0, 1.8, 0.14); g.add(mullH);
    const sill = block(3.3, 0.22, 0.5, plastic('#ffffff'), 0.06); sill.position.set(0, -0.05, 0.18); g.add(sill);
    return { group: g, height: 3.65, contacts: { dinding: [0, 1.8, -0.12] } };
  },
  'pintu': (o) => {
    const g = new THREE.Group();
    const frame = block(2.7, 5.3, 0.30, plastic('#ffffff'), 0.07); frame.position.y = 2.65; g.add(frame);
    const door = block(2.25, 4.95, 0.22, plastic(o.color || '#a31e2e'), 0.06);
    door.position.set(0, 2.48, 0.10); g.add(door);
    for (const y of [3.9, 1.6]) {
      const panel = block(1.65, 1.7, 0.10, plastic(shadeOf(o.color || '#a31e2e', 0.82)), 0.05);
      panel.position.set(0, y, 0.22); g.add(panel);
    }
    const knob = ball(0.16, plastic('#f2b705', { metalness: 0.55, roughness: 0.3 }));
    knob.position.set(0.85, 2.45, 0.32); g.add(knob);
    return { group: g, height: 5.3, contacts: { depan: [0, 0, 1.2] } };
  },
  'rumah': (o) => {
    const g = new THREE.Group();
    const wall = plastic(o.color || '#f6e7cb');
    const body = block(7.6, 6.4, 6.4, wall, 0.10); body.position.y = 3.2; g.add(body);
    for (let i = 0; i < 7; i++) { // garis siding krem rumah kit
      const line = block(7.64, 0.07, 6.44, plastic('#e3d3ae'), 0.02);
      line.position.y = 0.8 + i * 0.85; g.add(line);
    }
    const roofL = block(4.9, 0.35, 7.2, plastic('#8c3b3b'), 0.08);
    roofL.position.set(-2.05, 7.85, 0); roofL.rotation.z = 0.72; g.add(roofL);
    const roofR = block(4.9, 0.35, 7.2, plastic('#8c3b3b'), 0.08);
    roofR.position.set(2.05, 7.85, 0); roofR.rotation.z = -0.72; g.add(roofR);
    const gable = mesh(new THREE.CylinderGeometry(2.75, 2.75, 6.35, 3, 1), wall, 0, 7.15, 0);
    gable.rotation.x = Math.PI / 2; gable.rotation.y = Math.PI; gable.scale.set(1.38, 1, 0.62); g.add(gable);
    const door = BUILDERS['pintu']({}).group; door.scale.setScalar(0.78);
    door.position.set(-1.7, 0, 3.22); g.add(door);
    for (const [x, y] of [[1.9, 4.6], [-2.2, 4.6], [1.9, 1.9]]) {
      const win = BUILDERS['jendela']({}).group; win.scale.setScalar(0.62);
      win.position.set(x, y - 1.1, 3.22); g.add(win);
      for (const s of [-1, 1]) {
        const shutter = block(0.55, 2.1, 0.14, plastic('#a31e2e'), 0.05);
        shutter.position.set(x + s * 1.25, y, 3.30); g.add(shutter);
      }
    }
    const step = block(2.6, 0.35, 1.1, plastic('#cfc8ba'), 0.06); step.position.set(-1.7, 0.18, 3.75); g.add(step);
    return { group: g, height: 9.6, contacts: { pintu: [-1.7, 0, 4.4], depan: [0, 0, 5.2] } };
  },
};

export const PROP_CATALOG = [
  ['kursi-presiden', 'Kursi presiden merah-emas (seatY 0,84)'],
  ['kursi', 'Kursi kayu (seatY 0,84)'],
  ['mobil-konvoi', 'Mobil konvoi hitam plat RI 1 + bendera'],
  ['jam-dinding', 'Jam dinding (opsi hour/minute)'],
  ['alarm', 'Alarm meja merah bel emas'],
  ['mikrofon', 'Mikrofon TV (kontak genggam)'],
  ['bantal', 'Bantal empuk tebal'],
  ['meja-rapat', 'Meja rapat + kertas rata + gelas + mikrofon'],
  ['papan-nama', 'Papan nama huruf terbaca (opsi text)'],
  ['kalender', 'Kalender tahun besar (opsi text)'],
  ['bendera', 'Bendera tiang merah-putih'],
  ['bunting', 'Bunting segitiga nempel tali'],
  ['gerobak', 'Gerobak gorengan + nampan + toples'],
  ['warung', 'Warung Bu Rum + etalase toples + wajan'],
  ['tiang-ukur', 'Tiang ukur tinggi'],
  ['nampan-gorengan', 'Nampan gorengan + penjepit'],
  ['payung', 'Payung garis (kontak genggam)'],
  ['galon', 'Galon air label AIR'],
  ['pohon', 'Pohon rindang berbuah'],
  ['lampu-jalan', 'Lampu jalan'],
  ['ruko', 'Ruko + papan TOKO BUDI + etalase'],
  ['istana', 'Istana kolom + pintu + papan ISTANA'],
  ['tank', 'Tank pasukan'],
  ['ranjang', 'Ranjang + bantal + selimut'],
  ['meja-kecil', 'Meja kecil'],
  ['kursi-sekolah', 'Kursi sekolah kaki besi (gaya skill, seatY 1,52)'],
  ['meja-sekolah', 'Meja sekolah kaki besi (gaya skill)'],
  ['meja-guru', 'Meja guru laci (gaya skill bigDesk)'],
  ['globe', 'Globe bola dunia (gaya skill)'],
  ['apel', 'Apel merah (gaya skill)'],
  ['buku', 'Tumpukan buku warna (gaya skill)'],
  ['cangkir', 'Cangkir teh (gaya skill)'],
  ['ransel', 'Ransel sekolah (gaya skill)'],
  ['poster', 'Poster dinding (gaya skill, opsi text)'],
  ['rak-buku', 'Rak buku (gaya skill shelf)'],
  ['semak', 'Semak blob hijau (gaya skill)'],
  ['awan', 'Awan putih blob (gaya skill)'],
  ['jendela', 'Jendela langit-rumput (gaya skill)'],
  ['pintu', 'Pintu merah (gaya skill)'],
  ['rumah', 'Rumah krem atap merah (gaya skill)'],
];
export const PROP_NAMES = PROP_CATALOG.map(([id]) => id);

export function makeProp(name, opts = {}) {
  const builder = BUILDERS[name];
  if (!builder) throw new Error(`prop tidak dikenal: ${name}. Pilihan: ${PROP_NAMES.join(', ')}`);
  const { group, height, seatY, contacts } = builder(opts);
  const label = (PROP_CATALOG.find(([id]) => id === name) || [])[1] || name;
  group.userData = { prop: name, label, height, seatY: seatY ?? null, contacts: contacts || {} };
  if (opts.scale) group.scale.setScalar(opts.scale);
  if (opts.position) group.position.set(...opts.position);
  if (opts.rotationY) group.rotation.y = opts.rotationY;
  return group;
}
