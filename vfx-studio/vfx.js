// vfx.js — library efek partikel tulisan Mat (2026-12-27).
// Teknik dipelajari dari drawcall-ai/game-skills (skill vfx: pool dipakai
// ulang, additive glow, umur pendek) dan claude-dev-suite vfx-2d (pola
// frame kartun asap/cipratan, hitstop, screen shake) — dibaca saja,
// kode ini tulisan Mat.
//
// KONTRAK DETERMINISTIK: update(t) adalah fungsi murni dari t. Tiap
// partikel lahir dari hash(seed, indeks); tidak ada state yang menumpuk
// antar frame. Render chunk mana pun, urutan frame apa pun, hasilnya
// sama persis. Pool dialokasi sekali di awal; update hanya menulis ulang
// buffer (tidak ada alokasi per event / per frame).
import * as THREE from 'three';

// hash deterministik 0..1 dari (seed, i, salt)
function hash(seed, i, salt = 0) {
  let h = (seed * 374761393 + i * 668265263 + salt * 2246822519) >>> 0;
  h = (h ^ (h >> 13)) >>> 0; h = Math.imul(h, 1274126177) >>> 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}
const lerp = (a, b, k) => a + (b - a) * k;
const clamp01 = v => Math.min(1, Math.max(0, v));

// Kurva alpha kartun: naik cepat, turun mengikuti pola frame vfx-2d
// (expand -> drift -> fade). k = umur ternormalisasi 0..1.
function alphaCurve(k, peak = 0.85) {
  if (k <= 0 || k >= 1) return 0;
  const up = clamp01(k / 0.18), down = clamp01((1 - k) / 0.45);
  return peak * Math.min(up, down * down * (3 - 2 * down));
}

const VERT = `
attribute float aSize; attribute float aAlpha; attribute vec3 aColor;
varying float vAlpha; varying vec3 vColor;
void main(){ vAlpha=aAlpha; vColor=aColor;
  vec4 mv = modelViewMatrix * vec4(position,1.0);
  gl_PointSize = aSize * 320.0 / max(1.0,-mv.z);
  gl_Position = projectionMatrix * mv; }`;
const FRAG = `
uniform int uShape; varying float vAlpha; varying vec3 vColor;
void main(){ vec2 p = gl_PointCoord - 0.5; float d = length(p)*2.0; float a=0.0;
  if(uShape==0){ a = smoothstep(1.0,0.15,d); }              // soft puff
  else if(uShape==1){ float ang=atan(p.y,p.x);              // bintang 5
    float r = 0.55 + 0.45*cos(ang*5.0); a = smoothstep(r, r-0.25, d); }
  else if(uShape==2){ a = smoothstep(1.0,0.7, abs(p.x)*1.4+abs(p.y)*2.2); } // daun belah ketupat
  else { a = smoothstep(1.0,0.0,d); a*=a; }                 // sparkle inti terang
  if(a*vAlpha < 0.004) discard;
  gl_FragColor = vec4(vColor, a*vAlpha); }`;

class Pool {
  constructor(max, { shape = 0, additive = false } = {}) {
    this.max = max; this.cursor = 0;
    this.pos = new Float32Array(max * 3);
    this.size = new Float32Array(max);
    this.alpha = new Float32Array(max);
    this.color = new Float32Array(max * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(this.alpha, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(this.color, 3));
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG,
      uniforms: { uShape: { value: shape } },
      transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = additive ? 30 : 20;
    this.geo = geo; this.active = 0;
  }
  begin() { this.cursor = 0; }
  put(x, y, z, size, alpha, r, g, b) {
    if (this.cursor >= this.max || alpha <= 0.004) return;
    const i = this.cursor++;
    this.pos.set([x, y, z], i * 3);
    this.size[i] = size; this.alpha[i] = alpha;
    this.color.set([r, g, b], i * 3);
  }
  end() {
    this.active = this.cursor;
    for (let i = this.cursor; i < this.max; i++) { this.alpha[i] = 0; this.size[i] = 0; }
    for (const k of ['position', 'aSize', 'aAlpha', 'aColor'])
      this.geo.attributes[k].needsUpdate = true;
    this.geo.setDrawRange(0, this.max);
  }
}

const C = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
// ramp 3 warna ala vfx-2d: gelap -> tengah -> terang/pudar
function ramp(cols, k) {
  const [a, b, c] = cols;
  return k < 0.5
    ? [lerp(a[0], b[0], k * 2), lerp(a[1], b[1], k * 2), lerp(a[2], b[2], k * 2)]
    : [lerp(b[0], c[0], k * 2 - 1), lerp(b[1], c[1], k * 2 - 1), lerp(b[2], c[2], k * 2 - 1)];
}

// Preset efek kita. Semua angka dalam unit dunia (karakter tinggi 5,2).
export const VFX_PRESETS = {
  // debu langkah/lari: alpha biasa, menyebar rendah, umur 0,5-0,7 dtk
  dust:    { pool: 'alpha', count: 14, life: [0.5, 0.8], size: [1.0, 2.7],
             vel: 1.9, up: 1.3, grav: -0.6, drag: 2.2, alpha: 0.62,
             colors: ['#b09a78', '#cbb894', '#e2d5ba'].map(C) },
  // asap gorengan/wajan: continuous, naik + drift, membesar, pudar
  smoke:   { pool: 'alpha', rate: 26, life: [1.2, 2.1], size: [0.85, 3.6],
             vel: 0.35, up: 2.2, grav: 0.55, drag: 0.35, alpha: 0.58, sway: 0.5,
             colors: ['#565e66', '#8d979f', '#d7e0e6'].map(C) },
  // cipratan genangan: jet vertikal lalu arc jatuh (pola 5-7 frame)
  splash:  { pool: 'alpha', count: 60, life: [0.4, 0.7], size: [0.6, 1.05],
             vel: 4.2, up: 8.0, grav: -16, drag: 0.1, alpha: 0.9,
             colors: ['#2e8fd0', '#7ec8ee', '#eaf7ff'].map(C) },
  // sparkle payoff: additive, naik pelan, berkelip
  sparkle: { pool: 'add', count: 26, life: [0.7, 1.3], size: [0.8, 1.5],
             vel: 1.1, up: 1.6, grav: 0.4, drag: 1.2, alpha: 0.95, twinkle: true,
             colors: ['#ff9d2e', '#ffd23e', '#fff6c8'].map(C) },
  // ledakan kecil kartun: flash additive + asap alpha (dua emitter)
  boomFlash: { pool: 'add', count: 30, life: [0.25, 0.5], size: [1.2, 2.6],
             vel: 7.5, up: 4.5, grav: -3, drag: 2.6, alpha: 0.95,
             colors: ['#d04a00', '#ff9d2e', '#fae670'].map(C) },
  boomSmoke: { pool: 'alpha', count: 18, life: [0.7, 1.2], size: [1.0, 3.2],
             vel: 3.2, up: 2.6, grav: 0.8, drag: 1.6, alpha: 0.55,
             colors: ['#4a4a52', '#7d7d88', '#c9c9d2'].map(C) },
  // daun jatuh: continuous area, sway sinus, belah ketupat
  leaves:  { pool: 'leaf', rate: 7, life: [2.6, 4.2], size: [0.42, 0.62],
             vel: 0.6, up: -1.15, grav: 0, drag: 0, alpha: 0.95, sway: 1.5,
             colors: ['#5d9c3f', '#8fbf4d', '#d8b84a'].map(C) },
};

export class VFX {
  constructor() {
    this.group = new THREE.Group();
    this.pools = {
      alpha: new Pool(900, { shape: 0 }),
      add: new Pool(500, { shape: 3, additive: true }),
      star: new Pool(64, { shape: 1, additive: true }),
      leaf: new Pool(220, { shape: 2 }),
    };
    for (const p of Object.values(this.pools)) this.group.add(p.points);
    // hujan: garis miring, pool sendiri
    const RMAX = 700;
    this.rainMax = RMAX;
    this.rainPos = new Float32Array(RMAX * 6);
    const rgeo = new THREE.BufferGeometry();
    rgeo.setAttribute('position', new THREE.BufferAttribute(this.rainPos, 3));
    this.rain = new THREE.LineSegments(rgeo, new THREE.LineBasicMaterial({
      color: '#dff2ff', transparent: true, opacity: 0.8, depthWrite: false }));
    this.rain.frustumCulled = false; this.rain.renderOrder = 25;
    this.group.add(this.rain);
    this.emitters = []; this.rainCfg = null; this.stats = { active: 0 };
  }

  // Burst sekali di t0 pada titik at=[x,y,z]. dir = arah sembur utama.
  burst(preset, { at, t0, seed = 1, count, dir = [0, 0, 0], scale = 1 } = {}) {
    const p = typeof preset === 'string' ? VFX_PRESETS[preset] : preset;
    this.emitters.push({ kind: 'burst', p, at, t0, seed, count: count ?? p.count, dir, scale });
    return this;
  }
  // Emitter continuous rate/detik selama [from,to]; at boleh fungsi t->[x,y,z]
  // (mis. debu mengikuti kaki yang berlari) — tetap murni dari t.
  stream(preset, { at, from, to, seed = 1, rate, scale = 1, spread = 0.35 } = {}) {
    const p = typeof preset === 'string' ? VFX_PRESETS[preset] : preset;
    this.emitters.push({ kind: 'stream', p, at, from, to, seed, rate: rate ?? p.rate, scale, spread });
    return this;
  }
  // Bintang pusing: orbit di atas kepala selama [from,to], center fungsi t.
  dizzyStars({ center, from, to, seed = 5, count = 5, radius = 1.15 } = {}) {
    this.emitters.push({ kind: 'stars', center, from, to, seed, count, radius });
    return this;
  }
  // Hujan tipis di area [cx,cz] radius r selama [from,to] (fade 0,5 dtk).
  setRain({ from, to, center = [0, 0], radius = 26, count = 420, seed = 9 } = {}) {
    this.rainCfg = { from, to, center, radius, count: Math.min(count, this.rainMax), seed };
    return this;
  }
  explosion({ at, t0, seed = 3, scale = 1 } = {}) {
    this.burst('boomFlash', { at, t0, seed, scale });
    this.burst('boomSmoke', { at, t0: t0 + 0.06, seed: seed + 1, scale });
    return this;
  }

  #particle(pool, p, seed, i, age, origin, dir, scale) {
    const life = lerp(p.life[0], p.life[1], hash(seed, i, 1));
    if (age < 0 || age > life) return;
    const k = age / life;
    const ang = hash(seed, i, 2) * Math.PI * 2;
    const rad = Math.sqrt(hash(seed, i, 3));
    let vx = Math.cos(ang) * rad * p.vel + dir[0];
    let vz = Math.sin(ang) * rad * p.vel + dir[2];
    let vy = p.up * (0.55 + 0.75 * hash(seed, i, 4)) + dir[1];
    // drag eksponensial tertutup: pos = v*(1-e^-drag*t)/drag
    const dragK = p.drag > 0.01 ? (1 - Math.exp(-p.drag * age)) / p.drag : age;
    let x = origin[0] + vx * dragK;
    let z = origin[2] + vz * dragK;
    let y = origin[1] + vy * dragK + 0.5 * p.grav * age * age;
    if (p.sway) {
      const ph = hash(seed, i, 5) * Math.PI * 2;
      x += Math.sin(age * 2.4 + ph) * p.sway * k;
      z += Math.cos(age * 1.9 + ph) * p.sway * 0.6 * k;
    }
    if (y < 0.06 && p.grav < -4) y = 0.06; // cipratan tidak tembus tanah
    const size = lerp(p.size[0], p.size[1], Math.pow(k, 0.7)) * scale
      * (0.75 + 0.5 * hash(seed, i, 6));
    let a = alphaCurve(k, p.alpha);
    if (p.twinkle) a *= 0.55 + 0.45 * Math.sin(age * 22 + hash(seed, i, 7) * 40);
    const [r, g, b] = ramp(p.colors, k);
    pool.put(x, y, z, size, a, r, g, b);
  }

  update(t) {
    for (const pool of Object.values(this.pools)) pool.begin();
    for (const e of this.emitters) {
      if (e.kind === 'burst') {
        const pool = this.pools[e.p.pool];
        for (let i = 0; i < e.count; i++)
          this.#particle(pool, e.p, e.seed, i, t - e.t0, e.at, e.dir, e.scale);
      } else if (e.kind === 'stream') {
        const pool = this.pools[e.p.pool];
        const total = Math.floor((e.to - e.from) * e.rate);
        for (let i = 0; i < total; i++) {
          const birth = e.from + i / e.rate;
          const age = t - birth;
          if (age < 0 || age > e.p.life[1]) continue;
          const base = typeof e.at === 'function' ? e.at(birth) : e.at;
          const origin = [base[0] + (hash(e.seed, i, 8) - 0.5) * 2 * e.spread,
                          base[1],
                          base[2] + (hash(e.seed, i, 9) - 0.5) * 2 * e.spread];
          this.#particle(pool, e.p, e.seed, i, age, origin, [0, 0, 0], e.scale);
        }
      } else if (e.kind === 'stars') {
        if (t < e.from || t > e.to) continue;
        const c = typeof e.center === 'function' ? e.center(t) : e.center;
        const fade = Math.min(clamp01((t - e.from) / 0.15), clamp01((e.to - t) / 0.3));
        for (let i = 0; i < e.count; i++) {
          const ang = t * 3.6 + i * (Math.PI * 2 / e.count);
          const bob = Math.sin(t * 7 + i * 2.1) * 0.16;
          this.pools.star.put(
            c[0] + Math.cos(ang) * e.radius, c[1] + bob,
            c[2] + Math.sin(ang) * e.radius * 0.55,
            1.75, 0.95 * fade, 1.0, 0.82, 0.2);
        }
      }
    }
    let active = 0;
    for (const pool of Object.values(this.pools)) { pool.end(); active += pool.active; }
    // hujan deterministik: tiap tetes siklus jatuh berulang dari hash
    const rc = this.rainCfg;
    let rainActive = 0;
    if (rc && t >= rc.from - 0.01 && t <= rc.to) {
      const fade = Math.min(clamp01((t - rc.from) / 0.5), clamp01((rc.to - t) / 0.5));
      this.rain.material.opacity = 0.8 * fade;
      const H = 26, speed = 30;
      for (let i = 0; i < rc.count; i++) {
        const x0 = rc.center[0] + (hash(rc.seed, i, 1) - 0.5) * 2 * rc.radius;
        const z0 = rc.center[1] + (hash(rc.seed, i, 2) - 0.5) * 2 * rc.radius * 0.7;
        const cyc = ((t * speed / H) + hash(rc.seed, i, 3)) % 1;
        const y = H * (1 - cyc);
        const slant = 0.16;
        this.rainPos.set([x0, y, z0, x0 + slant * 1.7, y - 1.7, z0], i * 6);
        rainActive++;
      }
    }
    for (let i = rainActive; i < this.rainMax; i++)
      this.rainPos.set([0, -50, 0, 0, -51, 0], i * 6);
    this.rain.geometry.attributes.position.needsUpdate = true;
    this.stats = { active, rain: rainActive,
      pools: Object.fromEntries(Object.entries(this.pools).map(([k, p]) => [k, p.active])) };
    return this.stats;
  }
}

// Hitstop + screen shake terukur (vfx-2d, diskala ke film kita):
// hitstop = bekukan waktu aksi 2-4 frame di 24fps (83-167ms) hanya untuk
// impact berat; partikel tetap jalan. Shake: magnitudo unit dunia,
// decay kuadrat, frekuensi ~15Hz, durasi 0,25-0,4 dtk. Kembalikan offset
// kamera [x,y] murni dari t; jangan shake saat subtitle punchline dibaca.
export function shakeOffset(t, { t0, dur = 0.35, mag = 0.16, seed = 4 } = {}) {
  const k = (t - t0) / dur;
  if (k < 0 || k > 1) return [0, 0];
  const env = mag * (1 - k) * (1 - k);
  const f = Math.floor(t * 30);
  return [(hash(seed, f, 1) - 0.5) * 2 * env, (hash(seed, f, 2) - 0.5) * 2 * env];
}
export function hitstopTime(t, { t0, frames = 3, fps = 24 } = {}) {
  const hold = frames / fps;
  if (t < t0) return t;
  if (t < t0 + hold) return t0;              // aksi beku, partikel pakai t asli
  return t - hold;
}
