# Rencana pemecahan main.js per layar

Status: **Kulkas, Rak Alat, Peta, Shop, Inventori, dan dialog beli/jual selesai**. Sisanya: Rawat.

## Urutan (dari yang paling kecil dan paling terisolasi)
1. ✅ Kulkas (`views/fridge.js`) dan Rak Alat (`views/rack.js`), beserta `services/fruits.js`, `services/tools.js`, `components/common/toast.js`, `utils/dom.js`.
2. ✅ Layar Peta (`views/map.js`): seluruh bagian dibungkus `initMap({ render, showTab })`. Progres `ALLW`/`wState` dipindah ke `stores/state.js`. `qadd` dipindah ke `services/progress.js`.
3. ✅ Layar Shop (`views/shop.js`): state tab/halaman, render kartu, buka/tutup, wiring tab dan halaman dipindah ke `initShop()`. Ekonomi `canPay`/`pay` ke `services/shop.js`. Perdagangan buah (`addFruit`, `sellValue`, `sellFruit`, `sellQuote`) ke `services/fruits.js`. **Belum dipindah**: handler klik pembelian (paket, pot, pupuk, dialog beli/jual `ask`/`askSell`), karena bercampur dengan logika Inventori dan Rawat. Masuk langkah berikutnya bersama dialog.
4. ✅ Layar Inventori (`views/inventory.js`): state tab/halaman/pilihan, render grid, detail item, dan konfirmasi pakai/jual. `initInv(ctx)` menerima callback lazy (`render`, `rwShow`, `applyPot`, `openStek`, `showTab`, `doFert`, `usePotion`). API: `openInv`, `closeInv`, `renderInv`, `setInvView`, `giveItems`, dan getter `view`. `invEntries` ke `services/inventory.js`. `CUT` (data statis ranting) pindah ke `constants/data.js`. 
5. Dialog beli/jual (`views/buy.js`) ✅: `ask`, `askSell`, `refreshQty`, tombol dialog. `initBuy(ctx)` dengan callback lazy; `inv` diteruskan sebagai objek.
6. Layar Rawat (`views/garden.js`) — **dipetakan, belum dipindah; lihat "Pemetaan Rawat" di bawah** — paling besar dan paling banyak dependensi (petak, tanam, hujan). Kerjakan terakhir.
6. Quest, achievement, daily, profil — tiap popup jadi view sendiri.
7. Penyimpanan (`saveGame`/`loadGame`) pindah ke `stores/save.js`.

## Aturan tiap langkah
- Fungsi dipindah dengan AST (tidak diketik ulang), lalu impor dihitung dari pemakaian nyata.
- Modul baru tidak boleh mengimpor `main.js`. Yang dibutuhkan dari main diberikan lewat callback (`initX({ onBack, onChange })`).
- Binding impor tidak boleh ditugaskan ulang dari luar modul. Status yang berubah dipindah bersama fungsinya.
- Efek samping DOM di modul hanya di fungsi `initX()`, bukan saat modul dievaluasi. Pengecualian: modal, audio, weather, profile (sudah diatur urutannya).
- Verifikasi tiap langkah: (a) sintaks; (b) pemeriksaan identifier tak terdefinisi; (c) tes 404 di semua route; (d) tes alur fungsional layar tersebut dibandingkan dengan HEAD (tombol buka, tutup, aksi utama); (e) pemeriksaan siklus impor; (f) perbandingan piksel layar yang tidak bergantung cuaca (Shop, Peta, Inventori).

## Temuan dari langkah 1
- `renderRakMini` ternyata fungsi kosong dan dihapus bersama pemanggilnya.
- Urutan evaluasi modul menyebabkan `Wx`/`weather.js` berjalan sebelum `modal.js` mengubah DOM. Diperbaiki dengan impor `modal.js` di `weather.js` dan `profile.js`.
- Pemeriksaan identifier tak terdefinisi perlu diperbaiki: destructuring array dalam deklarasi tidak terhitung (contoh `rx ry` di `main.js`, sudah ada sebelumnya).

## Temuan dari langkah 2 (Peta)
- Ditemukan dua deklarasi `wState` yang tidak terhubung: satu di `main.js` (dipakai) dan satu yang sempat tampak di `state.js`. Yang dipakai dipindah ke `stores/state.js` sebagai satu-satunya sumber.
- Bagian Peta dibungkus satu fungsi `initMap` (bukan dipecah kecil-kecil) supaya variabel tertutup (`curD`, `sliding`, `sx`) tidak berubah perilakunya.
- Pemeriksa impor perlu diperbaiki: ekspor yang diindentasi (`  export const Snd`) terbaca sebagai tidak ada. Ekspor-ekspor di komponen memang diindentasi sisa dari pembungkus IIFE. Kosmetik, belum diperbaiki.
- Kesalahan impor (`KIT`/`CHECK` dari `assets.js` padahal dari `data.js`) tertangkap oleh tes fungsional, bukan pemeriksaan sintaks. Pemeriksaan impor-harus-ada perlu dijalankan tiap langkah.

## Temuan dari langkah 3 (Shop)
- **Kesalahan saya**: skrip ekstraksi menulis ulang `services/fruits.js` dengan `writeFileSync`, sehingga menimpa fungsi yang sudah ada (`fridgeN`, `fruitStat`, `moveFruit`, `rotCheck`). Dipulihkan dengan menggabungkan isi dari `HEAD`. **Aturan baru**: ekstraksi ke file yang sudah ada harus menggabungkan, bukan menimpa. Cek dulu `git status` dan `git diff --stat` sebelum commit.
- `renderRakMini` (fungsi kosong sisa) masih ada di `main.js` dan dihapus.
- Upstream baru menambah halaman Pot Bibit di Shop; pemecahan tetap kompatibel.
- Perbandingan piksel Home tidak bisa dipakai: versi baru terhadap dirinya sendiri juga berbeda ±477 ribu piksel (scene Home bergerak terus).

## Temuan dari langkah 4 (Inventori)
- Konstanta `CUT` (data statis) ternyata berada di tengah `main.js`. Dipindah ke `constants/data.js`. Pemeriksaan "static constant" perlu dilakukan untuk semua tabel yang masih di main.
- Callback dikirim sebagai fungsi lazy `(...a) => fn(...a)`, supaya urutan deklarasi di `main.js` tidak memicu error TDZ.
- Dua impor duplikat dihasilkan oleh generator dan tertangkap oleh pemeriksaan; diperbaiki.
- Panggilan `renderInv()` di dalam `setInterval` terlewat oleh pemeriksaan sintaks (ia hanya tertangkap pemeriksaan identifier). Pemeriksaan identifier wajib dijalankan sebelum commit.
- Hasil: tes fungsional identik dengan HEAD; piksel Home, Shop, Inventori, Peta identik; Rawat beda 1017 piksel (noise cuaca).

## Temuan dari langkah 5 (dialog beli/jual)
- **Bug nyata yang sudah ada sejak tahap 0b**: `utils/helpers.js` memakai `Snd` tanpa mengimpornya. Dulu `Snd` global dari script klasik, jadi tidak terlihat. Setelah audio dijadikan modul, panggilan itu melempar `Snd is not defined`, dan karena error itu handler berhenti sebelum `render()`. Efeknya: saldo di layar tidak ikut berubah setelah beli atau jual, walau nilai di state sudah benar. Diperbaiki dengan impor `Snd` di `helpers.js`.
- Tes fungsional sekarang memverifikasi angka saldo, bukan hanya keberadaan elemen. Tes lama tidak menangkap bug ini.
- Pelajaran: setiap kali sebuah global dijadikan modul, cari semua pemakaiannya (`grep "Nama\."`) dan pastikan ada impornya. Pemeriksa identifier sudah menangkapnya, tetapi hanya kalau dijalankan pada setiap file yang berisi pemakaian.
- Hasil: tidak ada 404, tidak ada error, piksel Shop dan Peta nol, Inventori 1796 px (animasi).

## Pemetaan Rawat (langkah 6)
Blok petak utama: baris ~796–1196 (`// RAWAT: 6 petak`). 32 deklarasi, sekitar 60 nama dari luar blok.

**Blocker 1 — state cache pohon Home di `main.js`**
`let stage`, `let lastWater` (baris 89), dan `let vStage` (baris 92) ditulis dari blok Rawat (`stage = stageOf(...)`, `lastWater = waterLv()`, `stage = 0` saat panen) dan dibaca oleh `setSprite`, `pop`, panen, dan tick (`TICK`). Binding impor tidak boleh ditugaskan dari modul lain, jadi pemindahan blok ini sekarang akan rusak diam-diam.

**Prasyarat yang diusulkan (urutan wajib)**
1. **6a — Pohon Home** → `views/home.js`: `stage`, `lastWater`, `vStage`, `setSprite`, `pop`, `checkStage`, panen (`harvest`), dan tick. Cache dipindah ke satu objek `homeUi = { stage, lastWater, vStage }` di `stores/ui.js` supaya bisa dibaca dan ditulis lintas modul tanpa menugaskan binding impor. Penulisan `stage = ...` diganti `homeUi.stage = ...`. Ini perubahan identifier, dicek dengan AST (bukan pencarian teks, karena `p.stage` dan `ASSET_PREFIX.stage` tidak boleh ikut).
2. **6b — Petak Rawat** → `views/garden.js` dengan `initGarden(ctx)`: penugasan ke `sel`, `plkI`, `pickIdx` tetap di dalam modul (sudah lokal). Yang keluar dari modul dan perlu API: `sel` (dibaca `main.js` untuk ramuan), `OWN`, `renderPlots`, `doFert`, `usePotion`, `target`. Callback lazy untuk fungsi dari `main.js` yang belum dipindah.
3. **6c — Gerbang & tutorial** tetap di `main.js` sampai Home dan Rawat stabil.

**Cara verifikasi tiap sub-langkah** (sama seperti sebelumnya): tes fungsional alur tanam, panen, siram, pupuk, dan pohon Home dibandingkan dengan `HEAD` (angka emas, stok, dan tampilan pohon); 404 nol; perbandingan piksel; pemeriksaan identifier dan impor-harus-ada.

**Catatan**: pemeriksaan identifier saja tidak cukup untuk variabel `let` yang ditulis dari modul lain. Pemeriksaan baru yang perlu ditambahkan: penugasan ke binding impor (`ASSIGN-VAR` pada nama impor) harus nol.
