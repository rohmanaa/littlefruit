import { fruitStat, rotCheck, sellValue } from '../services/fruits.js';
import { BUY_TABS, DEX, FR, SELL_TABS, SHIC, SH_PAGE, V2, aktifChip } from '../constants/data.js';
import { fmt, fmtLeft, priceHtml, seedBdg, seedLv, shopList } from '../utils/helpers.js';
import { S } from '../stores/state.js';
import { canPay } from '../services/shop.js';
import { ASSET_PREFIX } from '../constants/assets.js';
import { $ } from '../utils/dom.js';

let shopTab = 'bibit', shopMode = 'beli', shopPage = 0;

export function sellList(tab) {
    rotCheck(); const inF = tab === 'kulkas', L = [];
    DEX.forEach(f => { const st = fruitStat(f.id, inF); if (st.n > 0) L.push({ f, st, inF }); });
    return L;
  }

export function sellCard(e) {
    const { f, st, inF } = e, val = sellValue(f.id, inF);
    return `<div class="scard"><div class="im"><img src="${FR + f.id + '.webp'}" alt="">${seedBdg(st.n)}</div><h4>${f.name}</h4><p>${st.wilt ? 'Layu ' + st.wilt + ' · ' : ''}Busuk ${fmtLeft(st.left)}</p><button class="sbuy sell" data-sell="${f.id}" data-f="${inF ? 1 : 0}"><i class="coin"></i>${fmt(val)}</button></div>`;
  }

export function shopCard(it, kind) {
    if (kind === 'seed' && it.active && seedLv(it.key) > S.lv) return `<div class="scard locked"><div class="im"><img src="${it.img}" alt=""></div><h4>${it.name}</h4><p>Terbuka di Level ${seedLv(it.key)}</p><button class="sbuy poor" disabled>Lv.${seedLv(it.key)}</button></div>`;
    if (kind === 'fert' && !(S.fertUnl && S.fertUnl[it.type])) return `<div class="scard locked"><div class="im"><img src="${it.img}" alt=""></div><h4>${it.name}</h4><p>Terbuka saat biome berikutnya dibuka</p><button class="sbuy poor" disabled>Terkunci</button></div>`;
    if (kind === 'seed' && !it.active) return `<div class="scard locked"><div class="im"><img src="${it.img}" alt=""></div><h4>${it.name}</h4><p>Segera hadir</p><button class="sbuy poor" disabled>Terkunci</button></div>`;
    if (kind === 'pack') {
      const done = it.once && S.packBought[it.id];
      return `<div class="scard">${it.tag ? `<span class="ptag ${it.tag === 'Terbaik' ? 'best' : ''}">${it.tag}</span>` : ''}<div class="im"><img src="${it.img || it.ban}" alt=""></div><h4>${it.amt ? (it.give.gem ? '' : '') + it.amt + (it.give.gem ? ' Gem' : ' Gold') : it.name}</h4><p>${it.bonus || it.perk}</p>${done ? '<button class="sbuy used" disabled>Dimiliki</button>' : `<button class="sbuy ${canPay(it) ? '' : 'poor'}" data-buy="${it.id}">${priceHtml(it)}</button>`}</div>`;
    }
    const own = kind === 'tool' && S.toolsOwned[it.id];
    const used = kind === 'pot' && S.potUse === it.id, has = kind === 'pot' && S.potsOwned[it.id];
    const buy = `<button class="sbuy ${canPay(it) ? '' : 'poor'}" data-buy="${it.id}">${priceHtml(it)}</button>`;
    const btn = own ? '<button class="sbuy used" disabled>Dimiliki</button>' : used ? '<button class="sbuy used" disabled>Dipakai</button>' : has ? `<button class="sbuy own" data-use="${it.id}">Pakai</button>` : buy;
    const src = kind === 'pot' ? ASSET_PREFIX.pot + it.id + '.webp' : kind === 'potion' ? V2 + it.img + '.webp' : it.img;
    const cnt = kind === 'fert' ? S.ferts[it.type] : kind === 'potion' ? S.potions[it.key] : kind === 'seed' ? S.seeds[it.key] : kind === 'ingr' ? S.ingr[it.key] : 0;
    return `<div class="scard">${own || used ? aktifChip : ''}<div class="im"><img src="${src}" alt="">${seedBdg(cnt)}</div><h4>${it.name}</h4><p>${it.perk}</p>${btn}</div>`;
  }

export function renderShop() {
    const buy = shopMode === 'beli', tabs = buy ? BUY_TABS : SELL_TABS;
    if (!tabs.some(t => t[0] === shopTab)) shopTab = tabs[0][0];
    document.querySelectorAll('#shopMode button').forEach(b => b.classList.toggle('on', b.dataset.m === shopMode));
    $('shopTabs').innerHTML = tabs.map(t => `<button data-st="${t[0]}" class="${t[0] === shopTab ? 'on' : ''}"><img src="${SHIC + t[2]}.webp" alt=""><span>${t[1]}</span></button>`).join('');
    const items = buy ? shopList(shopTab).map(([it, k]) => shopCard(it, k)) : sellList(shopTab).map(sellCard);
    const pages = Math.max(1, Math.ceil(items.length / SH_PAGE)); shopPage = Math.max(0, Math.min(shopPage, pages - 1));
    const g = $('shopGrid');
    g.innerHTML = items.length ? items.slice(shopPage * SH_PAGE, shopPage * SH_PAGE + SH_PAGE).join('') : '<div class="sh-empty"><b>' + (buy ? 'Belum ada barang' : 'Belum ada yang bisa dijual') + '</b><span>' + (buy ? 'Barang akan segera hadir.' : 'Panen buah dulu, lalu jual di sini.') + '</span></div>';
    g.scrollTop = 0; $('shopFeat').hidden = true;
    $('shopPg').classList.toggle('one', pages <= 1);
    $('spDots').innerHTML = Array.from({ length: pages }, (_, i) => `<i class="${i === shopPage ? 'on' : ''}"></i>`).join('');
    $('spPrev').classList.toggle('off', shopPage <= 0); $('spNext').classList.toggle('off', shopPage >= pages - 1);
  }

export function openShop() { $('shop').hidden = false; shopPage = 0; renderShop(); }

export function closeShop() { $('shop').hidden = true; $('modal').hidden = true; }

export function initShop() {
  $('shopTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { shopTab = b.dataset.st; shopPage = 0; renderShop(); } });
  $('shopMode').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.m !== shopMode) { shopMode = b.dataset.m; shopTab = shopMode === 'beli' ? 'bibit' : 'tas'; shopPage = 0; renderShop(); } });
  $('spPrev').addEventListener('click', () => { if (shopPage > 0) { shopPage--; renderShop(); } });
  $('spNext').addEventListener('click', () => { shopPage++; renderShop(); });
}

// Klik kartu di Shop (beli, jual, pakai ramuan). Logika transaksi tetap di views/buy.js.
export function bindShopGrid({ buy, toast, usePot, lists }) {
  [$('shopGrid'), $('shopFeat')].forEach(el => el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sell) return buy.askSell(b.dataset.sell, b.dataset.f === '1');   // Jual: pilih jumlah dulu
    if (b.dataset.use) { toast('Pakai ' + usePot(b.dataset.use)); renderShop(); return; }
    if (b.dataset.buy) {
      for (const [list, kind] of lists) { const it = list.find(x => x.id === b.dataset.buy); if (it) return buy.ask(it, kind); }
    }
  }));
}
