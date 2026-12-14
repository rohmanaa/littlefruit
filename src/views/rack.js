import { closeScreen } from '../app/ui.js';
import { toast } from '../components/common/toast.js';
import { equipTool, unequipTool } from '../services/tools.js';
import { RAK_X, RAK_Y, TOOLS, TOOL_SLOTS } from '../constants/data.js';
import { S } from '../stores/state.js';
import { $ } from '../utils/dom.js';
import { rackTools, toolsOnCount } from '../services/tools.js';

export let rackFrom = 'inv', rackPick = null;

export function renderRack() {
    let h = '';
    for (let i = 0; i < TOOL_SLOTS; i++) {
      const id = S.toolSlots[i], t = id && TOOLS.find(x => x.id === id), x = RAK_X[i % 2], y = RAK_Y[Math.floor(i / 2)];
      h += `<button class="rslot${rackPick === i ? ' sel' : ''}" data-i="${i}" aria-label="Slot ${i + 1}" style="left:${x[0]}%;top:${y[0]}%;width:${x[1]}%;height:${y[1]}%">${t ? `<img src="${t.img}" alt="${t.name}">` : '<i class="rplus"></i>'}</button>`;
    }
    h += '<button class="rdraw" data-d="1" aria-label="Laci kiri" style="left:7.8%;top:79.6%;width:40.8%;height:9%"></button><button class="rdraw" data-d="2" aria-label="Laci kanan" style="left:51.8%;top:79.6%;width:40.8%;height:9%"></button>';
    $('rackSlots').innerHTML = h; $('rackInfo').textContent = 'Terpasang ' + toolsOnCount() + '/' + TOOL_SLOTS;
    const P = $('rackPanel'); P.hidden = rackPick === null;
    if (rackPick !== null) {
      const list = rackTools(), s = rackPick;
      P.innerHTML = `<button class="rpx" data-x="1" aria-label="Tutup">&times;</button><h5>${s >= 0 ? 'Pasang Alat di Slot ' + (s + 1) : 'Gudang Alat'}</h5><p>${s >= 0 ? 'Pilih alat yang akan dipakai. Hanya alat di rak yang aktif di Rawat.' : 'Semua alat yang kamu punya. Tap Pasang untuk menaruhnya di rak.'}</p>` +
        (list.length ? list.map(t => { const at = S.toolSlots.indexOf(t.id), lab = at >= 0 && (s < 0 || at === s) ? 'Lepas' : at >= 0 ? 'Pindah' : 'Pasang';
          return `<div class="frw"><img src="${t.img}" alt=""><span>${t.name}<small>${t.perk}${at >= 0 ? ' · di rak' : ''}</small></span><button data-t="${t.id}" class="${lab === 'Lepas' ? 'rm' : ''}">${lab}</button></div>`; }).join('') : '<p>Belum punya alat.<br>Beli di Shop &gt; Alat.</p>');
    }
  }

export function openRack(from) { rackFrom = from; rackPick = null; $('inv').hidden = true; closeScreen('fridge'); $('rack').hidden = false; renderRack(); }

export function closeRack() { $('rack').hidden = true; rackPick = null; if (rackFrom === 'inv') onBack(); }

let onBack = () => {}, onChange = () => {};
export function initRack(cb) {
  onBack = cb.onBack; onChange = cb.onChange;
  $('rackBack').addEventListener('click', closeRack);
  $('rackHelp').addEventListener('click', () => toast('Tap slot untuk memilih alat yang dipakai. Alat di rak aktif di Rawat.'));
  $('rackSlots').addEventListener('click', e => {
    const s = e.target.closest('.rslot'), d = e.target.closest('.rdraw');
    if (s) { const i = +s.dataset.i; rackPick = rackPick === i ? null : i; renderRack(); } else if (d) { rackPick = rackPick === -1 ? null : -1; renderRack(); }
  });
  $('rackPanel').addEventListener('click', e => {
    if (e.target.closest('[data-x]')) { rackPick = null; renderRack(); return; }
    const b = e.target.closest('button[data-t]'); if (!b) return;
    const id = b.dataset.t, t = TOOLS.find(x => x.id === id), at = S.toolSlots.indexOf(id), s = rackPick;
    if (at >= 0 && (s < 0 || at === s)) { unequipTool(id); toast(t.name + ' dilepas dari rak'); }
    else if (s >= 0) { equipTool(id, s); toast(t.name + ' dipasang di slot ' + (s + 1)); rackPick = null; }
    else if (equipTool(id)) toast(t.name + ' dipasang di rak');
    else { toast('Rak penuh. Tap slot untuk menggantinya.'); return; }
    onChange(); renderRack();
  });
}
