# Rencana Migrasi Aset (bertahap)

Status terakhir:
- **Tahap 0 — selesai** (`constants/assets.js` dibuat; path literal di `main.js`, `constants/data.js`, `utils/helpers.js` diganti `ASSET.*` / `ASSET_DIR.*` / `ASSET_PREFIX.*`).
- **Tahap 1 — sebagian selesai**: 8 duplikat dihapus (kebanyakan dengan isi byte-identik, diverifikasi md5 sebelum hapus). Grup `fert/soil` + `v2/rw_i_bag` ditunda (lihat catatan).
- **Tahap 2 — selesai untuk `images/` root dan `v2/`** (lihat catatan di bawah). Folder lain yang sudah ada (`fert/`, `kit/`, `shop/`, `weather/`, dll) belum diubah.
- (rincian sebelumnya) **Tahap 2 — sebagian selesai**: 103 file lepas di `images/` root sudah dipindah ke folder tujuan (`crops/`, `pots/`, `badges/`, `ui/`, `ui/bars/`, `ui/tags/`, `tools/`, `garden/`) dengan `git mv`. Folder yang sudah ada (`fert/`, `kit/`, `shop/`, `v2/`, `weather/`, dan seterusnya) belum disentuh.
- **Tahap 3–4 — belum dimulai.**

## Catatan hasil tahap 0 dan 1
- Path yang dibentuk dari potongan string (contoh `QI + 'tools/trowel.webp'`) tidak terlihat oleh pencarian path lengkap. Satu referensi seperti ini ditemukan dan diperbaiki. Pencarian untuk tahap berikutnya harus mencari nama file dan awalannya, bukan hanya path lengkap.
- `components/*.js` (script klasik) dan `index.html` masih memakai path literal, karena tidak bisa impor modul. Itu tahap 0b.
- Grup `fert/soil` dan `v2/rw_i_bag` isinya sama, tetapi `rw_i_bag` dipanggil lewat `BUB` dengan nama variabel. Menggabungkannya butuh perubahan pada `BUB` dan keputusan folder. Ditunda.
- Pemakaian aset diukur di browser: 644 file diminta sebelum tahap 1, 636 sesudahnya. Selisih 8 = file duplikat yang dihapus. Tidak ada permintaan baru yang gagal.
- Perbandingan piksel terhadap versi sebelum tahap 0: layar Shop dan Peta identik, Rawat dan Inventori hanya beda animasi kecil.


## Kondisi awal (hasil audit)
- 658 file, ±19 MB di `src/assets/`.
- 106 file lepas di `src/assets/images/` tanpa folder.
- `src/assets/images/v2/` berisi 117 file dengan awalan campur (`bg_`, `rw_`, `kd_`, `nv_`, `pt_`).
- Penamaan tidak konsisten (`stage_1` vs `tree_1`, `ui_btn_lock` vs `lock`).
- 8 grup file berisi byte yang sama (duplikat), antara lain:
  - sekop: `soil/shovel`, `tools/trowel`, `v2/rw_i_shovel`
  - gembok: `kit/lock`, `kit/lock_gold`, `kit/lock_gray`, `ui_btn_lock`
  - kursor tangan: `ui/cursor_hand`, `ui/hand_point`
  - tahap/pohon: `stage_1..3` sama dengan `tree_1..3`
  - tanah: `fert/soil` sama dengan `soil/...`
- Audio (`audio/`) sudah terpisah, tapi file bgm ±1,5 MB per file.

## Prinsip
1. **Satu sumber per gambar.** Duplikat dihapus, referensi diarahkan ke satu file.
2. **Path hanya di satu tempat.** Idealnya semua path aset lewat konstanta di `src/constants/assets.js`, sehingga pemindahan file tidak perlu menyentuh banyak kode.
3. **Setiap tahap bisa dibatalkan.** Satu tahap = satu commit.
4. **Verifikasi tiap tahap:** 404 nol di konsol, dan perbandingan piksel per layar terhadap commit sebelumnya.

## Struktur tujuan
```
src/assets/
  audio/          (sudah ada, nama dirapikan)
  backgrounds/    bg_* (rawat, home, peta, shop, kitchen)
  ui/             tombol, panel, ikon navigasi, cursor, gembok
  shop/           ikon dan elemen toko
  inventory/      ikon dan kartu inventori, rak
  garden/         petak, tanah, sekop, tanda bantuan
  crops/          tahap tumbuh dan pohon per tanaman
  fruits/         gambar buah
  seeds/          biji per jenis tanaman
  bags/           karung bibit/pupuk di toko
  fertilizers/    pupuk
  tools/          alat (kaleng air, gunting)
  decor/          sumur, orang-orangan, lentera, semak
  weather/        ikon cuaca
  profile/        avatar dan frame profil
  kitchen/        dapur dan kompor
  daily/          hadiah harian
  loader/         layar loading
```

## Tahap

### Tahap 0 — Persiapan (tanpa mengubah file) ✅
- Buat `src/constants/assets.js` yang memuat semua path sebagai satu objek.
- Ganti path literal di `main.js` dan komponen dengan `ASSET.xxx`. Nama file belum berubah.
- Verifikasi: layar identik, 404 nol.

### Tahap 1 — Hapus duplikat dan file tidak terpakai ⚠️ sebagian
- Kandidat hapus setelah dicek ulang: `tree_1..3` (tidak ditemukan referensi), `lock_gold`, `lock_gray`.
- Untuk duplikat: tentukan satu sumber, ubah `ASSET.xxx` di satu tempat, hapus sisanya.
- Verifikasi: hitung ulang aset yang diminta di browser (`t_used`), pastikan tidak ada yang hilang.

### Tahap 2 — Pindah per folder tujuan (satu folder per commit)
- Urutan: `ui/` → `backgrounds/` → `shop/` → `inventory/` → `garden/` → `crops/` → `fruits/` → `seeds/` → `bags/` → `fertilizers/` → `tools/` → `decor/` → sisanya.
- Setiap commit memindahkan satu kelompok dan memperbarui `assets.js` serta `manifest.json`.
- Verifikasi per commit: 404 nol, perbandingan piksel per layar.

### Tahap 3 — Ganti nama ke pola seragam
- Huruf kecil, pemisah `_`, tanpa awalan acak.
- Dilakukan bersamaan dengan Tahap 2 per kelompok, bukan setelahnya, agar tidak dobel kerja.

### Tahap 4 — Kompresi
- Audio: ukur kualitas vs ukuran (bitrate lebih rendah untuk bgm).
- Gambar `v2/bg_*`: cek apakah ukuran bisa dikurangi tanpa terlihat berbeda di HP.

## Risiko
- **Path dinamis**: kode yang membentuk nama file dari variabel (`V2 + BUB[b][0]`) tidak terlihat oleh pencarian biasa. Mitigasi: rekam aset yang diminta di browser sebelum dan sesudah tiap tahap.
- **Cache HP**: pengguna yang sudah membuka versi lama mungkin memegang file lama. Mitigasi: deploy tiap tahap sebagai commit terpisah, dan tidak menghapus file lama di tahap yang sama dengan pemindahannya.
- **Manifest**: `manifest.json` harus ikut diperbarui, jika tidak preload gagal diam-diam.

## Kriteria selesai
- Tidak ada file lepas di `images/` root.
- Tidak ada duplikat isi (diverifikasi dengan md5).
- Semua path aset ada di `constants/assets.js`.
- Tidak ada 404 di layar mana pun.
- Ukuran total turun (target: ukuran audio dan `v2/bg_*` dikurangi).

## Catatan tahap 2
- Referensi yang diperbarui: path lengkap di semua file (JS, HTML, JSON, komponen), penggabungan `QI + '...'` dan `DI + '...'`, awalan `ASSET_PREFIX.pot` dan `ASSET_PREFIX.stage`, dan satu referensi CSS (`rawat_dirty`) yang sempat terlewat dan memunculkan 404. Pencarian ulang di seluruh repo memastikan tidak ada sisa path lama.
- Verifikasi: 404 nol di layar yang dibuka; jumlah aset yang diminta tetap 636; alur tanam identik; semua literal aset ada di disk (sisa yang tampak hilang adalah template literal dengan variabel, sudah dicek satu per satu).
- Perbandingan piksel Rawat dan Home tidak bisa dipakai di sini: cuaca acak, dan base serta versi baru kebetulan berbeda cuaca (hujan vs cerah). Shop, Peta, dan Inventori bersih.
- Folder yang sudah ada tapi belum dirapikan (`v2/` 117 file, `fert/`, `kit/`, `shop/`) masuk tahap 2 lanjutan. Pemindahan `v2/` berisiko karena `V2 + name` dipakai banyak tempat dan tiap nama harus dipetakan ke folder barunya.

## Catatan tahap 2 lanjutan (v2/)
- `v2/` (118 file) dibagi ke: `backgrounds/`, `hud/`, `nav/`, `potions/`, `garden/`, `ui/icons/`, `ui/cr/`, `ui/ft/`, `ui/sd/`, `ui/tg/`.
- Basis `ASSET_DIR.v2` sekarang `images/`, dan `QV = QI`. Semua pemakaian `V2 + nama` / `QV + nama` memakai subfolder lengkap, misalnya `V2 + BUB[b][0] + '.webp'` dengan nilai `'garden/rw_b_empty'`.
- **Bug yang ditemukan dan diperbaiki**: penulisan ulang nama dasar mengubah `class="bg"` di HTML menjadi `class="backgrounds/bg"` (nama `bg` juga dipakai sebagai class). Latar Peta hilang karena elemen `.bg` tidak lagi punya kelas. Sekarang dikembalikan, dan regresi hilang (Peta 1 px beda).
- Pelajaran: penulisan ulang nama tanpa ekstensi harus memeriksa `class`/`id` di HTML dan CSS. Pemeriksaan "nama tersisa" dan tes 404 di semua route (termasuk Peta) wajib dijalankan.
- Verifikasi: 881 path literal ada di disk; tidak ada nama `v2` tersisa tanpa subfolder; 404 nol di semua route; alur tanam identik; perbandingan piksel: Peta 1 px, Home 4 px, Shop 0, Rawat dan Inventori hanya beda animasi/cuaca.

## Catatan tahap 2 — rename folder (selesai)
Folder lama dinamai ulang ke struktur tujuan. Hanya awalan folder yang berubah; nama file tetap.
| Lama | Baru |
|---|---|
| `fert/` | `fertilizers/` |
| `pack/` | `bags/` |
| `profil/` | `profile/` |
| `kit/` | `ui/kit/` |
| `btn/` | `ui/btn/` |
| `inv/` | `inventory/` |
| `rack/`, `fridge/` | `inventory/rack/`, `inventory/fridge/` |
| `stek/` | `garden/greenhouse/` |
| `apple_stages/` | `crops/apple_stages/` |
| `ingr/` | `ingredients/` |
| `soil/`, `rw/` | `garden/soil/`, `garden/rw/` |
| `rawat/` (dekorasi: semak, lentera, orang-orangan, sumur) | `decor/` |

Verifikasi: 930 path literal ada di disk; tidak ada sisa nama folder lama (termasuk penggabungan `QI + 'btn/…'`); 404 nol di semua route; perbandingan piksel: Shop, Inventori, Peta identik; Home 27 px; Rawat 1390 px (noise cuaca).

**Folder `super/` sudah dinamai ulang menjadi `pending/`** (aset fitur yang belum dipasang: buah emas dan permata untuk Stek/Pot, lihat `pending/README.md`). Keputusan fungsi item tetap menunggu jawaban di README.

**Belum dikerjakan**: folder `icons/`, `daily/`, `loader/`, `kitchen/`, `weather/`, `shop/`, `tools/`, `seeds/`, `pots/`, `badges/`, `crops/`, `fruits/`, `garden/`, `backgrounds/`, `ui/`, `hud/`, `nav/`, `potions/`, `ui/icons/`, `ui/cr/`, `ui/ft/`, `ui/sd/`, `ui/tg/` sudah sesuai struktur tujuan dan tidak perlu diubah. Yang tersisa: tahap 0b, tahap 3 (penamaan), dan tahap 4 (kompresi).

## Tahap 0b — komponen (selesai)
- `components/*.js` dijadikan ES module dan diimpor dari `main.js`. `window.Snd`, `window.Wx`, `window.Prof` diganti ekspor. Path literal di komponen diganti `ASSET`/`ASSET_DIR` (kunci baru: `ui_btn_close`, `audio`, `profile`, `weather`).
- `preload.js` tetap klasik (loader).
- Bug yang ditemukan saat tes: `helpers.js` memakai `Wx` tanpa impor (`raining()`), menyebabkan `Wx is not defined`. Diperbaiki dengan impor; tercatat sebagai pengecualian lapisan di ARCHITECTURE.md.
- Verifikasi: tidak ada error di konsol; tidak ada 404; alur tanam sama; profil identik; Shop dan Peta identik piksel; Home dan Rawat/Inventori beda hanya partikel hujan acak.
- **Tidak diubah**: path literal di `index.html` (±127). HTML statis tidak bisa mengimpor konstanta. Dibiarkan sebagai literal; dicatat sebagai batas yang diterima kecuali nanti dibuat build step atau render dari JS.
- Belum diperiksa: membuka profil lewat hash `#/profil` langsung (deep link) — tes lewat tombol profil berhasil.

## Tahap 3 — penamaan (selesai untuk pola yang disepakati)
- Semua webp sudah `lowercase_underscore` (diperiksa; tidak ada pelanggaran).
- Audio sebelumnya memakai `-` (`sfx-coin.mp3`). Diganti menjadi `_` (`sfx_coin.mp3`) agar konsisten dengan webp. `audio.js` diperbarui.
- `super/` → `pending/`, `CATATAN.md` → `README.md` (karena ini folder dokumentasi aset, bukan aset runtime).
- Manifest diperbarui; tes 404 menangkap referensi yang tertinggal di manifest (sebelum diperbaiki).
- Penamaan folder tidak diseragamkan lebih jauh: nama file di dalam folder fungsi (misalnya `hud/hd_coin.webp`) sengaja dipertahankan, karena awalan itu menjaga asal aset dari masa v2. Mengubahnya butuh tabel rename terpisah dengan risiko tabrakan.

## Tahap 4 — kompresi (dianalisis, tidak diterapkan massal)
Total aset 20 MB: webp 14,0 MB (683 file), audio 4,3 MB.
- **Webp lossy q80** (uji 44 file >50 KB): 5,79 → 4,16 MB (-28%), tapi PSNR 36–39 dB. Berpotensi terlihat pada gradasi latar. Tidak diterapkan.
- **Webp q88**: 5,79 → 5,36 MB (-7%), PSNR median 41,5. Penghematan terlalu kecil untuk risiko visual. Tidak diterapkan.
- **Webp q92**: -1%. Tidak berarti.
- **Ubah dimensi** latar: tidak dilakukan. Beberapa latar dipakai dengan `border-image` dengan nilai `slice` dalam piksel, jadi mengubah ukuran akan menggeser potongan sudut.
- **Audio**: bgm sudah 64–85 kbps. Menurunkan bitrate lagi menghemat ±0,9 MB, tapi kualitas musik harus didengarkan dulu. Tidak diterapkan.

Kesimpulan: kompresi tidak memberi banyak hasil tanpa menurunkan kualitas atau mengubah cara latar dipotong.

**Revisi rekomendasi (koreksi)**: sebelumnya disarankan menghapus aset yang tidak terpakai untuk menghemat ukuran. Audit runtime (668 dari 683 file diminta saat menjelajah layar) menunjukkan 13 file yang tidak diminta, dan semuanya audio yang dipakai lewat nama di `audio.js`. Tidak ada aset gambar yang terbukti tidak terpakai. Artinya penghapusan tidak akan banyak mengurangi ukuran. Hapus aset hanya setelah audit cakupan penuh (semua layar, popup, tutorial, dan suara dipicu). Penghematan yang realistis tetap kecil.

Langkah yang lebih berdampak sekarang adalah struktur kode: `main.js` masih sekitar 1.800 baris dan belum dipecah per layar (lihat rencana di ARCHITECTURE.md). Itu lebih mendesak daripada aset.
