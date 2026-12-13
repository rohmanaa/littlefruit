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
