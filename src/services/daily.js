// Aturan hadiah harian (streak, hari yang fokus, halaman). Murni: tanpa DOM dan tanpa state global.
// D = { last: hari terakhir klaim, streak: jumlah hari berturut-turut }. today = nomor hari lokal (dayNo).

export const dailyClaimed = (D, today) => D.last >= today;
export const dailyStreak = (D, today) => (D.last >= today - 1 ? D.streak : 0);   // bolong sehari = mulai lagi dari Hari 1
export function dailyFocus(D, today) {
  return dailyClaimed(D, today) ? dailyStreak(D, today) : dailyStreak(D, today) + 1;
}
export const dailyBase = focus => Math.floor((focus - 1) / 28) * 28;   // siklus 28 hari (bonus tiap 7 hari)
export const dailyPage = focus => Math.floor((focus - 1) / 10) * 10;   // halaman 10 hari

// Hadiah untuk satu hari. Penyiram adalah alat permanen: kalau sudah punya, diganti Gold.
export function dailyRewardFor(day, { days, canOwned, streak }) {
  const r = days[(day - 1) % days.length];
  return r.can && canOwned && day > streak ? { gold: 300 } : r;
}
