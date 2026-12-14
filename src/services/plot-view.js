// Keadaan tombol aksi dan gelembung petak Rawat, tanpa DOM. true = tombol mati (class "off").
import { canDig, canFert, canSeed, canWaterPlant } from './planting.js';

export function actionOffs(p, { pr, on, needWater, fertStock, now }) {
  return {
    sekop: !(pr && canDig(p.prep)),
    bibit: !(pr && canSeed(p.prep)),
    siram: pr ? !canWaterPlant(p.prep) : (!on || !needWater),
    pupuk: pr ? !canFert(p.prep) : (!on || !!p.fert2 || fertStock <= 0 || now < p.fertEnd),
    pangkas: !on || p.grow < 30 || !!p.pruned,
  };
}

// Gelembung di atas petak: langkah persiapan, lalu panen / siram / pupuk.
export function plotBubble(p, { pr, prepBubble, needWater, needFert }) {
  if (pr) return prepBubble;
  if (p.planted && !p.dead) return p.grow >= 100 ? 'cherry' : needWater ? 'water' : needFert ? 'bag' : null;
  return null;
}

// Teks status petak di panel info. Urutan cabang sama dengan versi lama di main.js.
export function statusTextOf(p, { prepHint, now, raining, needWater, needFert }) {
  if (prepHint) return prepHint;
  if (!p.planted) return 'Tap + untuk menanam';
  if (p.dead) return 'Pohon Layu';
  if (p.grow >= 100) return 'Siap Dipanen!';
  if (raining) return 'Disiram Hujan';
  if (needWater) return 'Butuh Air';
  if (now < p.fertEnd) return 'Subur (Pupuk Aktif)';
  if (needFert) return 'Butuh Pupuk';
  return 'Proses Pertumbuhan';
}

// Posisi popover alat di bawah petak: tetap di dalam layar 941u dan panahnya menunjuk ke petak.
export function popPlacement(cx, rowY) {
  const w = 674, left = Math.max(12, Math.min(941 - w - 12, cx - w / 2));
  return { left, top: rowY + 84, ax: cx - left - 16 };
}
