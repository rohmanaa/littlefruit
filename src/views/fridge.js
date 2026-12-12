import { fridgeN, fruitStat, moveFruit, rotCheck } from '../services/fruits.js';
import { DEX, FR, FROW, FR_CAP } from '../constants/data.js';
import { $ } from '../utils/dom.js';
import { toast } from '../components/common/toast.js';

export let fridgeMan = false;

export function renderFridge() {
    rotCheck(); const used = fridgeN(), list = DEX.filter(f => fruitStat(f.id, true).n > 0);
    $('fCapTx').textContent = used + ' / ' + FR_CAP; $('fFill').style.width = Math.min(100, used / FR_CAP * 100) + '%';
    $('fridge').classList.toggle('man', fridgeMan);
    let h = '';
    FROW.forEach((b, r) => {
      const items = list.slice(r * 4, r * 4 + 4);
      if (items.length) h += `<div class="frow" style="top:${(b - 11.4).toFixed(1)}%">` + items.map(f => `<button class="fit" data-f="${f.id}"><img src="${FR}${f.id}.webp" alt="${f.name}"><b>x${fruitStat(f.id, true).n}</b></button>`).join('') + '</div>';
    });
    if (!list.length) h += '<div class="fempty">Kulkas masih kosong.<br>Tap Kelola untuk menyimpan buah dari Tas.</div>';
    $('fShelves').innerHTML = h;
    const P = $('fPanel'); P.hidden = !fridgeMan;
    if (fridgeMan) {
      const tas = DEX.filter(f => fruitStat(f.id, false).n > 0);
      P.innerHTML = '<h5>Simpan dari Tas</h5><p>Di kulkas buah awet 6x lebih lama. Tap buah di kulkas untuk mengambilnya.</p>' +
        (tas.length ? tas.map(f => `<div class="frw"><img src="${FR}${f.id}.webp" alt=""><span>${f.name}<small>Di Tas: ${fruitStat(f.id, false).n}</small></span><button data-s="${f.id}">Simpan</button></div>`).join('') : '<p>Belum ada buah di Tas.</p>');
    }
  }

export function openFridge() {   // langsung buka layar kulkas, tanpa sinematik zoom
    fridgeMan = false; $('fridge').hidden = false; renderFridge();
  }

export function closeFridge() { $('fridge').hidden = true; fridgeMan = false; }

export function fridgeStore(id) {
    rotCheck(); const have = fruitStat(id, false).n; if (have <= 0) { toast('Tidak ada buah di Tas'); return; }
    const got = moveFruit(id, have, true);
    if (got <= 0) { toast('Kulkas penuh!'); return; }
    toast(got + ' ' + DEX.find(f => f.id === id).name + ' disimpan di Kulkas'); renderFridge();
  }

export function fridgeTake(id) {
    const n = fruitStat(id, true).n; if (!n) return;
    const got = moveFruit(id, n, false); toast(got + ' ' + DEX.find(f => f.id === id).name + ' diambil ke Tas'); renderFridge();
  }

export function initFridge() {
  $('fBack').addEventListener('click', closeFridge);
  $('fManage').addEventListener('click', () => { fridgeMan = !fridgeMan; renderFridge(); });
  $('fShelves').addEventListener('click', e => { const b = e.target.closest('.fit'); if (!b) return; if (fridgeMan) fridgeTake(b.dataset.f); else toast(DEX.find(f => f.id === b.dataset.f).name + ' tersimpan awet di Kulkas'); });
  $('fPanel').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (b) fridgeStore(b.dataset.s); });
}
