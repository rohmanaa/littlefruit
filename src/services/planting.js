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

// Alasan pupuk tidak bisa dipakai di petak p. null = boleh. {step:true} = belum sampai tahap pupuk. {msg} = tampilkan pesan.
export function fertBlock(p, { soft, fertStock, unlShop, now, left }) {
  if (!p.planted) {
    if (!p.prep) return { msg: 'Petak kosong. Tap + untuk menanam' };
    if (!canFert(p.prep)) return { step: true };
  } else {
    if (p.dead) return { msg: 'Pohon sudah layu' };
    if (p.fert2) return { msg: 'Tanaman ini sudah dipupuk' };
    if (now < p.fertEnd) return { msg: 'Pupuk masih aktif ' + left };
  }
  if (fertStock <= 0 && !soft) return { msg: unlShop ? 'Pupuk habis. Beli di Shop' : 'Pupuk habis. Dapatkan dari hadiah level' };
  return null;
}

// Perubahan petak setelah pupuk dipakai. potMult = pengali durasi dari Pot (1 untuk tanaman di petak biasa).
export function fertPatch(p, f, { now, potMult }) {
  if (!p.planted) return { prep: 6 };
  const fertEnd = now + f.ms * potMult;
  return { fertEnd, fertMult: f.mult, fertYield: f.yield || 0, fert2: true, nextFert: fertEnd + 120000 };
}

// Stok bibit cukup untuk ditanam (dipakai saat kartu bibit diklik).
export const hasSeed = (seeds, key) => seeds[key] > 0;

// Keadaan petak setelah bibit dipilih: masuk tahap 3 (tanam) dengan tanaman baru.
export const seedPickPatch = crop => ({ crop, prep: 3, planted: false, grow: 0, pruned: 0, dead: false, dry: 0 });
