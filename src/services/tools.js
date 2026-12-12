export function unequipTool(id) { const i = S.toolSlots.indexOf(id); if (i >= 0) S.toolSlots[i] = null; delete S.toolsOn[id]; }

import { S } from '../stores/state.js';
import { DECOR_T, TOOLS } from '../constants/data.js';

export const toolActive = id => !!S.toolsOwned[id] && (DECOR_T.includes(id) || !!S.toolsOn[id]);

export const toolsOnCount = () => TOOLS.filter(t => !DECOR_T.includes(t.id) && S.toolsOwned[t.id] && S.toolsOn[t.id]).length;

export function equipTool(id, slot) {   // pasang alat ke slot rak (kosong pertama jika slot tidak diberi); tukar jika sudah di slot lain
    if (!S.toolsOwned[id] || DECOR_T.includes(id)) return false;
    const at = S.toolSlots.indexOf(id);
    if (slot == null) { if (at >= 0) return true; slot = S.toolSlots.indexOf(null); if (slot < 0) return false; }
    const old = S.toolSlots[slot];
    if (at >= 0) S.toolSlots[at] = old; else if (old) delete S.toolsOn[old];
    S.toolSlots[slot] = id; S.toolsOn[id] = true; return true;
  }

export const rackTools = () => TOOLS.filter(t => S.toolsOwned[t.id] && !DECOR_T.includes(t.id));
