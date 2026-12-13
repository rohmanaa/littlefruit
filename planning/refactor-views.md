# Rencana pemecahan main.js per layar

Status: **Kulkas, Rak Alat, Peta, dan Shop selesai**. Sisanya belum.

## Urutan (dari yang paling kecil dan paling terisolasi)
1. ✅ Kulkas (`views/fridge.js`) dan Rak Alat (`views/rack.js`), beserta `services/fruits.js`, `services/tools.js`, `components/common/toast.js`, `utils/dom.js`.
2. ✅ Layar Peta (`views/map.js`): seluruh bagian dibungkus `initMap({ render, showTab })`. Progres `ALLW`/`wState` dipindah ke `stores/state.js`. `qadd` dipindah ke `services/progress.js`.
3. ✅ Layar Shop (`views/shop.js`): state tab/halaman, render kartu, buka/tutup, wiring tab dan halaman dipindah ke `initShop()`. Ekonomi `canPay`/`pay` ke `services/shop.js`. Perdagangan buah (`addFruit`, `sellValue`, `sellFruit`, `sellQuote`) ke `services/fruits.js`. **Belum dipindah**: handler klik pembelian (paket, pot, pupuk, dialog beli/jual `ask`/`askSell`), karena bercampur dengan logika Inventori dan Rawat. Masuk langkah berikutnya bersama dialog.
4. Layar Inventori (`views/inventory.js`) — terhubung ke Kulkas dan Rak; kerjakan setelah keduanya stabil.
5. Layar Rawat (`views/garden.js`) — paling besar dan paling banyak dependensi (petak, tanam, hujan). Kerjakan terakhir.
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
