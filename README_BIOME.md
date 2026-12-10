# Sistem Biome & Habitat Tanaman

Dokumen ini menjelaskan aturan buah dan pohon sesuai biome dan habitatnya. Sistem ini disebut **Hybrid Biome Farming System**: gabungan antara kunci progres (unlock), kecocokan lingkungan (habitat), dan kebebasan menanam.

> **Status:** rancangan awal. Daftar tanaman dan angka di bawah adalah konsep desain untuk dikembangkan, bukan daftar final.

---

## 1. Prinsip Dasar

> **Setiap biome punya tanaman khas, tetapi tidak semua tanaman hanya bisa hidup di satu biome.**

- Membuka biome baru **tidak** mengunci tanaman dari biome lama. Pemain boleh membawa tanaman lama ke biome baru selama kondisi lingkungannya memungkinkan.
- Eksplorasi biome tetap terasa penting (ada tanaman eksklusif), tetapi pemain bebas mengembangkan kebunnya.
- Lingkungan yang tidak ideal **tidak membuat tanaman langsung mati**. Efeknya berupa pertumbuhan lambat, hasil berkurang, atau butuh perawatan tambahan. Pemain bisa bereksperimen tanpa merasa dihukum.

## 2. Tiga Jenis Habitat Tanaman

| Jenis | Label | Aturan | Contoh |
|---|---|---|---|
| **A. Tanaman khas biome** | Habitat khusus | Hanya bisa tumbuh di biome tertentu | Buah kaktus → Desert, Cranberry → Snow, Buah beri hutan → Forest, Nanas tropis → Jungle |
| **B. Tanaman adaptif** | Bisa lintas biome | Bisa ditanam di beberapa biome, tetapi punya kondisi ideal | Stroberi → Grassland dan Pale Garden, Semangka → Grassland dan Desert Oasis, Apel → Grassland dan Forest |
| **C. Tanaman universal** | Bebas ditanam | Tumbuh di sebagian besar biome tanpa syarat khusus | Wortel, Tomat, Jagung |

Catatan: tanaman universal tetap dipengaruhi kondisi tanah dan air, hanya tidak punya syarat biome.

## 3. Atribut Lingkungan

Setiap tanaman memakai empat atribut, dan setiap biome (atau area di dalamnya) punya nilai untuk keempatnya.

| Atribut | Fungsi |
|---|---|
| **Temperature** | Kecocokan suhu |
| **Water** | Kebutuhan air |
| **Soil** | Kecocokan tanah |
| **Light** | Kebutuhan cahaya |

Contoh: stroberi membutuhkan suhu sejuk, air cukup, tanah subur, dan cahaya sedang.

## 4. Tingkat Kecocokan

Hasil perbandingan atribut tanaman dengan lingkungan menghasilkan satu tingkat kecocokan.

| Tingkat | Arti | Dampak (usulan awal) |
|---|---|---|
| **Ideal** | Semua atribut cocok | Pertumbuhan dan hasil normal, bisa ada bonus |
| **Bisa** | Cocok sebagian | Tumbuh normal, perawatan sedikit lebih sering |
| **Perlu perlindungan** | Tidak cocok tanpa bantuan | Hanya bisa ditanam dengan fasilitas (Oasis, Greenhouse, pot khusus) |
| **Tidak cocok** | Tidak bisa tumbuh | Tidak bisa ditanam di area ini |

Angka pastinya (misalnya pengali waktu tumbuh atau hasil panen) ditentukan saat balancing.

## 5. Daftar Biome, Tanaman Khas, dan Tanaman Adaptif

| Biome | Tanaman khas | Tanaman adaptif |
|---|---|---|
| Grassland | Apel, wortel | Stroberi, semangka |
| Forest | Blackberry, blueberry | Apel, jamur |
| Jungle | Pisang, mangga, nanas | Pepaya |
| Mushroom | Jamur langka | Buah beri |
| Desert | Buah kaktus, kurma | Semangka di Oasis |
| Snow | Cranberry, lingonberry | Stroberi dengan rumah kaca |
| Sakura | Persik, ceri | Stroberi |
| Mangrove | Kelapa, nipah | Tanaman toleran air |
| Pale Garden | Bunga dan buah fantasi | Buah beri |
| Volcanic | Buah lava fantasi | Tanaman tahan panas |
| ??? Biome | Tanaman misterius | Belum diketahui |

Tanaman universal (wortel, tomat, jagung, dan sejenisnya) tidak masuk tabel ini karena bisa ditanam hampir di mana saja.

## 6. Fasilitas Lingkungan

Fasilitas mengubah kondisi lingkungan di area tertentu sehingga tanaman yang tadinya tidak cocok bisa ditanam.

| Fasilitas | Efek |
|---|---|
| **Oasis** | Menyediakan air dan tanah lebih subur di area gurun |
| **Greenhouse (rumah kaca)** | Menstabilkan suhu, misalnya untuk stroberi di Snow |
| **Pot khusus** | Memberi kondisi tanah/air khusus pada satu petak |

Dengan fasilitas, tanaman khas biome tetap eksklusif, sementara tanaman lain bisa dibudidayakan di luar habitat idealnya.

### Contoh: Desert

Desert punya dua kondisi:

- **Area gurun biasa**: panas, tanah kering, air terbatas.
- **Area Oasis**: tersedia air dan tanah yang lebih subur.

| Tanaman | Gurun biasa | Oasis |
|---|---|---|
| Buah kaktus | Ideal | Bisa |
| Kurma | Ideal | Ideal |
| Semangka | Tidak cocok | Bisa |
| Stroberi | Tidak cocok | Perlu perlindungan |

Dengan begitu pemain bisa membuat kebun Oasis yang berisi tanaman berbeda dari area gurun biasa.

## 7. Sistem Unlock

Membuka biome memberi akses ke bibit baru, sedangkan habitat menentukan di mana bibit itu bisa tumbuh.

| Istilah | Arti |
|---|---|
| Unlock biome | Membuka akses bibit baru |
| Unlock bibit | Membuka kepemilikan tanaman |
| Habitat | Menentukan lokasi tanaman bisa tumbuh |
| Upgrade lingkungan | Memungkinkan tanaman tertentu tumbuh di lokasi yang sebelumnya tidak cocok |

**Contoh perjalanan pemain**

1. **Grassland terbuka**: pemain mendapatkan bibit apel, wortel, tomat, dan tanaman awal lainnya.
2. **Forest terbuka**: pemain mendapatkan blueberry dan blackberry. Bibit apel dari Grassland tetap bisa dipakai.
3. **Jungle terbuka**: pemain mendapatkan pisang, mangga, dan nanas.
4. **Desert terbuka**: pemain mendapatkan buah kaktus dan kurma, serta bisa membuat Oasis untuk menanam semangka.

**Penting:** bibit yang sudah dimiliki tidak akan terkunci kembali ketika pemain pindah biome.

## 8. Aturan Penanaman (Ringkasan)

1. Tanaman **khas** hanya bisa ditanam di biome aslinya.
2. Tanaman **adaptif** bisa ditanam di biome yang tercantum, dengan hasil terbaik di kondisi idealnya.
3. Tanaman **universal** bisa ditanam di hampir semua biome.
4. Kecocokan dihitung dari Temperature, Water, Soil, dan Light.
5. Kondisi tidak ideal **tidak mematikan** tanaman. Dampaknya berupa pertumbuhan melambat, hasil berkurang, atau perawatan lebih banyak.
6. Fasilitas (Oasis, Greenhouse, pot khusus) bisa menaikkan kecocokan sehingga tanaman di luar habitat ideal tetap bisa ditanam.
7. Bibit yang sudah dimiliki tidak hilang saat pemain pindah biome.

## 9. Keputusan Desain: Seketat Apa Habitatnya?

Ada dua pendekatan untuk tanaman yang tidak cocok dengan biome.

| | Pilihan A: Habitat ketat | Pilihan B: Habitat fleksibel |
|---|---|---|
| Aturan | Tanaman hanya bisa ditanam di biome yang cocok. Menanam stroberi di Desert butuh Oasis atau rumah kaca | Semua tanaman bisa ditanam di semua biome, tetapi pertumbuhannya melambat dan butuh lebih banyak perawatan |
| Kelebihan | Lebih realistis, setiap biome punya identitas kuat | Lebih santai dan bebas bereksperimen |

**Rekomendasi: gabungkan keduanya.**

- Tanaman khas tetap eksklusif.
- Tanaman adaptif punya beberapa habitat.
- Tanaman lain bisa dibudidayakan di luar habitat ideal menggunakan fasilitas seperti Oasis, Greenhouse, atau pot khusus.

Hasilnya: setiap biome punya karakter, setiap bibit punya nilai, dan pemain punya alasan untuk terus membuka dunia baru.

## 10. Saran Struktur Data (untuk Implementasi)

Contoh format definisi tanaman agar aturan di atas mudah dibaca kode. Ini hanya usulan, sesuaikan dengan struktur data game yang ada.

```json
{
  "id": "strawberry",
  "type": "adaptive",
  "habitats": {
    "grassland": "ideal",
    "pale_garden": "ideal",
    "sakura": "ok",
    "snow": "needs_facility",
    "desert": "no"
  },
  "needs": { "temperature": "cool", "water": "medium", "soil": "fertile", "light": "medium" },
  "facilities": { "snow": "greenhouse", "desert": "oasis" }
}
```

Tingkat kecocokan yang dipakai: `ideal`, `ok`, `needs_facility`, `no`.

---

*Catatan: tanaman khas dan adaptif di atas adalah konsep desain, bukan daftar final.*
