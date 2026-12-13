// Hitungan hasil panen, tanpa DOM dan tanpa state. Urutan operasi sama dengan versi lama di main.js.

// Hasil panen tanaman utama (Home): buah tahap + bonus alat + bonus pangkas.
export function homeYield(fruitsAt, toolYield, pruned, pruneBonus) {
  return fruitsAt + (fruitsAt ? toolYield : 0) + pruned * pruneBonus;
}

// Hasil panen petak Rawat: dasar pot - 8 + hasil tanaman + bonus pangkas + bonus pupuk.
export function plotYield(yieldBase, cropYield, pruned, pruneBonus, fertYield) {
  return yieldBase - 8 + cropYield + pruned * pruneBonus + (fertYield || 0);
}

// Nilai jual: jumlah x harga (bawaan 35) x pengali (1 + bonus alat + bonus pot).
export function earnValue(n, per, mult) {
  return Math.round(n * (per || 35) * mult);
}
