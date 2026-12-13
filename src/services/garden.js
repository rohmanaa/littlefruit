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
