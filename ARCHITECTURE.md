# Peta Struktur Kode

Game ini memakai JavaScript biasa (tanpa framework). Kode dipisah menjadi ES module
sesuai peran datanya, mengikuti pola folder Vue (`constants`, `utils`, `stores`,
`components`, `views`) tanpa menjalankan Vue.

## Data statis — `src/constants/`
Nilai yang tidak berubah saat bermain: harga, daftar tanaman dan buah, tahap tumbuh,
konfigurasi quest/achievement/hadiah harian, path aset, dan tabel deskripsi.

- `data.js` — semua konstanta konfigurasi game (± 88 ekspor).
- Tidak mengimpor modul lain (jadi aman dibaca duluan).

## Helper murni — `src/utils/`
Fungsi tanpa efek samping dan tanpa state: format angka/waktu, pencarian data,
perhitungan turunan dari data statis.

- `helpers.js` — ± 48 fungsi. Mengimpor hanya `constants/data.js`.

## Data dinamis (state pemain) — `src/stores/`
Nilai yang berubah saat bermain dan ikut disimpan ke `localStorage`.

- `state.js` — `S` (emas, gem, level, tap, dll), `QS` (progres quest), `wState`
  (status dunia), `PL` (petak kebun), serta `mk` (pembuat petak).
- Modul ini hanya diubah lewat mutasi objek, supaya semua modul melihat referensi yang sama.

## Controller & tampilan — `src/main.js` (sementara)
Masih berisi logika UI, render layar, dan penyimpanan (`saveGame`/`loadGame`).
Belum dipisah, dan itu tahap berikutnya.

## Komponen pendukung — `src/components/`
Script klasik yang dimuat sebelum `main.js` dan diakses sebagai global:
`modal.js`, `audio.js`, `weather.js`, `profile.js`.

## Urutan dependensi
```
constants/data.js  ←  utils/helpers.js  ←  stores/state.js  ←  main.js
```
Tidak ada siklus. Modul yang lebih rendah tidak boleh mengimpor yang lebih tinggi.

## Rencana berikutnya
1. Pindahkan `D` (streak harian) dan `wState` ke store yang sama.
2. Pecah `main.js` per layar: `views/rawat`, `views/shop`, `views/inventori`,
   `views/peta`, `views/home`, `views/quest`, `views/achievement`.
3. Pindahkan logika berulang (sell, buy, plant) ke `services/`.
4. Ubah script `components/*.js` menjadi modul ES dan hilangkan global.
