// faces.js — wajah parametrik + acting berantai (aturan Iyan 2026-12-26,
// teknik dipelajari dari zhouwei713/facial-expression-prompting, dibaca saja
// di custom-skills/facial_acting/sources/; kode ini tulisan Mat sendiri).
//
// Wajah digambar di canvas, ditempel sebagai plane di depan kepala.
// Setiap ekspresi = satu set parameter angka (alis/mata/mulut), jadi
// transisi antar ekspresi adalah BLEND parameter yang bergerak — bukan
// teleport ganti gambar. Urutan saluran terkunci: alis bergerak duluan,
// lalu mata (+2 frame), lalu mulut (+4 frame) — mata/alis membocorkan
// emosi sebelum mulut mengakuinya (leakage). Ekspresi berubah persis di
// kata pemicu VO (t entry chain = timing kata itu), reaksi ditahan satu
// beat penuh sebelum potong lebar, dan rantai selalu berakhir di residue
// (sisa emosi), bukan di puncak. Karakter tidak lip-sync dialog.
//
// Pakai:
//   drawFace(canvas, 'shock')                       // statis (kompatibel lama)
//   const s = expressionAt(chain, t);               // { params, face, phase }
//   drawFaceParams(canvas, s.params);
//   chain = [{ face:'smile', t:0 },
//            { face:'suspicious', t:1.2, trigger:'tapi' },
//            { face:'shock', t:2.6, trigger:'hilang', phase:'apex' },
//            { face:'relieved', t:4.2, phase:'residue' }]

export const EXPRESSIONS = [
  'smile', 'happy', 'shock', 'resigned', 'overconfident', 'deadpan',
  'anxious', 'relieved', 'yell', 'blink', 'focus', 'sad', 'sideeye', 'dizzy',
  'suspicious', // curiga: satu alis naik, mata menyipit melirik, mulut miring
  'senyum-lebar', // Sapi'i kedua (Papan Nama): sama seperti smile, mulut lebih lebar
  // ekspresi besar kit lava (film Presiden + katalog studio 2026-12-27):
  'ngantuk', 'bingung', 'melongo', 'panik', 'senang', 'tidur', 'gemas',
];

// Parameter wajah. Semua angka supaya bisa di-blend:
//   browY     posisi alis relatif mata (px, makin negatif makin naik)
//   browTilt  ujung dalam alis: + naik (cemas/sedih), - turun (marah/fokus)
//   browArc   lengkung alis (alis senang), browAsym alis kiri ekstra naik
//   browAlpha 0 = tanpa alis (senyum santai), 1 = alis tegas
//   eyeOpen   0 tertutup .. 0,72 titik normal .. 1 melotot; <0,72 menyipit
//   eyeWhite  0 mata titik gelap .. 1 putih mata + pupil kecil
//   lidArc    -1 lengkung ∩ (senang), +1 lengkung ∪ (tutup/lega), 0 oval
//   gazeX     arah lirik px, eyeX mata X (pusing), eyeStar mata bintang
//   mouthCurve -1 cemberut .. 0 lurus .. +1 senyum lebar
//   mouthOpen 0 garis .. 1 terbuka lebar, mouthW setengah lebar mulut px
//   teeth     mulut putih bergigi (grin/gigi kecil), mouthDark rongga gelap
//   mouthFlat 1 = mulut kotak (gigi shock), 0 = lengkung (grin)
//   wavy      mulut gelombang (cemas/pusing), mouthAsym mulut miring
//   tear      air mata, blush pipi merona
const NEUTRAL = {
  browY: -44, browTilt: 0, browArc: 0, browAsym: 0, browAlpha: 0,
  eyeOpen: 0.72, eyeWhite: 0, lidArc: 0, gazeX: 0, eyeX: 0, eyeStar: 0,
  mouthCurve: 0, mouthOpen: 0, mouthW: 27, teeth: 0, mouthDark: 0,
  mouthFlat: 0, wavy: 0, mouthAsym: 0, tear: 0, blush: 0.3, bandage: 0,
};
const P = (over) => ({ ...NEUTRAL, ...over });

export const FACE_PARAMS = {
  smile:         P({ browAlpha: 0.55, browArc: 0.35, mouthCurve: 0.72, mouthW: 34 }),
  happy:         P({ lidArc: -1, browArc: 0.7, browAlpha: 0.45, mouthCurve: 0.62, mouthOpen: 1.0, mouthW: 44, mouthDark: 1, blush: 0.45 }),
  shock:         P({ browY: -54, browAlpha: 1, eyeOpen: 1, eyeWhite: 1, mouthCurve: 0, mouthOpen: 0.58, mouthW: 20, teeth: 1, mouthFlat: 1, blush: 0.1 }), // terkunci: melotot + gigi kecil
  resigned:      P({ lidArc: 1, mouthCurve: -0.62, mouthW: 24 }),        // terkunci: mata tutup + mulut turun (+ shrug)
  overconfident: P({ browAlpha: 1, browTilt: -2, eyeOpen: 0.95, eyeWhite: 0.9, mouthCurve: 0.55, mouthOpen: 0.85, mouthW: 44, teeth: 1 }), // terkunci: grin lebar + mata lebar
  deadpan:       P({}),                                                    // terkunci: mata titik + mulut lurus
  anxious:       P({ browY: -48, browTilt: 13, browAlpha: 1, eyeOpen: 0.8, wavy: 1, mouthW: 30 }), // terkunci: alis miring naik
  relieved:      P({ lidArc: 1, browArc: 0.5, browAlpha: 0.3, mouthCurve: 0.62, mouthW: 26 }),    // terkunci: senyum mata tutup (+ tangan naik)
  yell:          P({ browY: -46, browTilt: -12, browAlpha: 1, eyeOpen: 1, eyeWhite: 1, mouthOpen: 1, mouthW: 32, mouthDark: 1, teeth: 0.9, mouthFlat: 0.4, blush: 0.3 }),
  blink:         P({ lidArc: 1, mouthCurve: 0.62, mouthW: 25 }),
  focus:         P({ browY: -42, browTilt: -13, browAlpha: 1, eyeOpen: 0.86, mouthCurve: 0, mouthW: 24 }),
  sad:           P({ browY: -48, browTilt: 13, browAlpha: 1, eyeOpen: 0.66, mouthCurve: -0.62, mouthW: 24, tear: 1 }),
  sideeye:       P({ browAlpha: 1, browTilt: -2, gazeX: 8, eyeOpen: 0.66, mouthCurve: 0.08, mouthW: 17, mouthAsym: 1 }),
  dizzy:         P({ eyeX: 1, wavy: 1, mouthW: 30 }),
  suspicious:    P({ browY: -47, browTilt: -4, browAsym: 9, browAlpha: 1, gazeX: 6, eyeOpen: 0.52, eyeWhite: 0, mouthCurve: -0.1, mouthW: 20, mouthAsym: 0.65 }),
  // bedanya dari smile HANYA mulut: lebih lebar + lebih melengkung,
  // mata/alis/blush identik — terbaca "senyumnya lebih lebar", tidak kartun.
  'senyum-lebar': P({ mouthCurve: 0.85, mouthW: 40 }),
  // ngantuk: kelopak berat setengah, alis turun, mulut kecil datar miring
  ngantuk: P({ browY: -38, browAlpha: 0.7, browTilt: -3, eyeOpen: 0.30, mouthCurve: -0.15, mouthW: 18, mouthAsym: 0.5, blush: 0.3 }),
  // bingung: satu alis naik jauh, mata melirik, mulut gelombang miring
  bingung: P({ browY: -50, browAsym: 18, browAlpha: 1, eyeOpen: 0.85, eyeWhite: 0.55, gazeX: -7, wavy: 1, mouthW: 26, mouthAsym: 0.8 }),
  // melongo: mata putih besar + mulut O merah terbuka (khas sampel lava)
  melongo: P({ browY: -56, browAlpha: 1, eyeOpen: 1, eyeWhite: 1, mouthOpen: 0.95, mouthW: 17, mouthDark: 1, teeth: 0, blush: 0.35 }),
  // panik: alis naik miring cemas, mata melotot, mulut gigi kotak lebar
  panik: P({ browY: -56, browTilt: 15, browAlpha: 1, eyeOpen: 1, eyeWhite: 1, mouthOpen: 0.8, mouthW: 34, teeth: 1, mouthFlat: 1, blush: 0.15 }),
  // senang: mata lengkung ∩, grin gigi lebar (sampel lava frame LAVA)
  senang: P({ lidArc: -1, browArc: 0.75, browAlpha: 0.45, mouthCurve: 0.62, mouthOpen: 1.05, mouthW: 45, mouthDark: 1, teeth: 0, blush: 0.5 }),
  // tidur: mata tutup ∪, mulut O kecil ngorok
  tidur: P({ lidArc: 1, browY: -40, browAlpha: 0.35, mouthOpen: 0.45, mouthW: 12, mouthDark: 1, blush: 0.35 }),
  // gemas: mata titik besar + gigi rapat (frame akhir sampel lava)
  gemas: P({ browY: -44, browTilt: -7, browAlpha: 0.8, eyeOpen: 0.92, mouthOpen: 0.55, mouthW: 31, teeth: 1, mouthFlat: 1, blush: 0.4 }),
};

// Override bagian wajah dari studio (alis/mata/mulut bernama Indonesia).
const BROW_PARTS = {
  netral: { browAlpha: 1, browTilt: -2, browY: -44 },
  cemas: { browAlpha: 1, browTilt: 13, browY: -48 },
  panik: { browAlpha: 1, browTilt: 0, browY: -54 },
  fokus: { browAlpha: 1, browTilt: -12, browY: -46 },
  lega: { browAlpha: 0.5, browArc: 1, browY: -44 },
  marah: { browAlpha: 1, browTilt: -12, browY: -46 },
  berpikir: { browAlpha: 1, browAsym: 12, browY: -47 },
  senang: { browAlpha: 0.5, browArc: 1, browY: -44 },
  sedih: { browAlpha: 1, browTilt: 13, browY: -48 },
  terkejut: { browAlpha: 1, browTilt: 0, browY: -54 },
  ngantuk: { browAlpha: 0.6, browTilt: -2, browY: -40 },
  puas: { browAlpha: 0.5, browArc: 1, browY: -44 },
};
const EYE_PARTS = {
  titik: { eyeOpen: 0.72, eyeWhite: 0, lidArc: 0, eyeX: 0, eyeStar: 0 },
  lebar: { eyeOpen: 0.95, eyeWhite: 0.9, lidArc: 0 },
  'tertutup-senang': { lidArc: -1 },
  melotot: { eyeOpen: 1, eyeWhite: 1, lidArc: 0 },
  mengantuk: { lidArc: 1 },
  bintang: { eyeStar: 1, eyeOpen: 0.9 },
};
const MOUTH_PARTS = {
  'senyum-kecil': { mouthCurve: 0.72, mouthW: 34, teeth: 0, mouthDark: 0, wavy: 0 },
  grin: { mouthCurve: 0.62, mouthOpen: 1.0, mouthW: 40, teeth: 0, mouthDark: 1, mouthFlat: 0 },
  lurus: { mouthCurve: 0, mouthW: 22, teeth: 0, mouthDark: 0, wavy: 0 },
  'terbuka-kaget': { mouthOpen: 0.5, mouthW: 13, mouthDark: 1, teeth: 0, mouthCurve: 0 },
  cemberut: { mouthCurve: -0.62, mouthW: 24, teeth: 0, mouthDark: 0 },
  gigi: { mouthOpen: 0.58, mouthW: 20, teeth: 1, mouthFlat: 1, mouthCurve: 0 },
};

export function faceParams(name, parts) {
  const p = { ...(FACE_PARAMS[name] || FACE_PARAMS.smile) };
  if (parts) {
    if (parts.alis && BROW_PARTS[parts.alis]) Object.assign(p, BROW_PARTS[parts.alis]);
    if (parts.mata && EYE_PARTS[parts.mata]) Object.assign(p, EYE_PARTS[parts.mata]);
    if (parts.mulut && MOUTH_PARTS[parts.mulut]) Object.assign(p, MOUTH_PARTS[parts.mulut]);
    if (parts.bandage) p.bandage = parts.bandage;
  }
  return p;
}

const BROW_KEYS = ['browY', 'browTilt', 'browArc', 'browAsym', 'browAlpha'];
const EYE_KEYS = ['eyeOpen', 'eyeWhite', 'lidArc', 'gazeX', 'eyeX', 'eyeStar', 'tear'];
const MOUTH_KEYS = ['mouthCurve', 'mouthOpen', 'mouthW', 'teeth', 'mouthDark',
  'mouthFlat', 'wavy', 'mouthAsym', 'blush', 'bandage'];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOutCubic = (k) => 1 - Math.pow(1 - clamp01(k), 3);
// Overshoot kecil untuk puncak (kaget/teriak): lewat sedikit lalu settle,
// tidak pernah melebihi 1,18 supaya wajah tidak rusak.
const easeOutBack = (k, s = 1.1) => {
  k = clamp01(k);
  return Math.min(1.18, 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2));
};

// Blend dua set parameter dengan kemajuan per saluran (alis/mata/mulut
// bergerak berurutan, bukan barengan — inti leakage).
export function blendFaceParams(a, b, kBrow, kEye, kMouth) {
  const out = {};
  for (const key of BROW_KEYS) out[key] = lerp(a[key], b[key], kBrow);
  for (const key of EYE_KEYS) out[key] = lerp(a[key], b[key], kEye);
  for (const key of MOUTH_KEYS) out[key] = lerp(a[key], b[key], kMouth);
  return out;
}

// Skala intensitas 1..5: 3 = ekspresi penuh seperti preset, 1 = bocoran
// tipis (micro-expression), 5 = puncak dilebihkan sedikit dari preset.
function scaleIntensity(p, intensity = 3) {
  const k = Math.min(1.25, Math.max(0.15, intensity / 3));
  if (Math.abs(k - 1) < 1e-6) return p;
  const out = {};
  for (const key of Object.keys(NEUTRAL)) out[key] = NEUTRAL[key] + (p[key] - NEUTRAL[key]) * k;
  out.browAlpha = clamp01(out.browAlpha);
  out.eyeWhite = clamp01(out.eyeWhite);
  out.teeth = clamp01(out.teeth);
  out.mouthDark = clamp01(out.mouthDark);
  out.wavy = clamp01(out.wavy);
  out.tear = clamp01(out.tear);
  return out;
}

// Durasi transisi bawaan per jenis perubahan (detik, film pendek kita):
// micro = bocoran tipis cepat, normal = reaksi terbaca, apex = puncak
// dengan overshoot. Hold reaksi satu beat penuh diatur di chain (jarak
// antar entry), bukan di transisi.
export const TRANSITION_DUR = { micro: 0.18, normal: 0.38, apex: 0.3, settle: 0.55 };
// Jeda saluran dalam fraksi transisi: alis [0..], mata mulai 0,22
// (≈+2 frame @24fps untuk transisi normal), mulut mulai 0,44 (≈+4 frame).
export const CHANNEL_LAG = { brow: 0, eye: 0.22, mouth: 0.44 };

function channelK(frac, lag, overshoot) {
  const local = clamp01((frac - lag) / (1 - lag));
  return overshoot ? easeOutBack(local) : easeOutCubic(local);
}

// Nilai ekspresi pada waktu t untuk satu rantai.
// Entry: { face, t, trigger?, phase?, dur?, kind?, intensity?, parts? }
//   t        detik kata pemicu VO diucapkan; transisi MULAI persis di t
//   trigger  kata pemicunya (dokumentasi/QA, dicocokkan ke timing VO)
//   phase    baseline|recognition|resistance|leakage|apex|residue
//   kind     micro|normal|apex|settle (durasi+overshoot bawaan)
//   dur      timpa durasi transisi (detik)
//   intensity 1..5 (3 = preset penuh)
// Mengembalikan { params, face, fromFace, phase, trigger, k, settled }.
export function expressionAt(chain, t, opts = {}) {
  const entries = [...chain].sort((a, b) => a.t - b.t);
  if (!entries.length) return { params: faceParams('smile'), face: 'smile', k: 1, settled: true };
  let i = entries.findIndex((e) => t < e.t) - 1;
  if (i < -1) i = entries.length - 1;
  if (i < 0) { // sebelum entry pertama: baseline entry pertama, diam
    const e = entries[0];
    return { params: scaleIntensity(faceParams(e.face, e.parts ?? opts.parts), e.intensity),
      face: e.face, fromFace: e.face, phase: e.phase || 'baseline', trigger: e.trigger, k: 1, settled: true };
  }
  const cur = entries[i];
  const prev = entries[i - 1];
  const to = scaleIntensity(faceParams(cur.face, cur.parts ?? opts.parts), cur.intensity);
  if (!prev || cur.face === prev.face && cur.intensity === prev.intensity) {
    return { params: to, face: cur.face, fromFace: cur.face, phase: cur.phase, trigger: cur.trigger, k: 1, settled: true };
  }
  const kind = cur.kind || (cur.phase === 'apex' ? 'apex' : cur.phase === 'leakage' ? 'micro' : cur.phase === 'residue' ? 'settle' : 'normal');
  const dur = cur.dur ?? TRANSITION_DUR[kind] ?? TRANSITION_DUR.normal;
  const frac = dur > 0 ? clamp01((t - cur.t) / dur) : 1;
  const from = scaleIntensity(faceParams(prev.face, prev.parts ?? opts.parts), prev.intensity);
  const overshoot = kind === 'apex' || cur.overshoot;
  const params = blendFaceParams(from, to,
    channelK(frac, CHANNEL_LAG.brow, overshoot),
    channelK(frac, CHANNEL_LAG.eye, overshoot),
    channelK(frac, CHANNEL_LAG.mouth, false)); // mulut tidak overshoot: anti rubber-mouth
  return { params, face: cur.face, fromFace: prev.face, phase: cur.phase,
    trigger: cur.trigger, k: frac, settled: frac >= 1 };
}

// QA rantai sebelum render: tangkap acting yang tidak terbaca.
// opts: { minBaseline=0.3, minHold=0.8 (satu beat), duration? }
export function validateExpressionChain(chain, opts = {}) {
  const warnings = [];
  const entries = [...chain].sort((a, b) => a.t - b.t);
  const minHold = opts.minHold ?? 0.8;
  entries.forEach((e, i) => {
    if (!FACE_PARAMS[e.face]) warnings.push(`entry ${i}: wajah tidak dikenal "${e.face}"`);
    if (i > 0 && !e.trigger && e.phase !== 'residue')
      warnings.push(`entry ${i} (${e.face} @${e.t}s): tanpa kata pemicu VO — samakan t dengan kata pemicu`);
    const next = entries[i + 1];
    const holdEnd = next ? next.t : (opts.duration ?? e.t + minHold);
    const dur = e.dur ?? TRANSITION_DUR[e.kind || 'normal'];
    if (i > 0 && holdEnd - e.t < Math.max(minHold, dur + 0.35))
      warnings.push(`entry ${i} (${e.face} @${e.t}s): reaksi hanya ditahan ${(holdEnd - e.t).toFixed(2)}s — tahan satu beat penuh (>=${minHold}s) sebelum berubah/potong`);
    if (dur < 0.12) warnings.push(`entry ${i} (${e.face}): transisi ${dur}s terlalu teleport, minimal 0,12s`);
    if (dur > 0.9) warnings.push(`entry ${i} (${e.face}): transisi ${dur}s terlalu lambat untuk film pendek, wajah terasa meleleh`);
  });
  if (entries.length && entries[0].t > 0 && entries[0].t < (opts.minBaseline ?? 0.3))
    warnings.push('baseline sebelum pemicu pertama <0,3s — penonton belum sempat membaca wajah awal');
  const last = entries[entries.length - 1];
  if (last && last.phase === 'apex')
    warnings.push('rantai berakhir di puncak (apex) — akhiri dengan residue (sisa emosi) supaya emosi mendarat');
  return warnings;
}

// Rantai siap pakai (fase + pemicu tinggal disesuaikan ke naskah/VO).
// t relatif detik dari awal beat/shot.
export const EXPRESSION_CHAINS = {
  // santai -> curiga (bocor di alis) -> kaget (puncak) -> lega (residue)
  'santai-curiga-kaget-lega': [
    { face: 'smile', t: 0, phase: 'baseline' },
    { face: 'suspicious', t: 1.2, trigger: 'tapi', phase: 'leakage', kind: 'micro', intensity: 2.4 },
    { face: 'shock', t: 2.6, trigger: 'hilang', phase: 'apex', kind: 'apex' },
    { face: 'relieved', t: 4.2, phase: 'residue', kind: 'settle' },
  ],
  // senyum sopan menyembunyikan curiga: mulut senyum, mata tetap dingin
  'senyum-curiga': [
    { face: 'smile', t: 0, phase: 'baseline' },
    { face: 'sideeye', t: 1.0, trigger: 'katanya', phase: 'leakage', kind: 'micro', intensity: 2 },
    { face: 'deadpan', t: 2.4, phase: 'residue', kind: 'settle' },
  ],
  // pengakuan berubah jadi ngeri, lalu pasrah (punchline terkunci)
  'sadar-ngeri-pasrah': [
    { face: 'deadpan', t: 0, phase: 'baseline' },
    { face: 'anxious', t: 0.9, trigger: 'ternyata', phase: 'recognition' },
    { face: 'shock', t: 2.2, trigger: 'besok', phase: 'apex', kind: 'apex' },
    { face: 'resigned', t: 3.8, phase: 'residue', kind: 'settle' },
  ],
  // lega setelah bahaya: tatapan ditahan, baru mata tutup + senyum kecil
  'lega-setelah-bahaya': [
    { face: 'shock', t: 0, phase: 'baseline' },
    { face: 'anxious', t: 1.1, trigger: 'tunggu', phase: 'resistance', intensity: 2.2 },
    { face: 'relieved', t: 2.6, trigger: 'aman', phase: 'residue', kind: 'settle' },
  ],
  // terlalu pede lalu runtuh
  'pede-runtuh': [
    { face: 'overconfident', t: 0, phase: 'baseline' },
    { face: 'suspicious', t: 1.3, trigger: 'eh', phase: 'leakage', kind: 'micro', intensity: 2.4 },
    { face: 'sad', t: 2.7, trigger: 'gagal', phase: 'apex' },
    { face: 'resigned', t: 4.3, phase: 'residue', kind: 'settle' },
  ],
};

// ---------- gambar ----------
const INK = '#1c1c22';

function drawBrows(ctx, p, cx, eyeY, eyeDX) {
  if (p.browAlpha < 0.02) return;
  ctx.save();
  ctx.globalAlpha = clamp01(p.browAlpha);
  ctx.strokeStyle = INK; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    const innerX = cx + s * (eyeDX - 20), outerX = cx + s * (eyeDX + 20);
    const lift = s < 0 ? p.browAsym : 0;
    const innerY = eyeY + p.browY - p.browTilt - lift;
    const outerY = eyeY + p.browY + p.browTilt * 0.35;
    ctx.beginPath();
    ctx.moveTo(innerX, innerY);
    ctx.quadraticCurveTo(cx + s * eyeDX, Math.min(innerY, outerY) - p.browArc * 16, outerX, outerY);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEye(ctx, p, x, y) {
  ctx.save();
  ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = 11; ctx.lineCap = 'round';
  const arcK = Math.min(1, Math.abs(p.lidArc));
  const ovalK = (1 - arcK) * (1 - clamp01(p.eyeX)) * (1 - clamp01(p.eyeStar));
  if (ovalK > 0.02) {
    ctx.save();
    ctx.globalAlpha = ovalK;
    const white = clamp01(p.eyeWhite);
    const open = Math.max(0.06, p.eyeOpen);
    if (white > 0.02) { // putih mata melotot, memudar masuk (anti bulan sabit)
      ctx.save(); ctx.globalAlpha = ovalK * white;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x, y, lerp(14, 23, white), Math.min(30, lerp(23 * open / 0.72, 29 * open, white)) * (1 - arcK * 0.85), 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = INK;
    // pupil menyusut vertikal saat kelopak menutup jadi lengkung (anti hantu abu)
    const prx = lerp(14, 8, white), pry = Math.max(1.5, lerp(23 * open / 0.72, 9, white) * (1 - arcK));
    ctx.beginPath(); ctx.ellipse(x + p.gazeX, y + white * 2, prx, Math.min(29, pry), 0, 0, Math.PI * 2); ctx.fill();
    if (pry > 5) { // highlight putih kecil: mata hidup khas kit lava
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(x + p.gazeX + prx * 0.35, y - Math.min(29, pry) * 0.38, 4.2, 5.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  if (arcK > 0.02) { // lengkung mata senang ∩ / tutup ∪
    ctx.save();
    ctx.globalAlpha = arcK;
    const lid = Math.sign(p.lidArc) || 1;
    ctx.beginPath();
    ctx.moveTo(x - 19, y);
    ctx.quadraticCurveTo(x, y + lid * 30, x + 19, y);
    ctx.stroke();
    ctx.restore();
  }
  if (p.eyeX > 0.02) {
    ctx.save(); ctx.globalAlpha = clamp01(p.eyeX);
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 11); ctx.lineTo(x + 11, y + 11);
    ctx.moveTo(x + 11, y - 11); ctx.lineTo(x - 11, y + 11);
    ctx.stroke(); ctx.restore();
  }
  if (p.eyeStar > 0.02) {
    ctx.save(); ctx.globalAlpha = clamp01(p.eyeStar);
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 8 : 19;
      const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = '#f2b705'; ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

function drawMouth(ctx, p, cx, cy) {
  const w = p.mouthW, shift = p.mouthAsym * 9;
  const leftY = cy + p.mouthAsym * 3, rightY = cy - p.mouthAsym * 7;
  const open = clamp01(p.mouthOpen);
  ctx.save();
  ctx.strokeStyle = INK; ctx.lineCap = 'round';
  // rongga mulut terbuka (grin gigi / gigi kotak / teriak / o kaget)
  const cavity = Math.max(clamp01(p.teeth), clamp01(p.mouthDark));
  if (open > 0.03 && cavity > 0.02) {
    const topY = cy - open * 16, depth = open * 46 * (p.mouthDark > 0.5 ? 1.9 : 1); // rongga teriak lebih dalam
    const path = () => {
      ctx.beginPath();
      if (p.mouthFlat > 0.5) { // kotak gigi shock
        ctx.rect(cx + shift - w, topY, w * 2, depth * 0.85);
      } else {
        // mulut D terbuka khas sampel: atas nyaris lurus, bawah
        // setengah lingkaran dalam (bukan lens segitiga)
        ctx.moveTo(cx + shift - w, leftY - open * 6);
        ctx.quadraticCurveTo(cx + shift, cy - open * 20, cx + shift + w, rightY - open * 6);
        ctx.quadraticCurveTo(cx + shift, cy + depth * 1.05, cx + shift - w, leftY - open * 6);
        ctx.closePath();
      }
    };
    if (p.mouthDark > 0.02) {
      ctx.save(); ctx.globalAlpha = clamp01(p.mouthDark);
      ctx.fillStyle = '#5e1424'; path(); ctx.fill(); // rongga mulut gelap kit asli
      if (p.mouthCurve > 0.25) { // lidah, mulut senang sampel lava
        ctx.fillStyle = '#f28aa5';
        ctx.beginPath();
        ctx.ellipse(cx + shift, cy + depth * 0.38, w * 0.52, depth * 0.15, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (p.teeth > 0.02) {
      ctx.save(); ctx.globalAlpha = clamp01(p.teeth);
      ctx.fillStyle = '#ffffff';
      if (p.mouthDark > 0.5) { // teriak: gigi atas saja, rongga gelap tetap terlihat
        ctx.beginPath(); ctx.rect(cx + shift - w * 0.92, topY, w * 1.84, depth * 0.34); ctx.fill();
      } else { path(); ctx.fill(); }
      ctx.strokeStyle = INK; ctx.lineWidth = 5; path(); ctx.stroke();
      // garis gigi: vertikal mengikuti lebar, horizontal untuk gigi kotak
      ctx.beginPath();
      for (const gx of [-0.45, 0, 0.45]) {
        ctx.moveTo(cx + shift + gx * w * 1.4, topY + 2);
        ctx.lineTo(cx + shift + gx * w * 1.4, topY + depth * 0.5);
      }
      if (p.mouthFlat > 0.5) {
        ctx.moveTo(cx + shift - w, topY + depth * 0.31);
        ctx.lineTo(cx + shift + w, topY + depth * 0.31);
      }
      ctx.stroke(); ctx.restore();
    }
  }
  // garis mulut (senyum/cemberut/lurus) memudar saat rongga terbuka penuh
  const lineK = (1 - cavity) * (1 - clamp01(p.wavy)); // garis tidak menimpa gigi/rongga
  if (lineK > 0.02) {
    ctx.save(); ctx.globalAlpha = lineK; ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(cx + shift - w, leftY);
    ctx.quadraticCurveTo(cx + shift, cy + p.mouthCurve * 46, cx + shift + w, rightY);
    ctx.stroke(); ctx.restore();
  }
  if (p.wavy > 0.02) {
    ctx.save(); ctx.globalAlpha = clamp01(p.wavy); ctx.lineWidth = 9;
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const x = cx - w + i * (2 * w / 24);
      const y = cy + Math.sin(i / 24 * Math.PI * 4) * 6;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

export function drawFaceParams(canvas, p) {
  const ctx = canvas.getContext('2d');
  const S = canvas.width;
  ctx.clearRect(0, 0, S, S);
  ctx.save();
  ctx.scale(S / 256, S / 256); // koordinat fitur tetap basis 256
  const eyeY = 256 * 0.40, eyeDX = 256 * 0.20, cx = 128;
  drawBrows(ctx, p, cx, eyeY, eyeDX);
  drawEye(ctx, p, cx - eyeDX, eyeY);
  drawEye(ctx, p, cx + eyeDX, eyeY);
  drawMouth(ctx, p, cx, 256 * 0.67);
  if (p.tear > 0.02) {
    ctx.save(); ctx.globalAlpha = clamp01(p.tear); ctx.fillStyle = '#7ec8f7';
    ctx.beginPath(); ctx.ellipse(cx - eyeDX, eyeY + 44, 11, 20 * clamp01(p.tear), 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // pipi merona khas gaya lava
  ctx.fillStyle = `rgba(244,140,140,${Math.max(0, p.blush)})`;
  ctx.beginPath(); ctx.ellipse(cx - 256 * 0.34, 256 * 0.58, 23, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 256 * 0.34, 256 * 0.58, 23, 13, 0, 0, Math.PI * 2); ctx.fill();
  if (p.bandage > 0.02) { // plester pipi hero sampel lava
    ctx.save();
    ctx.globalAlpha = clamp01(p.bandage);
    ctx.translate(cx + 72, 256 * 0.55); ctx.rotate(-0.42);
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.roundRect(-17, -6, 34, 12, 6); ctx.fill();
    ctx.fillStyle = '#e8b184'; ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }
  ctx.restore();
}

export function drawFace(canvas, expression, parts) {
  drawFaceParams(canvas, faceParams(expression, parts));
}
