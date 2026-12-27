"""Musik + efek misteri "Antri yang Nggak Bergerak" -> music.wav, sfx.wav (tools/sounds.py)."""
import sys; sys.path.insert(0,'tools'); import sounds; sounds.mulai(48.5); from sounds import *
# 1A-1B pagi, antrian membeku
place(M,pad([57,64,69],3.7,800),0,.18); riff(0,3.7,.26,A_,.11); bas(0,3.7,[33,40],.26,.13)
P(bird(),0.4,.04); P(bird(3600),1.6,.035)
cut(3.55,3.75,.05); sting(3.62,(45,52,57),.16)
# 2A-2B hening, ibu & bapak
place(M,pad([45,52,57],3.8,550),3.75,.16)
P(tok(),5.3,.18); P(tok(),6.3,.16)
# 3A misteri masuk
place(M,pad([43,50,55],2.0,500),7.5,.2); riff(7.5,9.2,.3,B_,.09)
sting(8.5,(43,50,55,62),.18)
# 4A-4B tepuk bahu, menunjuk
riff(9.2,12.7,.3,B_,.09); bas(9.2,12.7,[31,31,34,31],.3,.13)
P(thunk(),10.1,.3); sting(11.45,(41,48,53),.2)
# 5A-5B semua menunjuk, detak seirama, hening di menoleh
for t in (12.9,13.25,13.6,13.95): P(tok(),t,.3)
place(M,pad([41,48,53],2.6,480),12.7,.18)
cut(14.5,15.45,.02)
# 6A-6B matahari naik, bayangan kecuali Mbut
place(M,pad([50,57,62],2.7,700),15.45,.18); riff(15.45,18.0,.26,G_,.1)
cut(17.95,18.35,.05); sting(18.36,(38,45,50,57),.26); P(gasp(),18.4,.3)
place(M,pad([38,45,50],1.2,450),18.4,.16)
# 7A keluar antrian, hening
riff(19.55,22.5,.3,B_,.08)
for t in (20.0,20.55,21.1,21.65): P(tok(),t,.22)
cut(21.6,22.55,.08)
# 8A-8B menyusuri antrian, wajah mirip
place(M,pad([43,50,55],4.2,500),22.55,.18); riff(22.55,26.6,.28,B_,.09)
for t in (22.8,23.3,23.8): P(tok(),t,.2)
sting(24.99,(41,48,53),.18)
# 9A terlalu mirip, detak jantung
cut(26.65,29.85,.12); place(M,pad([36,43,48],3.2,420),26.65,.16)
for t in (27.6,28.15,28.7,29.25): P(thunk(),t,.35)
sting(28.97,(36,43,48,55),.22)
# 10A-10B ujung antrian, cermin besar: musik berhenti, hening
cut(29.85,33.9,.02); P(creak(.6),31.0,.25); P(ting(96),32.82,.3)
# 11A-11B di dalam cermin, berkedip duluan
place(M,pad([38,45,50],4.5,450),33.9,.16)
P(ting(88),35.2,.18); cut(37.2,38.35,.02); P(thunk(),37.29,.5); sting(37.32,(36,43,48),.2)
# 12A antri di belakang bayangan sendiri, misteri penuh
place(M,pad([43,50,55,62],3.2,600),38.4,.22); riff(38.4,41.45,.3,B_,.1); bas(38.4,41.45,[31,38,34,31],.3,.14)
# 13A mundur, cermin ikut mundur
riff(41.5,44.5,.32,B_,.08)
P(tok(),41.85,.25); P(creak(.5),43.55,.3); P(tok(),43.7,.2)
# 14A hening sebelum penutup, jreng akhir
cut(44.5,45.85,.02); P(cricket(),44.7,.04)
sting(45.87,(33,40,45,52),.3); P(boom(),45.87,.45)
place(M,pad([33,40,45],2.6,420),45.9,.16)
simpan([0,7.5,12.7,15.45,19.55,26.65,29.85,33.9,38.4,44.5,48.5],{0:.8,1:.9,2:.85,3:.9,4:.75,5:.7,6:.45,7:.7,8:1,9:.65})
