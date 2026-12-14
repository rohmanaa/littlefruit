# Baseline Tahap 0 (13 Des 2026)

Dibuat dengan `NODE_PATH=$(npm root -g) node scripts/capture-baseline.mjs` (server statis di :8765).

| Ukuran | Layar | Request total | Gagal (4xx/5xx) |
|---|---|---|---|
| 393×742 | Home, Rawat, Peta, Inventori, Shop | 704 | 0 |
| 360×800 | Home, Rawat, Peta, Inventori, Shop | 704 | 0 |

- Request: 675 gambar, 23 script, 4 stylesheet, 1 dokumen, 1 fetch.
- Font (Google dan berkas woff2 lokal) sengaja diblokir saat pengambilan agar hasil stabil dan setara antar-versi. Akibatnya 1 `ERR_FAILED` per ukuran. Bukan error game.
- Baseline ini diambil dari commit pra-Vite (`0a71453`) lewat `git archive`, bukan dari folder kerja.
- Angka request 704 berbeda dari 644 di rencana; baseline ini yang dipakai sebagai acuan.
- `node scripts/check-names.mjs`: 706 nama lama tersisa (baseline 708), tidak ada pelanggaran baru.
- `save-sample-v0.json`: simpanan game baru (`lf_save`, v1) untuk uji kompatibilitas. Belum ada simpanan dengan progres panjang; sebaiknya ditambah saat Tahap 2.
