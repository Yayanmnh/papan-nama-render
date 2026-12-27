# Render GitHub film terbang (3664 frame)

1. Iyan buat file `.github/workflows/kisalora-terbang.yml`, paste isi
   `kisalora-terbang/kisalora-terbang.yml` dari folder ini, commit.
2. Actions > kisalora-terbang > Run workflow.
3. Job probe render 6 frame dulu; kalau lolos, 20 job render paralel
   (183-184 frame/job), tiap job encode chunk MP4 dan upload artifact.
Mesin Kisalora di-clone di runner saja, tidak ada di repo ini.
