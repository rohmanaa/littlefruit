# Rencana Migrasi Littlefruit (Fruvia Tales): Vite + Komponen UI + Dapur

Dokumen ini melengkapi `planning/refactor-views.md` dan `planning/assets-migration.md`.
Tujuannya satu: **satu game, satu cara kerja**, dengan Dapur (kompor, blender, meja olah, oven) masuk sebagai bagian game, bukan proyek terpisah.

Status dokumen (13 Des 2026), keputusan yang sudah diambil:
- Kerangka UI: **React + Vite** (dikonfirmasi pemilik: pakai React umum, bukan kerangka lain).
- Target akhir: **APK Android** (portrait), dibungkus dengan Capacitor.
- Hasil masak dijual lewat **Shop** dulu. Pasar sungguhan menjadi ide lanjutan (bagian 11).
- Bahan sayur dan buah nanti dari **hasil panen** kebun. Gambar sayurnya belum ada, jadi dipakai placeholder.

Yang masih terbuka ada di bagian 10.

---

## 1. Kondisi sekarang

### Repo littlefruit (JavaScript biasa, tanpa build)
| Hal | Kondisi |
|---|---|
| Teknologi | HTML/CSS/JS, ES module, dilayani statis (`vercel.json`: tanpa build) |
| Logika utama | `src/main.js` ± 1.829 baris, ± 458 deklarasi fungsi/konstanta |
| Markup | `index.html` ± 296 baris berisi semua layar |
| CSS | `main.css` ± 2.072 baris, `ui.css`, `profile.css` |
| Sudah dipecah | `views/fridge.js`, `views/rack.js`, `views/map.js`, `services/*`, `stores/state.js`, `constants/*`, `utils/*`, `components/{audio,common,profile,weather}` |
| Belum dipecah | Shop, Inventori, Rawat (garden), quest, achievement, daily, simpan/muat (`saveGame`/`loadGame`) |
| Aset | ± 16 MB gambar, ± 4,4 MB audio, ± 644 file diminta saat jalan |
| Aturan | penamaan `<fitur>-<bagian>`, `scripts/check-names.mjs` dengan baseline yang hanya boleh menyusut |
| Rencana lama | README: disiapkan untuk Vue 3 + Vite + Pinia. **Diganti: React + Vite** (lihat 2.1) |

### Dapur (proyek terpisah, React 18 + Vite 5)
| Hal | Kondisi |
|---|---|
| Layar jadi | Layar dapur depan, Kompor (Sup Sayur + 5 selai), Blender (5 jus) |
| Layar belum | Meja Olah dan Oven (masih "Segera hadir") |
| Alur masak | tuang air (sup) → ketuk bahan satu per satu → masak → aduk → tuang/jual |
| Efek | mesin partikel canvas, kamera zoom/getar, cahaya, getar HP, parallax saat geser |
| Navigasi | geser antar alat, Blender paling kiri, Oven paling kanan, tanpa putaran |
| Data | resep, bahan, stok awal, harga jual (tetap di dalam kode, belum tersambung ke game) |
| State | stok dan koin hanya di state React: **hilang saat game ditutup** |
| Aset | folder lokal `Cooking/assets` (± 120 file webp/png/jpg), SFX di `public/sfx` (21 mp3) |
| Pelanggaran aturan repo | banyak nama class pendek (`.pot`, `.flame`, `.tok`, `.cam`, …) |

### Selisih yang harus ditutup
1. Dua teknologi berbeda (JS biasa vs React).
2. Dua sumber state (Dapur tidak tahu koin/buah/stok milik game).
3. Dua gaya penamaan dan struktur folder.
4. Aset dan suara tersimpan di dua tempat.

---

## 2. Keputusan yang diperlukan (Tahap 0)

### 2.1 Kerangka UI: **React + Vite** (diputuskan)
README repo awalnya merencanakan Vue 3 + Vite + Pinia, tetapi Dapur sudah dibuat dengan React. Diputuskan memakai **React**, sehingga Dapur dipakai apa adanya dan README repo diperbarui. Perbandingan di bawah dipertahankan sebagai catatan alasan.

| | Vue 3 + Pinia | React |
|---|---|---|
| Selaras dengan rencana repo | **Ya** (folder dan README sudah menyiapkannya) | Tidak, rencana harus diubah |
| Dapur | ditulis ulang ke komponen Vue; logika dan efek bisa dipakai ulang | dipakai apa adanya |
| Repo littlefruit | dimigrasi ke Vue | dimigrasi ke React |
| `stores/state.js` | jadi store Pinia | jadi store Zustand |
| Pekerjaan total | sedang | sedang (Dapur hemat, repo sama berat) |

**Keputusan:** React 18 + Vite. Untuk state: Zustand (setara Pinia, ringan, mudah disimpan ke `localStorage`). Struktur folder `components/`, `views/`, `stores/`, `constants/`, `services/`, `utils/` tetap dipakai; `composables/` diganti nama `hooks/`. README repo perlu diperbarui di Tahap 1.

**Vite dan React:** Vite adalah alat build (pengubah JSX/modul jadi file untuk browser), bukan bagian React. Tanpa Vite, React bisa dimuat dari CDN tapi tanpa JSX, tanpa hot reload, dan menyulitkan paket npm serta APK, jadi tidak dipakai. Vite dipasang bertahap: dulu menjalankan game lama tanpa React (Tahap 1), lalu React hanya untuk Dapur di halaman yang sama (Tahap 4), lalu layar lain menyusul (Tahap 5).

**Karena React dipilih, Dapur tidak perlu ditulis ulang. Yang disesuaikan hanya nama class, sumber data, dan lokasi file. Bagian ini tidak bergantung pada kerangka UI:**
- mesin partikel (`fx/Particles`), diubah jadi kelas JS biasa
- data resep/bahan/jus, jadwal tahap masak (`stageAt`)
- modul suara dan getar
- seluruh CSS animasi (hanya nama class diganti)
- semua gambar dan SFX

### 2.2 Keputusan lain
| # | Keputusan | Usulan |
|---|---|---|
| 1 | Bahasa | JavaScript saja dulu. TypeScript ditunda sampai migrasi selesai. |
| 2 | Pengelola paket | npm |
| 3 | Hosting | tetap Vercel, `buildCommand: vite build`, output `dist` |
| 4 | Target Android | **Diputuskan: APK** lewat Capacitor (bungkus web jadi APK) |
| 5 | Sumber bahan dapur | **Diputuskan:** buah dan sayur dari hasil panen; bahan dapur dari Shop (lihat Tahap 4) |
| 5b | Tempat jual hasil masak | **Diputuskan:** Shop dulu; pasar sungguhan nanti (bagian 11) |
| 6 | Cabang kerja | `feat/vite`, tiap tahap satu commit (sesuai prinsip repo) |

### 2.3 Persiapan sebelum menyentuh kode
- Rekam **baseline**: tangkapan layar tiap layar (Home, Rawat, Peta, Shop, Inventori, Kulkas, Rak, Profil) di ukuran 393×742 dan 360×800.
- Catat jumlah permintaan aset dan 404 di konsol (sekarang: 644 file, 0 gagal).
- Jalankan `node scripts/check-names.mjs` dan simpan hasilnya.
- Buat salinan file simpanan pemain (`localStorage`) contoh untuk uji kompatibilitas.

**Selesai bila:** keputusan 2.1 dan 2.2 tertulis, baseline tersimpan.

---

## 3. Peta tahapan

```
Tahap 0  Keputusan & baseline
Tahap 1  Fondasi Vite (perilaku sama persis)
Tahap 2  Selesaikan pemecahan main.js (logika terpisah dari tampilan)
Tahap 3  Cangkang aplikasi (router, HUD, nav, audio, modal/toast)
Tahap 4  Dapur masuk ke game (data, state, aset, nama)
Tahap 5  Layar lain jadi komponen, satu per satu
Tahap 6  Dapur lengkap (Meja Olah, Oven, Kue) + quest
Tahap 7  Android, performa, offline
Tahap 8  QA dan rilis
```

Tahap 4 dan Tahap 5 bisa jalan bergantian, tetapi **Tahap 2 harus lebih dulu** karena Dapur perlu state yang sudah rapi.

---

## 4. Rincian tiap tahap

### Tahap 1. Fondasi Vite (tanpa mengubah perilaku)
Tujuan: game yang sama, dijalankan oleh Vite.

1. Tambah `package.json`, `vite.config.js`, `.gitignore` (node_modules, dist).
2. Pindahkan `index.html` ke akar sebagai entry Vite; `src/main.js` tetap entry.
3. Jadikan `components/*.js` yang masih script klasik sebagai modul ES (README sudah mencatat ini sebagai rencana).
4. Aset: biarkan di `src/assets/`, dipakai lewat `constants/assets.js` (sudah satu pintu). Vite menambahkan hash nama file.
5. `vercel.json`: `buildCommand: "vite build"`, `outputDirectory: "dist"`.
6. Pindahkan font (Baloo 2, Lilita One) ke file lokal agar tidak bergantung pada Google Fonts (juga memperbaiki mode offline di Android).

Verifikasi:
- tidak ada 404 di konsol, jumlah permintaan sama dengan baseline
- perbandingan piksel tiap layar terhadap baseline
- `check-names` tidak menambah pelanggaran
- simpanan pemain lama tetap terbaca

Selesai bila: `npm run dev` dan `npm run build` jalan, game identik dengan baseline.

### Tahap 2. Selesaikan pemecahan `main.js`
Mengikuti `planning/refactor-views.md` (urutan dan aturan yang sama), dengan tambahan:

| Urutan | Pekerjaan | Catatan |
|---|---|---|
| 3 | `views/shop.js` | banyak tab, bergantung buah dan koin |
| 4 | `views/inventory.js` | setelah Kulkas dan Rak stabil |
| 5 | `views/garden.js` (Rawat) | terbesar, kerjakan terakhir |
| 6 | quest, achievement, daily, profil | tiap popup jadi view sendiri |
| 7 | `stores/save.js` | `saveGame`/`loadGame`, **tambah nomor versi simpanan** |

Tambahan di tahap ini:
- **Versi simpanan:** simpan `saveVersion` dan fungsi migrasi, supaya perubahan struktur (termasuk stok dapur) tidak merusak pemain lama.
- **Uji logika murni:** tulis tes untuk `utils/helpers.js` dan `services/*` (harga, tumbuh, pembusukan, hujan) memakai Vitest. Ini jaring pengaman untuk tahap-tahap berikutnya.
- Tiap langkah memakai pemindahan fungsi dengan AST dan verifikasi (a) sampai (e) seperti yang sudah ditulis di dokumen refactor.

Selesai bila: `main.js` hanya berisi inisialisasi (kurang dari ± 200 baris), semua layar punya `views/*.js`.

### Tahap 3. Cangkang aplikasi
Tujuan: kerangka yang sama untuk semua layar, siap menampung Dapur.

1. Pasang React 18 dan **router** (React Router) (Home, Rawat, Dapur, Peta, Shop, Inventori, Kulkas, Rak).
2. Komponen bersama: `HudBar` (profil, koin, gem), `NavBar` bawah, `Toast`, `Modal`, `Loader`.
3. Layanan jadi modul/hook: `useAudio` (membungkus `Snd`), `useHaptics`, `useToast`.
4. Store: `stores/state.js` menjadi store Zustand, tetap menyimpan ke `localStorage` lewat `stores/save.js`.
5. Skala panggung: satu komponen `Stage` yang mengatur ukuran 768×1376 dan margin potong (`--crop`, `--ui`), diambil dari Dapur (`fit()` di `App.jsx`), dipakai semua layar.
6. Satu layar dipindah sebagai percobaan (Kulkas, paling kecil), lalu bandingkan dengan baseline.

Selesai bila: Kulkas berjalan sebagai komponen di router; layar lain masih jalan lewat jembatan lama.

### Tahap 4. Dapur masuk ke game
Dapur dipindahkan ke struktur repo. **Ini tahap paling penting untuk pertanyaan awal ("apakah strukturnya sudah sama").**

#### 4.1 Struktur tujuan
```
src/
  constants/
    kitchen.js          # RECIPES, ITEMS dapur, JUICES, STOCK awal, harga
  stores/
    kitchen.js          # stok dapur, resep terbuka, statistik masak (ikut tersimpan)
  services/
    cooking.js          # stageAt, jadwal tahap, pembayaran, pengurangan stok
  hooks/
    useStage.js         # skala panggung + geser antar alat
    useParticles.js     # pembungkus mesin partikel
  components/
    kitchen/            # TrayBahan, PanelResep, TossBahan, Sprinkle, BarProgres,
                        # PanciMasak, Tungku, GelasBlender, Reveal, TombolPanah
    fx/                 # Particles (kelas JS), Cahaya, Vinyet, CahayaApi
  views/
    kitchen/
      KitchenHome.*     # dapur depan, titik ketuk alat
      Kompor.*
      Blender.*
      MejaOlah.*        # Tahap 6
      Oven.*            # Tahap 6
  styles/
    kitchen.css         # hanya nama berawalan kitchen-
    kitchen-fx.css      # hanya nama berawalan fx-
  assets/
    images/kitchen/     # bg, pov_*, kompor/, blender/, selai/, jus/, bahan/
    audio/sfx/          # satu file per efek (nama file = nama suara)
```

#### 4.2 Pemetaan nama class (contoh; skrip `check-names` jadi wasit)
| Lama | Baru |
|---|---|
| `.pot`, `.potwrap` | `.kitchen-pot`, `.kitchen-pot-wrap` |
| `.flame` | `.kitchen-hob` |
| `.recipe`, `.recipe.compact` | `.kitchen-recipe`, `.kitchen-recipe.is-compact` |
| `.tray`, `.tok`, `.toss`, `.sprinkle` | `.kitchen-tray`, `.kitchen-token`, `.kitchen-toss`, `.kitchen-sprinkle` |
| `.cam`, `.fxlayer`, `.light`, `.vignette` | `.fx-cam`, `.fx-layer`, `.fx-light`, `.fx-vignette` |
| `.bl-*` (blender) | `.blender-*` |
| `.stage`, `.view` | `.kitchen-stage`, `.kitchen-view` |
| state `.on`, `.off`, `.low`, `.ok` | `.is-on`, `.is-off`, `.is-low`, `.is-ok` |

#### 4.3 Data dan state
- `RECIPES`, `ITEMS`, `JUICES` pindah ke `constants/kitchen.js`; gambar lewat `constants/assets.js` (satu pintu).
- **Stok dapur pindah ke store dan disimpan.** Bentuk usulan:
  ```
  kitchen: { pantry: { bumbu, gula, tepung, telur, susu, mentega }, cooked: {…}, unlocked: […] }
  ```
- **Buah dan sayur tidak lagi stok tetap.** Bahan buah (apel, stroberi, jeruk, mangga, anggur) dan sayur (wortel, kentang, tomat, brokoli) **diambil dari inventori hasil panen** lewat `services/fruits.js`. Bahan kurang berarti resep tidak bisa dimasak, dan tombolnya menunjukkan apa yang kurang.
- **Sayur: gambar belum ada.** Selama belum ada, dipakai gambar sementara dan ditandai di bagian 6. Mengganti gambar nanti cukup mengganti file dan nama item, tanpa mengubah kode Dapur.
- Koin hasil jual masuk ke `S.gold` yang sama dengan game, bukan `coins` terpisah.
- **Jual lewat Shop.** Hasil masak (sup, selai, jus, kue) masuk **inventori** sebagai barang jual, lalu dijual di Shop dengan harga tetap. Tombol "Jual" di Blender sekarang diganti "Simpan ke tas"; koin baru didapat saat menjual di Shop, sehingga alurnya sama untuk semua alat.
- Setiap resep punya satu field `hargaJual`. Saat pasar sungguhan datang (bagian 11), harga tinggal dibuat dinamis tanpa mengubah resep.

#### 4.4 Ekonomi bahan dapur (perlu diputuskan, usulan)
| Bahan | Sumber |
|---|---|
| Buah | panen kebun (kulkas) |
| Sayur | panen kebun (gambar belum ada, pakai placeholder) |
| Gula, tepung, bumbu | Shop, tab baru **Bahan Dapur** |
| Telur, susu, mentega | Shop dulu (usulan, belum dijawab); nanti dari peternakan kecil (opsional, Tahap 6+) |
| Air | gratis |

Harga jual selai/jus/sup/kue ditetapkan agar **lebih untung dari menjual buah mentah** (alasan pemain masak). Isi tabel harga di `constants/kitchen.js`; satu tempat untuk seimbangkan.

#### 4.5 Aset dan suara
- Pakai ulang yang sudah ada di repo: `images/ingredients/{gula,tepung,telur,susu,mentega}.webp`, `images/kitchen/{bg,stove}.webp`.
- Tambahkan ke repo: `bumbu.webp` (kantong bumbu), gambar tungku (4 frame), latar POV tiap alat, sprite panci/selai/jus/blender.
- Gambar sementara yang perlu diganti seni final: kantong bumbu (sudah diganti), ikon sup.
- SFX Dapur (21 file) pindah ke `src/assets/audio/sfx/` dan dipanggil lewat `Snd` yang sudah ada (tambahkan kategori efek dapur). Satu file per efek, nama file = nama efek, agar mudah diganti.
- Daftarkan semua path di `constants/assets.js`; **tidak ada path literal** di komponen.
- Ubah semua gambar besar (JPG latar) menjadi WebP; ukuran total dapur dijaga di bawah ± 6 MB dan dimuat malas (hanya saat masuk Dapur).

#### 4.6 Mesin partikel dan efek
- `fx/Particles` dijadikan kelas JS murni (`emit(kind, x, y, opts)`), bukan komponen kerangka; dipakai Dapur dan bisa dipakai layar lain (panen, siram).
- Aturan kinerja: batas 260 partikel, loop hanya jalan saat ada partikel, hormati `prefers-reduced-motion`.
- Getar HP lewat satu `useHaptics` (Capacitor Haptics di Android, `navigator.vibrate` di web).

#### 4.7 Pemeriksaan tahap ini
- `node scripts/check-names.mjs` tanpa pelanggaran baru dari berkas dapur.
- Alur uji (otomatis, Playwright): Sup Sayur lengkap, 5 selai, 5 jus, geser antar alat, batal di tengah masak, stok habis, simpan lalu muat ulang.
- Uji simpanan: tutup dan buka game di tengah stok dapur berubah, stok harus sama.
- Tangkapan layar dibandingkan dengan versi React sekarang (baseline Dapur) di 393×742 dan 360×800.

Selesai bila: Dapur berjalan di repo, memakai koin/stok/buah game, tersimpan, lolos `check-names`.

### Tahap 5. Layar lain jadi komponen
Urutan dari yang termudah ke tersulit (selaras dengan urutan refactor):

1. Kulkas, Rak Alat (sudah di Tahap 3 sebagai percobaan, rampungkan)
2. Peta
3. Profil, quest, achievement, daily
4. Shop (tambah tab **Bahan Dapur**)
5. Inventori (tambah kategori **Hasil Masak**)
6. Home
7. Rawat (garden), paling terakhir

Aturan tiap layar: satu commit, perbandingan piksel dengan baseline, uji fungsional (buka, tutup, aksi utama) sebelum dan sesudah, `check-names` baseline menyusut.

Selesai bila: `index.html` hanya berisi satu elemen akar dan semua layar lewat router.

### Tahap 6. Dapur lengkap
1. **Meja Olah**: adonan kue (tepung, telur, susu, mentega, gula + buah). Interaksi ketuk-bahan yang sama; tambah gerak mengaduk dan menguleni (geser/ketuk beruntun).
2. **Oven**: memanggang dengan pengatur waktu dan suhu; risiko gosong bila terlambat (interaksi tekan tepat waktu).
3. **Resep Kue Buah** (satu per jenis buah, mengikuti pola selai/jus).
4. Buku resep: resep terbuka bertahap (naik level atau beli).
5. Quest dan achievement dapur (masak pertama, 10 jus, 5 jenis selai, dst.).
6. Tutorial singkat tahap pertama masak (ketuk air, ketuk bahan).
7. Seimbangkan harga dan durasi, tampilkan "untung bersih" di panel resep.

### Tahap 7. Android (APK), kinerja, offline
1. Capacitor: build APK debug, lalu AAB untuk Play Store; ikon, splash, orientasi portrait terkunci.
   - Tombol **Back Android** ditangani: dari layar Masak kembali ke dapur, dari dapur ke Home, bukan menutup aplikasi.
   - Getar lewat plugin Haptics Capacitor (lebih andal daripada `navigator.vibrate`).
   - Progres tersimpan lewat penyimpanan lokal perangkat (Capacitor Preferences).
   - Semua aset, font, dan SFX dikemas di dalam APK, tanpa permintaan jaringan.
   - Perbaikan kinerja yang sudah diketahui: jam masak Kompor sekarang memperbarui state tiap 50 ms (layar digambar ulang ± 20 kali per detik). Pindahkan ke `requestAnimationFrame` dan perbarui hanya bar progres dan gambar panci.
2. Anggaran kinerja:
   - muat awal ≤ 3 MB, selebihnya malas per layar
   - 60 fps di perangkat kelas menengah saat Dapur (partikel + blur)
   - blur geser (`filter`) bisa dimatikan otomatis bila FPS turun
3. Aset: gabungkan sprite kecil jadi atlas bila permintaan masih banyak; bundel audio ke OGG/MP3 dengan bitrate wajar.
4. Offline: service worker atau pemuatan lokal Capacitor; font dan aset lokal.
5. Uji di perangkat nyata (Android lama dan baru), termasuk layar tinggi (rasio 20:9 dan lebih).
6. Getar, suara, pause saat aplikasi ke latar belakang.

### Tahap 8. QA dan rilis
1. Regresi penuh semua layar terhadap baseline.
2. Uji migrasi simpanan dari versi lama ke baru.
3. Uji beban: sesi 30 menit tanpa kebocoran memori (terutama partikel dan interval).
4. Aksesibilitas: label tombol, kontras, `prefers-reduced-motion`.
5. Rilis bertahap (internal, lalu uji tertutup), pantau kerusakan.

---

## 5. Risiko dan penanganan

| Risiko | Dampak | Penanganan |
|---|---|---|
| Migrasi Rawat (layar terbesar) merusak alur inti | tinggi | dikerjakan terakhir, baseline piksel + uji alur, satu commit per langkah |
| Simpanan pemain lama rusak setelah struktur state berubah | tinggi | `saveVersion` + migrasi + uji dengan simpanan contoh (Tahap 2) |
| Dua gaya kode bertahan lama | sedang | batasi: Dapur dan layar baru langsung memakai gaya baru; jangan ada fitur baru di cara lama |
| Ukuran aset membengkak (sudah ± 20 MB) | sedang | muat malas per layar, WebP, atlas, anggaran per tahap |
| Efek berat di HP murah (partikel, blur, cahaya) | sedang | batas partikel, matikan blur otomatis, opsi "efek rendah" di pengaturan |
| Keputusan kerangka berubah di tengah jalan | tinggi | sudah diputuskan: React + Vite; ubah hanya lewat perubahan dokumen ini |
| Nama class bentrok saat digabung | sedang | semua nama baru berawalan fitur; `check-names` jadi syarat commit |
| Gambar sementara terbawa ke rilis | rendah | daftar "aset sementara" di bagian 6, dicek di Tahap 8 |

---

## 6. Daftar aset yang masih perlu

| Aset | Status | Catatan |
|---|---|---|
| Kantong bumbu | ada | dari kiriman pengguna, perlu masuk repo (`ingredients/bumbu.webp`) |
| Tungku 4 frame (mati, biru, oranye, campuran) | ada | masuk `images/kitchen/` |
| Latar POV (kompor, blender, meja, oven) dan dapur depan | ada | JPG, ubah ke WebP |
| Sprite panci, selai (5 rasa), jus (5 rasa), gelas, blender | ada | rapikan nama |
| Ikon air (teko) | ada (dari sprite blender) | |
| Gambar sayur (wortel, kentang, tomat, brokoli) | **placeholder** | final menunggu seni hasil panen; ganti file saja |
| Ikon sup dan hasil masak lain | ada sebagian | lengkapi untuk inventori |
| Meja Olah, Oven, sprite adonan/kue | **belum** | Tahap 6 |
| SFX adonan, oven, timer oven | **belum** | Tahap 6 |
| Gambar telur retak, tepung jatuh (efek) | **belum** | opsional Tahap 6 |

---

## 7. Perkiraan ukuran pekerjaan

Ukuran relatif, bukan janji tanggal. Satuan: S (kecil, ± 1 hari), M (sedang, 2 sampai 4 hari), L (besar, ± 1 minggu atau lebih).

| Tahap | Ukuran | Bergantung pada |
|---|---|---|
| 0 Keputusan & baseline | S | n/a |
| 1 Fondasi Vite | S-M | 0 |
| 2 Pecah `main.js` | L (terbesar di fondasi) | 1 |
| 3 Cangkang aplikasi | M | 2 |
| 4 Dapur masuk | M-L | 2, 3 |
| 5 Layar lain jadi komponen | L | 3 (bisa paralel sebagian dengan 4) |
| 6 Dapur lengkap | L | 4 |
| 7 Android & kinerja | M | 4 atau 5 |
| 8 QA & rilis | M | semua |

**Jalur tercepat untuk melihat Dapur di game:** Tahap 0, 1, sebagian 2 (state dan save), sebagian 3 (cangkang minimal), lalu Tahap 4. Layar lain bisa menyusul.

---

## 8. Urutan kerja yang disarankan (langkah pertama)

1. Tahap 0: kerangka sudah diputuskan (React + Vite); jawab keputusan 2.2 dan pertanyaan terbuka.
2. Rekam baseline layar dan hitung permintaan aset.
3. Tahap 1: Vite berjalan, identik dengan baseline.
4. Tahap 2 bagian state/save: pindahkan stok dan koin ke store + `saveVersion`.
5. Tahap 4 untuk layar **Kompor** dulu (paling banyak interaksi), lalu Blender.
6. Tinjau bersama sebelum lanjut ke Tahap 5 dan 6.

---

## 9. Definisi selesai (seluruh proyek)

- Satu kerangka UI, satu alur build, satu gaya penamaan.
- `check-names` lolos tanpa baseline lama.
- Semua layar lewat router dan memakai HUD, audio, toast, dan store yang sama.
- Dapur memakai buah, koin, dan stok dari game dan tersimpan.
- Simpanan pemain lama tetap terbaca.
- Muat awal ≤ 3 MB, 60 fps di perangkat menengah.
- APK terpasang dan bermain tanpa jaringan.

---

## 10. Pertanyaan terbuka

Sudah diputuskan:
1. ~~Kerangka UI~~: **React + Vite**.
2. ~~APK atau web~~: **APK** (Capacitor).
3. ~~Sumber sayur~~: **hasil panen** kebun (gambar menyusul).
4. ~~Tempat jual hasil masak~~: **Shop** dulu, pasar sungguhan nanti.

Masih terbuka:
5. Telur, susu, dan mentega dipakai untuk Kue saja, atau juga Sup dan Jus? Dibeli di Shop saja, atau nanti dari peternakan?
6. Berapa lama durasi masak yang nyaman (sekarang: sup ± 8 detik, selai ± 30 detik, jus ± 8 detik)?
7. Apakah perlu opsi "efek rendah" di pengaturan untuk HP lama?
8. HP paling murah yang mau didukung (untuk menetapkan anggaran kinerja: jumlah partikel maksimum, kapan blur dimatikan)?

---

## 11. Ide lanjutan (belum dijadwalkan)

- **Pasar sungguhan:** tempat jual dengan harga yang naik turun (permintaan, hari tertentu), pembeli yang meminta pesanan, atau pemain lain. Syarat: `hargaJual` sudah satu field per resep (bagian 4.3), jadi harga dinamis tinggal menggantikannya.
- **Peternakan kecil** untuk telur, susu, dan mentega.
- **Resep rahasia / terbuka bertahap** lewat level atau quest.

---

## 12. Status pengerjaan (diperbarui 13 Des 2026)

| Tahap | Status | Catatan |
|---|---|---|
| 0 Keputusan & baseline | sebagian | keputusan tertulis; baseline layar dan `check-names` sudah dicatat (commit `0a71453`) |
| 1 Fondasi Vite | selesai (kode) | `3a9bcbe`. `npm run build` belum bisa dijalankan dari sandbox, perlu dicek di mesin pemilik |
| 2 Pecah `main.js` | berjalan | `main.js` 1.581 baris (dari ± 1.829). Shop, Inventori, pembelian, pot, dan sebagian Rawat sudah keluar |
| 3 Cangkang React | belum | belum ada React di repo |
| 4 Dapur | belum | |
| 5–8 | belum | |

### Yang sudah keluar dari `main.js` (fungsi murni dengan tes)
- `services/plot-view.js`: teks status petak (`statusTextOf`), posisi popover (`popPlacement`), keadaan tombol aksi.
- `services/planting.js`: aturan pupuk (`fertBlock`, `fertPatch`), pilih bibit (`hasSeed`, `seedPickPatch`).
- `services/daily.js`: streak, hari fokus, halaman, hadiah harian.
- `services/quest.js`: nilai, status, jumlah selesai, kotak besar, dan titik klaim quest.
- `services/achievement.js`: target per stage, status stage, total dan jumlah per kategori.
- `stores/save.js`: nilai awal pemain baru (`freshPlayerFields`), di samping `SAVE_VERSION` dan migrasi.

### Sisa Tahap 2
- Rawat: efek dan aksi panel, ramuan, progres (naik level dan kunci fitur).
- Quest: data dan tampilan (`renderQuest`, `giveRw`). Aturan kemajuan sudah keluar.
- Profil. Achievement: aturan sudah keluar, data dan tampilan masih di `main.js`.
- Home.

### Tes
- `npm test` menjalankan `tests/*.test.mjs`: 56 tes, semua lulus.
- `node scripts/check-names.mjs`: tidak ada pelanggaran baru.

### Perlu dicek di HP (belum diuji di browser)
- Pupuk: petak kosong tahap 5, dan tanaman yang sudah tanam.
- Hadiah harian: klaim hari pertama, dan saat ada hari yang bolong.
- Pilih bibit dan ramuan di Rawat.
