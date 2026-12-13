// Aturan tap-tap: jatah tap (tapE) diisi ulang per tapRegen ms, tiap tap menambah pertumbuhan.
// tap: nilai dasar TAP (dari constants/data.js), diberikan pemanggil agar modul ini bebas dari localStorage.
export const tapGainOf = (careM, tap) => tap * careM;

export function growAfterTap(grow, gain) { return Math.min(100, grow + gain); }

// Kurangi satu jatah tap. Saat jatah masih penuh, timer isi ulang dimulai dari sekarang.
export function spendTap(state, { max, regen, now }) {
  if (state.tapE === max) state.tapNext = now + regen;
  state.tapE--;
}

// Isi ulang jatah yang sudah jatuh tempo; jatah penuh menghentikan timer.
export function regenTap(state, { max, regen, now }) {
  while (state.tapE < max && now >= state.tapNext) { state.tapE++; state.tapNext += regen; }
  if (state.tapE >= max) state.tapNext = 0;
}
