// Aturan efek ramuan di petak Rawat, tanpa DOM. Mengubah objek petak p dan mengembalikan hasil untuk efek visual.
export const FLOWER_MS = 180000;     // lama efek pupuk ramuan bunga
export const FLOWER_GAP_MS = 120000; // jeda sebelum pengingat pupuk berikutnya
export const POTION_GROW = 15;       // tambahan pertumbuhan ramuan tumbuh (%)
export const POTION_EXP_GRAPE = 150; // XP ramuan anggur
export const POTION_MAX_PRUNE = 3;

// key: 'grow' | 'water' | 'flower' | 'apple' | 'grape'
// opt: { now, stage (fungsi grow -> tahap), fertMult, pruneBonus }
// Hasil: { error } jika tidak boleh dipakai, atau { ok: true, fx, text, exp? }.
export function applyPotion(p, key, { now, stage, fertMult, pruneBonus }) {
  if (key === 'grape') return { ok: true, fx: null, text: '+' + POTION_EXP_GRAPE + ' XP', exp: POTION_EXP_GRAPE, kind: 'xp' };
  if (!p.planted || p.dead) return { error: 'Pilih petak berisi pohon hidup dulu' };
  if (key === 'grow') {
    if (p.grow >= 100) return { error: 'Pohon sudah matang' };
    p.grow = Math.min(100, p.grow + POTION_GROW);
    return { ok: true, fx: 'grow', text: '+' + POTION_GROW + '%', kind: 'xp' };
  }
  if (key === 'water') {
    if (p.moist >= 95) return { error: 'Tanah sudah basah' };
    p.moist = 100; p.wStage = stage(p.grow);
    return { ok: true, fx: 'water', text: 'Air penuh', kind: 'water' };
  }
  if (key === 'flower') {
    if (now < p.fertEnd) return { error: 'Pupuk masih aktif' };
    p.fertEnd = now + FLOWER_MS; p.fertMult = fertMult; p.fert2 = true; p.nextFert = p.fertEnd + FLOWER_GAP_MS;
    return { ok: true, fx: 'fert', text: 'Subur x' + fertMult, kind: 'fert' };
  }
  if (key === 'apple') {
    if (p.grow >= 100) return { error: 'Sudah matang. Panen dulu' };
    if (p.pruned >= POTION_MAX_PRUNE) return { error: 'Bonus panen sudah maksimal' };
    p.pruned++;
    return { ok: true, fx: 'apple', text: 'Hasil +' + pruneBonus, kind: 'gold' };
  }
  return { error: 'Ramuan tidak dikenal' };
}
