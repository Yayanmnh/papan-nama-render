// lighting.js — preset MOOD sebagai DATA cahaya + grading (skill
// lighting_color, dikunci 2026-12-26). Ditulis Mat sendiri; istilah
// dipelajari dari cinematic-video-prompt-skill (dibaca saja, sources/
// di folder skill — script mereka tidak dijalankan).
//
// Kontrak anti-pucat: ACES menggerus saturasi highlight, jadi tiap mood
// WAJIB punya grading eksplisit (saturation > 1, contrast > 1) yang
// diterapkan renderMood(), exposure per mood (bukan 1,12 untuk semua),
// dan faceFill supaya wajah tetap terbaca bahkan di low-key.
// Preset lama siang/senja/malam (palette.js) tetap jalan apa adanya:
// applyLighting(scene,'siang') identik perilaku lama; nama mood baru
// diterima applyLighting/makeWorld lewat resolveLightPreset().

import * as THREE from 'three';
import { LIGHT_PRESETS } from './palette.js';

// Tiap mood: superset field LIGHT_PRESETS (hemi/sun/fill/rim/exposure/
// fog/windowsLit/lampsOn) + baseTime (langit & elemen makeWorld),
// sky (warna kubah langit mood), grading, faceFill, practicals,
// palette (dominan/aksen/bayangan untuk kontrak ruangan), terms.
export const MOOD_PRESETS = {
  'ceria-pagi': {
    label: 'Ceria Pagi', baseTime: 'siang', sky: '#57b8ee',
    terms: ['high-key', 'sun-drenched', 'soft daylight 6500K', 'vibrant'],
    hemiSky: '#e8f7ff', hemiGround: '#93b06a', hemi: 1.05,
    sun: '#fff0c8', sunI: 2.7, sunPos: [16, 30, 18],
    fill: '#bfe3ff', fillI: 0.65, rim: '#ffffff', rimI: 0.8,
    exposure: 1.14, fog: null, windowsLit: false, lampsOn: false,
    faceFill: { color: '#fff4e0', intensity: 0.35 },
    practicals: [],
    grading: { saturation: 1.28, contrast: 1.09, brightness: 1.0,
      shadowTint: '#dfeeff', highlightTint: '#fff3d6', tintAmount: 0.10, vignette: 0.12 },
    palette: { dominant: 'biru langit + hijau segar', accent: 'merah/kuning awning',
      shadow: 'biru muda sejuk, tidak abu' },
    composition: 'eye-level, leading lines jalan, foreground pohon/lampu di tepi, ruang napas di atas kepala',
  },
  'senja-hangat': {
    label: 'Senja Hangat', baseTime: 'senja', sky: '#f68b4e',
    terms: ['golden hour', 'rim lighting', 'warm palette', 'teal-and-orange split tone'],
    hemiSky: '#ffd2a0', hemiGround: '#7a5540', hemi: 0.8,
    sun: '#ff8a3d', sunI: 2.5, sunPos: [-26, 8, 12],
    fill: '#8fb4e8', fillI: 0.4, rim: '#ffb37a', rimI: 1.2,
    exposure: 1.14, fog: { color: '#f0a878', near: 55, far: 140 },
    windowsLit: true, lampsOn: true,
    faceFill: { color: '#ffd9b0', intensity: 0.45 },
    practicals: [{ kind: 'lampu', color: '#ffd98a', intensity: 90, distance: 30, offset: [7, 8.5, 6] }],
    grading: { saturation: 1.18, contrast: 1.10, brightness: 1.0,
      shadowTint: '#7d9cc4', highlightTint: '#ffb37a', tintAmount: 0.22, vignette: 0.22 },
    palette: { dominant: 'oranye emas', accent: 'teal/biru sejuk di bayangan (komplementer)',
      shadow: 'biru-ungu sejuk' },
    composition: 'bayangan panjang diagonal jadi leading lines, subjek di persimpangan thirds, rim memisahkan dari latar',
  },
  'malam-misteri': {
    label: 'Malam Misteri', baseTime: 'malam', sky: '#16265c',
    terms: ['blue hour', 'moonlight', 'practical lighting (lampu jalan/jendela)', 'cool palette, warm accent'],
    hemiSky: '#44579c', hemiGround: '#232b3d', hemi: 0.5,
    sun: '#a9c6ff', sunI: 1.0, sunPos: [-14, 26, 10],
    fill: '#4a5f9e', fillI: 0.35, rim: '#ffd98a', rimI: 1.0,
    exposure: 1.10, fog: { color: '#16224a', near: 38, far: 115 },
    windowsLit: true, lampsOn: true,
    faceFill: { color: '#ffe2b8', intensity: 0.55 },
    practicals: [{ kind: 'lampu', color: '#ffd98a', intensity: 110, distance: 32, offset: [7, 8.5, 6] }],
    grading: { saturation: 1.18, contrast: 1.14, brightness: 1.0,
      shadowTint: '#33509e', highlightTint: '#ffd98a', tintAmount: 0.20, vignette: 0.38 },
    palette: { dominant: 'biru malam pekat', accent: 'kuning lampu/jendela (spot color hangat)',
      shadow: 'biru tua, bukan hitam mati' },
    composition: 'negative space langit gelap, framing lampu jalan, subjek dekat sumber practical supaya wajah kena cahaya',
  },
  'horor-sumur': {
    label: 'Horor Sumur', baseTime: 'malam', sky: '#0a1128',
    terms: ['low-key', 'chiaroscuro', 'practical senter (single source)', 'under-lighting ringan', 'Rembrandt-ish key 45°'],
    hemiSky: '#2c3a5e', hemiGround: '#141a26', hemi: 0.22,
    sun: '#7d96cc', sunI: 0.45, sunPos: [-14, 26, 10],
    fill: '#33456e', fillI: 0.12, rim: '#cfe0ff', rimI: 0.55,
    exposure: 1.06, fog: { color: '#0b1226', near: 22, far: 80 },
    windowsLit: false, lampsOn: false,
    faceFill: { color: '#ffd9a0', intensity: 0.38 },
    practicals: [{ kind: 'senter', color: '#ffd9a0', intensity: 380, distance: 42,
      offset: [-7.5, -2.4, 9.5], angle: 0.52, penumbra: 0.65 }],
    grading: { saturation: 1.12, contrast: 1.22, brightness: 0.98,
      shadowTint: '#1d2c52', highlightTint: '#ffd9a0', tintAmount: 0.18, vignette: 0.55 },
    palette: { dominant: 'biru-hitam pekat', accent: 'kerucut senter kuning hangat (satu-satunya spot color)',
      shadow: 'hitam kebiruan, detail latar ditelan gelap' },
    composition: 'repoussoir gelap di sudut, subjek di tepi kerucut senter, ruang gelap besar di belakang (ancaman tak terlihat)',
  },
  'neon-kota': {
    label: 'Neon Kota', baseTime: 'malam', sky: '#141038',
    terms: ['neon glow', 'neon noir', 'rim magenta/cyan', 'practical papan nama'],
    hemiSky: '#4a3a8c', hemiGround: '#1e1a33', hemi: 0.45,
    sun: '#9db8ff', sunI: 0.7, sunPos: [-14, 26, 10],
    fill: '#3ad6e8', fillI: 0.4, rim: '#ff4fd8', rimI: 1.1,
    exposure: 1.12, fog: { color: '#1a1440', near: 40, far: 120 },
    windowsLit: true, lampsOn: true,
    faceFill: { color: '#ffe8f6', intensity: 0.5 },
    practicals: [
      { kind: 'neon', color: '#ff4fd8', intensity: 130, distance: 30, offset: [-8, 7, 5] },
      { kind: 'neon', color: '#3ad6e8', intensity: 110, distance: 30, offset: [8, 6, 5] },
    ],
    grading: { saturation: 1.30, contrast: 1.12, brightness: 1.0,
      shadowTint: '#3a2a7a', highlightTint: '#ffd6f2', tintAmount: 0.20, vignette: 0.32 },
    palette: { dominant: 'ungu-biru malam', accent: 'magenta + cyan neon (komplementer neon)',
      shadow: 'ungu tua' },
    composition: 'subjek di antara dua sumber neon berlawanan warna, leading lines jalan basah/gelap',
  },
};

// Grading default untuk preset lama bila dirender lewat renderMood():
// dorongan anti-pucat ringan, bukan mengubah identitas siang/senja/malam.
const LEGACY_GRADING = {
  siang: { saturation: 1.14, contrast: 1.06, brightness: 1.0, shadowTint: '#dfeeff', highlightTint: '#fff3d6', tintAmount: 0.08, vignette: 0.12 },
  senja: { saturation: 1.18, contrast: 1.08, brightness: 1.0, shadowTint: '#7d9cc4', highlightTint: '#ffb37a', tintAmount: 0.16, vignette: 0.20 },
  malam: { saturation: 1.14, contrast: 1.12, brightness: 1.0, shadowTint: '#33509e', highlightTint: '#ffd98a', tintAmount: 0.16, vignette: 0.34 },
};

// Nama mood ATAU nama preset lama → satu objek preset utuh.
export function resolveLightPreset(name = 'siang') {
  if (MOOD_PRESETS[name]) return { name, ...MOOD_PRESETS[name] };
  const L = LIGHT_PRESETS[name];
  if (!L) throw new Error(`preset cahaya tidak dikenal: ${name} (pilihan: ${[...Object.keys(LIGHT_PRESETS), ...Object.keys(MOOD_PRESETS)].join(', ')})`);
  return { name, label: name, baseTime: name, ...L, grading: LEGACY_GRADING[name], practicals: [] };
}

export function gradingFor(name) { return resolveLightPreset(name).grading; }

// Pasang cahaya preset/mood ke scene. opts.target = titik wajah/subjek
// (Vector3 atau [x,y,z]) untuk faceFill + practical; default asal dunia.
// Preset lama: persis rig lama (hemi+sun shadow+fill+rim+fog), tanpa
// faceFill/practical. Mood: ditambah faceFill (wajah selalu terbaca)
// dan practicals (senter/lampu/neon) relatif terhadap target.
export function applyMood(scene, name = 'siang', opts = {}) {
  const L = resolveLightPreset(name);
  const target = opts.target
    ? (Array.isArray(opts.target) ? new THREE.Vector3(...opts.target) : opts.target.clone())
    : new THREE.Vector3(0, 4, 0);
  const group = new THREE.Group();
  group.name = `lighting:${L.name}`;
  group.add(new THREE.HemisphereLight(L.hemiSky, L.hemiGround, L.hemi));
  const sun = new THREE.DirectionalLight(L.sun, L.sunI);
  sun.position.set(...L.sunPos); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -34; sun.shadow.camera.right = 34;
  sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -12;
  sun.shadow.camera.far = 90; sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.02;
  group.add(sun);
  const fill = new THREE.DirectionalLight(L.fill, L.fillI); fill.position.set(-16, 14, 26); group.add(fill);
  const rim = new THREE.DirectionalLight(L.rim, L.rimI); rim.position.set(8, 18, -26); group.add(rim);
  if (L.faceFill) {
    // Key wajah lembut dari depan-atas-kanan subjek (Rembrandt ringan):
    // menjamin ekspresi terbaca di mood segelap apa pun, tanpa meratakan
    // chiaroscuro — intensitasnya data preset, bukan angka lepas.
    const ff = new THREE.DirectionalLight(L.faceFill.color, L.faceFill.intensity);
    ff.position.copy(target).add(new THREE.Vector3(5, 7, 14));
    ff.target.position.copy(target);
    group.add(ff, ff.target);
  }
  for (const p of L.practicals || []) {
    const pos = target.clone().add(new THREE.Vector3(...p.offset));
    if (p.kind === 'senter') {
      const spot = new THREE.SpotLight(p.color, p.intensity, p.distance, p.angle, p.penumbra, 1.6);
      spot.position.copy(pos);
      spot.target.position.copy(target);
      group.add(spot, spot.target);
    } else {
      const pt = new THREE.PointLight(p.color, p.intensity, p.distance, 1.8);
      pt.position.copy(pos);
      group.add(pt);
    }
  }
  if (L.fog) {
    scene.fog = typeof L.fog === 'string'
      ? new THREE.Fog(L.fog, 70, 150)
      : new THREE.Fog(L.fog.color, L.fog.near, L.fog.far);
  } else scene.fog = null;
  scene.add(group);
  return { ...L, group };
}

// --- grading pass -------------------------------------------------------
// Render scene ke target linear, lalu satu quad shader: exposure →
// ACES → saturasi/kontras → split-tone bayangan/highlight → vignette →
// sRGB. Ditulis sendiri (tanpa addons) supaya grading ikut terekam di
// frame capture mana pun (screenshot maupun canvas), bukan filter CSS.
const GRADE_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const GRADE_FRAG = `
  varying vec2 vUv;
  uniform sampler2D tSrc;
  uniform float uExposure, uSaturation, uContrast, uBrightness, uTintAmount, uVignette;
  uniform vec3 uShadowTint, uHighlightTint;
  vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
  void main(){
    vec3 c = texture2D(tSrc, vUv).rgb * uExposure;
    c = aces(c);
    float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
    c = mix(vec3(luma), c, uSaturation);                    // anti-pucat
    c = (c - 0.5) * uContrast + 0.5;                        // kontras, hitam tetap pekat
    c *= uBrightness;
    float sh = 1.0 - smoothstep(0.0, 0.55, luma);           // split tone
    float hi = smoothstep(0.45, 1.0, luma);
    c = mix(c, c * uShadowTint * 2.0, sh * uTintAmount);
    c = mix(c, c * uHighlightTint * 2.0, hi * uTintAmount);
    float d = distance(vUv, vec2(0.5));
    c *= 1.0 - uVignette * smoothstep(0.45, 0.95, d);       // vignette mood
    c = pow(clamp(c, 0.0, 1.0), vec3(1.0/2.2));             // linear -> sRGB aproksimasi
    gl_FragColor = vec4(c, 1.0);
  }`;

const gradeCache = new WeakMap();
function gradeRig(renderer) {
  let rig = gradeCache.get(renderer);
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  if (!rig) {
    rig = {
      rt: new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType }),
      scene: new THREE.Scene(),
      camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1),
      material: new THREE.ShaderMaterial({
        vertexShader: GRADE_VERT, fragmentShader: GRADE_FRAG, depthTest: false, depthWrite: false,
        uniforms: {
          tSrc: { value: null }, uExposure: { value: 1.12 }, uSaturation: { value: 1 },
          uContrast: { value: 1 }, uBrightness: { value: 1 }, uTintAmount: { value: 0 },
          uVignette: { value: 0 }, uShadowTint: { value: new THREE.Color('#ffffff') },
          uHighlightTint: { value: new THREE.Color('#ffffff') },
        },
      }),
    };
    rig.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), rig.material));
    gradeCache.set(renderer, rig);
  }
  if (rig.rt.width !== size.x || rig.rt.height !== size.y) rig.rt.setSize(size.x, size.y);
  return rig;
}

// Render satu frame dengan grading mood/preset. Renderer tetap diset
// ACES + sRGB oleh pemanggil (standar LEVEL MAX); exposure diambil dari
// data preset, jadi renderer.toneMappingExposure tidak perlu diatur.
export function renderMood(renderer, scene, camera, name = 'siang') {
  const L = resolveLightPreset(name);
  const g = L.grading;
  const rig = gradeRig(renderer);
  const prevTarget = renderer.getRenderTarget();
  renderer.setRenderTarget(rig.rt);
  renderer.render(scene, camera);
  renderer.setRenderTarget(prevTarget);
  const u = rig.material.uniforms;
  u.tSrc.value = rig.rt.texture;
  u.uExposure.value = L.exposure;
  u.uSaturation.value = g.saturation;
  u.uContrast.value = g.contrast;
  u.uBrightness.value = g.brightness;
  u.uTintAmount.value = g.tintAmount;
  u.uVignette.value = g.vignette;
  // Tint disimpan sebagai warna sRGB; shader bekerja display-referred
  // sesudah ACES, jadi pakai komponen mentahnya (tanpa konversi linear).
  u.uShadowTint.value.setStyle(g.shadowTint).convertLinearToSRGB();
  u.uHighlightTint.value.setStyle(g.highlightTint).convertLinearToSRGB();
  renderer.render(rig.scene, rig.camera);
  return L;
}
