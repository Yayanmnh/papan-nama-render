// camera-rig.js — rig shot kamera tulisan Mat (2026-12-26).
// Teknik dipelajari dari AustinZ21/cinematic-skills (shot-director) dan
// DisturbedMediaGroup/claude-animation-skill (camera-moves/cinematography/
// forced-perspective), dibaca saja; kode ini tulisan sendiri untuk Three.js
// vertikal 9:16 kita. Standar terkunci: ~/workspace/custom-skills/camera_shot_director/SKILL.md
//
// Pakai:
//   import { makeShotSequencer, MOVES, fovForLens } from '/camera-studio/camera-rig.js';
//   const seq = makeShotSequencer(camera, [
//     { t0:0, t1:2.5, move:'crane', size:'wide',
//       from:[10,16,30], to:[6,7,24], look:[0,3.5,3], lookTo:[-1,3.5,4], lens:35 },
//     { t0:2.5, t1:5, move:'push-in', size:'close-up',
//       from:[1,5,16], to:[0.4,4.6,11], look:[-1.6,3.8,5.2], lens:50 },
//   ]);
//   const info = seq.apply(t); // {shot, k, blur, focusDistance}
// Semua gerakan fungsi murni dari t (deterministik, bisa di-seek per frame).

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const D2R = Math.PI / 180;

// --- Easing (alokasi dari camera-moves.md, diterapkan sebagai kurva) ---
export const EASES = {
  linear: k => k,
  // S-curve kamera: masuk 15-25%, keluar 15-30%, ekor sedikit lebih panjang.
  inOutCubic: k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  outCubic: k => 1 - Math.pow(1 - k, 3),
  inCubic: k => k * k * k,
  smoothstep: k => k * k * (3 - 2 * k),
  // Whip: curam-cepat-curam ~20/60/20, kecepatan tengah tetap tinggi.
  whip: k => {
    if (k < 0.2) return 0.06 * (k / 0.2) ** 2;
    if (k > 0.8) return 1 - 0.06 * ((1 - k) / 0.2) ** 2;
    return 0.06 + 0.88 * ((k - 0.2) / 0.6);
  },
  // Settle critically damped: berhenti tanpa bounce (overshoot kamera = error operator).
  settle: k => 1 - Math.exp(-5.5 * k) * (1 + 5.5 * k),
};

// --- Bahasa lensa: mm full-frame -> FOV vertikal (sensor 24mm) ---
// Di 9:16 yang menentukan framing adalah FOV vertikal.
export const fovForLens = mm => 2 * Math.atan(12 / mm) / D2R;
export const LENSES = {
  24: { fov: fovForLens(24), rasa: 'skala/kecepatan/immersive, foreground dibesar-besarkan; bukan lensa netral' },
  35: { fov: fovForLens(35), rasa: 'lingkungan + parallax kuat, modern/energik (default wide kita)' },
  50: { fov: fovForLens(50), rasa: 'netral skala manusia, jujur (default medium/close-up)' },
  85: { fov: fovForLens(85), rasa: 'premium/tenang, latar terkompresi; orbit terasa datar' },
  100: { fov: fovForLens(100), rasa: 'detail insert/forensik' },
};

// --- Katalog gerakan: durasi & kecepatan awal (24-30fps), rasa, tugas ---
export const MOVES = {
  'push-in':      { dur: [2, 4],   ease: 'inOutCubic', lens: 50, rasa: 'intim/tegang/sadar sesuatu', tugas: 'keputusan, penemuan, emosi mengencang', speed: 'jarak menyusut 15-40% total; slow push 3-6s, subjek tumbuh 3-8% tinggi frame/dtk' },
  'pull-back':    { dur: [2, 4],   ease: 'inOutCubic', lens: 35, rasa: 'lega/sepi/kebenaran terungkap', tugas: 'akhir adegan, reveal tempat, isolasi', speed: 'sebalik push-in; akhiri dengan ruang mengelilingi subjek' },
  'orbit':        { dur: [2.5, 5], ease: 'inOutCubic', lens: 50, rasa: 'tekanan/relasi/premium', tugas: 'standoff, pelukan, hero entrance', speed: '5-15°/dtk, total 15-45°; tambah komponen vertikal 5-15°' },
  'reveal-arc':   { dur: [2, 4],   ease: 'inOutCubic', lens: 50, rasa: 'misteri jadi hero 3/4', tugas: 'perkenalan karakter/prop', speed: '15-30°/dtk, total 35-90°; selesai 6-12 frame sebelum cut' },
  'arc-push':     { dur: [2.5, 4.5], ease: 'inOutCubic', lens: 50, rasa: 'hero reveal kelas atas', tugas: 'kedatangan hero', speed: '10-25°/dtk + jarak -15-30%; push berekor lebih panjang dari orbit' },
  'crane':        { dur: [2, 4],   ease: 'inOutCubic', lens: 35, rasa: 'lega/skala/dunia terbuka', tugas: 'pembuka, penutup, dari orang ke skala tempat', speed: '0,15-0,5 tinggi-subjek/dtk; target ikut 50-80% perpindahan vertikal kamera' },
  'pedestal':     { dur: [2, 4],   ease: 'inOutCubic', lens: 35, rasa: 'kagum/skala', tugas: 'melewati penghalang, mengikuti berdiri', speed: 'lurus naik/turun, lensa tetap level (beda tilt)' },
  'tracking':     { dur: [2, 6],   ease: 'linear',     lens: 35, rasa: 'bebas/bersama/perjalanan', tugas: 'kejar, walk-and-talk, masuk ruang baru', speed: 'samakan kecepatan subjek; sebut sisi (depan/belakang/samping) + jarak' },
  'truck':        { dur: [2, 4],   ease: 'inOutCubic', lens: 35, rasa: 'kedalaman berlapis', tugas: 'jalan menyamping, reveal di balik tiang/dinding', speed: 'parallax-slide 0,1-0,35 lebar frame/dtk; wajib 3 bidang kedalaman' },
  'pan':          { dur: [2, 4],   ease: 'inOutCubic', lens: 50, rasa: 'penasaran/menunggu', tugas: 'menghubungkan dua orang, reveal samping', speed: 'berputar di tempat; tulis mulai di siapa berhenti di siapa' },
  'tilt':         { dur: [2, 4],   ease: 'inOutCubic', lens: 35, rasa: 'kagum/skala vertikal', tugas: 'sepatu ke wajah, jalan ke atap, reveal', speed: 'berputar vertikal di tempat (beda pedestal)' },
  'whip-pan':     { dur: [0.2, 0.7], ease: 'whip',     lens: 50, rasa: 'kaget/komedi/energi', tugas: 'snap ke reaksi, sembunyikan cut di blur', speed: '180-600°/dtk, total 90-180°; preset 120°/8 frame' },
  'dolly-zoom':   { dur: [2, 4],   ease: 'inOutCubic', lens: 50, rasa: 'shock/takut/ruang salah', tugas: 'sadar bahaya, fate menutup', speed: 'f/D konstan: ukuran subjek tetap, latar meregang/menekan' },
  'rack-focus':   { dur: [0.6, 3], ease: 'smoothstep', lens: 85, rasa: 'penasaran/info terlambat', tugas: 'pindah perhatian antar bidang, pengganti cut', speed: '0,6-1,5s energik, 1,5-3s mewah; tahan ujung tajam 8-12 frame' },
  'hero-hold':    { dur: [0.5, 3], ease: 'settle',     lens: 50, rasa: 'pengenalan/percaya diri', tugas: 'akhir beat, judul, punchline', speed: '~0°/dtk + creep 1,5-6%; settle tanpa bounce' },
  'handheld':     { dur: [2, 6],   ease: 'linear',     lens: 35, rasa: 'dokumenter/raw/hadir', tugas: 'argumen, kejar, kehilangan kendali', speed: 'drift napas + bob langkah terkendali, bukan shake acak' },
  'roll':         { dur: [2, 5],   ease: 'inOutCubic', lens: 50, rasa: 'vertigo/kehilangan kendali', tugas: 'mimpi, jatuh, dunia terbalik', speed: '10-20° gelisah, 90° dunia menyamping, 180° terbalik' },
  // Shock-shake (dikunci Iyan 2026-12-27): getaran cepat singkat saat kaget/
  // benturan lalu reda. Boleh berdiri sendiri sebagai shot reaksi, boleh jadi
  // modifier `shock:{...}` di gerakan lain (mis. push-in ke wajah). Parameter
  // terukur di SHOCK_SHAKE di bawah; hemat, beat kunci saja.
  'shock-shake':  { dur: [0.5, 2], ease: 'linear',    lens: 50, rasa: 'shok/kaget/benturan', tugas: 'reaksi kaget, benturan, ledakan kecil, gluduk', speed: 'getar 0,3-0,7s lalu reda (decay); amp maks 4% tinggi frame' },
  // --- Pengembangan 2026-12-30 (Iyan: "kembangkan shot kamera") ---
  'push-in-ecu':  { dur: [1.2, 2.5], ease: 'outCubic', lens: 85, rasa: 'sadar/panik/keputusan final', tugas: 'reaksi wajah beat kunci, kata pemicu', speed: 'jarak -45-65%, wajah akhir 55-75% tinggi frame + margin; berhenti sebelum tembus' },
  'pull-back-reveal': { dur: [2.5, 4.5], ease: 'inOutCubic', lens: 35, rasa: 'kebenaran lebih besar dari dugaan', tugas: 'reveal tempat/kerumunan/akibat', speed: 'jarak +60-120%, aim naik ke geografi; subjek tetap terbaca di akhir' },
  'over-shoulder': { dur: [2, 4], ease: 'settle', lens: 50, rasa: 'dialog/relasi/tegang sopan', tugas: 'dua orang bicara, reaksi lawan', speed: 'bahu foreground maks seperempat frame tepi; creep 3-6%; wajah lawan utuh' },
  'pov':          { dur: [1.5, 4], ease: 'linear', lens: 35, rasa: 'hadir di mata tokoh', tugas: 'melihat petunjuk/ancaman seperti tokoh', speed: 'mata tokoh + bob langkah kecil; badan hero tidak tampil penuh' },
  'low-angle':    { dur: [2, 3.5], ease: 'inOutCubic', lens: 35, rasa: 'heroik/mengancam/berkuasa', tugas: 'tokoh menang, raksasa, plang/bangunan', speed: 'kamera di bawah pinggang menengadah 15-30°; langit jadi latar' },
  'high-angle':   { dur: [2, 3.5], ease: 'inOutCubic', lens: 35, rasa: 'kecil/terjebak/geografi jelas', tugas: 'kerumunan, denah gang, tokoh kalah', speed: 'kamera di atas kepala menunduk 20-45°; lantai jadi peta' },
  'side-tracking': { dur: [2, 5], ease: 'linear', lens: 50, rasa: 'perjalanan/paralel/kejar samping', tugas: 'jalan/lari menyamping, lapak lewat berurutan', speed: 'sejajar subjek, arah layar tetap; foreground melesat, latar lambat' },
  'rack-focus-haze': { dur: [1, 2.5], ease: 'smoothstep', lens: 85, rasa: 'info pindah bidang, asap membuka', tugas: 'dari wajah ke plang/orang jauh tanpa cut', speed: 'fokus + blur asap pindah bidang; tahan ujung tajam 8-12 frame' },
  'dutch-angle':  { dur: [1.5, 3], ease: 'settle', lens: 50, rasa: 'salah/gelisah/komedi miring', tugas: 'dunia tidak beres, mabuk, ancaman miring', speed: 'roll tahan 6-14°, bukan berputar terus (beda roll)' },
  'insert-detail': { dur: [1, 2], ease: 'outCubic', lens: 100, rasa: 'petunjuk penting', tugas: 'tangan, harga, kunci, roda, surat', speed: 'push kecil ke detail; objek utuh + margin, tidak kepotong' },
};

// Framing preset vertikal: ukuran + sudut + lensa + margin aman.
export const FRAMINGS = {
  'extreme-wide': { size:'extreme-wide', lens:35, subjectFrac:[0.15,0.35], rasa:'geografi/skala tempat' },
  'wide':         { size:'wide', lens:35, subjectFrac:[0.4,0.65], rasa:'orang vs bangunan terbaca' },
  'medium':       { size:'medium', lens:50, subjectFrac:[0.55,0.8], rasa:'aksi + ekspresi' },
  'close-up':     { size:'close-up', lens:50, subjectFrac:[0.35,0.6], rasa:'wajah reaksi utuh + margin' },
  'extreme-close-up': { size:'extreme-close-up', lens:85, subjectFrac:[0.55,0.75], rasa:'beat kunci saja, margin wajib' },
  'over-shoulder':{ size:'over-shoulder', lens:50, subjectFrac:[0.35,0.6], rasa:'bahu tepi maks 1/4 frame' },
  'pov':          { size:'pov', lens:35, subjectFrac:[0,0], rasa:'mata tokoh, badan hero absen' },
  'low-angle':    { size:'low-angle', lens:35, subjectFrac:[0.5,0.85], rasa:'heroik/mengancam' },
  'high-angle':   { size:'high-angle', lens:35, subjectFrac:[0.3,0.6], rasa:'kecil/geografi' },
};

// Cheat emosi -> shot pertama yang dicoba (bukan hukum; tugas beat menang).
export const EMOTION_SHOTS = {
  kaget:['whip-pan','push-in-ecu','shock-shake'], panik:['push-in-ecu','handheld','dutch-angle'],
  takut:['dolly-zoom','low-angle','slow push-in'], sedih:['pull-back-reveal','high-angle','hero-hold'],
  senang:['orbit','crane','side-tracking'], penasaran:['rack-focus-haze','pan','pov'],
  tegang:['over-shoulder','orbit','push-in'], lega:['pull-back-reveal','crane'],
  berkuasa:['low-angle','hero-hold'], kalah:['high-angle','pull-back'],
  dialog:['over-shoulder','close-up'], perjalanan:['side-tracking','tracking','truck'],
  reveal:['pull-back-reveal','crane','reveal-arc'], petunjuk:['insert-detail','rack-focus-haze','pov'],
};

// Parameter shock-shake terkunci (2026-12-27). Amplitudo dinyatakan sebagai
// fraksi tinggi frame di jarak subjek, jadi rasa getar sama di wide maupun
// close-up dan wajah/subtitle tetap terbaca. Frekuensi dibatasi <=12Hz supaya
// tidak aliasing di 24fps. Semua deterministik fungsi murni t + seed.
export const SHOCK_SHAKE = {
  dur: 0.45,        // detik getaran sampai reda (kisaran sehat 0,3-0,7)
  amp: 0.025,       // fraksi tinggi frame (2,5%); batas keras 0,04 (4%)
  freq: 10,         // Hz (kisaran 8-12; di atas 12 aliasing di 24fps)
  zoom: 0.12,       // punch zoom-in mendadak: FOV menyusut 12% (maks 0,20)
  rollDeg: 1.0,     // goyang roll maks derajat (maks 2)
  attack: 0.07,     // detik zoom punch masuk (mendadak tapi tidak 1 frame)
};

// Noise deterministik untuk handheld (fungsi murni dari t + seed).
const noise1 = (t, seed) =>
  Math.sin(t * 2.1 + seed * 12.9) * 0.55 + Math.sin(t * 3.7 + seed * 78.2) * 0.3 + Math.sin(t * 7.3 + seed * 37.7) * 0.15;

// Shock-shake: getaran deterministik berdecay + punch zoom opsional.
// cfg: {at (detik absolut t pemicu), dur, amp, freq, zoom, zoomHold, rollDeg, seed}
// Mengembalikan pose teradjust + intensitas sesaat (0..1) untuk QA.
// Envelope exp(-3*tau/dur): puncak di pemicu, ~5% tersisa di akhir durasi,
// persis 0 di luar jendela. Zoom punch: masuk dalam `attack`, tahan, lalu
// lepas halus sebelum durasi habis (zoomHold=true: tetap zoom sesudahnya).
export function applyShockShake(cfg, t, pos, aim, fov, roll) {
  const dur = clamp(cfg.dur ?? SHOCK_SHAKE.dur, 0.15, 1.2);
  const tau = t - (cfg.at ?? 0);
  if (tau < 0 || tau > dur) {
    // Di luar jendela getar; zoomHold tetap menahan punch sesudah pemicu.
    if (cfg.zoomHold && tau > dur) {
      const z = clamp(cfg.zoom ?? SHOCK_SHAKE.zoom, 0, 0.2);
      return { pos, aim, fov: fov * (1 - z), roll, shock: 0 };
    }
    return { pos, aim, fov, roll, shock: 0 };
  }
  const amp = clamp(cfg.amp ?? SHOCK_SHAKE.amp, 0, 0.04);
  const freq = clamp(cfg.freq ?? SHOCK_SHAKE.freq, 4, 12);
  const seed = cfg.seed ?? 7;
  const env = Math.exp(-3 * tau / dur);
  // Tinggi frame di jarak subjek -> amplitudo dunia yang setara fraksi frame.
  const dist = Math.hypot(pos[0] - aim[0], pos[1] - aim[1], pos[2] - aim[2]);
  const frameH = 2 * dist * Math.tan((fov * D2R) / 2);
  const a = amp * frameH * env;
  const w = 2 * Math.PI * freq;
  const ox = Math.sin(w * tau + seed * 12.9) * a;
  const oy = Math.sin(w * 0.83 * tau + seed * 78.2) * a * 0.8;
  // Aim bergeser penuh, posisi ikut 30% (parallax kecil, bukan cuma pan).
  const nAim = [aim[0] + ox, aim[1] + oy, aim[2]];
  const nPos = [pos[0] + ox * 0.3, pos[1] + oy * 0.3, pos[2]];
  const rollAmp = clamp(cfg.rollDeg ?? SHOCK_SHAKE.rollDeg, 0, 2);
  const nRoll = roll + Math.sin(w * 0.91 * tau + seed * 37.7) * rollAmp * env;
  // Punch zoom-in mendadak ke wajah: attack cepat, lepas halus di ekor.
  const zoom = clamp(cfg.zoom ?? SHOCK_SHAKE.zoom, 0, 0.2);
  const attack = clamp(tau / SHOCK_SHAKE.attack, 0, 1);
  const release = cfg.zoomHold ? 1 : 1 - clamp((tau - dur * 0.55) / (dur * 0.45), 0, 1) ** 2;
  const punch = attack * attack * (3 - 2 * attack) * release;
  return { pos: nPos, aim: nAim, fov: fov * (1 - zoom * punch), roll: nRoll, shock: env };
}

// Hitung pose kamera satu shot pada progress k (0..1 mentah, belum easing).
// spec: {move, from, to, look, lookTo, lens, fov, ease, arcDeg, height, rollDeg,
//        shake, subjectAt(t)->[x,y,z], offset, focusFrom, focusTo, holdFrac,
//        shock:{at,dur,amp,freq,zoom,zoomHold,rollDeg,seed} | shock:true}
export function shotPose(spec, kRaw, t) {
  const meta = MOVES[spec.move] || {};
  const ease = EASES[spec.ease || meta.ease || 'inOutCubic'];
  // Gerakan selesai sebelum cut (holdFrac terakhir = settle/hold), pelajaran:
  // gerakan yang masih jalan di frame cut terbaca error edit.
  const hold = spec.holdFrac ?? (spec.move === 'whip-pan' ? 0 : 0.12);
  const k = ease(clamp(kRaw / (1 - hold), 0, 1));
  const from = spec.from, to = spec.to || spec.from;
  const look = spec.look, lookTo = spec.lookTo || spec.look;
  let pos = lerp3(from, to, k);
  let aim = lerp3(look, lookTo, k);
  let fov = spec.fov ?? fovForLens(spec.lens ?? meta.lens ?? 42);
  let roll = 0, blur = 0, focusDistance = null, haze = 0;

  switch (spec.move) {
    case 'orbit': case 'reveal-arc': case 'arc-push': {
      // Ease parameter jalur (sudut), bukan XYZ terpisah (itu bikin wobble).
      const c = aim, r0 = Math.hypot(from[0] - c[0], from[2] - c[2]);
      const r1 = spec.move === 'arc-push' ? r0 * (1 - (spec.pushFrac ?? 0.22)) : (spec.radius ?? r0);
      const a0 = Math.atan2(from[0] - c[0], from[2] - c[2]);
      const arc = (spec.arcDeg ?? 40) * D2R * (spec.dir === 'ccw' ? -1 : 1);
      const a = a0 + arc * k, r = lerp(r0, r1, k);
      const vert = Math.sin(k * Math.PI) * (spec.rise ?? r0 * 0.12); // komponen vertikal 5-15°
      pos = [c[0] + Math.sin(a) * r, lerp(from[1], to[1], k) + vert, c[2] + Math.cos(a) * r];
      break;
    }
    case 'crane': {
      // Busur: tinggi+ jarak+ sudut berubah bersama; aim ikut 50-80% vertikal.
      const lift = Math.sin(k * Math.PI * 0.5);
      pos = [lerp(from[0], to[0], k), lerp(from[1], to[1], lift), lerp(from[2], to[2], k)];
      const follow = spec.aimFollow ?? 0.65;
      aim = [aim[0], look[1] + (pos[1] - from[1]) * follow * 0.35 + (lookTo[1] - look[1]) * k, aim[2]];
      break;
    }
    case 'tracking': case 'handheld': {
      if (spec.subjectAt) {
        const s = spec.subjectAt(t), off = spec.offset || [0, 1.5, 12];
        pos = [s[0] + off[0], s[1] + off[1], s[2] + off[2]];
        aim = [s[0] + (spec.aimLead?.[0] ?? 0), s[1] + (spec.aimLead?.[1] ?? 3.4), s[2] + (spec.aimLead?.[2] ?? 0)];
      }
      if (spec.move === 'handheld' || spec.shake) {
        const amp = spec.shake ?? 0.06, seed = spec.seed ?? 1;
        pos = [pos[0] + noise1(t, seed) * amp, pos[1] + noise1(t, seed + 5) * amp * 0.7 + Math.abs(Math.sin(t * 5.2)) * amp * 0.5, pos[2]];
        aim = [aim[0] + noise1(t, seed + 9) * amp * 1.6, aim[1] + noise1(t, seed + 13) * amp, aim[2]];
      }
      break;
    }
    case 'whip-pan': {
      // Berputar di tempat dari aim awal ke aim akhir; blur puncak di tengah.
      pos = from.slice();
      const yaw0 = Math.atan2(look[0] - from[0], look[2] - from[2]);
      const yaw1 = Math.atan2(lookTo[0] - from[0], lookTo[2] - from[2]);
      let dy = yaw1 - yaw0;
      while (dy > Math.PI) dy -= 2 * Math.PI;
      while (dy < -Math.PI) dy += 2 * Math.PI;
      const yaw = yaw0 + dy * k, dist = Math.hypot(look[0] - from[0], look[2] - from[2]);
      aim = [from[0] + Math.sin(yaw) * dist, lerp(look[1], lookTo[1], k), from[2] + Math.cos(yaw) * dist];
      blur = Math.sin(clamp(kRaw, 0, 1) * Math.PI); // 0 di ujung, 1 di tengah
      break;
    }
    case 'dolly-zoom': {
      // f/D konstan: kamera menjauh + lensa memanjang (atau sebaliknya),
      // ukuran subjek tetap, latar menekan/meregang.
      const d0 = Math.hypot(from[0] - look[0], from[1] - look[1], from[2] - look[2]);
      const d1 = Math.hypot(to[0] - look[0], to[1] - look[1], to[2] - look[2]);
      const d = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
      const f0 = spec.lens ?? 35;
      fov = fovForLens(f0 * (d / d0)); // f2 = f1 * D2/D1
      aim = look.slice();
      break;
    }
    case 'rack-focus': {
      pos = from.slice(); aim = look.slice();
      const fA = spec.focusFrom, fB = spec.focusTo;
      if (fA && fB) {
        const fp = lerp3(fA, fB, k);
        focusDistance = Math.hypot(fp[0] - pos[0], fp[1] - pos[1], fp[2] - pos[2]);
      }
      break;
    }
    case 'hero-hold': {
      // Creep sangat pelan (1,5-6% jarak) supaya frame tetap hidup tanpa
      // melanggar aturan Iyan "kamera jangan diam"; settle tanpa bounce.
      const creep = spec.creep ?? 0.04;
      pos = lerp3(from, [lerp(from[0], look[0], creep), from[1], lerp(from[2], look[2], creep)], k);
      break;
    }
    case 'roll': {
      roll = (spec.rollDeg ?? 15) * k;
      break;
    }
    case 'dutch-angle': { roll = (spec.rollDeg ?? 10) * k; break; }
    case 'push-in-ecu': case 'insert-detail': {
      // Push keras tapi berhenti di margin aman; lensa menyempit sedikit.
      const f0 = fovForLens(spec.lensFrom ?? 50), f1 = fovForLens(spec.lens ?? meta.lens ?? 85);
      fov = lerp(f0, f1, k); break;
    }
    case 'pull-back-reveal': {
      // Mundur + aim naik: geografi terbuka, subjek tidak hilang.
      aim = [aim[0], aim[1] + Math.sin(k * Math.PI * 0.5) * (spec.rise ?? 1.2), aim[2]];
      break;
    }
    case 'over-shoulder': {
      // Kamera di belakang bahu foreground (tepi frame), aim wajah lawan.
      if (spec.shoulderAt) {
        const sh = spec.shoulderAt(t), off = spec.offset || [2.2, 4.6, 7.5];
        const creep = 1 - 0.05 * k;
        pos = [sh[0] + off[0] * creep, sh[1] + off[1], sh[2] + off[2] * creep];
      }
      break;
    }
    case 'pov': {
      // Mata tokoh: posisi = mata, aim = arah pandang; bob langkah deterministik.
      if (spec.subjectAt) {
        const s = spec.subjectAt(t), eye = spec.eye || [0, 4.6, 0.6];
        const bob = Math.abs(Math.sin(t * (spec.stepHz ?? 2.2) * Math.PI)) * (spec.bob ?? 0.07);
        pos = [s[0] + eye[0], s[1] + eye[1] + bob, s[2] + eye[2]];
        const lookDir = spec.lookDir || [0, -0.4, -10];
        aim = [pos[0] + lookDir[0], pos[1] + lookDir[1], pos[2] + lookDir[2]];
      }
      break;
    }
    case 'side-tracking': {
      // Sejajar subjek menyamping: arah layar tetap, lapak/foreground parallax.
      if (spec.subjectAt) {
        const s = spec.subjectAt(t), off = spec.offset || [0, 3.2, 16];
        pos = [s[0] + off[0], s[1] + off[1], s[2] + off[2]];
        aim = [s[0] + (spec.aimLead?.[0] ?? 0), s[1] + (spec.aimLead?.[1] ?? 3.2), s[2]];
      }
      break;
    }
    case 'rack-focus-haze': {
      pos = from.slice(); aim = lerp3(look, lookTo, k);
      const fA = spec.focusFrom || look, fB = spec.focusTo || lookTo;
      const fp = lerp3(fA, fB, k);
      focusDistance = Math.hypot(fp[0]-pos[0], fp[1]-pos[1], fp[2]-pos[2]);
      haze = Math.sin(k * Math.PI); // asap/blur puncak saat fokus berpindah
      blur = haze * 0.6;
      break;
    }
    case 'low-angle': case 'high-angle': break; // lerp pos+aim; sudut dari from/to
    default: break; // push-in/pull-back/truck/pedestal/pan/tilt: lerp pos+aim
  }
  // Shock-shake: gerakan sendiri (pemicu di awal shot) atau modifier
  // `shock:{at,...}` / `shock:true` menempel di gerakan utama shot ini.
  let shock = 0;
  if (spec.move === 'shock-shake' || spec.shock) {
    const cfg = (spec.shock && typeof spec.shock === 'object') ? spec.shock : {};
    const at = cfg.at ?? spec.shockAt ?? spec.t0 ?? 0;
    ({ pos, aim, fov, roll, shock } = applyShockShake({ ...cfg, at }, t, pos, aim, fov, roll));
  }
  return { pos, aim, fov, roll, blur, focusDistance, haze, k, shock };
}

// Sequencer: daftar shot {t0,t1,...} -> apply(t) memasang kamera.
export function makeShotSequencer(camera, shots) {
  const sorted = [...shots].sort((a, b) => a.t0 - b.t0);
  return {
    shots: sorted,
    apply(t) {
      const spec = sorted.find(s => t >= s.t0 && t < s.t1) || sorted[sorted.length - 1];
      const kRaw = clamp((t - spec.t0) / (spec.t1 - spec.t0), 0, 1);
      const p = shotPose(spec, kRaw, t);
      camera.position.set(p.pos[0], p.pos[1], p.pos[2]);
      camera.fov = p.fov;
      camera.updateProjectionMatrix();
      camera.lookAt(p.aim[0], p.aim[1], p.aim[2]);
      if (p.roll) camera.rotateZ(p.roll * D2R);
      return { shot: spec, ...p };
    },
  };
}

// QA shot list sebelum render (checklist kegagalan, versi kode).
export function validateShotList(shots, opts = {}) {
  const warn = [];
  const minDist = opts.minDist ?? 7; // kamera tidak terlalu dekat (aturan Iyan)
  shots.forEach((s, i) => {
    const dur = s.t1 - s.t0, meta = MOVES[s.move];
    if (!meta) warn.push(`shot ${i + 1}: gerakan '${s.move}' tidak dikenal`);
    else if (dur < meta.dur[0] * 0.6 || dur > meta.dur[1] * 1.8)
      warn.push(`shot ${i + 1} ${s.move}: durasi ${dur.toFixed(1)}s di luar kisaran sehat ${meta.dur[0]}-${meta.dur[1]}s`);
    if (s.subjectAt && s.offset) {
      const d = Math.hypot(s.offset[0], s.offset[2]);
      if (d < minDist) warn.push(`shot ${i + 1}: offset tracking terlalu dekat (${d.toFixed(1)} < ${minDist})`);
    } else if (s.from && s.look) {
      const d = Math.hypot(s.from[0] - s.look[0], s.from[2] - s.look[2]);
      if (d < minDist && s.size !== 'extreme-close-up')
        warn.push(`shot ${i + 1}: kamera terlalu dekat (${d.toFixed(1)} < ${minDist}), framing sesak`);
    }
    // Shock-shake: parameter di luar batas = wajah/subtitle tidak terbaca;
    // terlalu sering = efeknya mati. Hemat, beat kunci saja (maks ~3/film).
    const shockCfg = (s.shock && typeof s.shock === 'object') ? s.shock : null;
    if (s.move === 'shock-shake' || s.shock) {
      const c = shockCfg || {};
      if ((c.amp ?? SHOCK_SHAKE.amp) > 0.04) warn.push(`shot ${i + 1}: shock amp ${c.amp} > 0,04 tinggi frame, wajah/subtitle tidak terbaca`);
      const sd = c.dur ?? SHOCK_SHAKE.dur;
      if (sd < 0.2 || sd > 0.8) warn.push(`shot ${i + 1}: shock dur ${sd}s di luar 0,2-0,8s (getar harus singkat lalu reda)`);
      const sf = c.freq ?? SHOCK_SHAKE.freq;
      if (sf > 12) warn.push(`shot ${i + 1}: shock freq ${sf}Hz > 12Hz, aliasing di 24fps`);
      if ((c.zoom ?? SHOCK_SHAKE.zoom) > 0.2) warn.push(`shot ${i + 1}: shock zoom ${c.zoom} > 0,20, punch terlalu kasar`);
    }
    const prev = shots[i - 1];
    if (prev) {
      if (prev.size === 'medium' && s.size === 'medium' && prev.move === s.move)
        warn.push(`shot ${i}->${i + 1}: dua medium mirip berurutan (aturan terkunci)`);
      if (prev.dir && s.dir && prev.dir !== s.dir && s.move !== 'whip-pan')
        warn.push(`shot ${i}->${i + 1}: arah layar berbalik ${prev.dir}->${s.dir} tanpa penutup (180° rule)`);
    }
  });
  // Anti-tembus: jalur kamera (from->to) tidak boleh menembus volume badan
  // opts.bodies = [[x,y,z,r],...]; jarak jalur ke pusat badan < r+margin = gagal.
  if (opts.bodies?.length) shots.forEach((s, i) => {
    if (!s.from || !s.to) return;
    for (const b of opts.bodies) {
      const [bx, by, bz, br = 1.1] = b;
      let best = 1e9;
      for (let j = 0; j <= 20; j++) {
        const p = lerp3(s.from, s.to, j / 20);
        best = Math.min(best, Math.hypot(p[0]-bx, p[1]-by, p[2]-bz));
      }
      if (best < br + 0.6) warn.push(`shot ${i + 1} ${s.move}: jalur kamera tembus/terlalu dekat badan (jarak ${best.toFixed(1)} < ${(br+0.6).toFixed(1)})`);
    }
  });
  shots.forEach((s, i) => {
    if (s.move === 'over-shoulder' && (s.foregroundFrac ?? 0.2) > 0.25)
      warn.push(`shot ${i + 1}: bahu foreground ${(s.foregroundFrac*100)|0}% frame > 25%, menutup subjek`);
    if (s.move === 'pov' && s.heroVisible)
      warn.push(`shot ${i + 1}: POV tapi badan hero kelihatan penuh, bukan POV`);
    if ((s.move === 'push-in-ecu' || s.size === 'extreme-close-up') && s.to && s.look) {
      const d = Math.hypot(s.to[0]-s.look[0], s.to[1]-s.look[1], s.to[2]-s.look[2]);
      if (d < 4.5) warn.push(`shot ${i + 1}: ECU akhir terlalu dekat (${d.toFixed(1)} < 4.5), wajah kepotong/tembus`);
    }
  });
  const nShock = shots.filter(s => s.move === 'shock-shake' || s.shock).length;
  if (nShock > 3) warn.push(`${nShock} shock-shake dalam satu film: terlalu sering, efek shoknya mati (hemat, beat kunci saja, maks ~3)`);
  return warn;
}
