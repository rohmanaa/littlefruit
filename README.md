# Little Fruit

Game kebun buah (HTML/CSS/JS). Sudah dijalankan oleh **Vite** (Tahap 1 rencana migrasi).
Kerangka UI yang dipilih: **React** (lihat `planning/migrasi-vite-dapur.md`).

## Struktur

```
littlefruit/
├── index.html              # entry Vite (markup game)
├── public/                 # file statis yang dilayani apa adanya (favicon, dll.)
└── src/
    ├── main.js             # logika game saat ini (nanti jadi entry Vue)
    ├── assets/
    │   ├── images/         # semua gambar (v2/, fruits/, tools/, icons/, ...)
    │   └── fonts/
    ├── styles/
    │   └── main.css        # CSS global & layout layar penuh
    ├── components/         # potongan tampilan (.vue)
    │   ├── hud/            # profil, Gold, Gem, target panen
    │   ├── scene/          # pohon, papan Kondisi Kebun, pulau
    │   ├── nav/            # navbar bawah
    │   ├── care/           # panel Rawat (tanah, siram, pupuk)
    │   ├── shop/           # toko
    │   └── common/         # tombol, modal, toast
    ├── views/              # halaman: Home, Peta, Inventori, dst.
    ├── stores/             # state game (Pinia): gold, gem, tumbuh, stok
    ├── composables/        # logika reusable: timer, efek tap, dll.
    ├── services/           # data dari luar (API / realtime)
    ├── router/             # perpindahan halaman tanpa reload
    ├── constants/          # angka konfigurasi (tap, drain, harga)
    └── utils/              # fungsi bantu (format angka, waktu)
```

## Menjalankan

```bash
npm install
npm run dev        # pengembangan, http://localhost:5173
npm run build      # keluaran ke dist/
npm run preview    # uji hasil build
```

Cek penamaan class/id: `npm run check-names`.
Baseline layar dan hitungan request ada di `baseline/` (lihat `baseline/README.md`).


Di Vercel, deploy langsung dari root repo (tanpa build command).

## Prinsip: tanpa refresh saat data masuk

- Data disimpan di `stores/` (state reaktif); tampilan otomatis ikut berubah, halaman tidak dimuat ulang.
- Data dari server masuk lewat `services/` lalu ditulis ke `stores/`.
- Pindah menu (Peta, Home, Inventori) lewat `router/`, bukan memuat halaman baru.

## Layout layar penuh

Layar dibagi 3 lapis (`.ly-top`, `.ly-mid`, `.ly-bot`) di `src/styles/main.css`:
HUD menempel di atas, navbar di bawah, pemandangan di tengah. Sisa tinggi layar
dibagi lewat variabel `--a` (di atas pemandangan) dan `--b` (di bawah).

## Halaman Rawat

Tab **Rawat** menampilkan 6 petak kebun (`#plots`), panel info pohon (`#ipanel`) dan aksi
Siram / Pupuk / Pangkas / Percepat. Background-nya berganti ke `bg_rawat.jpg` lewat class `.rawat`
pada `.screen`; elemen Rawat memakai class `rw` dan hanya tampil saat tab Rawat aktif.
Calon komponen Vue: `components/care/PlotGrid`, `PlotInfoPanel`, `ActionButtons`.

## Rencana migrasi ke React

Rincian tahap ada di `planning/migrasi-vite-dapur.md`. Ringkasnya:

1. Tahap 1 (selesai): Vite menjalankan game yang sama.
2. Tahap 2: pecah `src/main.js` jadi `views/` dan `stores/`.
3. Tahap 3 sampai 5: React Router, state Zustand, layar pindah satu per satu.
4. Tahap 4 dan 6: Dapur masuk ke game.

## Loading & routing

- Layar loading (`#loader` di `index.html`, logika di `src/preload.js`) memuat semua gambar dari `src/manifest.json` sebelum game tampil.
- Semua gambar memakai format WebP. Setelah menambah/mengganti gambar di `src/assets`, jalankan: `node scripts/gen-manifest.mjs`, lalu commit `src/manifest.json`.
- Navigasi tab memakai routing hash (`#/home`, `#/peta`, `#/rawat`, `#/inventori`, `#/shop`): tombol Back bekerja dan refresh tetap di tab yang sama.
