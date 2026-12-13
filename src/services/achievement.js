// Aturan pencapaian berjenjang (Stage I-V). Murni: tanpa DOM dan tanpa state global.
// stage = jumlah stage yang sudah diklaim (0-5). g = target tiap stage (5 angka).

export const ACH_MAX_STAGE = 5;
export const achGoal = (g, stage) => g[Math.min(stage, 4)];   // target stage aktif (stage 5 = tamat, pakai target terakhir)
export const achState = (stage, val, goal) => (stage >= ACH_MAX_STAGE ? 'done' : val >= goal ? 'claim' : 'go');
export const achCatTotal = chainCount => chainCount * ACH_MAX_STAGE;   // total stage dalam satu kategori
export const achCatDone = stages => stages.reduce((s, x) => s + x, 0);   // stages = daftar stage yang sudah diklaim
