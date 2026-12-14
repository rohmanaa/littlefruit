import { Snd } from '../components/audio/audio.js';
import { Wx } from '../components/weather/weather.js';
import { ASSET, ASSET_PREFIX } from '../constants/assets.js';
// Helper murni tanpa state (format angka/waktu, dll).
import { INGR, SEED_LV, PK, FERTS, TOOLS, SEEDS, POTS, DECOR_IDS, POTIONS, SPECIAL_F, PACKS, FR_X, V2, RAK, SH, FR, DECOR_T, TOOL_SLOTS, TAB_OF, QR, QV, ACHEST, DMILE, DIT, CROPS, SI, SP, CK, CP, AS, PLK } from '../constants/data.js';

export const now = () => Date.now();

export const num = v => Number.isFinite(v) ? v : 0;

export const addTo = (o, k, n) => { o[k] = num(o[k]) + n; };

export const tier = v => v >= 40 ? 'ok' : v >= 15 ? 'dry' : 'wilt';

export const raining = () => Wx.rain() > 0;

export const wetGain = () => raining() ? 4 : 0;

export const stageOf = g => Math.min(7, Math.floor(g / 12.5));

export const needWater = p => p.planted && !p.dead && p.grow < 100 && !raining() && (p.wStage | 0) < stageOf(p.grow);

export const fmt = n => n.toLocaleString('id-ID');

export const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

export const timeLabel = m => m <= 0 ? 'Siap panen!' : '± ' + (m >= 60 ? Math.floor(m / 60) + 'j ' : '') + (m % 60) + 'm';

export const bump = el => { if (!el) return; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); if (el.id === 'curGold' || el.id === 'curGem') Snd.sfx('coin', 250); };

export const seedLv = k => SEED_LV[k] || 1;

export const seedBdg = n => n > 0 ? `<span class="seed-bdg"><img src="${PK}btn_tag_r.webp" alt=""><b>${n}</b></span>` : '';

export const rpFmt = n => 'Rp ' + n.toLocaleString('id-ID');

export const priceHtml = (it, q = 1) => it.rp ? rpFmt(it.rp * q) : it.gem ? '<i class="gemi"></i>' + fmt(it.gem * q) : '<i class="coin"></i>' + fmt(it.price * q);

export const byId = (arr, id) => arr.find(x => x.id === id);

export const shopList = tab => {
    const L = [], f = id => byId(FERTS, id), t = id => byId(TOOLS, id);
    if (tab === 'bibit') SEEDS.forEach(x => L.push([x, 'seed']));
    if (tab === 'pot') POTS.forEach(x => L.push([x, 'pot']));
    if (tab === 'pupuk') FERTS.filter(x => !x.gem).forEach(x => L.push([x, 'fert']));
    if (tab === 'alat') ['can', 'pruners'].forEach(id => L.push([t(id), 'tool'])), TOOLS.filter(x => !x.gem && !DECOR_IDS.includes(x.id) && x.id !== 'can' && x.id !== 'pruners').forEach(x => L.push([x, 'tool']));
    if (tab === 'dekor') DECOR_IDS.forEach(id => L.push([t(id), 'tool']));
    if (tab === 'bahan') INGR.forEach(x => L.push([x, 'ingr']));
    if (tab === 'koin') PACKS.filter(x => /^[gm]P/.test(x.id || '')).forEach(x => L.push([x, 'pack']));
    if (tab === 'lain') {
      POTIONS.forEach(x => L.push([x, 'potion'])); SPECIAL_F.forEach(id => L.push([f(id), 'fert']));
      PACKS.filter(x => x.id && !/^[gm]P/.test(x.id)).forEach(x => L.push([x, 'pack']));
    }
    return L;
  };

export const bAge = b => (b.a0 || 0) + (now() - b.t) * (b.f ? 1 / FR_X : 1);

export const fmtLeft = ms => { const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = String(s % 60).padStart(2, '0'); return h ? h + ':' + String(mm).padStart(2, '0') + ':' + ss : mm + ':' + ss; };

export const ALAT_ID = it => 'Terpasang';

export const invSrc = e => e.k === 'pot' ? ASSET_PREFIX.pot + e.it.id + '.webp' : e.k === 'potion' ? V2 + e.it.img + '.webp' : e.it.img;

export const rakStyle = i => { const r = Math.floor(i / 2), c = i % 2; return 'left:' + ((RAK.cx[c] - RAK.sw / 2) / RAK.w * 100).toFixed(2) + '%;top:' + ((RAK.floor[r] - RAK.sh) / RAK.h * 100).toFixed(2) + '%;width:' + (RAK.sw / RAK.w * 100).toFixed(2) + '%;height:' + (RAK.sh / RAK.h * 100).toFixed(2) + '%'; };

export const IVIEW_F = () => ({   // tiap objek di ruangan punya halaman & fungsi sendiri
    main: { title: 'Inventori', first: 'item', tabs: [['item', 'Item', ASSET.fert_soil], ['pot', 'Pot', ASSET.pot_clay], ['stek', 'Stek', 'src/assets/images/garden/greenhouse/g_1.webp'], ['paket', 'Paket', V2 + 'ui/tg/tg_gift.webp'], ['spesial', 'Spesial', SH + 'ic_spesial.webp']] },
    fridge: { title: 'Kulkas', first: 'kulkas', tabs: [['kulkas', 'Kulkas', FR + 'apple.webp'], ['tas', 'Tas', SH + 'ic_item.webp']] },
    tools: { title: 'Rak Alat', first: 'alat', tabs: [['alat', 'Alat', V2 + 'garden/rw_i_shovel.webp']] }
  });

export const invPlot = e => e.k === 'fert' || e.k === 'potion' || e.k === 'seed';

export const invStack = e => e.k === 'gift' || e.k === 'fruit';

export const invHint = e => e.k === 'fruit' ? (e.f ? 'Di kulkas buah awet 6x lebih lama (segar 3 jam, busuk 6 jam).' : 'Di tas buah cepat layu (30 mnt) dan busuk (1 jam). Simpan di kulkas atau jual!')
    : e.k === 'tool' ? (DECOR_T.includes(e.it.id) ? 'Dekor kebun, selalu aktif di Rawat.' : 'Pasang di rak agar efeknya aktif. Slot terbatas ' + TOOL_SLOTS + '.') : e.k === 'gift' ? 'Buka untuk menerima isinya.'
    : e.k === 'seed' ? 'Dipakai di Rawat: pilih petak, lalu tanam.'
    : e.k === 'ingr' ? 'Bahan untuk memasak di Dapur.'
    : e.k === 'potion' && e.it.key === 'grape' ? 'Langsung menambah XP.'
    : invPlot(e) ? 'Dipakai di petak terpilih (menu Rawat).'
    : e.k === 'pot' ? 'Pot dipakai untuk pohon di Home.' : 'Efeknya aktif otomatis.';

export const giveText = (g, q) => { const b = []; if (g.gold) b.push('+' + fmt(g.gold * q) + ' Gold'); if (g.gem) b.push('+' + fmt(g.gem * q) + ' Gem');
    Object.keys(g.ferts || {}).forEach(k => b.push('+' + g.ferts[k] * q + ' ' + (FERTS.find(x => x.type === k) || {}).name));
    Object.keys(g.potions || {}).forEach(k => b.push('+' + g.potions[k] * q + ' ' + (POTIONS.find(x => x.key === k) || {}).name)); return b.join(', '); };

export const routeTab = () => TAB_OF[location.hash.replace(/^#\/?/, '')] || 'Home';

export const rwHtml = (rw, cls = '') => Object.keys(rw).map(k => `<span class="qri ${cls}"><img src="${QR[k]}" alt=""><b>${fmt(rw[k])}</b></span>`).join('');

export const ownCount = o => Object.keys(o || {}).filter(k => o[k]).length;

export const aRewardHtml = r => { const cur = r.gem ? ['gem', QV + 'hud/hd_gem.webp', r.gem] : ['gold', QV + 'hud/hd_coin.webp', r.gold];
    return `<span><img src="${cur[1]}" alt=""><b>x${fmt(cur[2])}</b></span><span><img class="ch" src="${ACHEST}" alt=""><b>x${r.chest}</b></span>`; };

export const dayNo = () => { const d = new Date(); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };

export const dMile = day => day % 7 === 0 ? DMILE[(day / 7 - 1) % DMILE.length] : null;

export const dText = r => Object.keys(r).map(k => '+' + fmt(r[k]) + ' ' + DIT[k].n).join(', ');

export const dItemsOf = r => Object.keys(r).map(k => [DIT[k].img, r[k], DIT[k].n]);

export const cropOf = p => CROPS[p.crop] ? p.crop : 'apple';

export const spFor = (p, s) => {   // [file, lebar] sprite untuk tahap s
    const k = cropOf(p); if (s === 'seed') return ['@@seed_' + k, 96];   // benih di gundukan: benih tanaman yang ditanam
    if (k === 'apple' || !(s in SI)) return SP[s];
    return ['@@' + k + '_' + (SI[s] + 1), Math.round(CROPS[k].w[SI[s]] * CK)];
  };

export const spSrc = n => n.startsWith('@@') ? CP + n.slice(2) + '.webp' : n[0] === '@' ? AS + n.slice(1) + '.webp' : V2 + n + '.webp';

export const spr = p => !p.planted ? null : p.dead ? 'dead' : p.grow >= 100 ? 'ready' : p.grow < 10 ? 'seed' : p.grow < 30 ? 'sprout' : p.grow < 50 ? 'bush' : p.grow < 70 ? 'flower' : 'fruit';

export const hms = s => { s = Math.max(0, Math.ceil(s)); const f = n => String(n).padStart(2, '0'); return f(Math.floor(s / 3600)) + ':' + f(Math.floor(s % 3600 / 60)) + ':' + f(s % 60); };

export const plkLabel = i => { const c = PLK[i]; return c.k === 'buy' ? fmt(c.price) : c.k === 'lv' ? 'Lv.' + c.lv : 'Buka ' + c.area; };

export const prepping = p => !p.planted && p.prep > 0;

export const setSrc = (img, src) => { if (img.dataset.s !== src) { img.dataset.s = src; img.src = src; } };

// elemen petak Rawat: dibagi dengan main.js (diisi di sana) agar pc/popPlot bisa mengaksesnya
export const plotEls = [];

export const pc = i => { const r = plotEls[i].getBoundingClientRect(); return [r.left + r.width / 2 - 30, r.top + r.height * .45]; };

export const popPlot = i => { const im = plotEls[i].querySelector('.pimg'); im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; plotEls[i].classList.remove('hit'); void plotEls[i].offsetWidth; plotEls[i].classList.add('hit'); };

export const maxFor = lv => Math.round(60 * Math.pow(lv, 1.45));

