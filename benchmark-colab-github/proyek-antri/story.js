// story.js "Antri yang Nggak Bergerak" Versi A misteri. VO 47,33 dtk disetujui Iyan.
// Storyboard tahap 3: pose puncak + kamera akhir tiap shot. Antrian memanjang ke -z, cermin di z -21.
// Subtitle final: karaoke satu kata (subs.txt, 133 kata).
import { clamp, lerp, sin, abs, q, E, kick, cam, K, m, Bk, JL, TX, bunga, potret, film } from './director.js';
import { PAGI, SIANG, SEPI, SORE, MAGHRIB } from './lighting.js';

export const TOTAL = 1455;
const ST = [["1A",0],["1B",44],["2A",110],["2B",154],["3A",223],["4A",276],["4B",326],["5A",380],["5B",421],["6A",461],["6B",540],["7A",585],["8A",675],["8B",727],["9A",799],["10A",895],["10B",959],["11A",1016],["11B",1086],["12A",1150],["13A",1244],["14A",1345]];
const TR = { '3A':['Z'], '5A':['W',1,0], '6A':['W',0,-1], '10B':['Z'], '14A':['Z'] };

const MBUT = { cloth:'#f7f4ea', bx:'lorengMP', pant:'#23202e', mid:'celanaHitam', skin:'#d99a6c', hat:'none', h1:'peci', hb:'peci', shoe:'#17131f', seed:3 };
const IBU = { cloth:'#7a4a9e', pant:'#4a4460', skin:'#e2a878', hat:'hijab', scarf:'#c94f6d', apron:'#f4efe2', shoe:'#2b2140', seed:8 };
const BAPAK = { cloth:'#3f6fb8', pant:'#4a4460', skin:'#c98a5e', hat:'cap', cap:'#2f4a6e', stache:'#3a2c22', shoe:'#2b2140', seed:11 };
const WARGA = [
  { cloth:'#e0912f', pant:'#4a4460', skin:'#c98a5e', hat:'hijab', scarf:'#2f8f86', shoe:'#2b2140', seed:5 },
  { cloth:'#ef7f5a', pant:'#4a4460', hat:'hair', hair:'#5a3b2a', skin:'#e2a878', seed:7 },
  { cloth:'#6f8fe0', pant:'#3b3f5e', hat:'hair', hair:'#2a2230', skin:'#d99a6c', specs:1, seed:4 },
  { cloth:'#3f9e6e', pant:'#4a4460', skin:'#d8a078', hat:'hijab', scarf:'#e8b04a', shoe:'#2b2140', seed:9 },
  { cloth:'#c94f3d', pant:'#3b3f5e', hat:'cap', cap:'#7a2a1c', skin:'#c98a5e', seed:12 },
  { cloth:'#8a6fc9', pant:'#4a4460', hat:'bun', hair:'#2a2230', skin:'#e8b488', seed:6 },
  { cloth:'#2f9f8f', pant:'#4a5578', hat:'hair', hair:'#2a2230', skin:'#d99a6c', seed:13 },
  { cloth:'#d8a03a', pant:'#4a4460', skin:'#c98a5e', hat:'hijab', scarf:'#4a6fa8', shoe:'#2b2140', seed:14 },
];
const QX = 0.15, QZ = -8, QS = 0.92; // posisi Mbut di antrian, jarak antar orang
const qz = (i) => QZ - i * QS;
/** Orang antri ke-i (0=Mbut,1=ibu,2=bapak,3+ warga), tampak belakang membeku menunjuk/diam. */
const orang = (i, o = {}) => {
  const base = i === 0 ? MBUT : i === 1 ? IBU : i === 2 ? BAPAK : WARGA[(i - 3) % WARGA.length];
  return m(Bk({ ...base, expr:'kosong', ...o }), [QX + (i % 2 ? 0.07 : -0.05), 0, qz(i)]);
};
const baris = (n, o = {}) => Array.from({ length: n }, (_, k) => orang(k + 1, o));
/** Pantulan di dalam cermin: duplikat di belakang bidang cermin (z -21), x dicerminkan terhadap QX. */
const pantul = (i, o = {}) => {
  const base = i === 0 ? MBUT : i === 1 ? IBU : i === 2 ? BAPAK : WARGA[(i - 3) % WARGA.length];
  return m({ ...base, expr:'kosong', L:'down', R:'down', ...o }, [QX - (i % 2 ? 0.07 : -0.05), 0, -21.3 - i * 0.55], 1.09);
};
const pantulan = (n, o = {}) => Array.from({ length: n }, (_, k) => pantul(k, o));

const ZONA1 = { jamTiang:{p:[-1.5,0,-7.2],r:[0,0.35,0]} };
const ZONA2 = { gerobak:{p:[3.05,0,-12.1],r:[0,-0.55,0]}, papanWarung:{p:[-1.05,0,-13.4],r:[0,0.15,0]}, bangku:{p:[-1.5,0,-10.6],r:[0,0.5,0]} };
const ZONA3 = { musholla:{p:[-3.55,0,-16.8],r:[0,1.42,0]} };
const CERMIN = { cerminBesar:{p:[QX,0,-21]} };
const BAYANG = { bayanganPanjang:{p:[0,0,0]} };

const N = {
 // 1A "Mbut sudah antri dua jam." Wide antrian panjang pagi, semua membeku, jam tiang di kiri.
 '1A': (f,l,s) => ({ cam:K(s,[[0,cam([-1.9,2.3,-1.2],[0.2,1.0,-12],50,0)],[1.47,cam([-1.65,2.15,-2.0],[0.2,0.98,-12],49,0),'lin']]),
   foc:[0.15,1.0,-9], ap:0.0011, sh:[0.2,0,-11], light:PAGI, world:{p:{...ZONA1,...CERMIN,...bunga(-1.6,0.3,-4.6,0,0.7)}},
   act:[m({...MBUT,expr:'bingung',look:0.5,nd:8,L:'down',R:'down'},[QX,0,QZ]), ...baris(13)] }),
 // 1B "Dan antriannya belum bergerak sama sekali." Close Mbut, alis naik di "sekali" 2,85.
 '1B': (f,l,s) => ({ cam:K(s,[[1.47,cam([1.35,1.5,-4.9],[0.1,1.15,-8.2],42,0)],[3.67,cam([1.2,1.45,-5.5],[0.1,1.12,-8.2],41,0),'lin']]),
   foc:[0.15,1.15,-8], ap:0.0016, sh:[0.2,0,-9], light:PAGI, world:{p:ZONA1},
   act:[m({...MBUT,expr:s<2.85?'bingung':'melongo',look:q(0.7*sin(s*2.2)),headTilt:q(5*sin(s*2.2)),L:'down',R:'garuk'},[QX,0,QZ]),
        orang(1), orang(2)] }),
 // 2A "Di depannya ada ibu-ibu." Over-shoulder Mbut ke ibu berhijab di depannya.
 '2A': (f,l,s) => ({ cam:K(s,[[3.67,cam([1.12,1.78,-5.0],[0.02,1.15,-9.3],44,0)],[5.13,cam([1.02,1.74,-5.5],[0.05,1.13,-9.3],43,0),'lin']]),
   foc:[0.15,1.2,-8.9], ap:0.0014, sh:[0.2,0,-9.5], light:PAGI, world:{p:ZONA1},
   act:[m(Bk({...MBUT,expr:'kepo'}),[0.62,0,-7.15],0.92), orang(1), orang(2), orang(3)] }),
 // 2B "Di depan ibu itu, ada bapak-bapak." Kamera menyusuri kepala berurutan, Mbut menjulurkan leher di "bapak-bapak" 6,27.
 '2B': (f,l,s) => ({ cam:K(s,[[5.13,cam([-1.68,1.8,-4.9],[0.15,1.15,-11],46,0)],[7.43,cam([-1.55,1.74,-5.9],[0.15,1.12,-11],45,0),'lin']]),
   foc:[0.15,1.1,-9.8], ap:0.0013, sh:[0.2,0,-10.5], light:PAGI, world:{p:{...ZONA1,...ZONA2}},
   act:[m({...MBUT,expr:s<6.27?'kepo':'bingung',look:-0.8,headTilt:q(-7),lean:q(6),L:'down',R:'down'},[QX,0,QZ]),
        orang(1), orang(2), orang(3), orang(4), orang(5)] }),
 // 3A "Tapi nggak ada yang tahu antri apa." Close wajah-wajah kosong menatap lurus, Mbut melongo di "apa" 8,53. Zona warung.
 '3A': (f,l,s) => ({ cam:K(s,[[7.43,cam([1.7,1.45,-7.6],[0.1,1.2,-10.6],42,0)],[9.2,cam([1.55,1.42,-8.1],[0.1,1.18,-10.6],41,0),'lin']]),
   foc:[0.15,1.2,-10], ap:0.0016, sh:[0.2,0,-11], light:SIANG, world:{p:ZONA2},
   act:[m({...IBU,expr:'kosong',look:0,L:'down',R:'down',na:1,blink:0},[-0.52,0,qz(1)]),
        m({...BAPAK,expr:'kosong',look:0,L:'down',R:'down',na:1,blink:0},[QX+0.12,0,qz(2)]),
        m({...MBUT,expr:s<8.53?'bingung':'melongo',look:-0.6,L:'down',R:'up'},[1.02,0,-9.5])] }),
 // 4A "Mbut bertanya ke orang di depannya." Mbut menepuk bahu ibu, wajah bertanya besar.
 '4A': (f,l,s) => ({ cam:K(s,[[9.2,cam([1.45,1.5,-5.9],[0.1,1.15,-8.8],43,0)],[10.87,cam([1.32,1.46,-6.4],[0.1,1.13,-8.8],42,0),'lin']]),
   foc:[0.15,1.15,-8.6], ap:0.0015, sh:[0.2,0,-9.5], light:SIANG, world:{p:{...ZONA1,...ZONA2}},
   act:[m({...MBUT,expr:'kepo',look:0.8,lean:q(7),L:'down',R:'reach'},[QX,0,QZ]),
        orang(1), orang(2), orang(3)] }),
 // 4B "Orang itu cuma menunjuk ke depan." Ibu menunjuk tanpa menoleh, ECU tangan.
 '4B': (f,l,s) => ({ cam:K(s,[[10.87,cam([-1.75,1.62,-5.5],[0.15,1.2,-9.3],42,0)],[12.66,cam([-1.62,1.58,-6.0],[0.15,1.18,-9.3],41,0),'lin']]),
   foc:[0.15,1.25,-9.2], ap:0.0016, sh:[0.2,0,-10], light:SIANG, world:{p:ZONA2},
   act:[m({...IBU,expr:'kosong',look:0,facing:0.85,L:'down',R:s<11.44?'down':'tunjuk',na:1,blink:0},[QX,0,qz(1)]),
        m({...MBUT,expr:s<11.44?'kepo':'bingung',look:0.9,L:'down',R:'down'},[-0.88,0,-8.15],0.92),
        orang(2), orang(3)] }),
 // 5A "Semua menunjuk ke depan." ECU deretan tangan menunjuk seirama menyusuri antrian.
 '5A': (f,l,s) => ({ cam:K(s,[[12.66,cam([2.6,1.68,-5.7],[0,1.25,-12.2],48,0)],[14.03,cam([2.45,1.63,-6.9],[0,1.23,-12.2],47,0),'lin']]),
   foc:[0.15,1.25,-10.5], ap:0.0013, sh:[0.2,0,-11.5], light:SIANG, world:{p:{...ZONA2,...ZONA3}},
   act:[m({...MBUT,expr:'bingung',look:-0.7,L:'down',R:'down'},[QX,0,QZ]),
        ...Array.from({length:9},(_,k)=>orang(k+1,{R:'tunjuk'}))] }),
 // 5B "Nggak ada yang menoleh." Close Mbut menelan ludah, kepala-kepala tetap lurus. Pemicu "menoleh" 14,56.
 '5B': (f,l,s) => ({ cam:K(s,[[14.03,cam([1.3,1.48,-5.2],[0.05,1.18,-8.3],40,0)],[15.38,cam([1.18,1.45,-5.7],[0.05,1.16,-8.3],39,0),'lin']]),
   foc:[0.1,1.18,-8.1], ap:0.0017, sh:[0.2,0,-9], light:SIANG, world:{p:ZONA2},
   act:[m({...MBUT,expr:s<14.56?'bingung':'takut',look:q(0.9*sin(s*3.4)),headTilt:q(6*sin(s*3.4)),nd:q(s<14.56?0:10),L:'down',R:'down'},[QX,0,QZ]),
        orang(1,{R:'tunjuk'}), orang(2,{R:'tunjuk'})] }),
 // 6A "Matahari naik. Bayangan semua orang memanjang." High angle tanah, bayangan panjang semua.
 '6A': (f,l,s) => ({ cam:K(s,[[15.38,cam([-2.6,4.6,-2.6],[0.5,0.2,-11.5],50,0)],[18.0,cam([-2.35,4.35,-3.4],[0.5,0.2,-11.5],49,0),'lin']]),
   foc:[0.4,0.4,-10.5], ap:0.0011, sh:[0.4,0,-11], light:SIANG, world:{p:{...ZONA2,...BAYANG}},
   act:[m({...MBUT,expr:'bingung',look:0.6,nd:14,L:'down',R:'down'},[QX,0,QZ]), ...baris(11)] }),
 // 6B "Kecuali bayangan Mbut." ECU kaki Mbut tanpa bayangan, kaki ibu berbayangan panjang di sebelahnya.
 '6B': (f,l,s) => ({ cam:K(s,[[18.0,cam([1.45,0.8,-5.0],[0.2,0.42,-8.7],42,0)],[19.5,cam([1.34,0.76,-5.5],[0.2,0.48,-8.7],41,0),'lin']]),
   foc:[0.25,0.4,-8.5], ap:0.0017, sh:[0.3,0,-9], light:SIANG, world:{p:{...ZONA1,...BAYANG}},
   act:[m({...MBUT,expr:s<18.36?'bingung':'melongo',nd:22,look:0.5,L:'down',R:'tunjukBawah'},[QX,0,QZ]),
        orang(1), orang(2)] }),
 // 7A "Mbut melangkah keluar antrian. Nggak ada yang melarang." Mbut menyelinap keluar, antrian diam. Zona pos ronda.
 '7A': (f,l,s) => { const u=E(s,19.7,21.2), x=lerp(QX,1.02,u); return {
   cam:K(s,[[19.5,cam([-1.8,1.9,-3.6],[0.3,1.0,-10.5],48,0)],[22.5,cam([-1.6,1.82,-4.5],[0.5,0.98,-10.5],47,0),'lin']]),
   foc:[0.3,1.0,-9.5], ap:0.0012, sh:[0.3,0,-10.5], light:SIANG, world:{p:{...ZONA2,...ZONA3}},
   act:[m({...MBUT,expr:s<21.64?'kepo':'bingung',...JL(s,1.0),look:q(lerp(0.8,-0.8,u)),facing:q(lerp(0.4,-0.7,u))},[x,0,lerp(QZ,-8.7,u)]),
        ...baris(10)] }; },
 // 8A "Ia berjalan menyusuri antrian." Tracking samping Mbut berjalan, antrian membeku. Zona musholla.
 '8A': (f,l,s) => { const z=lerp(-9.2,-12.6,E(s,22.5,24.24)); return {
   cam:cam([3.05,1.88,z+3.2],[0.25,1.0,z-1.9],46,0),
   foc:[0.4,1.05,z-0.6], ap:0.0013, sh:[0.3,0,z-2], light:SIANG, world:{p:{...ZONA2,...ZONA3}},
   act:[m({...MBUT,expr:'kepo',...JL(s,1.1),look:-0.85,facing:-0.75},[1.02,0,z]),
        ...baris(12)] }; },
 // 8B "Wajah-wajah itu... mirip warga kampungnya." Wajah warga satu-satu datar, langkah Mbut melambat di "mirip" 24,99.
 '8B': (f,l,s) => ({ cam:K(s,[[24.24,cam([2.55,1.58,-10.5],[0.1,1.2,-14.2],44,0)],[26.63,cam([2.4,1.54,-11.3],[0.1,1.18,-14.2],43,0),'lin']]),
   foc:[0.2,1.2,-13.6], ap:0.0015, sh:[0.2,0,-14], light:SEPI, world:{p:ZONA3},
   act:[m({...WARGA[3],expr:'kosong',look:0.4,facing:0.7,L:'down',R:'down',na:1,blink:0},[QX,0,qz(6)]),
        m({...WARGA[4],expr:'kosong',look:0.4,facing:0.7,L:'down',R:'down',na:1,blink:0},[QX+0.1,0,qz(7)]),
        m({...WARGA[5],expr:'kosong',look:0.4,facing:0.7,L:'down',R:'down',na:1,blink:0},[QX,0,qz(8)]),
        m({...MBUT,expr:s<24.99?'kepo':'bingung',look:-0.9,facing:-0.8,lean:q(5),L:'down',R:'down'},[1.2,0,-13.1])] }),
 // 9A "Terlalu mirip. Seperti sedang menunggu giliran jadi dirinya." Close wajah warga mirip Mbut (peci+loreng), mata Mbut membesar di "dirinya" 28,97.
 '9A': (f,l,s) => ({ cam:K(s,[[26.63,cam([2.0,1.55,-13.1],[0.15,1.25,-16.2],42,0)],[29.82,cam([1.86,1.51,-13.8],[0.15,1.23,-16.2],41,0),'lin']]),
   foc:[0.2,1.25,-15.8], ap:0.0016, sh:[0.2,0,-16.5], light:SEPI, world:{p:ZONA3},
   act:[m({...MBUT,expr:'kosong',look:0.5,facing:0.75,L:'down',R:'down',na:1,blink:0,seed:9},[QX,0,qz(9)]),
        m({...MBUT,expr:s<28.97?'bingung':'melongo',look:-0.9,facing:-0.8,L:'down',R:'up'},[0.98,0,-15.5]),
        orang(10), orang(11)] }),
 // 10A "Di ujung antrian, Mbut berhenti." Wide ujung jalan, antrian habis, Mbut berhenti.
 '10A': (f,l,s) => ({ cam:K(s,[[29.82,cam([-2.1,2.35,-12.4],[0.3,1.0,-19.5],50,0)],[31.97,cam([-1.92,2.24,-13.4],[0.3,0.98,-19.5],49,0),'lin']]),
   foc:[0.2,1.0,-18.5], ap:0.0011, sh:[0.2,0,-19], light:SEPI, world:{p:{...ZONA3,...CERMIN}},
   act:[m({...MBUT,expr:'bingung',look:-0.4,facing:-0.3,lean:q(-4),L:'down',R:'down'},[1.38,0,-17.9]),
        ...Array.from({length:6},(_,k)=>orang(k+9))] }),
 // 10B "Di depannya cuma ada cermin besar." Reveal cermin raksasa, hening di "cermin" 32,82.
 '10B': (f,l,s) => ({ cam:K(s,[[31.97,cam([2.25,1.82,-14.5],[0.1,1.45,-21],46,0)],[33.88,cam([2.05,1.74,-15.5],[0.1,1.43,-21],45,0),'lin']]),
   foc:[0.15,1.4,-21.6], ap:0.0008, sh:[0.2,0,-20], light:SEPI, world:{p:CERMIN},
   act:[m(Bk({...MBUT,expr:'bingung'}),[0.45,0,-18.8],0.95),
        ...pantulan(5)] }),
 // 11A "Dan di dalam cermin, antrian yang sama." Push-in, pantulan antrian identik di dalam cermin.
 '11A': (f,l,s) => ({ cam:K(s,[[33.88,cam([2.35,1.8,-14.6],[0.12,1.42,-21.2],44,0)],[36.19,cam([2.2,1.75,-15.5],[0.12,1.4,-21.2],43,0),'lin']]),
   foc:[0.15,1.4,-21.9], ap:0.0008, sh:[0.2,0,-20.5], light:SEPI, world:{p:CERMIN},
   act:[m({...MBUT,expr:'bingung',look:-0.5,facing:-0.4,L:'down',R:'down'},[0.85,0,-19.0]),
        ...pantulan(8)] }),
 // 11B "Mbut yang sama. Menunggu." ECU Mbut cermin berkedip duluan di "Menunggu" 37,29, Mbut asli melongo.
 '11B': (f,l,s) => ({ cam:K(s,[[36.19,cam([1.75,1.62,-16.8],[0.05,1.3,-21.4],42,0)],[38.33,cam([1.62,1.59,-17.5],[0.05,1.28,-21.4],41,0),'lin']]),
   foc:[0.1,1.3,-21.8], ap:0.0009, sh:[0.2,0,-20.8], light:SEPI, world:{p:CERMIN},
   act:[pantul(0,{expr:s<37.29?'kosong':'kedip',look:0.4}),
        pantul(1), pantul(2),
        m({...MBUT,expr:s<37.29?'bingung':'melongo',look:-0.8,facing:-0.7,L:'down',R:'up'},[0.95,0,-19.4],0.9)] }),
 // 12A "Ternyata selama ini semua orang antri di belakang bayangannya sendiri." Pull-back tinggi, antrian + pantulan simetris.
 '12A': (f,l,s) => ({ cam:K(s,[[38.33,cam([-2.7,4.9,-9.5],[0.2,0.6,-18],52,0)],[41.46,cam([-2.45,4.6,-10.6],[0.2,0.6,-18],51,0),'lin']]),
   foc:[0.2,0.8,-17], ap:0.0010, sh:[0.2,0,-17], light:SORE, world:{p:{...ZONA3,...CERMIN,...BAYANG}},
   act:[m({...MBUT,expr:'kalah',nd:12,look:-0.4,L:'down',R:'down'},[1.08,0,-19.0]),
        ...baris(13), ...pantulan(9)] }),
 // 13A "Mbut mundur selangkah. Antrian di cermin ikut mundur." Pantulan ikut mundur di "ikut" 43,48.
 '13A': (f,l,s) => { const u=E(s,41.7,42.4), u2=E(s,43.48,44.1); return {
   cam:K(s,[[41.46,cam([2.05,1.72,-15.3],[0.12,1.3,-20.8],45,0)],[44.83,cam([1.9,1.67,-16.1],[0.12,1.28,-20.8],44,0),'lin']]),
   foc:[0.15,1.3,-21.4], ap:0.0009, sh:[0.2,0,-20], light:SORE, world:{p:CERMIN},
   act:[m({...MBUT,expr:s<43.48?'bingung':'takut',look:-0.7,facing:-0.6,lean:q(-6*u),L:'down',R:'down'},[0.85,0,-19.2+0.42*u]),
        m({...MBUT,expr:'kosong',look:0.4,L:'down',R:'down',na:1,blink:0},[QX,0,-21.3-0.42*u2],1.09),
        pantul(1), pantul(2), pantul(3)] }; },
 // 14A "Kalau Mbut pulang sekarang... siapa yang tetap antri di dalam sana?" Mbut berbalik, Mbut cermin tetap menatap kamera. Kartu PART 2.
 '14A': (f,l,s) => { const u=E(s,44.9,45.9); return {
   cam:K(s,[[44.83,cam([2.5,1.85,-14.4],[0.05,1.45,-21],44,0)],[48.5,cam([2.35,1.8,-15.3],[0.05,1.43,-21],43,0),'lin']]),
   foc:[0.12,1.4,-21.6], ap:0.0009, shake:kick(s,45.87,0.01), sh:[0.2,0,-20.5], light:MAGHRIB, world:{p:CERMIN},
   act:[m({...MBUT,expr:s<45.87?'bingung':'takut',look:q(lerp(-0.8,0.9,u)),facing:q(lerp(-0.7,0.85,u)),L:'down',R:'down'},[1.18,0,-18.55+0.3*u],0.92),
        pantul(0,{expr:'kosong',look:0.55}),
        pantul(1), pantul(2),
        ...TX('PART 2', [0.05,3.12,-20.55], 0.62, '#ffd92e', s-46.1, 2.4),
        ...TX('YANG DI CERMIN', [0.05,2.68,-20.55], 0.58, '#ffffff', s-46.25, 2.4), ...TX('MAU APA?', [0.05,2.26,-20.55], 0.5, '#ffffff', s-46.4, 2.4)] }; },
};
const LAIN = {
  THUMB: () => ({ cam:cam([1.95,1.72,-16.1],[0.12,1.42,-21],44,0), foc:[0.12,1.4,-21.6], ap:0.0009, hand:0, sh:[0.2,0,-20.5], light:SEPI, world:{p:CERMIN},
    act:[m({...MBUT,expr:'melongo',look:-0.8,facing:-0.7,L:'down',R:'up',na:1,blink:0},[0.95,0,-19.4]),
         pantul(0,{expr:'kedip',look:0.5}), pantul(1), pantul(2)] }),
  MBUT: potret({...MBUT,expr:'ramah',L:'down',R:'up'}),
  MBUT_BELAKANG: potret(Bk(MBUT)),
  MBUT_MELONGO: potret({...MBUT,expr:'melongo',L:'down',R:'tunjukBawah'},[1.02,0.12,-15.85],{dekat:1}),
  IBU: potret({...IBU,expr:'kosong',L:'down',R:'tunjuk',na:1,blink:0}),
  BAPAK: potret({...BAPAK,expr:'kosong',L:'down',R:'down',na:1,blink:0}),
  WARGA: potret({...WARGA[0],expr:'kosong',L:'down',R:'down',na:1,blink:0}),
  MBUT_CERMIN: () => ({ cam:cam([1.65,1.65,-17.5],[0.08,1.32,-21.4],42,0), foc:[0.1,1.3,-21.8], ap:0.0009, hand:0, sh:[0.2,0,-20.8], light:SEPI, world:{p:CERMIN},
    act:[pantul(0,{expr:'kedip',look:0.5}), pantul(1), pantul(2)] }),
};
export const { SHOTS, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt } = film({ TOTAL, ST, TR, N, cahaya:PAGI, lain:LAIN });
