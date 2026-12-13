// Model tumbuh tanaman, tanpa DOM. Urutan perkalian dijaga sama persis dengan versi lama di main.js
// (perbedaan urutan bisa menggeser angka pecahan), karena ada uji yang membandingkannya.

// Laju tumbuh sendiri (% per detik) untuk satu petak.
export function growRateOf({ auto, lv, spd, weather, care, bonus, fertActive, fertMult, defaultFert }) {
  return auto * (lv < 3 ? 6 : 1) * spd * weather * care * bonus * (fertActive ? (fertMult || defaultFert) : 1);
}

// Pengali tumbuh untuk tanaman utama (saat tap/siram mempengaruhi tumbuh).
export function growMultOf({ care, bonus, fertActive, fertMult, defaultFert }) {
  return care * bonus * (fertActive ? (fertMult || defaultFert) : 1);
}

// Pengaruh siram (tier air) dikali pengaruh tanah. soilM = 1 untuk tanaman yang bukan tanaman utama.
export function careMultOf(moist, soilM, waterM, tierOf) {
  return waterM[tierOf(moist)] * soilM;
}

// Pohon butuh pupuk: sudah tumbuh setengah, belum dipupuk, pupuk aktif sudah habis, stok ada.
export function needFertOf(p, { now, fertStock }) {
  return p.planted && !p.dead && p.grow >= 50 && p.grow < 90 && !p.fert2 && now >= p.fertEnd && fertStock > 0;
}
