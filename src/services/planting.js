// Alur tanam Rawat, tanpa DOM. Urutan langkah prep:
// 0 kosong, 1 gali, 2 masukkan bibit, 3 timbun, 4 ratakan, 5 pupuk, 6 siram, lalu tanam.

export const DIG_STEPS = [1, 3, 4];           // gali, timbun, ratakan dikerjakan dengan tangan/sekop
export const canDig = prep => DIG_STEPS.includes(prep);
export const canSeed = prep => prep === 2;
export const canFert = prep => prep === 5;
export const canWaterPlant = prep => prep === 6;

// Isi awal saat petak mulai disiapkan (prep 0 -> 1).
export const startPrepFields = () => ({ prep: 1, grow: 0, pruned: 0, dead: false, dry: 0 });

// Isi saat bibit ditanam (langkah siram terakhir).
export const plantFields = t => ({ planted: true, grow: 0, moist: 80, prep: 0, pruned: 0, wStage: 0, fert2: false, nextFert: t + 90000 });

// Isi saat panen di Rawat: kembali ke petak kosong.
export const harvestResetFields = () => ({ grow: 0, pruned: 0, planted: false, prep: 0, fertEnd: 0, fertYield: 0 });
