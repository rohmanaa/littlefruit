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

## Layar & layanan (hasil pemecahan pertama)
- `views/fridge.js` — layar Kulkas: render, buka/tutup, simpan/ambil buah. `initFridge()` memasang tombol layar ini.
- `views/rack.js` — layar Rak Alat: render slot, buka/tutup, pasang/lepas alat. `initRack({ onBack, onChange })` menerima callback dari main agar tidak ada siklus impor.
- `views/map.js` — layar Peta: `initMap({ render, showTab })` memuat pindah dunia, node area, dan detail area.
- `services/progress.js` — `qadd`: pencatat progres quest/statistik ke profil.
- `services/fruits.js` — penyimpanan dan perdagangan buah: `fridgeN`, `fruitStat`, `moveFruit`, `rotCheck` (pembusukan), `addFruit`, `sellValue`, `sellFruit`, `sellQuote`.
- `views/inventory.js` — layar Inventori: `initInv(ctx)` memasang tab, grid, detail, dan konfirmasi; API `openInv`, `closeInv`, `renderInv`, `setInvView`, `giveItems`, getter `view`.
- `services/inventory.js` — `invEntries`: daftar isi tab Inventori dari data.
- `views/buy.js` — dialog beli/jual: `initBuy(ctx)` mengembalikan `{ ask, askSell }`. Handler `mYes` memproses semua jenis pembelian dan penjualan.
- `views/shop.js` — layar Shop: `initShop()` memasang tab dan halaman; `renderShop`, `openShop`, `closeShop`.
- `services/shop.js` — ekonomi toko: `canPay`, `pay`.
- `services/tools.js` — alat dan rak: `toolActive`, `toolsOnCount`, `equipTool`, `unequipTool`, `rackTools`.
- `utils/helpers.js` — helper data murni; mengimpor `Wx` dan `Snd` (dua pengecualian lapisan yang diketahui).
- `components/common/toast.js` — notifikasi toast beserta aturan tampilnya.
- `utils/dom.js` — helper `$`.

## Controller — `src/main.js` (masih besar)
Berisi layar lain (Rawat, Home, Peta, Shop, Inventori, quest, achievement, daily) dan penyimpanan (`saveGame`/`loadGame`). Dipecah per layar mengikuti pola `views/fridge.js`.

## Komponen — `src/components/`
Semua komponen sekarang ES module dan diimpor dari `main.js`:
- `common/modal.js` — efek samping: mengubah `[data-modal]` menjadi popup.
- `audio/audio.js` — ekspor `Snd` (musik, efek, suara cuaca).
- `weather/weather.js` — ekspor `Wx` (cuaca dan efeknya).
- `profile/profile.js` — ekspor `Prof` (layar profil pemain).

`src/preload.js` tetap script klasik karena dia loader yang berjalan lebih awal.

**Urutan wajib**: `weather.js` dan `profile.js` mengimpor `common/modal.js` sendiri, karena modal harus sudah mengubah `[data-modal]` sebelum keduanya mencari elemennya.

**Pengecualian lapisan yang diketahui**: `utils/helpers.js` mengimpor `Wx` untuk `raining()`, `wetGain()`, dan `needWater()`, yang bergantung pada cuaca. Idealnya dipindah ke store cuaca. Belum dilakukan.

## Urutan dependensi
```
constants/data.js  ←  utils/helpers.js  ←  stores/state.js  ←  main.js
(components/* diimpor dari main.js; helpers.js juga mengimpor weather, lihat pengecualian di atas)
```
Tidak ada siklus. Modul yang lebih rendah tidak boleh mengimpor yang lebih tinggi.

## Rencana berikutnya
1. Pindahkan `D` (streak harian) dan `wState` ke store yang sama.
2. Pecah `main.js` per layar: `views/rawat`, `views/shop`, `views/inventori`,
   `views/peta`, `views/home`, `views/quest`, `views/achievement`.
3. Pindahkan logika berulang (sell, buy, plant) ke `services/`.
4. Ubah script `components/*.js` menjadi modul ES dan hilangkan global.

## Penamaan class & id (anti duplikat)
Satu aturan untuk semua CSS, HTML, dan JS: **`<fitur>-<bagian>[-<varian>]`**, huruf kecil, dipisah tanda hubung.

| Awalan | Pemilik | Contoh |
|---|---|---|
| `ui-` | komponen bersama (tombol, chip, modal, toast, panel) | `ui-btn`, `ui-toast-ok` |
| `hud-` | bar atas (profil, gold, gem, chip) | `hud-profile`, `hud-chip-weather` |
| `home-` | layar Home | `home-rumah`, `home-kondisi-kebun` |
| `rawat-` | layar Rawat | `rawat-plot`, `rawat-tools`, `rawat-seed-sheet` |
| `peta-` | layar Peta | `peta-pulau`, `peta-biome`, `peta-detail-lokasi` |
| `shop-` | layar Shop | `shop-card`, `shop-tab-bibit` |
| `inv-` | layar Inventori | `inv-potion-card`, `inv-tab-alat` |
| `quest-`, `koleksi-`, `stek-`, `fx-`, `snd-`, `prof-`, `tut-` | fitur masing-masing | `fx-weather-chip` |

Aturan tambahan
- **State** memakai `is-` / `has-` (`is-locked`, `is-open`, `has-badge`) dan selalu ditulis bersama kelas pemiliknya (`.peta-node.is-locked`), bukan kelas polos seperti `.locked`.
- **id** memakai pola yang sama dan harus unik di seluruh halaman. Satu id = satu elemen.
- **File CSS per fitur**: `src/styles/<fitur>.css` hanya boleh berisi nama berawalan `<fitur>-`. Selector yang sama tidak boleh ada di dua file.
- **JS**: satu file per layar di `src/views/<fitur>.js` (lihat rencana di atas). Ekspor bernama, tanpa global baru; elemen DOM diambil lewat id berawalan fitur.
- **Nama pendek tanpa awalan dilarang** (`.pt`, `.sd`, `.lk`, `.on`). Itu penyebab bentrok sebelumnya (`.pt` milik Peta menyembunyikan gambar ramuan).

Pengecek otomatis: `node scripts/check-names.mjs`
- Gagal (exit 1) bila ada id kembar, nama baru yang tidak sesuai aturan, file CSS fitur memuat nama fitur lain, atau selector kembar lintas file.
- Nama lama yang belum dimigrasi tercatat di `scripts/names-baseline.json` (ratchet: boleh menyusut, tidak boleh bertambah). Setelah memigrasi satu fitur, jalankan `node scripts/check-names.mjs --write-baseline` supaya daftar itu ikut mengecil. `--list` menampilkan sisa nama lama per kelompok.
- Daftar awalan resmi ada di `scripts/names.config.json`; tambah fitur baru di sana.
- Untuk menjalankannya otomatis di GitHub Actions, salin `scripts/ci/check-names.yml.example` ke `.github/workflows/check-names.yml` (butuh token dengan izin `workflow`, atau tambahkan lewat web GitHub).

Urutan migrasi nama lama (satu fitur per commit, tiap kali dicek dengan screenshot sebelum/sesudah): Peta, Rawat, Home, Shop, Inventori, Quest/Achievement, Koleksi, Stek, lalu komponen bersama.
