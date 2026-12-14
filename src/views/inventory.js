import { closeScreen } from '../app/ui.js';
import { invEntries } from '../services/inventory.js';
import { S } from '../stores/state.js';
import { DECOR_T, DIT, EMPTY_TX, FERTS, FR_CAP, INV_PER, IV, PK, POTIONS, RAK_PER, TOOL_SLOTS, V2, aktifChip } from '../constants/data.js';
import { IVIEW_F, addTo, bump, fmt, fmtLeft, giveText, invHint, invSrc, invStack, rakStyle } from '../utils/helpers.js';
import { $ } from '../utils/dom.js';
import { fridgeN, fruitStat, moveFruit, rotCheck, sellFruit } from '../services/fruits.js';
import { equipTool, toolActive, toolsOnCount, unequipTool } from '../services/tools.js';
import { toast } from '../components/common/toast.js';

let ctx = {};
let invTab = 'item', invView = 'main', invSel = null, invQty = 1;

const invBtn = e => e.k === 'cut' ? 'Tanam' : e.k === 'fruit' ? (e.f ? 'Ambil' : 'Simpan') : e.k === 'gift' ? 'Buka' : e.k === 'pot' ? (S.potUse === e.it.id ? 'Dipakai' : 'Pakai') : e.k === 'tool' ? (DECOR_T.includes(e.it.id) ? 'Di kebun' : S.toolsOn[e.it.id] ? 'Lepas' : 'Pasang') : 'Gunakan';

const invDisabled = e => (e.k === 'tool' && DECOR_T.includes(e.it.id)) || (e.k === 'pot' && S.potUse === e.it.id);

const perPage = () => invView === 'tools' ? RAK_PER : INV_PER;

export function setInvView(v) {
    const IV_ = IVIEW_F()[v]; invView = v; invTab = IV_.first; invPage = 0; $('inv').dataset.view = v; $('invTtl').textContent = IV_.title; $('hotMain').hidden = v === 'main';
    $('invTabs').innerHTML = IV_.tabs.map(t => `<button class="ui-tab" data-it="${t[0]}"><img src="${t[2]}" alt=""><span>${t[1]}</span></button>`).join('');
    renderInv();
  }

export function renderInv() {
    document.querySelectorAll('#invTabs button').forEach(b => b.classList.toggle('on', b.dataset.it === invTab));
    $('invInfo').textContent = invView === 'fridge' ? 'Kulkas ' + fridgeN() + '/' + FR_CAP : invView === 'tools' ? 'Terpasang ' + toolsOnCount() + '/' + TOOL_SLOTS : '';
    const L = invEntries(invTab), g = $('invGrid'), pages = Math.max(1, Math.ceil(L.length / perPage()));
    invPage = Math.min(invPage, pages - 1);
    $('invPrev').hidden = $('invNext').hidden = pages < 2;
    $('invPrev').classList.toggle('dim', invPage === 0); $('invNext').classList.toggle('dim', invPage >= pages - 1);
    $('invDots').innerHTML = pages < 2 ? '' : Array.from({ length: pages }, (_, i) => `<i class="${i === invPage ? 'on' : ''}"></i>`).join('');
    if (!L.length) { g.innerHTML = '<div class="iempty"><img src="' + IV + 'ic_info.webp" alt=""><p>' + (EMPTY_TX[invTab] || 'Belum ada item di sini.<br>Beli di Shop atau selesaikan misi.') + '</p></div>'; return; }
    const PP = perPage();
    g.innerHTML = L.slice(invPage * PP, (invPage + 1) * PP).map((e, n) => {
      const stk = e.k !== 'tool' && e.k !== 'pot';
      const bdg = stk ? `<span class="seed-bdg"><img src="${PK}btn_tag_r.webp" alt=""><b>x${e.n}</b></span>` : '';
      const act = ((e.k === 'tool' && toolActive(e.it.id)) || (e.k === 'pot' && S.potUse === e.it.id)) ? aktifChip : '';
      if (invView === 'tools') return `<div class="icard rs" data-ik="${e.key}" style="${rakStyle(n)}">${act}<img class="iim" src="${invSrc(e)}" alt="${e.it.name}"><b class="rn">${e.it.name}</b></div>`;
      return `<div class="icard" data-ik="${e.key}" title="${e.it.name}">${act}<img class="iim" src="${invSrc(e)}" alt="${e.it.name}">${bdg}</div>`;
    }).join('');
  }

function invGo(d) { invPage = Math.max(0, invPage + d); renderInv(); }

function invFind(key) { return invEntries(invTab).find(e => e.key === key); }

function openInvDetail(key) {
    const e = invFind(key); if (!e) return;
    invSel = e; invQty = 1;
    $('idImg').src = invSrc(e); $('idName').textContent = e.it.name;
    $('idDesc').textContent = (e.k === 'fruit' ? 'Segar ' + e.st.fresh + (e.st.wilt ? ', Layu ' + e.st.wilt : '') + '. Busuk dalam ' + fmtLeft(e.st.left) : e.it.perk) + (e.k === 'gift' ? ': ' + giveText(e.it.give, 1) : '');
    $('idOwn').textContent = e.k === 'tool' || e.k === 'pot' ? 'Dimiliki' : 'Dimiliki: x' + e.n;
    $('idBubTx').textContent = invHint(e);
    $('idQty').hidden = !invStack(e) || e.n < 2;
    $('idUseTx').textContent = invBtn(e); $('idUse').disabled = invDisabled(e); $('idUse').classList.toggle('used', invDisabled(e));
    $('idUse2').hidden = e.k !== 'fruit';
    refreshInvQty(); $('invDetail').hidden = false;
  }

function refreshInvQty() {
    if (!invSel) return;
    $('iqNum').textContent = invQty;
    $('iqMinus').classList.toggle('dim', invQty <= 1); $('iqPlus').classList.toggle('dim', invQty >= invSel.n); $('iqMax').classList.toggle('dim', invQty >= invSel.n);
  }

export function giveItems(g, q) {
    const L = [];
    if (g.gold) L.push([DIT.gold.img, g.gold * q, 'Gold']); if (g.gem) L.push([DIT.gem.img, g.gem * q, 'Gem']);
    Object.keys(g.ferts || {}).forEach(k => { const f = FERTS.find(x => x.type === k); if (f) L.push([f.img, g.ferts[k] * q, f.name]); });
    Object.keys(g.potions || {}).forEach(k => { const o = POTIONS.find(x => x.key === k); if (o) L.push([V2 + o.img + '.webp', g.potions[k] * q, o.name]); });
    return L;
  }

function invToast(msg) {
    const t = $('invToast'); $('invToastTx').textContent = msg; t.classList.add('show');
    clearTimeout(invToast.t); invToast.t = setTimeout(() => t.classList.remove('show'), 2200);
  }

function invRun() {
    const e = invSel; if (!e) return; const q = invStack(e) ? invQty : 1;
    $('invConfirm').hidden = true; $('invDetail').hidden = true; invSel = null;
    if (e.k === 'gift') {
      if ((S.gifts[e.it.id] || 0) < q) return;
      S.gifts[e.it.id] -= q; const g = e.it.give;
      if (g.gold) S.gold += g.gold * q; if (g.gem) S.gem += g.gem * q;
      Object.keys(g.ferts || {}).forEach(k => { addTo(S.ferts, k, g.ferts[k] * q); });
      Object.keys(g.potions || {}).forEach(k => { addTo(S.potions, k, g.potions[k] * q); });
      if (g.gold) bump($('curGold')); if (g.gem) bump($('curGem'));
      ctx.render(); renderInv(); ctx.rwShow({ title: 'Hadiah Terbuka!', ribbon: 'yellow', hero: e.it.img, sub: e.it.name + (q > 1 ? ' ×' + q : ''), items: giveItems(g, q) }); return;
    }
    if (e.k === 'fruit') {
      rotCheck(); const qq = Math.min(q, fruitStat(e.id, e.f).n); if (qq <= 0) { renderInv(); return; }
      const gold = sellFruit(e.id, qq, e.f); S.gold += gold; bump($('curGold')); ctx.render(); renderInv(); invToast('Terjual ' + qq + ' ' + e.it.name + ': +' + fmt(gold) + ' Gold'); return;
    }
    if (e.k === 'pot') { S.potUse = e.it.id; ctx.applyPot(); ctx.render(); renderInv(); invToast(e.it.name + ' dipakai!'); return; }
    if (e.k === 'cut') { ctx.openStek(); return; }
    // pupuk / ramuan / bibit: lanjut ke Rawat agar mengikuti aturan game (petak terpilih)
    ctx.showTab('Rawat');
    if (e.k === 'fert') ctx.doFert(e.it.type);
    else if (e.k === 'potion') ctx.usePotion(e.it.key);
    else if (e.k === 'seed') toast('Pilih petak kosong, gali dengan Sekop, lalu tanam bibit');
  }

export function openInv() { $('inv').hidden = false; setInvView('main'); }

export function closeInv() { closeScreen('fridge'); $('inv').hidden = true; $('invDetail').hidden = true; $('invConfirm').hidden = true; invSel = null; }

let invPage = 0;

export function initInv(c) {
  ctx = c;
  $('invPrev').addEventListener('click', () => invGo(-1));
  $('invNext').addEventListener('click', () => invGo(1));
  $('invTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { invTab = b.dataset.it; invPage = 0; renderInv(); } });
  $('invGrid').addEventListener('click', e => { const c = e.target.closest('.icard'); if (c) openInvDetail(c.dataset.ik); });
  $('idClose').addEventListener('click', () => { $('invDetail').hidden = true; invSel = null; });
  $('iqMinus').addEventListener('click', () => { if (invQty > 1) { invQty--; refreshInvQty(); } });
  $('iqPlus').addEventListener('click', () => { if (invSel && invQty < invSel.n) { invQty++; refreshInvQty(); } });
  $('iqMax').addEventListener('click', () => { if (invSel) { invQty = invSel.n; refreshInvQty(); } });
  $('idUse').addEventListener('click', () => {
      const e = invSel; if (!e || invDisabled(e)) return;
      const q = invStack(e) ? invQty : 1;
      if (e.k === 'fruit') {   // simpan ke kulkas / ambil ke tas
        rotCheck(); const got = moveFruit(e.id, Math.min(q, fruitStat(e.id, e.f).n), !e.f);
        $('invDetail').hidden = true; invSel = null; renderInv();
        invToast(got ? (e.f ? 'Diambil ' : 'Disimpan ') + got + ' ' + e.it.name + (e.f ? ' ke Tas' : ' di Kulkas') : 'Kulkas penuh!'); return;
      }
      if (e.k === 'tool') {   // pasang / lepas dari rak
        if (S.toolsOn[e.it.id]) { unequipTool(e.it.id); invToast(e.it.name + ' dilepas'); }
        else if (!equipTool(e.it.id)) { invToast('Slot alat penuh (' + TOOL_SLOTS + '/' + TOOL_SLOTS + '). Lepas satu dulu.'); return; }
        else { invToast(e.it.name + ' dipasang!'); }
        $('invDetail').hidden = true; invSel = null; ctx.render(); renderInv(); return;
      }
      $('icText').textContent = (e.k === 'fruit' ? 'Jual ' : e.k === 'gift' ? 'Buka ' : e.k === 'pot' ? 'Pakai ' : 'Gunakan ') + e.it.name + (q > 1 ? ' x' + q : '') + '?';
      $('icYes').firstElementChild.textContent = e.k === 'fruit' ? 'Jual' : e.k === 'gift' ? 'Buka' : e.k === 'pot' ? 'Pakai' : 'Gunakan';
      $('invConfirm').hidden = false;
    });
  $('idUse2').addEventListener('click', () => {   // jual buah
      const e = invSel; if (!e || e.k !== 'fruit') return; const q = invQty;
      $('icText').textContent = 'Jual ' + e.it.name + (q > 1 ? ' x' + q : '') + '?'; $('icYes').firstElementChild.textContent = 'Jual'; $('invConfirm').hidden = false;
    });
  $('hotMain').addEventListener('click', () => setInvView('main'));
  $('icNo').addEventListener('click', () => { $('invConfirm').hidden = true; });
  $('icX').addEventListener('click', () => $('icNo').click());
  $('icYes').addEventListener('click', invRun);
  return { openInv, closeInv, renderInv, setInvView, giveItems, get view() { return invView; } };
}
