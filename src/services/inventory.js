import { byId, fmtLeft } from '../utils/helpers.js';
import { CUT, DEX, FERTS, FR, GIFTS, INGR, POTIONS, POTS, SEEDS, TOOLS } from '../constants/data.js';
import { S } from '../stores/state.js';
import { fruitStat, rotCheck } from './fruits.js';

export function invEntries(tab) {
    const L = [], f = id => byId(FERTS, id);
    const fert = it => { const n = S.ferts[it.type] || 0; if (n > 0) L.push({ k: 'fert', it, n, key: it.id }); };
    const pot = it => { const n = S.potions[it.key] || 0; if (n > 0) L.push({ k: 'potion', it, n, key: it.id }); };
    if (tab === 'item') {
      FERTS.forEach(it => fert(it));
      POTIONS.filter(x => !x.gem).forEach(pot);
      SEEDS.filter(x => x.active).forEach(it => { const n = S.seeds[it.key] || 0; if (n > 0) L.push({ k: 'seed', it, n, key: it.id }); });
      INGR.forEach(it => { const n = S.ingr[it.key] || 0; if (n > 0) L.push({ k: 'ingr', it, n, key: it.id }); });
    }
    if (tab === 'kulkas' || tab === 'tas') { rotCheck(); const inF = tab === 'kulkas'; DEX.forEach(f => { const st = fruitStat(f.id, inF); if (st.n > 0) L.push({ k: 'fruit', f: inF, it: { name: f.name, img: FR + f.id + '.webp', perk: (st.wilt ? 'Layu ' + st.wilt + ' · ' : '') + 'Busuk ' + fmtLeft(st.left), sell: f.sell }, n: st.n, st, key: f.id, id: f.id }); }); }
    if (tab === 'alat') TOOLS.filter(x => S.toolsOwned[x.id]).forEach(it => L.push({ k: 'tool', it, n: 1, key: it.id }));
    if (tab === 'pot') POTS.filter(x => S.potsOwned[x.id]).forEach(it => L.push({ k: 'pot', it, n: 1, key: it.id }));
    if (tab === 'stek') Object.keys(CUT).forEach(k => { if (S.cut[k] > 0) L.push({ k: 'cut', it: CUT[k], n: S.cut[k], key: k }); });
    if (tab === 'spesial') {
      ['fBoost'].forEach(id => fert(f(id)));
      POTIONS.filter(x => x.gem).forEach(pot);
    }
    GIFTS.filter(g => g.cat === tab).forEach(it => { const n = S.gifts[it.id] || 0; if (n > 0) L.push({ k: 'gift', it, n, key: it.id }); });
    return L;
  }
