# Rencana pemecahan main.js per layar

Status: **Kulkas dan Rak Alat selesai**. Sisanya belum.

## Urutan (dari yang paling kecil dan paling terisolasi)
1. ✅ Kulkas (`views/fridge.js`) dan Rak Alat (`views/rack.js`), beserta `services/fruits.js`, `services/tools.js`, `components/common/toast.js`, `utils/dom.js`.
2. Layar Peta (`views/map.js`) — relatif terisolasi, data dari `DUNIA`.
3. Layar Shop (`views/shop.js`) — banyak tab, bergantung pada `services` buah dan koin.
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
