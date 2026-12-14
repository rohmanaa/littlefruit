import { canPay, pay } from '../services/shop.js';
import { toast } from '../components/common/toast.js';
import { $ } from '../utils/dom.js';
import { fruitStat, sellFruit, sellQuote } from '../services/fruits.js';
import { DEX } from '../constants/data.js';
import { addTo, bump, fmt, pc, priceHtml } from '../utils/helpers.js';
import { PL, S } from '../stores/state.js';
import { Snd } from '../components/audio/audio.js';
import { renderShop } from './shop.js';
import { qadd } from '../services/progress.js';

let ctx = {};
let pending = null;

function ask(it, kind, idx) {
    if (!canPay(it)) { toast((it.gem ? 'Gem' : 'Gold') + ' kurang'); return; }      // tidak ada yang berkurang
    pending = { it, kind, idx, qty: 1, stack: kind === 'fert' || kind === 'potion' || kind === 'seed' || kind === 'ingr' };
    $('mTitle').textContent = it.title || 'Beli ' + it.name + '?'; $('mYes').textContent = it.yes || 'Beli';
    $('mQty').hidden = !pending.stack; refreshQty();
    $('modal').hidden = false;
  }

function askSell(id, inF) {   // dialog jual: pilih jumlah seperti beli
    const st = fruitStat(id, inF); if (st.n <= 0) return;
    const fr = DEX.find(x => x.id === id);
    pending = { kind: 'sell', id, inF, it: { name: fr.name }, qty: 1, max: st.n, stack: true };
    $('mTitle').textContent = 'Jual ' + fr.name + '?'; $('mYes').textContent = 'Jual';
    $('mQty').hidden = false; refreshQty(); $('modal').hidden = false;
  }

function refreshQty() {
    if (!pending) return;
    const sell = pending.kind === 'sell';
    $('qNum').textContent = pending.qty;
    $('mPrice').innerHTML = sell ? '<i class="coin"></i>+' + fmt(sellQuote(pending.id, pending.qty, pending.inF)) : priceHtml(pending.it, pending.qty);
    $('qMinus').classList.toggle('dim', pending.qty <= 1);
    $('qPlus').classList.toggle('dim', sell ? pending.qty >= pending.max : (pending.qty >= 99 || !canPay(pending.it, pending.qty + 1)));
    $('qMax').hidden = !sell; $('qMax').classList.toggle('dim', sell && pending.qty >= pending.max);
  }

export function initBuy(c) {
  ctx = c;
  $('mX').addEventListener('click', () => $('mNo').click());
  $('qMax').addEventListener('click', () => { if (pending && pending.kind === 'sell') { pending.qty = pending.max; refreshQty(); } });
  $('qMinus').addEventListener('click', () => { if (pending && pending.qty > 1) { pending.qty--; refreshQty(); } });
  $('qPlus').addEventListener('click', () => {
      if (!pending) return;
      if (pending.kind === 'sell') { if (pending.qty >= pending.max) { toast('Stok hanya ' + pending.max); return; } pending.qty++; refreshQty(); return; }
      if (pending.qty >= 99) { toast('Maksimal 99'); return; }
      if (!canPay(pending.it, pending.qty + 1)) { toast((pending.it.gem ? 'Gem' : 'Gold') + ' tidak cukup untuk jumlah lebih'); return; }
      pending.qty++; refreshQty();
    });
  $('mNo').addEventListener('click', () => { pending = null; $('modal').hidden = true; });
  $('mYes').addEventListener('click', () => {
      const p = pending; pending = null; $('modal').hidden = true;
      if (!p) return;
      if (p.kind === 'sell') {
        const q = Math.min(p.qty, fruitStat(p.id, p.inF).n); if (q <= 0) return;
        const gold = sellFruit(p.id, q, p.inF); S.gold += gold; bump($('curGold')); Snd.sfx('buy', 200); ctx.render(); renderShop();
        toast('Terjual ' + q + ' ' + p.it.name + ': +' + fmt(gold) + ' Gold', 'ok'); return;
      }
      const q = p.stack ? p.qty : 1;
      if (!canPay(p.it, q)) { toast('Saldo tidak cukup'); return; }
      pay(p.it, q); qadd('buy'); if (p.kind === 'pot') qadd('potbuy'); if (p.kind === 'tool') qadd('deco');
      if (p.kind === 'fert') { addTo(S.ferts, p.it.type, p.it.give * q); toast('+' + p.it.give * q + ' ' + p.it.name + ' masuk tas (total ' + S.ferts[p.it.type] + ')'); }
      if (p.kind === 'seed') { addTo(S.seeds, p.it.key, q); toast('+' + q + ' ' + p.it.name + ' masuk tas (total ' + S.seeds[p.it.key] + ')'); }
      if (p.kind === 'potion') { addTo(S.potions, p.it.key, q); toast('+' + q + ' ' + p.it.name + ' masuk tas (total ' + S.potions[p.it.key] + ')'); }
      if (p.kind === 'ingr') { addTo(S.ingr, p.it.key, q); toast('+' + q + ' ' + p.it.name + ' masuk tas (total ' + S.ingr[p.it.key] + ')'); }
      if (p.kind === 'boost') { const q = PL[p.idx]; q.grow = Math.min(100, q.grow + 25); if (q === S) ctx.checkStage(true); ctx.floatText('+25%', 'xp', ...pc(p.idx)); toast('Tumbuh lebih cepat!'); }
      if (p.kind === 'plant') { Object.assign(PL[p.idx], { planted: true, grow: 0, moist: 70, fertEnd: 0, pruned: 0, dead: false, dry: 0, wStage: 0, fert2: false }); toast('Bibit apel ditanam! Jangan lupa disiram'); }
      if (p.kind === 'tool') { ctx.giveTool(p.it.id); ctx.updateDeco(); toast(p.it.name + ' dipasang! ' + p.it.perk); }
      if (p.kind === 'pot') { S.potsOwned[p.it.id] = true; S.potUse = p.it.id; ctx.applyPot(); toast(p.it.name + ' dipasang!'); }
      if (p.kind === 'pack') {
        const g = p.it.give, bits = [];
        if (g.gold) { S.gold += g.gold; bits.push('+' + fmt(g.gold) + ' Gold'); }
        if (g.gem) { S.gem += g.gem; bits.push('+' + fmt(g.gem) + ' Gem'); }
        Object.keys(g.ferts || {}).forEach(k => { addTo(S.ferts, k, g.ferts[k]); bits.push('+' + g.ferts[k] + ' Pupuk'); });
        Object.keys(g.potions || {}).forEach(k => { addTo(S.potions, k, g.potions[k]); bits.push('+' + g.potions[k] + ' Ramuan'); });
        if (p.it.once) S.packBought[p.it.id] = true;
        Snd.sfx('buy', 200); if (g.gold) bump($('curGold')); if (g.gem || p.it.gem) bump($('curGem')); ctx.render(); renderShop();
        ctx.rwShow({ title: 'Pembelian Berhasil!', ribbon: 'yellow', hero: p.it.img || p.it.ban, sub: p.it.name + (p.it.rp ? ' (demo, belum ada pembayaran)' : ''), items: ctx.inv.giveItems(g, 1) }); return;
      }
      Snd.sfx('buy', 200); bump($(p.it.gem ? 'curGem' : 'curGold')); ctx.render(); renderShop();
    });
  return { ask, askSell };
}
