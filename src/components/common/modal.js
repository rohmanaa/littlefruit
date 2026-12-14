// Modal reusable: satu bingkai (panel kayu + judul + tombol X) untuk semua popup (dirender React, lihat app/modals.jsx).
// Cara pakai di index.html (isi bebas ditaruh di dalamnya):
//   <div data-modal="idModal" data-title="Judul">...isi...</div>
// Opsional: data-sheet (panel bawah, mis. Pilih Bibit), data-title-id, data-body-id, data-close-id, data-close-attr="nama=nilai", data-size="lg"
// Buka/tutup: atur properti `hidden` pada #idModal. Ketuk latar belakang = tombol X.
// Tombol di dalam modal memakai class "ubtn" (hijau), "ubtn b" (biru), "ubtn o" (oranye), "ubtn off" (krem).
import { mountModals } from '../../app/modals.jsx';
mountModals();
