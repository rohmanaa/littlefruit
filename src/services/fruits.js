import { S } from '../stores/state.js';
import { bAge, now } from '../utils/helpers.js';
import { DEX, FRESH_MS, FR_CAP, FR_X, ROT_MS } from '../constants/data.js';
import { toast } from '../components/common/toast.js';

export const fridgeN = () => S.fruitB.filter(b => b.f).reduce((a, b) => a + b.n, 0);

export function fruitStat(id, f) {   // f=true: di kulkas, false: di tas
    const r = { fresh: 0, wilt: 0, n: 0, left: Infinity };
    S.fruitB.filter(b => b.id === id && !!b.f === !!f).forEach(b => { const a = bAge(b); if (a < FRESH_MS) r.fresh += b.n; else r.wilt += b.n; r.n += b.n; r.left = Math.min(r.left, (ROT_MS - a) * (b.f ? FR_X : 1)); });
    return r;
  }

export function moveFruit(id, q, toFridge) {   // tas <-> kulkas; umur ikut terbawa
    if (toFridge) q = Math.min(q, FR_CAP - fridgeN()); if (q <= 0) return 0;
    let left = q; const moved = [];
    S.fruitB.filter(b => b.id === id && !!b.f === !toFridge).sort((a, b) => bAge(b) - bAge(a)).forEach(b => {
      const k = Math.min(left, b.n); if (k <= 0) return;
      moved.push({ id, n: k, f: toFridge, t: now(), a0: bAge(b) }); b.n -= k; left -= k;
    });
    S.fruitB = S.fruitB.filter(b => b.n > 0).concat(moved); return q - left;
  }

export function rotCheck() {
    const lost = {};
    S.fruitB = S.fruitB.filter(b => { if (bAge(b) >= ROT_MS) { lost[b.id] = (lost[b.id] || 0) + b.n; return false; } return true; });
    const ids = Object.keys(lost);
    if (ids.length) toast(ids.map(id => lost[id] + ' ' + (DEX.find(f => f.id === id) || {}).name).join(', ') + ' membusuk!');
    return ids.length > 0;
  }
