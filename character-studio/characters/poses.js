// poses.js — pose library. Sudut derajat.
// armL/armR: [swing ke depan(+)/belakang(-), angkat ke samping]
// elbow: tekuk siku ke depan. legL/legR: swing. knee: tekuk lutut ke belakang.
// head: [tunduk(+)/dongak(-), miring]. torso: condong depan. rootY: naik/turun badan.
// Aturan terkunci: gerakan beda tiap beat, antisipasi + overshoot, jalan searah hadap badan.

export const POSES = {
  // stand luwes ala sampel lava: berat badan miring, lengan tidak
  // lurus patung, kepala miring sedikit, torso berputar halus.
  stand:   { armL: [-4, 13], elbowL: -14, armR: [-4, 13], elbowR: -14, legL: -3,  kneeL: 3,  legR: 3,   kneeR: 3,  head: [0, 0],  torso: 1,  torsoYaw: 0, hipYaw: 0, hipRoll: 0, rootY: 0.02 }, // simetris seperti stand kit asli
  walk:    { armL: [0, 8],   elbowL: -20, armR: [0, 8],   elbowR: -20, legL: 0,   kneeL: 0,  legR: 0,   kneeR: 0,  head: [2, 0],   torso: 4,  rootY: 0, procedural: 'walk' },
  run:     { armL: [0, 10],  elbowL: -70, armR: [0, 10],  elbowR: -70, legL: 0,   kneeL: 0,  legR: 0,   kneeR: 0,  head: [4, 0],   torso: 14, rootY: 0, procedural: 'run' },
  point:   { armL: [0, 10],  elbowL: -10, armR: [85, 5], elbowR: -4,  legL: -8,  kneeL: 4,  legR: 10,  kneeR: 6,  head: [0, -4],  torso: 6,  rootY: 0 },
  shrug:   { armL: [0, 80],  elbowL: -65,  armR: [0, 80],  elbowR: -65, legL: -4,  kneeL: 2,  legR: 4,   kneeR: 2,  head: [6, 8],   torso: 2,  rootY: -0.04 },
  cheer:   { armL: [108, 42], elbowL: -24, armR: [124, 34], elbowR: -14, legL: -9, kneeL: 8, legR: 11, kneeR: 7, head: [-7, -5], torso: -4, torsoYaw: -7, hipRoll: -3, rootY: 0.03 }, // reaksi sesaat, kaki menempel (normal 2026-12-30)
  // pose hero sampel lava (frame lantainya/LAVA): lompat di meja,
  // lengan terbuka asimetris, satu kaki menekuk ke depan.
  'lava-jump': { armL: [58, 62], elbowL: -28, armR: [96, 48], elbowR: -42, legL: 52, kneeL: 72, legR: -28, kneeR: 34, head: [-3, -6], torso: 7, torsoYaw: -14, hipYaw: 8, hipRoll: -6, rootY: 0.42, squash: 1.05 },
  'lava-step': { armL: [72, 38], elbowL: -55, armR: [38, 58], elbowR: -30, legL: -18, kneeL: 18, legR: 42, kneeR: 48, head: [-4, 5], torso: 6, torsoYaw: 10, hipRoll: 5, rootY: 0.14 },
  'lava-cheer-jump': { armL: [132, 52], elbowL: -14, armR: [142, 46], elbowR: -18, legL: 38, kneeL: 58, legR: -16, kneeR: 42, head: [-10, -5], torso: -6, torsoYaw: -8, hipRoll: -5, rootY: 0.55, squash: 1.08 },
  'lava-arms-out': { armL: [64, 66], elbowL: -24, armR: [58, 70], elbowR: -18, legL: -7, kneeL: 7, legR: 9, kneeR: 9, head: [-2, 7], torso: 2, torsoYaw: -10, hipRoll: 4, rootY: 0.02 },
  crouch:  { armL: [45, 15], elbowL: -25, armR: [45, 15], elbowR: -25, legL: 70,  kneeL: 95, legR: 70,  kneeR: 95, head: [8, 0],   torso: 22, rootY: -0.85, squash: 0.90 },
  carry:   { armL: [70, 12], elbowL: -55, armR: [70, 12], elbowR: -55, legL: -6,  kneeL: 4,  legR: 6,   kneeR: 4,  head: [6, 0],   torso: 8,  rootY: -0.03 },
  push:    { armL: [38, 10], elbowL: -12, armR: [38, 10], elbowR: -12, legL: -18, kneeL: 10, legR: 16, kneeR: 14, head: [4, 0], torso: 18, rootY: -0.05 },
  climb:   { armL: [150, 15], elbowL: -30, armR: [95, 15], elbowR: -60, legL: 55, kneeL: 70, legR: 15,  kneeR: 25, head: [-12, 0], torso: 10, rootY: 0.15 },
  count:   { armL: [55, 18], elbowL: -80, armR: [55, 18], elbowR: -95, legL: -4,  kneeL: 2,  legR: 4,   kneeR: 2,  head: [16, 0],  torso: 8,  rootY: 0 },
  panic:   { armL: [118, 42], elbowL: -98, armR: [102, 50], elbowR: -112, legL: -13, kneeL: 14, legR: 14, kneeR: 9, head: [-5, 8], torso: -5, rootY: 0.02 },
  yell:    { armL: [-25, 35], elbowL: -15, armR: [80, 20], elbowR: -20, legL: -12, kneeL: 8,  legR: 14,  kneeR: 8,  head: [-8, 0],  torso: -8, rootY: 0 },
  // DUDUK SUNGGUHAN (kunci anti-bug Presiden): pinggul turun ke seatY=0,84
  // (rootY -0,78 dari hipY 1,62), paha horizontal, betis vertikal,
  // pergelangan 0 = telapak DATAR di lantai, bukan soles ke kamera.
  // Kursi prop wajib seatY 0,84 (props.js kursi-presiden/kursi).
  sit:     { armL: [25, 12], elbowL: -20, armR: [25, 12], elbowR: -20, legL: 88,  kneeL: 88, legR: 88,  kneeR: 88, ankleL: 0, ankleR: 0, head: [2, 0],   torso: 2,  rootY: -0.86 },
  'sit-sleep': { armL: [18, 16], elbowL: -30, armR: [18, 16], elbowR: -30, legL: 88, kneeL: 88, legR: 88, kneeR: 88, ankleL: 0, ankleR: 0, head: [30, 18], torso: 14, rootY: -0.90 },
  slump:   { armL: [-8, 18], elbowL: -12, armR: [-8, 18], elbowR: -12, legL: -4, kneeL: 6, legR: 6, kneeR: 8, head: [24, 6], torso: 20, rootY: -0.10 },
  'stand-sleep': { armL: [6, 14], elbowL: -18, armR: [6, 14], elbowR: -18, legL: -3, kneeL: 4, legR: 3, kneeR: 4, head: [26, 14], torso: 12, rootY: -0.06 },
  bow:     { armL: [-10, 12], elbowL: -6, armR: [-10, 12], elbowR: -6,  legL: -4,  kneeL: 2,  legR: 4,   kneeR: 2,  head: [28, 0],  torso: 34, rootY: -0.10 },
  wave:    { armL: [0, 10],  elbowL: -10, armR: [165, 20], elbowR: -25, legL: -4, kneeL: 2,  legR: 4,   kneeR: 2,  head: [0, -6],  torso: 0,  rootY: 0 },
  think:   { armL: [30, 25], elbowL: -95, armR: [45, 15], elbowR: -115, legL: -6, kneeL: 4,  legR: 8,   kneeR: 6,  head: [14, 10], torso: 6,  rootY: 0 },
  land:    { armL: [35, 40], elbowL: -30, armR: [35, 40], elbowR: -30, legL: 35,  kneeL: 55, legR: 35,  kneeR: 55, head: [10, 0],  torso: 16, rootY: -0.45, squash: 0.82 },
  leap:    { armL: [150, 35], elbowL: -15, armR: [150, 35], elbowR: -15, legL: -35, kneeL: 25, legR: 45, kneeR: 60, head: [-8, 0],  torso: -6, rootY: 0.55, squash: 1.14 },
  salute:  { armL: [0, 8],   elbowL: -6,  armR: [95, 55], elbowR: -125, legL: -2, kneeL: 0, legR: 2, kneeR: 0, head: [0, 0], torso: 0, rootY: 0 },
  scratch: { armL: [0, 10],  elbowL: -10, armR: [120, 60], elbowR: -140, legL: -4, kneeL: 2, legR: 4, kneeR: 2, head: [8, 12], torso: 3, rootY: 0 },
  hold:    { armL: [55, 20], elbowL: -70, armR: [55, 20], elbowR: -70, legL: -4, kneeL: 2, legR: 4, kneeR: 2, head: [4, 0], torso: 4, rootY: 0 },
  phone:   { armL: [0, 10],  elbowL: -12, armR: [40, 25], elbowR: -105, legL: -4, kneeL: 2, legR: 4, kneeR: 2, head: [18, 0], torso: 6, rootY: 0 },
  block:   { armL: [80, 35], elbowL: -8,  armR: [80, 35], elbowR: -8,  legL: -14, kneeL: 10, legR: 14, kneeR: 10, head: [0, 0], torso: 8, rootY: -0.06 },
  'angry-point': { armL: [-20, 30], elbowL: -20, armR: [92, 8], elbowR: -2, legL: -16, kneeL: 12, legR: 12, kneeR: 8, head: [-4, -6], torso: 12, rootY: 0 },
  sleep:   { armL: [10, 20], elbowL: -40, armR: [10, 20], elbowR: -40, legL: -3, kneeL: 4, legR: 3, kneeR: 4, head: [22, 16], torso: 10, rootY: -0.05 },
  dance:   { armL: [150, 40], elbowL: -35, armR: [30, 70], elbowR: -50, legL: -20, kneeL: 30, legR: 18, kneeR: 12, head: [-6, 14], torso: -5, rootY: 0.08 },
  pray:    { armL: [45, 12], elbowL: -95, armR: [45, 12], elbowR: -95, legL: -3, kneeL: 2, legR: 3, kneeR: 2, head: [20, 0], torso: 8, rootY: 0 },
  // --- Pengembangan gerakan+ukuran 2026-12-30 (Iyan) ---
  kneel:   { armL: [18, 14], elbowL: -25, armR: [18, 14], elbowR: -25, legL: 78, kneeL: 105, legR: -8, kneeR: 96, head: [18, 0], torso: 14, rootY: -1.05, squash: 0.94 }, // berlutut satu kaki
  kneelBoth:{ armL: [30, 18], elbowL: -40, armR: [30, 18], elbowR: -40, legL: 70, kneeL: 112, legR: 70, kneeR: 112, head: [22, 0], torso: 18, rootY: -1.25, squash: 0.92 }, // berlutut dua kaki (warga ke GRATIS)
  fall:    { armL: [155, 55], elbowL: -35, armR: [120, 65], elbowR: -55, legL: -28, kneeL: 35, legR: 38, kneeR: 55, head: [-14, 12], torso: -16, torsoYaw: 14, hipRoll: 8, rootY: 0.35, squash: 1.08 }, // jatuh/terpental
  loadJump:{ armL: [-38, 22], elbowL: -18, armR: [-38, 22], elbowR: -18, legL: 42, kneeL: 68, legR: 42, kneeR: 68, head: [12, 0], torso: 26, rootY: -0.52, squash: 0.84 }, // anticipation lompat
  tiptoe:  { armL: [95, 18], elbowL: -12, armR: [95, 18], elbowR: -12, legL: -6, kneeL: 4, legR: 8, kneeR: 6, ankleL: -38, ankleR: -38, head: [-14, 0], torso: -8, rootY: 0.22, squash: 1.10 }, // jinjit meraih
  stagger: { armL: [70, 75], elbowL: -45, armR: [-20, 70], elbowR: -30, legL: -24, kneeL: 22, legR: 26, kneeR: 34, head: [10, 18], torso: 12, torsoYaw: -16, hipRoll: 10, rootY: -0.08, squash: 0.96 }, // sempoyongan
  recoil:  { armL: [88, 38], elbowL: -70, armR: [88, 38], elbowR: -70, legL: -20, kneeL: 18, legR: 14, kneeR: 12, head: [-12, 0], torso: -18, rootY: 0.04, squash: 1.05 }, // mundur kaget
  reach:   { armL: [0, 12], elbowL: -10, armR: [132, 8], elbowR: -6, legL: -10, kneeL: 6, legR: 14, kneeR: 10, head: [-10, -6], torso: -6, torsoYaw: -12, rootY: 0.08, squash: 1.06 },
};

export const POSE_NAMES = Object.keys(POSES);

const KEYS = ['armL', 'elbowL', 'armR', 'elbowR', 'legL', 'kneeL', 'legR', 'kneeR', 'ankleL', 'ankleR', 'head', 'torso', 'torsoYaw', 'hipYaw', 'hipRoll', 'squash', 'rootY'];
const DEFAULTS = { ankleL:0, ankleR:0, torsoYaw:0, hipYaw:0, hipRoll:0, squash:1 };

export function blendPose(a, b, k) {
  const out = {};
  for (const key of KEYS) {
    const va = a[key] ?? DEFAULTS[key] ?? 0, vb = b[key] ?? DEFAULTS[key] ?? 0;
    out[key] = Array.isArray(va) ? va.map((v, i) => v + (vb[i] - v) * k) : va + (vb - va) * k;
  }
  out.procedural = k < 0.5 ? a.procedural : b.procedural;
  return out;
}

export function resolvePose(pose, t = 0) {
  // Walk/run prosedural level-max (teknik dipelajari dari
  // matinsizen/ai-3d-animator-skill, ditulis ulang sendiri): ayunan
  // berlawanan fase, lutut menekuk saat kaki mengayun ke depan di bawah
  // badan (phase-lead), pergelangan menjaga kaki nyaris datar, pinggul
  // bob 2x per langkah + yaw, torso counter-yaw, lengan counter-swing
  // dengan lag (follow-through), siku memompa, squash halus saat kontak.
  // Jalan selalu searah hadap badan (arah diatur rotY, bukan pose).
  if (!pose.procedural) {
    // idle life: napas + sway mikro supaya tidak jadi patung (loop-safe sine)
    const br = Math.sin(t * Math.PI * 2 / 2.4);
    return { ...pose, squash: (pose.squash ?? 1) * (1 + 0.004 * br),
      torsoYaw: (pose.torsoYaw ?? 0) + br * 0.6,
      head: [pose.head[0] + Math.sin(t * Math.PI * 2 / 3.7) * 0.8, pose.head[1] + Math.sin(t * Math.PI * 2 / 5.1) * 1.1] };
  }
  const run = pose.procedural === 'run';
  const speed = run ? 9.2 : 5.6;              // rad/detik fase langkah
  const amp = run ? 44 : 26;                   // ayunan pinggul (derajat)
  const kneeAmp = run ? 82 : 42;
  const p = t * speed;
  const s = Math.sin(p), c = Math.cos(p);
  const kneeL = kneeAmp * Math.max(0, Math.sin(p + 0.9));
  const kneeR = kneeAmp * Math.max(0, Math.sin(p + Math.PI + 0.9));
  return {
    ...pose,
    legL: s * amp, legR: -s * amp,
    kneeL, kneeR,
    ankleL: -s * (run ? 26 : 16) - kneeL * 0.35,
    ankleR: s * (run ? 26 : 16) - kneeR * 0.35,
    armL: [-s * amp * 0.58, pose.armL[1] + Math.abs(c) * 3],
    armR: [s * amp * 0.58, pose.armR[1] + Math.abs(c) * 3],
    elbowL: pose.elbowL - 14 * Math.max(0, Math.sin(p + Math.PI)),
    elbowR: pose.elbowR - 14 * Math.max(0, Math.sin(p)),
    rootY: (run ? 0.05 : 0.015) + Math.abs(Math.cos(p)) * (run ? 0.09 : 0.04), // naik-turun langkah wajar, bukan bounce
    hipYaw: s * (run ? 7 : 4),
    hipRoll: c * (run ? 5 : 3),
    torsoYaw: -s * (run ? 10 : 6),
    squash: 1 - 0.025 * Math.max(0, Math.cos(p * 2)) + (run ? 0.02 * Math.abs(s) : 0),
    head: [pose.head[0] + Math.sin(p * 2) * 2.5, pose.head[1] + s * 3],
  };
}

// Easing library (alasan dipilih per gerakan, tidak pernah linear default)
export const EASE = {
  outCubic: x => 1 - Math.pow(1 - x, 3),
  inCubic: x => x * x * x,
  inOutCubic: x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
  outBack: (x, s = 1.9) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2),
  inOutQuint: x => x < 0.5 ? 16 * x ** 5 : 1 - Math.pow(-2 * x + 2, 5) / 2,
};

// Ukuran karakter: variasi tinggi antar tokoh (preset.scale), proporsi sama,
// kaki tetap di tanah (scale dari origin kaki). ECU wajah besar diatur kamera,
// bukan membesarkan kepala (kepala raksasa = karikatur, bukan ukuran).
export const SIZE_PRESETS = {
  anak:   { scale: 0.78, label: 'Anak', rasa: 'kecil, dilindungi, komedi skala' },
  remaja: { scale: 0.92, label: 'Remaja', rasa: 'tokoh utama muda' },
  dewasa: { scale: 1.00, label: 'Dewasa', rasa: 'standar 5,2 unit' },
  tinggi: { scale: 1.09, label: 'Tinggi', rasa: 'berwibawa/mengancam ringan' },
  raksasa:{ scale: 1.35, label: 'Raksasa', rasa: 'ancaman/komedi, beat khusus saja' },
};
// Fraksi tinggi frame yang sehat per ukuran shot (cek di preview).
export const FRAME_OCCUPANCY = {
  'extreme-wide':[0.15,0.35], wide:[0.4,0.65], medium:[0.55,0.8],
  'close-up':[0.35,0.6], 'extreme-close-up':[0.55,0.75],
};

// Sekuens gerakan berkeyframe: anticipation -> aksi -> follow-through -> settle.
// poseAtSequence(nama,t) deterministik; t dalam detik dari awal sekuens.
export const MOTION_SEQUENCES = {
  lompat: { dur: 1.1, keys: [ // jongkok muat -> lepas stretch -> mendarat squash -> pulih
    [0.00,'stand','inOutCubic'],[0.28,'loadJump','inCubic'],[0.48,'leap','outCubic'],
    [0.78,'land','inCubic'],[1.10,'stand','outBack']] },
  jatuh: { dur: 1.2, keys: [
    [0.00,'stand','inOutCubic'],[0.22,'stagger','outCubic'],[0.55,'fall','inCubic'],
    [0.85,'land','outCubic'],[1.20,'crouch','settle']] },
  berlutut: { dur: 1.6, keys: [ // warga ke tokoh GRATIS: sadar -> turun -> tahan
    [0.00,'stand','inOutCubic'],[0.35,'recoil','outCubic'],[0.95,'kneel','inOutCubic'],
    [1.60,'kneelBoth','settle']] },
  kaget: { dur: 0.9, keys: [
    [0.00,'stand','inOutCubic'],[0.16,'recoil','outCubic'],[0.45,'panic','settle'],[0.90,'stand','inOutCubic']] },
  meraih: { dur: 1.3, keys: [
    [0.00,'stand','inOutCubic'],[0.35,'loadJump','inCubic'],[0.70,'tiptoe','outCubic'],[1.30,'reach','settle']] },
};
export function poseAtSequence(name, t) {
  const seq = MOTION_SEQUENCES[name]; if (!seq) return POSES.stand;
  const tt = Math.min(Math.max(t, 0), seq.dur);
  let i = 0; while (i < seq.keys.length - 2 && tt > seq.keys[i + 1][0]) i++;
  const [t0, p0] = seq.keys[i], [t1, p1, easeName] = seq.keys[i + 1];
  const k = Math.min(Math.max((tt - t0) / Math.max(t1 - t0, 1e-6), 0), 1);
  const ease = EASE[easeName] || EASE.inOutCubic;
  return blendPose(POSES[p0], POSES[p1], ease(k));
}
