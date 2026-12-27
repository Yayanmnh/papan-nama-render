// story.js "Semua Bisa Terbang, Kecuali Mbut" Versi A misteri. VO 119,628 dtk disetujui Iyan.
// Storyboard tahap 3: pose puncak + kamera akhir tiap shot. Warga montase kembali urutan sama
// (Bu Rum, Pak RT, anak-anak) di 30A. Subtitle final: karaoke satu kata (subs.txt, 328 kata),
// ditulis manual ke web/subs.json sebelum render pertama.
import { clamp, lerp, sin, abs, q, E, kick, cam, K, m, A, Bk, JL, TX, bunga, potret, film } from './director.js';
import { PAGI, SIANG, SORE, MAGHRIB } from './lighting.js';

export const TOTAL = 3664;
const ST = [["1A",0], ["1B",66], ["2A",101], ["3A",190], ["4A",316], ["5A",430], ["5B",470], ["6A",524], ["7A",632], ["7B",665], ["8A",739], ["9A",832], ["9B",868], ["10A",950], ["11A",1061], ["11B",1122], ["12A",1190], ["12B",1255], ["13A",1318], ["14A",1415], ["15A",1546], ["15B",1624], ["16A",1676], ["17A",1786], ["18A",1895], ["18B",1950], ["19A",2033], ["20A",2138], ["21A",2267], ["21B",2325], ["22A",2381], ["22B",2451], ["23A",2513], ["24A",2615], ["25A",2750], ["25B",2798], ["26A",2878], ["26B",2912], ["27A",2998], ["27B",3060], ["28A",3123], ["28B",3180], ["29A",3232], ["29B",3280], ["30A",3351], ["30B",3404], ["31A",3476], ["31B",3529]];
const TR = { '10A':['Z'], '27B':['Z'], '31B':['Z'] };

const MBUT = { cloth:'#f7f4ea', bx:'lorengMP', pant:'#23202e', mid:'celanaHitam', skin:'#d99a6c', hat:'none', h1:'peci', hb:'peci', shoe:'#17131f', seed:3 };
const BURUM = { cloth:'#e0912f', pant:'#4a4460', skin:'#c98a5e', hat:'hijab', scarf:'#2f8f86', apron:'#f4efe2', shoe:'#2b2140', seed:5 };
const PAKRT = { cloth:'#3f6fb8', pant:'#4a4460', skin:'#c98a5e', hat:'cap', cap:'#2f4a6e', stache:'#3a2c22', shoe:'#2b2140', seed:11 };
const ANAK1 = { cloth:'#e85d75', pant:'#3b3f5e', skin:'#e2a878', hat:'hair', hair:'#2a2230', seed:21 };
const ANAK2 = { cloth:'#3f9e6e', pant:'#3b3f5e', skin:'#d99a6c', hat:'cap', cap:'#c9342c', seed:22 };
const ANAK3 = { cloth:'#f2b23a', pant:'#4a4460', skin:'#e8b488', hat:'bun', hair:'#2a2230', seed:23 };
const WARGA = [
  { cloth:'#7a4a9e', pant:'#4a4460', skin:'#e2a878', hat:'hijab', scarf:'#c94f6d', seed:8 },
  { cloth:'#ef7f5a', pant:'#4a4460', hat:'hair', hair:'#5a3b2a', skin:'#e2a878', seed:7 },
  { cloth:'#6f8fe0', pant:'#3b3f5e', hat:'hair', hair:'#2a2230', skin:'#d99a6c', specs:1, seed:4 },
  { cloth:'#3f9e6e', pant:'#4a4460', skin:'#d8a078', hat:'hijab', scarf:'#e8b04a', seed:9 },
  { cloth:'#c94f3d', pant:'#3b3f5e', hat:'cap', cap:'#7a2a1c', skin:'#c98a5e', seed:12 },
  { cloth:'#8a6fc9', pant:'#4a4460', hat:'bun', hair:'#2a2230', skin:'#e8b488', seed:6 },
  { cloth:'#2f9f8f', pant:'#4a5578', hat:'hair', hair:'#2a2230', skin:'#d99a6c', seed:13 },
];
/** Terbang: bob pelan + tangan mengepak (pose puncak storyboard). */
const T = (s, spec, x, y, z, expr = 'ramah', o = {}) =>
  m({ ...spec, expr, L:'up', R:'up', lean:q(7), ...o }, [x, y + 0.09 * sin(s * 2.6 + x * 2 + z), z]);
/** Di tanah. */
const G = (spec, x, z, expr = 'bingung', o = {}) => m({ ...spec, expr, L:'down', R:'down', ...o }, [x, 0, z]);
const kc = (p, s = 0.36, o = {}) => A('kucingS', o, p, { s });
/** Shot storyboard: kamera bergerak pelan dari camA ke camB, target tetap. */
const S = (s, t0, t1, camA, camB, tgt, fov, light, world, act) => ({
  cam: K(s, [[t0, cam(camA, tgt, fov, 0)], [t1, cam(camB, tgt, fov - 1, 0), 'lin']]),
  foc: tgt, ap: 0.0013, sh: [tgt[0], 0, tgt[2]], light, world: { p: world }, act });

const RUMAH = { tangga:{p:[0.1,0,-11.6],r:[0,0.1,0]} };
const TANGGA = { tangga:{p:[0.1,0,-11.6],r:[0,0.1,0]} };
const WARUNG = { gerobak:{p:[1.9,0,-14.2],r:[0,-0.5,0]}, papanGerobak:{p:[1.72,0.76,-13.82],r:[0,-0.5,0]}, papanWarung:{p:[-1.15,0,-14.6],r:[0,0.15,0]}, bangku:{p:[-0.7,0,-12.7],r:[0,0.5,0]} };
const WARUNG2 = { gerobak:{p:[2.2,0,-23.5],r:[0,-0.5,0]}, papanWarung:{p:[0.4,0,-24.4],r:[0,0.12,0]} };
const MENARA = { menara:{p:[0,0,-25]} };
const PAPAN_UMUM = { papanUmum:{p:[0,0,-20.5],r:[0,0.06,0]} };
const MUSH = { musholla:{p:[-2.2,0,-24.5],r:[0,0.35,0]} };
const MANGGA = { pohonMangga:{p:[1.9,0,-23.5]} };
const JEMURAN = { jemuran:{p:[-0.4,1.55,-17.5],r:[0,0.25,0]} };
const AWAN = { awan:{p:[0,5.8,-26]} };
const LAPANGAN = { bangku:{p:[-1.9,0,-16.8],r:[0,0.5,0]} };
const SAYAP = { sayapKardus:{p:[0.1,1.12,-11.8],r:[0,0,0]} };
const SAYAP2 = { sayapKardus:{p:[0.1,1.5,-12.45],r:[0,0,0.08]} };
const SAYAP3 = { sayapKardus:{p:[0.45,1.35,-13.85],r:[0,0.3,0.35]} };
const BALON = { balon:{p:[0.1,0.75,-14.8]} };
const BALON2 = { balon:{p:[0.1,2.6,-14.8]} };
const KETAPEL = { ketapel:{p:[0.15,0,-23.2],r:[0,0.1,0]} };
const KASUR = { kasurTumpuk:{p:[0.1,0,-21.5],r:[0,0.08,0]} };
const RUMAH_LAYANG = { rumahMelayang:{p:[0,3.1,-17]} };
const TANAH_NAIK = { tanahNaik:{p:[0.1,-0.02,-13.5]} };
const GELOMBANG = { gelombang:{p:[0.1,0,-10.5]} };

const N = {
 // 1A 0.00-2.21 Wide kota pagi: Bu Rum, Pak RT, anak-anak terbang di atas jalan; Mbut kecil di tanah menatap ke atas.
 '1A': (f,l,s) => S(s,0.00,2.21,[-2.6,3.4,-2],[-2.3,2.9,-3.2],[0.2,1.6,-13],50,PAGI,{...WARUNG,...MENARA},[T(s,BURUM,-1.1,2.6,-13,'ramah'),T(s,PAKRT,1.3,3.1,-15,'ramah'),T(s,ANAK1,0.2,3.6,-17,'ramah'),G(MBUT,0.15,-10,'melongo',{nd:-16,L:'down',R:'up'})]),
 // 1B 2.21-3.37 Close Mbut di tanah, warga terbang blur di atas belakang; ekspresi melongo besar di kata Mbut.
 '1B': (f,l,s) => S(s,2.21,3.37,[1.25,1.5,-5.6],[1.12,1.46,-6.1],[0.1,1.18,-8.6],41,PAGI,{...RUMAH},[G(MBUT,0.1,-8.6,'melongo',{nd:-14,L:'down',R:'down'}),T(s,WARGA[0],-1.2,2.4,-12,'ramah'),T(s,WARGA[1],1.4,2.9,-13,'ramah')]),
 // 2A 3.37-6.34 Bu Rum terbang ke pasar membawa nampan gorengan mengepul, papan WARUNG BU RUM terbaca di bawah.
 '2A': (f,l,s) => S(s,3.37,6.34,[2.7,2.9,-8],[2.5,2.8,-9.2],[-0.2,2.2,-13.5],46,PAGI,{...WARUNG},[T(s,BURUM,0.25,2.8,-13.2,'ramah',{L:'reach',R:'reach'}),G(MBUT,0.9,-10.5,'kepo',{nd:-12})]),
 // 3A 6.34-10.52 Pak RT terbang memeriksa atap dan jemuran tetangga dari atas, menunjuk genteng.
 '3A': (f,l,s) => S(s,6.34,10.52,[-2.8,3.6,-10],[-2.5,3.4,-11.2],[0.4,2.6,-16],48,PAGI,{...RUMAH,...JEMURAN},[T(s,PAKRT,0.5,2.7,-15.5,'kepo',{R:'tunjukBawah'}),T(s,WARGA[2],-1.4,2.2,-17,'ramah')]),
 // 4A 10.52-14.33 Anak-anak berangkat sekolah lewat awan, tas melayang seperti layang-layang di belakang mereka.
 '4A': (f,l,s) => S(s,10.52,14.33,[2.6,3.2,-12],[2.4,3.5,-13.4],[-0.2,3.2,-18],48,PAGI,{...AWAN},[T(s,ANAK1,-1.1,3.2,-17.5,'ramah'),T(s,ANAK2,0.1,3.7,-18.5,'ramah'),T(s,ANAK3,1.1,3.0,-16.5,'ramah')]),
 // 5A 14.33-15.68 Kucing Bu Rum tidur di puncak menara, lalu bangun.
 '5A': (f,l,s) => S(s,14.33,15.68,[1.7,4.7,-20.5],[1.6,4.65,-21.2],[0,4.1,-25],44,PAGI,{...MENARA},[kc([0.15,4.62,-25.1],0.46,{mata:'lid'}),T(s,WARGA[3],-1.6,3.0,-24,'ramah')]),
 // 5B 15.68-17.47 Kucing terbang pulang dari menara, kaki mengepak pelan.
 '5B': (f,l,s) => S(s,15.68,17.47,[-2.5,3.4,-15],[-2.3,3.1,-16.4],[0.2,2.6,-20],46,PAGI,{...MENARA,...WARUNG},[kc([0.1,2.7,-19.5],0.42,{mata:'happy',senyum:1}),G(MBUT,0.8,-11,'melongo',{nd:-14,R:'tunjukBawah'})]),
 // 6A 17.47-21.05 Close Mbut: tujuh belas tahun, nol kali terbang. Warga melintas di atas, Mbut tetap di tanah.
 '6A': (f,l,s) => S(s,17.47,21.05,[1.3,1.52,-5.8],[1.18,1.48,-6.3],[0.05,1.18,-8.8],41,SIANG,{...RUMAH},[G(MBUT,0.05,-8.8,'kalah',{nd:6,L:'down',R:'down'}),T(s,WARGA[4],-1.3,2.6,-12,'ramah'),T(s,WARGA[5],1.5,3.0,-13,'ramah')]),
 // 7A 21.05-22.18 Mbut melompat dari tangga rumah, tangan mengepak, peci miring.
 '7A': (f,l,s) => S(s,21.05,22.18,[2.6,1.7,-6],[2.45,1.8,-7.1],[0.2,1.1,-10.5],46,PAGI,{...RUMAH,...TANGGA},[m({...MBUT,expr:'kepo',nd:-8,L:'up',R:'up',lean:q(-6)},[0.1,0.55,-10.2]),kc([1.25,0.02,-9.4],0.34,{mata:'lid'})]),
 // 7B 22.18-24.63 Mbut mendarat jongkok di tanah, debu kecil, ekspresi kalah besar.
 '7B': (f,l,s) => S(s,22.18,24.63,[1.35,1.25,-6.2],[1.25,1.2,-6.7],[0.1,0.85,-9.4],42,PAGI,{...RUMAH,...TANGGA},[m({...MBUT,expr:'kalah',nd:16,L:'down',R:'down',lean:q(10)},[0.1,-0.12,-9.4]),kc([1.2,0.02,-9.2],0.34,{mata:'shock'})]),
 // 8A 24.63-27.74 Dua warga terbang menunjuk perut Mbut sambil tertawa; Mbut memegang perutnya.
 '8A': (f,l,s) => S(s,24.63,27.74,[-2.6,2.2,-7],[-2.4,2.0,-8.2],[0.3,1.5,-12],46,SIANG,{...WARUNG},[T(s,WARGA[1],-1.1,2.0,-12.5,'ramah',{R:'tunjukBawah'}),T(s,WARGA[6],1.2,2.4,-13.5,'ramah',{R:'tunjukBawah'}),G(MBUT,0.15,-10.8,'bingung',{L:'hip',R:'hip',nd:8})]),
 // 9A 27.74-28.95 Bu Rum terbang turun marah membela Mbut, penjepit terangkat.
 '9A': (f,l,s) => S(s,27.74,28.95,[-2.5,2.4,-8.5],[-2.35,2.3,-9.5],[-0.1,1.8,-13],44,SIANG,{...WARUNG},[T(s,BURUM,-0.4,1.9,-12.8,'ngeri',{R:'up'}),G(MBUT,0.75,-11,'bingung',{look:-0.7})]),
 // 9B 28.95-31.67 Bu Rum memberi Mbut satu gorengan lagi gratis; Mbut menerima dengan dua tangan, wajah senang besar.
 '9B': (f,l,s) => S(s,28.95,31.67,[1.45,1.6,-7.6],[1.35,1.56,-8.2],[0.15,1.2,-11],42,SIANG,{...WARUNG},[T(s,BURUM,-0.75,1.35,-11.6,'ramah',{R:'reach'}),G(MBUT,0.55,-10.9,'ramah',{L:'reach',R:'reach',look:-0.8})]),
 // 10A 31.67-35.37 Pengumuman dari menara: papan pengumuman besar, warga berhenti di udara menoleh.
 '10A': (f,l,s) => S(s,31.67,35.37,[-2.7,3.2,-16],[-2.5,3.4,-17.4],[0.2,3.0,-24],48,SIANG,{...MENARA,...PAPAN_UMUM},[T(s,BURUM,-1.3,2.5,-21,'bingung'),T(s,PAKRT,1.2,2.9,-22,'bingung'),T(s,ANAK1,0.1,3.4,-23,'bingung'),G(MBUT,0.3,-12,'melongo',{nd:-14})]),
 // 11A 35.37-37.39 Papan BESOK KOTA PINDAH KE LANGIT terbaca; warga membaca dari udara.
 '11A': (f,l,s) => S(s,35.37,37.39,[2.3,2.9,-15],[2.15,2.85,-16.2],[0,2.5,-22],44,SIANG,{...PAPAN_UMUM,...MENARA},[T(s,WARGA[0],-1.4,2.2,-20.5,'takut'),T(s,WARGA[2],1.4,2.6,-21,'takut')]),
 // 11B 37.39-39.67 Mbut kecil sendirian di jalan menatap papan; yang tidak bisa terbang ditinggal.
 '11B': (f,l,s) => S(s,37.39,39.67,[-1.9,2.0,-4.5],[-2.2,2.3,-3.4],[0.2,1.2,-12],50,SIANG,{...WARUNG,...PAPAN_UMUM},[G(MBUT,0.15,-10.5,'takut',{nd:-10,L:'down',R:'down'}),T(s,BURUM,-1.2,2.6,-15,'bingung'),T(s,PAKRT,1.3,3.0,-16,'bingung')]),
 // 12A 39.67-41.83 Mbut menatap rumahnya dan warung Bu Rum, papan WARUNG BU RUM terbaca.
 '12A': (f,l,s) => S(s,39.67,41.83,[2.6,1.8,-6.5],[2.45,1.75,-7.7],[0,1.2,-12],47,SORE,{...RUMAH,...WARUNG},[m(Bk({...MBUT,expr:'kalah'}),[0.5,0,-9.2],0.95),T(s,BURUM,-0.9,2.0,-14,'ramah')]),
 // 12B 41.83-43.92 Musholla berkubah dan pohon mangga besar; Mbut menatap dari bawah.
 '12B': (f,l,s) => S(s,41.83,43.92,[-2.6,2.0,-15],[-2.4,2.6,-16.2],[0.1,1.8,-22],48,SORE,{...MUSH,...MANGGA},[G(MBUT,0.7,-16.5,'kalah',{nd:-12}),kc([-0.8,0.02,-17.5],0.36,{mata:'lid'})]),
 // 13A 43.92-47.15 Jalan kosong panjang, Mbut sendirian di tengah, semua rumah dan warung sepi.
 '13A': (f,l,s) => S(s,43.92,47.15,[0,3.4,-2],[0,3.9,-0.8],[0.1,0.8,-14],52,SORE,{...WARUNG,...RUMAH},[G(MBUT,0.1,-11,'kalah',{nd:10,L:'down',R:'down'})]),
 // 14A 47.15-51.53 Percobaan pertama: sayap kardus sebesar pintu warung terpasang di punggung Mbut.
 '14A': (f,l,s) => S(s,47.15,51.53,[2.7,1.9,-7],[2.5,1.85,-8.2],[0.1,1.2,-11.5],46,SIANG,{...WARUNG,...SAYAP},[G(MBUT,0.1,-11.2,'kepo',{L:'up',R:'up',lean:q(-5)}),T(s,BURUM,-1.4,2.2,-14,'bingung')]),
 // 15A 51.53-54.12 Mbut berlari mengepak sayap kardus sekuat tenaga menuju gerobak.
 '15A': (f,l,s) => S(s,51.53,54.12,[3.0,1.8,-8],[2.9,1.75,-9.6],[0.2,1.1,-12.5],47,SIANG,{...WARUNG,...SAYAP2},[m({...MBUT,expr:'ngeri',...JL(s,1.3),lean:q(12),L:'up',R:'up'},[0.1,0.18,-12.2])]),
 // 15B 54.12-55.87 Mbut masuk gerobak gorengan, kaki menjuntai keluar, sayap kardus miring.
 '15B': (f,l,s) => S(s,54.12,55.87,[2.2,1.7,-9.5],[2.1,1.65,-10.2],[0.3,1.05,-13.8],44,SIANG,{...WARUNG,...SAYAP3},[m({...MBUT,expr:'melongo',nd:14,L:'up',R:'down',lean:q(18)},[0.45,0.42,-13.6])]),
 // 16A 55.87-59.52 Bu Rum terbang turun menarik Mbut keluar gerobak, penjepit tetap di tangan.
 '16A': (f,l,s) => S(s,55.87,59.52,[-2.6,2.6,-9],[-2.45,2.2,-10.2],[0.3,1.3,-13.8],46,SIANG,{...WARUNG},[T(s,BURUM,-0.7,1.7,-13.2,'ngeri',{R:'reach'}),m({...MBUT,expr:'bingung',lean:q(-10),L:'up',R:'up'},[0.55,0.35,-13.6])]),
 // 17A 59.52-63.17 Percobaan kedua: tiga puluh balon pesta warna-warni diikat ke pinggang dan peci Mbut.
 '17A': (f,l,s) => S(s,59.52,63.17,[2.6,2.0,-10],[2.45,2.5,-11.2],[0.1,1.7,-15],47,SIANG,{...LAPANGAN,...BALON},[G(MBUT,0.1,-14.8,'kepo',{L:'up',R:'up',nd:-12})]),
 // 18A 63.17-65.01 Balonnya naik, pecinya naik, Mbut tetap di tanah.
 '18A': (f,l,s) => S(s,63.17,65.01,[2.4,2.4,-10.5],[2.3,3.1,-11.6],[0.1,2.2,-15],47,SIANG,{...LAPANGAN,...BALON2},[G(MBUT,0.1,-14.8,'melongo',{nd:-18,L:'up',R:'up'})]),
 // 18B 65.01-67.77 Mbut tetap di tanah melambai seperti bendera, balon kecil jauh di langit.
 '18B': (f,l,s) => S(s,65.01,67.77,[1.4,1.55,-11.5],[1.3,1.52,-12.1],[0.05,1.18,-14.8],42,SIANG,{...LAPANGAN},[G(MBUT,0.05,-14.8,'kalah',{R:'up',L:'down',headTilt:q(7)})]),
 // 19A 67.77-71.27 Pak RT terbang melintas di atas Mbut, menunjuk ke bawah menyuruh mengurangi gorengan.
 '19A': (f,l,s) => S(s,67.77,71.27,[-2.7,2.8,-10],[-2.5,2.7,-11.4],[0.2,2.0,-15],47,SIANG,{...LAPANGAN,...WARUNG},[T(s,PAKRT,0.6,2.8,-15.5,'ngeri',{R:'tunjukBawah'}),G(MBUT,-0.4,-14.2,'bingung',{nd:-14,look:0.7})]),
 // 20A 71.27-75.56 Percobaan ketiga: ketapel raksasa dari pohon mangga diarahkan ke awan, Mbut di kantong ketapel.
 '20A': (f,l,s) => S(s,71.27,75.56,[-2.3,2.3,-18],[-2.15,2.45,-18.9],[0.2,1.8,-23],50,SIANG,{...MANGGA,...KETAPEL},[m({...MBUT,expr:'takut',L:'down',R:'down',lean:q(-8)},[0.15,0.75,-22.6])]),
 // 21A 75.56-77.48 Mbut meluncur sangat cepat sangat tinggi ke awan, peci hampir lepas.
 '21A': (f,l,s) => S(s,75.56,77.48,[2.5,3.6,-16],[2.4,4.4,-17.4],[0,3.8,-22],48,SIANG,{...MANGGA},[m({...MBUT,expr:'ngeri',L:'up',R:'up',lean:q(-14)},[0,3.9,-21.5]),T(s,ANAK1,-1.5,3.4,-23,'melongo'),T(s,ANAK2,1.5,4.2,-22.5,'melongo')]),
 // 21B 77.48-79.36 Mbut jatuh ke tumpukan kasur, kasur memantul, wajah melongo besar.
 '21B': (f,l,s) => S(s,77.48,79.36,[2.3,1.9,-17],[2.2,1.8,-17.9],[0.1,1.0,-21.5],45,SIANG,{...LAPANGAN,...KASUR},[m({...MBUT,expr:'melongo',L:'up',R:'up',lean:q(8)},[0.1,0.62,-21.3])]),
 // 22A 79.36-81.69 Anak-anak terbang mengelilingi Mbut di kasur, tertawa.
 '22A': (f,l,s) => S(s,79.36,81.69,[-2.7,2.6,-16.5],[-2.5,2.5,-17.7],[0.1,1.5,-21.5],48,SORE,{...LAPANGAN,...KASUR},[m({...MBUT,expr:'bingung',L:'down',R:'down'},[0.1,0.62,-21.3]),T(s,ANAK1,-1.3,2.2,-22,'ramah'),T(s,ANAK2,1.3,2.5,-22.3,'ramah'),T(s,ANAK3,0.2,3.0,-23,'ramah')]),
 // 22B 81.69-83.76 Anak-anak mengulurkan tangan kecil mereka ke Mbut.
 '22B': (f,l,s) => S(s,81.69,83.76,[1.9,2.2,-18.2],[1.8,2.15,-18.9],[0.1,1.45,-21.5],44,SORE,{...KASUR},[m({...MBUT,expr:'kepo',L:'up',R:'up'},[0.1,0.7,-21.3]),T(s,ANAK1,-1.0,2.0,-21.9,'ramah',{R:'reach'}),T(s,ANAK2,1.05,2.2,-22,'ramah',{L:'reach'})]),
 // 23A 83.76-87.17 Tangan anak-anak menarik, Mbut tidak terangkat satu senti pun; wajah Mbut besar berusaha.
 '23A': (f,l,s) => S(s,83.76,87.17,[1.5,1.8,-18.6],[1.42,1.76,-19.2],[0.05,1.25,-21.4],42,SORE,{...KASUR},[m({...MBUT,expr:'ngeri',L:'up',R:'up',lean:q(-6)},[0.05,0.72,-21.3]),T(s,ANAK1,-0.95,2.1,-21.9,'ngeri',{R:'reach'}),T(s,ANAK2,1.0,2.3,-22,'ngeri',{L:'reach'})]),
 // 24A 87.17-91.65 Malam terakhir: semua rumah melayang, lampunya menyala di langit, jalan di bawah kosong.
 '24A': (f,l,s) => S(s,87.17,91.65,[-2.8,3.0,-6],[-2.6,3.6,-7.4],[0.2,2.6,-15],52,MAGHRIB,{...RUMAH_LAYANG,...WARUNG},[G(MBUT,0.15,-10.5,'kalah',{nd:-14,L:'down',R:'down'})]),
 // 25A 91.65-93.28 Mbut duduk sendirian di jalan malam, rumah melayang jauh di atas.
 '25A': (f,l,s) => S(s,91.65,93.28,[1.6,1.35,-7.2],[1.5,1.3,-7.9],[0.05,0.8,-10.6],43,MAGHRIB,{...WARUNG,...RUMAH_LAYANG},[m({...MBUT,expr:'kalah',nd:14,L:'down',R:'down',lean:q(8)},[0.05,-0.28,-10.6]),kc([1.05,0.02,-10.2],0.36,{mata:'lid'})]),
 // 25B 93.28-95.93 Close Mbut berhenti mencoba: bahu turun, mata menutup sebentar, tenang.
 '25B': (f,l,s) => S(s,93.28,95.93,[1.15,1.25,-8.0],[1.08,1.22,-8.5],[0.05,0.85,-10.6],40,MAGHRIB,{...WARUNG},[m({...MBUT,expr:'kalah',nd:10,L:'down',R:'down'},[0.05,-0.28,-10.6])]),
 // 26A 95.93-97.08 Mbut memberi makan kucing di depan warung kosong malam.
 '26A': (f,l,s) => S(s,95.93,97.08,[2.2,1.5,-8.6],[2.1,1.45,-9.4],[0.1,0.85,-12.2],45,MAGHRIB,{...WARUNG},[m({...MBUT,expr:'ramah',nd:16,L:'down',R:'reach',lean:q(10)},[-0.35,0,-11.8]),kc([0.75,0.02,-11.9],0.42,{mata:'happy',senyum:1})]),
 // 26B 97.08-99.93 Mbut menyiram pohon mangga, lalu menutup warung yang kosong.
 '26B': (f,l,s) => S(s,97.08,99.93,[-2.6,1.9,-16],[-2.45,1.85,-17.4],[0.2,1.2,-22],47,MAGHRIB,{...MANGGA,...WARUNG2},[G(MBUT,-0.25,-19.5,'ramah',{R:'reach',lean:q(6)}),kc([-0.9,0.02,-20],0.36,{mata:'lid'})]),
 // 27A 99.93-101.99 ECU kaki Mbut: tanah di bawah kakinya bergetar, kerikil melompat.
 '27A': (f,l,s) => S(s,99.93,101.99,[1.35,0.85,-8.4],[1.28,0.8,-8.9],[0.1,0.4,-10.8],42,MAGHRIB,{...WARUNG},[m({...MBUT,expr:'melongo',nd:22,L:'down',R:'tunjukBawah'},[0.1,0,-10.8]),kc([1.0,0.02,-10.4],0.36,{mata:'shock'})]),
 // 27B 101.99-104.11 Tanah naik: jalan dan warung terangkat perlahan, Mbut berdiri di tengahnya.
 '27B': (f,l,s) => S(s,101.99,104.11,[0,2.8,-3.5],[0,3.4,-2.4],[0.2,1.6,-13],52,MAGHRIB,{...TANAH_NAIK,...WARUNG},[G(MBUT,0.15,-10.8,'melongo',{L:'down',R:'up',nd:-8}),kc([1.1,0.35,-10.2],0.38,{mata:'shock'})]),
 // 28A 104.11-105.98 Close Mbut sadar: ternyata dia bukan tidak bisa terbang.
 '28A': (f,l,s) => S(s,104.11,105.98,[1.2,1.5,-8.2],[1.12,1.47,-8.7],[0.05,1.18,-10.8],41,SORE,{...WARUNG},[G(MBUT,0.05,-10.8,'melongo',{nd:-6,L:'down',R:'down'})]),
 // 28B 105.98-107.73 Wide: Mbut berdiri menahan seluruh kampung yang terangkat di atas tanah.
 '28B': (f,l,s) => S(s,105.98,107.73,[3.2,3.4,-3],[3.5,3.9,-1.8],[0.1,1.8,-14],52,SORE,{...TANAH_NAIK,...RUMAH_LAYANG},[G(MBUT,0.1,-11,'ramah',{L:'up',R:'up'}),T(s,BURUM,-1.6,2.8,-15,'melongo'),T(s,PAKRT,1.7,3.2,-16,'melongo')]),
 // 29A 107.73-109.35 Montase lompatan pagi Mbut menekan bumi, gelombang tanah menyebar.
 '29A': (f,l,s) => S(s,107.73,109.35,[2.6,1.8,-6.8],[2.5,1.9,-7.9],[0.15,1.1,-10.8],46,PAGI,{...RUMAH,...TANGGA},[m({...MBUT,expr:'kepo',L:'up',R:'up',lean:q(-6)},[0.1,0.5,-10.5])]),
 // 29B 109.35-111.68 Bumi mengangkat seluruh kampung perlahan: warung, musholla, mangga naik bersama.
 '29B': (f,l,s) => S(s,109.35,111.68,[0,3.4,-2.8],[0,4.1,-1.8],[0.2,2.2,-16],52,PAGI,{...TANAH_NAIK,...MUSH,...MANGGA},[G(MBUT,0.15,-11,'ramah',{L:'up',R:'up'}),T(s,ANAK1,-1.8,3.0,-16,'melongo'),T(s,ANAK2,1.9,3.4,-17,'melongo')]),
 // 30A 111.68-113.46 Pagi: semua warga turun ke tanah satu per satu, urutan montase sama: Bu Rum, Pak RT, anak-anak.
 '30A': (f,l,s) => S(s,111.68,113.46,[-2.9,2.6,-7],[-2.75,2.3,-8.4],[0,1.6,-13],49,PAGI,{...WARUNG},[T(s,BURUM,-1.3,1.5,-13.5,'bingung'),T(s,PAKRT,0.2,1.9,-14.5,'bingung'),T(s,ANAK1,1.4,1.3,-13,'bingung'),G(MBUT,0.1,-10.8,'ramah',{L:'down',R:'down'})]),
 // 30B 113.46-115.87 Warga di tanah tidak bisa terbang lagi melompat kecil gagal; Mbut mulai terangkat sedikit.
 '30B': (f,l,s) => S(s,113.46,115.87,[1.6,1.6,-7.8],[1.5,1.7,-8.4],[0.05,1.25,-10.8],43,PAGI,{...WARUNG},[m({...MBUT,expr:'melongo',L:'down',R:'down',nd:-6},[0.05,0.35,-10.8]),G(BURUM,-1.15,-12.2,'melongo',{L:'up',R:'up'}),G(PAKRT,1.25,-12.6,'melongo',{L:'up',R:'up'})]),
 // 31A 115.87-117.62 Mbut naik sendirian ke langit pagi, warga kecil menatap dari tanah.
 '31A': (f,l,s) => S(s,115.87,117.62,[-2.5,3.0,-6],[-2.4,3.9,-7.2],[0.1,3.2,-12],50,PAGI,{...WARUNG,...AWAN},[m({...MBUT,expr:'ramah',L:'down',R:'up',nd:-8},[0.1,3.3,-11.8]),G(BURUM,-1.1,-12.4,'melongo',{nd:-16,R:'up'}),G(PAKRT,1.2,-12.8,'melongo',{nd:-16,R:'up'}),kc([0.75,0.02,-11.6],0.36,{mata:'shock'})]),
 // 31B 117.62-122.13 Mbut kecil naik ke awan, kartu PART 2 bersih di langit: siapa yang menahan kota sekarang?
 '31B': (f,l,s) => S(s,117.62,122.13,[0,3.6,-4.5],[0,3.8,-5.4],[0.1,3.4,-12],48,PAGI,{...AWAN,...WARUNG},[m({...MBUT,expr:'ramah',L:'down',R:'up'},[0.1,2.85,-12.5],0.8),...TX('PART 2',[0.05,5.35,-13],0.85,'#ffd92e',s-118.2,2.4),...TX('SIAPA YANG MENAHAN',[0.05,4.75,-13],0.62,'#ffffff',s-118.4,2.4),...TX('KOTA SEKARANG?',[0.05,4.25,-13],0.62,'#ffffff',s-118.6,2.4)]),
};
const LAIN = {
  THUMB: () => ({ cam:cam([1.9,2.2,-6.2],[0.05,1.7,-10.8],44,0), foc:[0.05,1.7,-10.8], ap:0.0012, hand:0, sh:[0.1,0,-11], light:PAGI, world:{p:{...WARUNG,...AWAN}},
    act:[G(MBUT,0.05,-10.8,'melongo',{nd:-16,L:'down',R:'up',na:1,blink:0}), T(1,BURUM,-1.25,2.5,-13.5,'ramah'), T(2,PAKRT,1.35,2.9,-14,'ramah'), kc([0.95,0.02,-10.3],0.4,{mata:'shock'})] }),
  MBUT: potret({...MBUT,expr:'ramah',L:'down',R:'up'}),
  BURUM: potret({...BURUM,expr:'ramah',L:'up',R:'up'}),
  PAKRT: potret({...PAKRT,expr:'kepo',L:'down',R:'tunjukBawah'}),
  ANAK: potret({...ANAK1,expr:'ramah',L:'up',R:'up'}),
  KUCING: () => ({ cam:cam([1.15,1.05,-7.4],[0,0.55,-10.2],42,0), foc:[0,0.55,-10.2], ap:0.0014, hand:0, sh:[0,0,-10.4], light:PAGI, world:{p:WARUNG},
    act:[kc([0,0.02,-10.2],0.52,{mata:'happy',senyum:1})] }),
  WARGA: potret({...WARGA[0],expr:'ramah',L:'up',R:'up'}),
  MBUT_NAIK: () => ({ cam:cam([1.8,3.4,-7.6],[0.1,3.1,-11.8],44,0), foc:[0.1,3.1,-11.8], ap:0.0012, hand:0, sh:[0.1,0,-12], light:PAGI, world:{p:{...AWAN,...WARUNG}},
    act:[m({...MBUT,expr:'ramah',L:'down',R:'up',na:1,blink:0},[0.1,3.15,-11.8])] }),
};
export const { SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } = film({ TOTAL, ST, TR, N, cahaya:PAGI, lain:LAIN });
