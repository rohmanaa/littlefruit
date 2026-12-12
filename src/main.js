import "./components/common/modal.js";
import { Snd } from "./components/audio/audio.js";
import { Wx } from "./components/weather/weather.js";
import { Prof } from "./components/profile/profile.js";
import { ASSET, ASSET_DIR, ASSET_PREFIX } from './constants/assets.js';
import { INGR, ACAT, ACAT_GIFT, ACHEST, ACI, AS, ASTG, AUTO, BTN, BUB, BUY_TABS, CARE_ON, CHECK, CK, CP, CROPS, CX, DAYS, DECOR_IDS, DECOR_T, DEX, DI, DIT, DKEY, DMILE, DRAIN, DUNIA, EMPTY_TX, FEAT, FERTS, FERT_MS, FERT_MULT, FIRST_GIFT, FR, FRESH_MS, FROW, FRUITS, FR_CAP, FR_X, GATE, GIFTS, HOME_AS, HOME_MAP, HOME_W, INV_PER, IV, KEYSVG, KIT, PACKS, PK, PLK, POTIONS, POTS, PREP, QBONUS, QHEAD, QI, QIC, QR, QRN, QV, RAK, RAK_PER, RAK_X, RAK_Y, RAR, ROM, ROT_MS, ROUTE, ROWY, SEEDS, SEEDS2, SEED_LV, SELL_TABS, SH, SHIC, SH_PAGE, SI, SKEY, SKIP, SOIL_ADD, SOIL_CD, SOIL_DRAIN, SOIL_M, SP, SPECIAL_F, STAGES, TAB_OF, TAP, TAP_MAX, TAP_REGEN, TOOLS, TOOL_SLOTS, V2, WATER, WATER_M, WILT_PRICE, WORLDS, aktifChip, hadSave, mk2 } from './constants/data.js';
import { plotEls, ALAT_ID, IVIEW_F, aRewardHtml, addTo, bAge, bump, byId, cropOf, dItemsOf, dMile, dText, dayNo, fmt, fmtLeft, giveText, hms, invHint, invPlot, invSrc, invStack, maxFor, mmss, needWater, now, num, ownCount, pc, plkLabel, popPlot, prepping, priceHtml, raining, rakStyle, routeTab, rpFmt, rwHtml, seedBdg, seedLv, setSrc, shopList, spFor, spSrc, spr, stageOf, tier, timeLabel, wetGain } from './utils/helpers.js';
import { PL, QS, S, mk } from './stores/state.js';

  const $ = id => document.getElementById(id);
  const screenEl = $('screen');

  // ================= DATA (angka contoh, belum final) =================
  
  
              // % tumbuh per detik
                // % per tap
             // batas tap tersimpan
         // ms per 1 tap kembali
             // air turun per detik
               // air per siram
        // kualitas tanah turun per detik
            // per skop
           // ms jeda skop
          // lama pupuk aktif
          // pengali tumbuh saat pupuk aktif

  
  

  // statistik untuk Quest (dihitung sejak game dibuka)
  
  const qadd = (k, n = 1) => { QS[k] += n; Prof.log(k, n); };
  let qUpdate = () => {};   // diisi oleh modul Quest di bawah
  // tingkat 3 kondisi untuk air & tanah
  S.ferts = { soil: 3, leaf: 0, chicken: 0, fish: 0, cow: 0, honey: 0, flower: 0, water: 0, fruit: 0, boost: 0 };
  // peralatan permanen (dibeli sekali di Toko > Alat); efek dijumlah lewat toolFx()
  S.toolsOwned = {};
  
  function updateDeco() {
    // dekor di Rawat (lentera, sumur, orang-orangan) hanya tampil setelah dibeli di Shop > Spesial
    [['lantern', 'dcLantern'], ['well', 'dcWell'], ['scare', 'dcScare']].forEach(([id, el]) => { const e = document.getElementById(el); if (e) { e.hidden = !S.toolsOwned[id]; const sp = document.querySelector('.dcspk[data-for="' + el + '"]'); if (sp) sp.hidden = e.hidden; } });
  }
  // Rak Alat: satu data kepemilikan (S.toolsOwned); rak menentukan alat mana yang aktif (S.toolsOn). Dekor kebun selalu aktif.
   S.toolsOn = {}; S.toolSlots = Array(TOOL_SLOTS).fill(null);   // rak = tempat equipment: hanya alat di slot yang aktif
  const toolActive = id => !!S.toolsOwned[id] && (DECOR_T.includes(id) || !!S.toolsOn[id]);
  const toolsOnCount = () => TOOLS.filter(t => !DECOR_T.includes(t.id) && S.toolsOwned[t.id] && S.toolsOn[t.id]).length;
  function equipTool(id, slot) {   // pasang alat ke slot rak (kosong pertama jika slot tidak diberi); tukar jika sudah di slot lain
    if (!S.toolsOwned[id] || DECOR_T.includes(id)) return false;
    const at = S.toolSlots.indexOf(id);
    if (slot == null) { if (at >= 0) return true; slot = S.toolSlots.indexOf(null); if (slot < 0) return false; }
    const old = S.toolSlots[slot];
    if (at >= 0) S.toolSlots[at] = old; else if (old) delete S.toolsOn[old];
    S.toolSlots[slot] = id; S.toolsOn[id] = true; return true;
  }
  function unequipTool(id) { const i = S.toolSlots.indexOf(id); if (i >= 0) S.toolSlots[i] = null; delete S.toolsOn[id]; }
  function giveTool(id) { S.toolsOwned[id] = true; if (!DECOR_T.includes(id)) equipTool(id); }
  const toolFx = k => TOOLS.reduce((a, t) => a + (toolActive(t.id) && t.fx[k] || 0), 0);
  const pruneBonus = () => 3 + toolFx('prune');
  const yieldOf = () => 8 + toolFx('yield');
  const potFx = k => (POT.fx && POT.fx[k]) || 0;   // efek pot yang dipakai (lihat POTS)
  const tapMax = () => TAP_MAX + potFx('tap');
  const earnOf = (n, per) => Math.round(n * (per || 35) * (1 + toolFx('earn') + potFx('earn')));
  const xpOf = n => Math.round(n * 5 * (1 + toolFx('xp') + potFx('xp')));
  const tapRegen = () => Math.round(TAP_REGEN * (1 - potFx('regen'))) - toolFx('tap');
  const drainMult = () => Math.max(.2, 1 - toolFx('drain')) * Wx.drain();
  
     // tambah stok; kunci yang belum ada di save lama tidak jadi NaN (stok beli tidak hilang)
  Object.defineProperty(S, 'fertStock', { get() { return Object.values(S.ferts).reduce((a, b) => a + num(b), 0); } });
  
              // hujan/badai: tanaman disiram otomatis
  
  
  
  let POT = { water: 1, soil: 1, fert: 1 };
  const fertOn = () => now() < S.fertEnd;
  const waterLv = () => tier(S.moist), soilLv = () => tier(S.soil);
  const careMult = () => WATER_M[waterLv()] * SOIL_M[soilLv()];            // pengaruh tap
  const growMult = () => careMult() * (1 + toolFx('grow') + potFx('grow')) * (fertOn() ? (S.fertMult || FERT_MULT) : 1);          // pengaruh tumbuh sendiri

  
  // Gelembung perawatan: air muncul setiap ganti tahap (atau saat tanah layu), pupuk cukup sekali lagi saat pohon sudah besar
     // air sekali per tahap tumbuh
  const needFert = p => p.planted && !p.dead && p.grow >= 50 && p.grow < 90 && !p.fert2 && now() >= p.fertEnd && S.fertStock > 0;
  let stage = stageOf(S.grow), lastWater = waterLv();
  // Ukuran pohon di Home = progres target panen (collected/goal), bukan tahap tumbuh pohon yang sedang ditanam
  const viewIdx = () => Math.max(0, Math.min(7, Math.floor(S.collected / S.goal * 8)));
  let vStage = viewIdx();
  
  
  
  const treeImg = $('tree');

  const bigImg = $('big'), potEls = ['.pot-back', '.pot-front'].map(q => document.querySelector(q));
  const treeEls = [treeImg, bigImg];
  // Sprite Home: 6 gambar pohon apel (home_1..6) dipetakan ke 8 tahap
  
                   // indeks tahap -> home_N
    // lebar (satuan --u)
  function setSprite() {
    if (vStage <= 1) {   // masih bibit: tampil di dalam pot yang dipakai
      $('bigw').style.display = 'none';
      treeImg.style.display = potEls[0].style.display = potEls[1].style.display = '';
      treeImg.src = ASSET_PREFIX.stage + (vStage + 1) + '.webp';
      return;
    }
    const n = HOME_MAP[vStage];
    treeImg.style.display = potEls[0].style.display = potEls[1].style.display = 'none';
    $('bigw').style.display = '';
    bigImg.src = HOME_AS + 'home_' + n + '.webp';
    bigImg.style.width = 'calc(' + HOME_W[n] + ' * var(--u))';
    bigImg.style.position = 'relative'; bigImg.style.left = 'calc(-16 * var(--u))';   // pusatkan dasar pohon ke tengah lingkaran batu
  }
  setSprite();
  function checkView() {
    const v = viewIdx(); if (v === vStage) return;
    const up = v > vStage; vStage = v; setSprite(); pop();
  }

  // ================= RENDER =================
  function render() {
    qUpdate();
    const t = now(), wl = waterLv(), sl = soilLv();
    checkView();
    $('gold').textContent = fmt(S.gold); $('gem').textContent = fmt(S.gem); $('lv').textContent = S.lv;
    $('xpclip').style.width = 'calc(' + Math.max(4, Math.min(100, S.exp / S.max * 100)) + ' * (178 * var(--u)) / 100)';
    $('xptxt').textContent = S.exp + '/' + S.max;
    

    // tap energi
    $('tapfill').style.width = S.tapE / tapMax() * 100 + '%';
    $('taptxt').textContent = S.tapE + '/' + tapMax();
    $('tapnext').textContent = S.tapE < tapMax() ? '+1 dalam ' + Math.ceil(Math.max(0, S.tapNext - t) / 1000) + 'd' : 'Penuh';
    $('tapchip').classList.toggle('zero', S.tapE === 0);

    // pohon & papan
    treeEls.forEach(e => { e.classList.toggle('dry', wl === 'dry'); e.classList.toggle('wilt', wl === 'wilt'); e.classList.toggle('fert', fertOn()); e.classList.toggle('ripe', !!S.planted && S.grow >= 100); });
    const mins = Math.ceil((100 - S.grow) / (AUTO * growMult() * 60));
    $('timetxt').textContent = S.grow >= 100 ? 'Panen!' : (mins >= 60 ? Math.floor(mins / 60) + 'j ' : '') + (mins % 60) + 'm';
    $('tgnum').textContent = $('cnum').textContent = $('rwtgnum').textContent = S.collected + '/' + S.goal; $('rwtg').classList.toggle('full', S.collected >= S.goal);
    $('tgclip').style.width = 'calc(' + Math.max(3, Math.min(100, S.collected / S.goal * 100)) + ' * (270 * var(--u)) / 100)';
    $('klaim').classList.toggle('off', S.collected < S.goal);
    $('ckclip').style.width = 'calc(' + Math.max(3, Math.min(100, S.collected / S.goal * 100)) + ' * (202 * var(--u)) / 100)';
    renderPlots();
  }

  // ================= UTIL =================
  let tt;
  function toastType(m) {
    if (/kurang|gagal|tidak dapat|terkunci|belum terpenuhi|belum cukup|habis|layu|penuh/i.test(m)) return 'err';
    if (/naik level|target tercapai|koleksi lengkap|perjalanan dimulai|selamat/i.test(m)) return 'star';
    if (/^\+|panen|berhasil|terjual|dibeli|masuk tas|klaim|dipakai|terpasang|hadiah/i.test(m)) return 'ok';
    return 'info';
  }
  const seenTool = {};
  window.toastMsg = m => toast(m);
  window.Game = { S, QS, TOOLS, fmt, streak: () => dStreak(), homeRoute: () => '#/' + ROUTE.Home };
  // Aturan toast: pesan sama tidak diulang < 4 dtk; petunjuk ('info') maksimal 1 per 3 dtk; error/sukses/bintang selalu tampil.
  const toastSeen = {}; let toastInfoAt = 0;
  function toast(msg, type) {
    type = type || toastType(msg);
    const n = now();
    if (toastSeen[msg] && n - toastSeen[msg] < 4000) return;
    toastSeen[msg] = n;
    if (type === 'info') { if (n - toastInfoAt < 3000) return; toastInfoAt = n; }
    const t = $('toast'); t.textContent = msg; t.className = 'toast show t-' + type;
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 1800);
  }
  document.querySelectorAll('.shop-tabs').forEach(c => { c.classList.add('ui-tabs'); c.querySelectorAll('button').forEach(b => b.classList.add('ui-tab')); });   // semua tab pakai UI kit
  document.querySelectorAll('[data-toast]').forEach(b => b.addEventListener('click', () => toast(b.dataset.toast)));
  function floatText(txt, cls, x, y) {
    const f = document.createElement('div'); f.className = 'float gt ' + cls; f.textContent = txt;
    const r = screenEl.getBoundingClientRect(); f.style.left = (x - r.left) + 'px'; f.style.top = (y - r.top) + 'px';
    screenEl.appendChild(f); setTimeout(() => f.remove(), 1000);
  }
  
  const pop = () => { treeEls.forEach(e => { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }); };
  // kilau kecil saat tanaman naik tahap
  function sparkle(host, ms = 900) {
    const d = document.createElement('div'); d.className = 'spk-burst';
    d.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7].map(k => '<i style="--a:' + k * 45 + 'deg"></i>').join('');
    host.appendChild(d); setTimeout(() => d.remove(), ms);
  }
  let onLevelUp = () => {};
  function levelCheck() { if (S.exp >= S.max) { const from = S.lv; while (S.exp >= S.max) { S.exp -= S.max; S.lv++; S.max = maxFor(S.lv); } onLevelUp(from, S.lv); } }
  function plantCenter() { const r = $('hit').getBoundingClientRect(); return [r.left + r.width / 2 - 20, r.top + r.height * .45]; }

  function checkStage(announce) {
    const s = stageOf(S.grow);
    if (s !== stage) { stage = s; pop(); }
  }

  // ================= EFEK ALAT (siram / pupuk / skop) =================
  const FX = { water: ASSET.tool_can, fert: ASSET.fert_soil, dig: ASSET.tools_trowel };
  function playTool(kind, onHit) {
    S.busy = true; Snd.sfx({ water: 'water', dig: 'dig', fert: 'grow' }[kind] || 'click', 300);
    const fx = $('pour'); fx.dataset.kind = kind; $('pourimg').src = FX[kind];
    fx.classList.remove('go'); void fx.offsetWidth; fx.classList.add('go');
    setTimeout(onHit, 700);
    setTimeout(() => { S.busy = false; fx.classList.remove('go'); render(); }, 1500);
  }

  // ================= PANEN =================
  function harvest(x, y) {
    const n = FRUITS[stage] + (FRUITS[stage] ? toolFx('yield') : 0) + S.pruned * pruneBonus(), earn = earnOf(n); S.pruned = 0;
    S.collected = Math.min(S.goal, S.collected + n); S.gold += earn; S.exp += xpOf(n); S.dex.apple = 1; addFruit('apple', n); qadd('harvest', n); afterHarvest();
    floatText('+' + earn + ' Gold', 'gold', x - 30, y - 40);
    S.grow = 0; stage = 0; S.planted = false; S.prep = 0; Snd.sfx('harvest', 200);
    bump($('curGold'));
  }

  // ================= TAP-TAP (dibatasi, isi ulang oleh timer) =================
  $('hit').addEventListener('click', e => {
    if (!S.planted) { toast('Petak Home kosong. Tanam bibit di tab Rawat'); return; }
    if (S.grow >= 100) { harvest(e.clientX, e.clientY); levelCheck(); render(); return; }
    if (S.tapE <= 0) { toast('Tap habis! +1 dalam ' + Math.ceil(Math.max(0, S.tapNext - now()) / 1000) + ' detik'); bump($('tapchip')); return; }
    if (S.tapE === tapMax()) S.tapNext = now() + tapRegen();
    S.tapE--; qadd('tap');
    const m = careMult(), gain = TAP * m;
    S.grow = Math.min(100, S.grow + gain); S.exp += 2;
    floatText('+' + gain.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%', 'xp', e.clientX - 18, e.clientY - 40);
    pop(); checkStage(true); levelCheck(); render();
  });

  // ================= TICK 1 DETIK =================
  setInterval(() => {
    const t = now();
    S.moist = Math.min(100, Math.max(0, S.moist - DRAIN * POT.water * drainMult()) + (S.planted ? wetGain() : 0)); S.soil = Math.max(0, S.soil - SOIL_DRAIN * POT.soil);
    const wl = waterLv();
    if (wl !== lastWater) {
      if (wl === 'wilt') toast('Tanaman layu! Pertumbuhan melambat');
      lastWater = wl;
    }
    while (S.tapE < tapMax() && t >= S.tapNext) { S.tapE++; S.tapNext += tapRegen(); }
    if (S.tapE >= tapMax()) S.tapNext = 0;
    if (S.planted && S.grow < 100) { S.grow = Math.min(100, S.grow + AUTO * growMult()); checkStage(true); }
    render();
  }, 1000);

  // ================= TOKO =================
  // Perk pot fokus ke Home (fx). care = efek air/tanah/pupuk untuk layar Rawat, disimpan dulu dan belum aktif (CARE_ON).
  
  
  // 10 jenis pupuk (aset: src/assets/images/fertilizers/). Efek: pengali tumbuh (mult) selama ms; Madu & Buah menambah hasil panen (yield)
  
  
  S.seeds = { apel: 3, stroberi: 0, semangka: 0, wortel: 0, tomat: 0, jagung: 0 };   // stok bibit: hanya yang dimiliki/dibeli; apel 3 dari tutorial
  FERTS.forEach(f => { if (!(+S.ferts[f.type] >= 0)) S.ferts[f.type] = 0; });   // semua jenis pupuk ada & angka (tidak NaN)
     // buah & sayur terbuka bertahap per level
  
  
  
  
  
  S.potions = { grow: 0, water: 0, flower: 0, apple: 0, grape: 0 };
  S.ingr = { tepung: 0, gula: 0, telur: 0, susu: 0, mentega: 0 };
  const potTotal = () => Object.values(S.potions).reduce((a, b) => a + b, 0);
  S.potsOwned = { clay: true }; S.potUse = 'clay'; let shopTab = 'bibit', shopMode = 'beli', shopPage = 0;
  const potImg = potEls;
  function applyPot() {
    const p = POTS.find(x => x.id === S.potUse), c = CARE_ON ? p.care : { water: 1, soil: 1, fert: 1 };
    POT = Object.assign({}, p, c);
    potImg.forEach(i => { i.src = ASSET_PREFIX.pot + POT.id + '.webp'; i.dataset.pot = POT.id; });
    if (S.tapE > tapMax()) S.tapE = tapMax();                                   // pot lebih kecil: potong tap berlebih
    if (S.tapE < tapMax() && !S.tapNext) S.tapNext = now() + tapRegen();        // pot lebih besar: mulai isi ulang
  }
  // Tab Paket: beli Gold (bayar Gem), beli Gem (uang asli, DEMO: belum ada payment gateway) dan paket bundel
  
  
  S.packBought = {};
  
  
  const canPay = (it, q = 1) => it.rp ? true : it.gem ? S.gem >= it.gem * q : S.gold >= it.price * q;
  const pay = (it, q = 1) => { if (it.rp) return; if (it.gem) S.gem -= it.gem * q; else S.gold -= it.price * q; };

  
  PACKS.push(FEAT);
  
  
  
  
  
  
  
  const sellValue = (id, inF) => { const fr = DEX.find(x => x.id === id), st = fruitStat(id, inF); return Math.round(st.fresh * fr.sell + st.wilt * fr.sell * WILT_PRICE); };
  function sellList(tab) {
    rotCheck(); const inF = tab === 'kulkas', L = [];
    DEX.forEach(f => { const st = fruitStat(f.id, inF); if (st.n > 0) L.push({ f, st, inF }); });
    return L;
  }
  function sellCard(e) {
    const { f, st, inF } = e, val = sellValue(f.id, inF);
    return `<div class="scard"><div class="im"><img src="${FR + f.id + '.webp'}" alt="">${seedBdg(st.n)}</div><h4>${f.name}</h4><p>${st.wilt ? 'Layu ' + st.wilt + ' · ' : ''}Busuk ${fmtLeft(st.left)}</p><button class="sbuy sell" data-sell="${f.id}" data-f="${inF ? 1 : 0}"><i class="coin"></i>${fmt(val)}</button></div>`;
  }
  function shopCard(it, kind) {
    if (kind === 'seed' && it.active && seedLv(it.key) > S.lv) return `<div class="scard locked"><div class="im"><img src="${it.img}" alt=""></div><h4>${it.name}</h4><p>Terbuka di Level ${seedLv(it.key)}</p><button class="sbuy poor" disabled>Lv.${seedLv(it.key)}</button></div>`;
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
  function renderShop() {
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
  function openShop() { $('shop').hidden = false; shopPage = 0; renderShop(); }
  function closeShop() { $('shop').hidden = true; $('modal').hidden = true; }
  
  $('shopTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { shopTab = b.dataset.st; shopPage = 0; renderShop(); } });
  $('shopMode').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.m !== shopMode) { shopMode = b.dataset.m; shopTab = shopMode === 'beli' ? 'bibit' : 'tas'; shopPage = 0; renderShop(); } });
  $('spPrev').addEventListener('click', () => { if (shopPage > 0) { shopPage--; renderShop(); } });
  $('spNext').addEventListener('click', () => { shopPage++; renderShop(); });


  // ================= INVENTORI =================
  
  // hadiah & kantong (angka contoh): paket hadiah, kantong Gold/Gem
  
  S.gifts = { gDaily: 1, gQuest: 2, gPetani: 1, gSpec: 1 };
  // hasil panen masuk Inventori sebagai batch bertanggal; buah membusuk seiring waktu
     // di tas: segar 30 mnt, layu sampai 60 mnt (harga 60%), lalu busuk & hilang
     // di kulkas: umur bertambah 6x lebih lambat (segar 3 jam, busuk 6 jam), muat 30 buah
  S.fruitB = [];
     // umur buah (ms setara di tas)
  const addFruit = (id, n) => { if (n > 0) S.fruitB.push({ id, n, t: now() }); };
  const fridgeN = () => S.fruitB.filter(b => b.f).reduce((a, b) => a + b.n, 0);
  function rotCheck() {
    const lost = {};
    S.fruitB = S.fruitB.filter(b => { if (bAge(b) >= ROT_MS) { lost[b.id] = (lost[b.id] || 0) + b.n; return false; } return true; });
    const ids = Object.keys(lost);
    if (ids.length) toast(ids.map(id => lost[id] + ' ' + (DEX.find(f => f.id === id) || {}).name).join(', ') + ' membusuk!');
    return ids.length > 0;
  }
  function fruitStat(id, f) {   // f=true: di kulkas, false: di tas
    const r = { fresh: 0, wilt: 0, n: 0, left: Infinity };
    S.fruitB.filter(b => b.id === id && !!b.f === !!f).forEach(b => { const a = bAge(b); if (a < FRESH_MS) r.fresh += b.n; else r.wilt += b.n; r.n += b.n; r.left = Math.min(r.left, (ROT_MS - a) * (b.f ? FR_X : 1)); });
    return r;
  }
  
  function sellFruit(id, q, f) {   // jual yang paling lama dulu; layu dihargai 60%
    const fr = DEX.find(x => x.id === id); let gold = 0, left = q;
    S.fruitB.filter(b => b.id === id && !!b.f === !!f).sort((a, b) => bAge(b) - bAge(a)).forEach(b => {
      const k = Math.min(left, b.n); if (k <= 0) return;
      gold += Math.round(k * fr.sell * (bAge(b) < FRESH_MS ? 1 : WILT_PRICE)); b.n -= k; left -= k;
    });
    S.fruitB = S.fruitB.filter(b => b.n > 0); return gold;
  }
  function sellQuote(id, q, f) {   // total Gold untuk q buah (paling lama dulu), tanpa mengubah stok
    const fr = DEX.find(x => x.id === id); let gold = 0, left = q;
    S.fruitB.filter(b => b.id === id && !!b.f === !!f).sort((a, b) => bAge(b) - bAge(a)).forEach(b => {
      const k = Math.min(left, b.n); if (k <= 0) return;
      gold += Math.round(k * fr.sell * (bAge(b) < FRESH_MS ? 1 : WILT_PRICE)); left -= k;
    });
    return gold;
  }
  function moveFruit(id, q, toFridge) {   // tas <-> kulkas; umur ikut terbawa
    if (toFridge) q = Math.min(q, FR_CAP - fridgeN()); if (q <= 0) return 0;
    let left = q; const moved = [];
    S.fruitB.filter(b => b.id === id && !!b.f === !toFridge).sort((a, b) => bAge(b) - bAge(a)).forEach(b => {
      const k = Math.min(left, b.n); if (k <= 0) return;
      moved.push({ id, n: k, f: toFridge, t: now(), a0: bAge(b) }); b.n -= k; left -= k;
    });
    S.fruitB = S.fruitB.filter(b => b.n > 0).concat(moved); return q - left;
  }
  setInterval(() => { rotCheck(); if (!$('fridge').hidden) renderFridge(); if (!$('inv').hidden && invView === 'fridge' && $('invDetail').hidden && $('invConfirm').hidden) renderInv(); }, 5000);
  let invTab = 'item', invView = 'main', invSel = null, invQty = 1;
  
  function invEntries(tab) {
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
  
  const invBtn = e => e.k === 'cut' ? 'Tanam' : e.k === 'fruit' ? (e.f ? 'Ambil' : 'Simpan') : e.k === 'gift' ? 'Buka' : e.k === 'pot' ? (S.potUse === e.it.id ? 'Dipakai' : 'Pakai') : e.k === 'tool' ? (DECOR_T.includes(e.it.id) ? 'Di kebun' : S.toolsOn[e.it.id] ? 'Lepas' : 'Pasang') : 'Gunakan';
  const invDisabled = e => (e.k === 'tool' && DECOR_T.includes(e.it.id)) || (e.k === 'pot' && S.potUse === e.it.id);
  let invPage = 0;    // Rak Alat: 6 kotak per halaman
  const perPage = () => invView === 'tools' ? RAK_PER : INV_PER;
  // posisi kotak rak pada gambar rak_alat_bg (1438x2576): pusat kolom & lantai tiap baris
  
  
  
  
  function setInvView(v) {
    const IV_ = IVIEW_F()[v]; invView = v; invTab = IV_.first; invPage = 0; $('inv').dataset.view = v; $('invTtl').textContent = IV_.title; $('hotMain').hidden = v === 'main';
    $('invTabs').innerHTML = IV_.tabs.map(t => `<button class="ui-tab" data-it="${t[0]}"><img src="${t[2]}" alt=""><span>${t[1]}</span></button>`).join('');
    renderInv();
  }
  function renderInv() {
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
  $('invPrev').addEventListener('click', () => invGo(-1));
  $('invNext').addEventListener('click', () => invGo(1));
  function invFind(key) { return invEntries(invTab).find(e => e.key === key); }
  // item yang butuh petak (dijalankan lewat game di Rawat); sisanya langsung
  
  
  
  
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
  // daftar item [gambar, jumlah, nama] dari objek give (gold/gem/ferts/potions) untuk layar hadiah
  function giveItems(g, q) {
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
      render(); renderInv(); rwShow({ title: 'Hadiah Terbuka!', ribbon: 'yellow', hero: e.it.img, sub: e.it.name + (q > 1 ? ' ×' + q : ''), items: giveItems(g, q) }); return;
    }
    if (e.k === 'fruit') {
      rotCheck(); const qq = Math.min(q, fruitStat(e.id, e.f).n); if (qq <= 0) { renderInv(); return; }
      const gold = sellFruit(e.id, qq, e.f); S.gold += gold; bump($('curGold')); render(); renderInv(); invToast('Terjual ' + qq + ' ' + e.it.name + ': +' + fmt(gold) + ' Gold'); return;
    }
    if (e.k === 'pot') { S.potUse = e.it.id; applyPot(); render(); renderInv(); invToast(e.it.name + ' dipakai!'); return; }
    if (e.k === 'cut') { openStek(); return; }
    // pupuk / ramuan / bibit: lanjut ke Rawat agar mengikuti aturan game (petak terpilih)
    showTab('Rawat');
    if (e.k === 'fert') doFert(e.it.type);
    else if (e.k === 'potion') usePotion(e.it.key);
    else if (e.k === 'seed') toast('Pilih petak kosong, gali dengan Sekop, lalu tanam bibit');
  }
  function openInv() { $('inv').hidden = false; setInvView('main'); }
  function closeInv() { $('fridge').hidden = true; $('inv').hidden = true; $('invDetail').hidden = true; $('invConfirm').hidden = true; invSel = null; }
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
      $('invDetail').hidden = true; invSel = null; render(); renderInv(); return;
    }
    $('icText').textContent = (e.k === 'fruit' ? 'Jual ' : e.k === 'gift' ? 'Buka ' : e.k === 'pot' ? 'Pakai ' : 'Gunakan ') + e.it.name + (q > 1 ? ' x' + q : '') + '?';
    $('icYes').firstElementChild.textContent = e.k === 'fruit' ? 'Jual' : e.k === 'gift' ? 'Buka' : e.k === 'pot' ? 'Pakai' : 'Gunakan';
    $('invConfirm').hidden = false;
  });
  $('idUse2').addEventListener('click', () => {   // jual buah
    const e = invSel; if (!e || e.k !== 'fruit') return; const q = invQty;
    $('icText').textContent = 'Jual ' + e.it.name + (q > 1 ? ' x' + q : '') + '?'; $('icYes').firstElementChild.textContent = 'Jual'; $('invConfirm').hidden = false;
  });
  // ================= LAYAR KULKAS: tap kulkas di ruang Inventori -> zoom -> layar kulkas sendiri (pakai penyimpanan kulkas yang sama) =================
  let fridgeMan = false;
     // posisi dasar tiap rak (% tinggi gambar)
  function fridgeStore(id) {
    rotCheck(); const have = fruitStat(id, false).n; if (have <= 0) { toast('Tidak ada buah di Tas'); return; }
    const got = moveFruit(id, have, true);
    if (got <= 0) { toast('Kulkas penuh!'); return; }
    toast(got + ' ' + DEX.find(f => f.id === id).name + ' disimpan di Kulkas'); renderFridge();
  }
  function fridgeTake(id) {
    const n = fruitStat(id, true).n; if (!n) return;
    const got = moveFruit(id, n, false); toast(got + ' ' + DEX.find(f => f.id === id).name + ' diambil ke Tas'); renderFridge();
  }
  function renderFridge() {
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
  function openFridge() {   // langsung buka layar kulkas, tanpa sinematik zoom
    fridgeMan = false; $('fridge').hidden = false; renderFridge();
  }
  function closeFridge() { $('fridge').hidden = true; fridgeMan = false; }
  // ---- Dapur: tap rumah di Home -> layar dapur penuh tanpa HUD, hanya tombol Kembali ----
  const openKitchen = () => { $('kitchen').hidden = false; Snd.sfx && Snd.sfx('buy', 120); };
  const closeKitchen = () => { $('kitchen').hidden = true; $('stove').hidden = true; };
  $('hotStove').addEventListener('click', () => { $('stove').hidden = false; });   // tap kompor -> tampilan dekat kompor
  $('sBack').addEventListener('click', () => { $('stove').hidden = true; });
  $('hotHouse').addEventListener('click', openKitchen);
  $('kBack').addEventListener('click', closeKitchen);
  $('hotFridge').addEventListener('click', openFridge);
  $('fBack').addEventListener('click', closeFridge);
  $('fManage').addEventListener('click', () => { fridgeMan = !fridgeMan; renderFridge(); });
  $('fShelves').addEventListener('click', e => { const b = e.target.closest('.fit'); if (!b) return; if (fridgeMan) fridgeTake(b.dataset.f); else toast(DEX.find(f => f.id === b.dataset.f).name + ' tersimpan awet di Kulkas'); });
  $('fPanel').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (b) fridgeStore(b.dataset.s); });
  // ================= RAK ALAT: layar sendiri, 6 slot equipment (terhubung ke Rawat). Tap slot -> pilih alat yang dipakai =================
     // kiri/lebar dan atas/tinggi tiap lubang rak (% gambar)
  let rackFrom = 'inv', rackPick = null;   // rackPick: null = tertutup, nomor slot, atau -1 = Gudang Alat (laci)
  const rackTools = () => TOOLS.filter(t => S.toolsOwned[t.id] && !DECOR_T.includes(t.id));
  function renderRakMini() {
  }
  function renderRack() {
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
    renderRakMini();
  }
  function openRack(from) { rackFrom = from; rackPick = null; $('inv').hidden = true; $('fridge').hidden = true; $('rack').hidden = false; renderRack(); }
  function closeRack() { $('rack').hidden = true; rackPick = null; if (rackFrom === 'inv') openInv(); }
  $('hotCab').addEventListener('click', () => openRack('inv'));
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
    render(); renderRack();
  });
  $('hotMain').addEventListener('click', () => setInvView('main'));
  $('icNo').addEventListener('click', () => { $('invConfirm').hidden = true; });
  $('icX').addEventListener('click', () => $('icNo').click());
  $('mX').addEventListener('click', () => $('mNo').click());
  $('icYes').addEventListener('click', invRun);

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
      const gold = sellFruit(p.id, q, p.inF); S.gold += gold; bump($('curGold')); Snd.sfx('buy', 200); render(); renderShop();
      toast('Terjual ' + q + ' ' + p.it.name + ': +' + fmt(gold) + ' Gold', 'ok'); return;
    }
    const q = p.stack ? p.qty : 1;
    if (!canPay(p.it, q)) { toast('Saldo tidak cukup'); return; }
    pay(p.it, q); qadd('buy'); if (p.kind === 'pot') qadd('potbuy'); if (p.kind === 'tool') qadd('deco');
    if (p.kind === 'fert') { addTo(S.ferts, p.it.type, p.it.give * q); toast('+' + p.it.give * q + ' ' + p.it.name + ' masuk tas (total ' + S.ferts[p.it.type] + ')'); }
    if (p.kind === 'seed') { addTo(S.seeds, p.it.key, q); toast('+' + q + ' ' + p.it.name + ' masuk tas (total ' + S.seeds[p.it.key] + ')'); }
    if (p.kind === 'potion') { addTo(S.potions, p.it.key, q); toast('+' + q + ' ' + p.it.name + ' masuk tas (total ' + S.potions[p.it.key] + ')'); }
    if (p.kind === 'ingr') { addTo(S.ingr, p.it.key, q); toast('+' + q + ' ' + p.it.name + ' masuk tas (total ' + S.ingr[p.it.key] + ')'); }
    if (p.kind === 'boost') { const q = PL[p.idx]; q.grow = Math.min(100, q.grow + 25); if (q === S) checkStage(true); floatText('+25%', 'xp', ...pc(p.idx)); toast('Tumbuh lebih cepat!'); }
    if (p.kind === 'plant') { Object.assign(PL[p.idx], { planted: true, grow: 0, moist: 70, fertEnd: 0, pruned: 0, dead: false, dry: 0, wStage: 0, fert2: false }); toast('Bibit apel ditanam! Jangan lupa disiram'); }
    if (p.kind === 'tool') { giveTool(p.it.id); updateDeco(); toast(p.it.name + ' dipasang! ' + p.it.perk); }
    if (p.kind === 'pot') { S.potsOwned[p.it.id] = true; S.potUse = p.it.id; applyPot(); toast(p.it.name + ' dipasang!'); }
    if (p.kind === 'pack') {
      const g = p.it.give, bits = [];
      if (g.gold) { S.gold += g.gold; bits.push('+' + fmt(g.gold) + ' Gold'); }
      if (g.gem) { S.gem += g.gem; bits.push('+' + fmt(g.gem) + ' Gem'); }
      Object.keys(g.ferts || {}).forEach(k => { addTo(S.ferts, k, g.ferts[k]); bits.push('+' + g.ferts[k] + ' Pupuk'); });
      Object.keys(g.potions || {}).forEach(k => { addTo(S.potions, k, g.potions[k]); bits.push('+' + g.potions[k] + ' Ramuan'); });
      if (p.it.once) S.packBought[p.it.id] = true;
      Snd.sfx('buy', 200); if (g.gold) bump($('curGold')); if (g.gem || p.it.gem) bump($('curGem')); render(); renderShop();
      rwShow({ title: 'Pembelian Berhasil!', ribbon: 'yellow', hero: p.it.img || p.it.ban, sub: p.it.name + (p.it.rp ? ' (demo, belum ada pembayaran)' : ''), items: giveItems(g, 1) }); return;
    }
    Snd.sfx('buy', 200); bump($(p.it.gem ? 'curGem' : 'curGold')); render(); renderShop();
  });
  [$('shopGrid'), $('shopFeat')].forEach(el => el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.sell) return askSell(b.dataset.sell, b.dataset.f === '1');   // Jual: pilih jumlah dulu
    if (b.dataset.use) { S.potUse = b.dataset.use; applyPot(); toast('Pakai ' + POT.name); renderShop(); return; }
    if (b.dataset.buy) {
      const f = FERTS.find(x => x.id === b.dataset.buy); if (f) return ask(f, 'fert');
      const p = POTS.find(x => x.id === b.dataset.buy); if (p) return ask(p, 'pot');
      const q = POTIONS.find(x => x.id === b.dataset.buy); if (q) return ask(q, 'potion');
      const ig = INGR.find(x => x.id === b.dataset.buy); if (ig) return ask(ig, 'ingr');
      const sd = SEEDS.find(x => x.id === b.dataset.buy); if (sd) return ask(sd, 'seed');
      const t = TOOLS.find(x => x.id === b.dataset.buy); if (t) return ask(t, 'tool');
      const pk = PACKS.find(x => x.id === b.dataset.buy); if (pk) return ask(pk, 'pack');
    }
  }));


  // ================= KOLEKSI =================
  // angka contoh (belum final): hanya Apel yang sudah bisa ditanam; sisanya sampel progres koleksi
  
  
  
  S.dex = { apple: 1, banana: 1, orange: 1, strawberry: 1, grape: 1, mango: 1 };
  let kTab = 'all', kSel = 'apple', kGifted = false;
  const dexOwned = () => DEX.filter(f => S.dex[f.id]).length;
  function renderKoleksi() {
    const own = dexOwned(), tot = DEX.length, pct = Math.round(own / tot * 100);
    $('kCount').textContent = own + ' / ' + tot; $('kPct').textContent = pct + '%';
    $('kFill').style.setProperty('--r', (100 - Math.max(4, pct)) + '%');
    $('kGift').classList.toggle('off', own < tot || kGifted);
    document.querySelectorAll('#kTabs button').forEach(b => b.classList.toggle('on', b.dataset.kt === kTab));
    const list = DEX.filter(f => kTab === 'all' || f.rar === kTab);
    $('kGrid').innerHTML = list.map(f => {
      const got = !!S.dex[f.id];
      return `<button class="kcard ${got ? 'own' : 'lock'} ${f.id === kSel ? 'sel' : ''}" data-k="${f.id}"><b class="kn">${f.name}</b><span class="kim"><img src="${FR}${f.id}.webp" alt=""></span>` +
        (got ? '<span class="kst g">Didapat!</span>' : '<span class="kst"><img src="' + ASSET.ui_btn_lock + '" alt="">Terkunci</span>') + '</button>';
    }).join('');
    const f = DEX.find(x => x.id === kSel) || DEX[0], got = !!S.dex[f.id], r = RAR[f.rar];
    $('kDetail').innerHTML = `<div class="kd-im ${got ? '' : 'lock'}"><img src="${FR}${f.id}.webp" alt=""></div>
      <div class="kd-tx"><b class="gt">${got ? f.name : '???'}</b><p>${got ? f.desc : 'Tanam dan panen buah ini untuk membukanya.'}</p>
        <span class="kd-rar"><img src="${BTN}${r.ic}.webp" alt="">${r.n}</span></div>
      <div class="kd-info"><span>Info:</span>
        <i><img src="${ASSET.v2_kd_sprout}" alt="">Pohon: ${got ? f.tree : '???'}</i>
        <i><img src="${ASSET.v2_ic_clock}" alt="">Waktu Tumbuh: ${got ? timeLabel(f.grow) : '???'}</i>
        <i><img src="${ASSET.v2_hd_coin}" alt="">Harga Jual: ${got ? fmt(f.sell) : '???'}</i></div>`;
  }
  function openKoleksi() { closeShop(); closeDaily(); $('koleksi').hidden = false; renderKoleksi(); $('kGrid').scrollTop = 0; }
  $('koleksiBtn').addEventListener('click', openKoleksi);
  $('kClose').addEventListener('click', () => showTab('Home'));
  $('kTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { kTab = b.dataset.kt; renderKoleksi(); $('kGrid').scrollTop = 0; } });
  $('kGrid').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { kSel = b.dataset.k; renderKoleksi(); } });
  $('kGift').addEventListener('click', () => {
    const own = dexOwned(), tot = DEX.length;
    if (kGifted) { toast('Hadiah koleksi sudah diklaim'); return; }
    if (own < tot) { toast('Kumpulkan ' + (tot - own) + ' buah lagi untuk hadiah!'); return; }
    kGifted = true; S.gem += 100; bump($('curGem')); render(); renderKoleksi(); toast('Koleksi lengkap! +100 Gem');
  });

  // navigasi bawah: Shop membuka toko, tab lain menutupnya
  // ---- routing SPA berbasis hash: #/home #/peta #/rawat #/inventori #/shop (tombol Back & refresh ikut bekerja) ----
  
  
  
  // ================= QUEST: Harian / Mingguan / Utama / Event =================
  // st = nama statistik (QS) atau fn = nilai dihitung dari kondisi game. go = tujuan tombol "Pergi".
  
  
  
  
  const QUESTS = {
    harian: [
      { id: 'd1', t: 'Panen 5 buah apa saja', ic: 'basket', st: 'harvest', goal: 5,  go: 'Rawat', rw: { gold: 100, gem: 5 } },
      { id: 'd2', t: 'Siram tanaman 3 kali',  ic: 'can',    st: 'water',   goal: 3,  go: 'Rawat', rw: { gold: 50,  gem: 2 } },
      { id: 'd3', t: 'Tanam 2 bibit',         ic: 'seed',   st: 'plant',   goal: 2,  go: 'Rawat', rw: { gold: 80,  seed: 1 } },
      { id: 'd4', t: 'Gunakan pupuk 2 kali',  ic: 'soil',   st: 'fert',    goal: 2,  go: 'Rawat', rw: { gold: 80,  gem: 2 } },
      { id: 'd5', t: 'Tap pohon di Home 20 kali', ic: 'apple', st: 'tap',  goal: 20, go: 'Home',  rw: { gold: 150, gem: 5 } }
    ],
    mingguan: [
      { id: 'w1', t: 'Panen 50 buah',          ic: 'basket', st: 'harvest', goal: 50,  go: 'Rawat', rw: { gold: 300, gem: 10 } },
      { id: 'w2', t: 'Siram tanaman 20 kali',  ic: 'can',    st: 'water',   goal: 20,  go: 'Rawat', rw: { gold: 200, gem: 5 } },
      { id: 'w3', t: 'Gunakan pupuk 10 kali',  ic: 'soil',   st: 'fert',    goal: 10,  go: 'Rawat', rw: { gold: 250, gem: 8 } },
      { id: 'w4', t: 'Tanam 15 bibit',         ic: 'seed',   st: 'plant',   goal: 15,  go: 'Rawat', rw: { gold: 200, gem: 5 } },
      { id: 'w5', t: 'Belanja di Toko 3 kali', ic: 'shop',   st: 'buy',     goal: 3,   go: 'Shop',  rw: { gold: 300, gem: 10 } },
      { id: 'w6', t: 'Tap pohon di Home 150 kali', ic: 'apple', st: 'tap',  goal: 150, go: 'Home',  rw: { gold: 300, potion: 1 } },
      { id: 'w7', t: 'Klaim hadiah Target Panen 1 kali', ic: 'target', st: 'tclaim', goal: 1, go: 'Rawat', rw: { gold: 500, gem: 10 } }
    ],
    utama: [
      { id: 'm1', t: 'Kebun Pertama',     d: 'Siapkan kebun pertamamu dengan menanam 3 bibit.', ic: 'plot', st: 'plant',   goal: 3, go: 'Rawat',   rw: { gold: 100, gem: 5, seed: 1 } },
      { id: 'm2', t: 'Pohon Buah Pertama', d: 'Panen 5 buah dari pohon apa saja.',              ic: 'tree', st: 'harvest', goal: 5, go: 'Rawat',   rw: { gold: 150, gem: 5, seed: 2 } },
      { id: 'm3', t: 'Perluas Kebun',      d: 'Isi 5 petak kebun dengan tanaman sekaligus.',    ic: 'fence', fn: () => PL.filter(x => x.planted).length, goal: 5, go: 'Rawat', rw: { gold: 200, gem: 10, soil: 2 } },
      { id: 'm4', t: 'Kolektor Pemula',    d: 'Lengkapi 10 jenis buah di Koleksi.',             ic: 'book', fn: () => dexOwned(), goal: 10, go: 'Koleksi', rw: { gold: 300, gem: 10, potion: 1 } },
      { id: 'm5', t: 'Pot Baru',           d: 'Beli 1 pot baru di Toko.',                       ic: 'pot',  st: 'potbuy',  goal: 1, go: 'Shop',    rw: { gold: 200, gem: 5 } },
      { id: 'm6', t: 'Kolektor Perkakas',    d: 'Beli 1 alat di Toko.',             ic: 'deco', st: 'deco',    goal: 1, go: 'Shop',    rw: { gold: 250, gem: 8 } }
    ],
    event: [
      { id: 'e1', t: 'Panen 20 buah Apel',      ic: 'apple',  st: 'harvest', goal: 20, go: 'Rawat', rw: { gold: 300, gem: 10 } },
      { id: 'e2', t: 'Tap pohon di Home 50 kali', ic: 'tree', st: 'tap',     goal: 50, go: 'Home',  rw: { gold: 200, seed: 3 } },
      { id: 'e3', t: 'Tanam 10 bibit',          ic: 'seed',   st: 'plant',   goal: 10, go: 'Rawat', rw: { gold: 250, potion: 2 } },
      { id: 'e4', t: 'Siram tanaman 15 kali',   ic: 'can',    st: 'water',   goal: 15, go: 'Rawat', rw: { gold: 150, seed: 3 } },
      { id: 'e5', t: 'Gunakan pupuk 5 kali',    ic: 'soil',   st: 'fert',    goal: 5,  go: 'Rawat', rw: { gold: 200, gem: 5 } }
    ]
  };
  // hadiah besar (kotak terakhir) saat semua quest di tab sudah diklaim
  
  
  S.qDone = {}; S.qBonus = {}; S.eventEnd = now() + (5 * 24 + 12) * 3600e3;
  let qTab = 'harian';

  const qVal = q => Math.min(q.goal, q.fn ? q.fn() : QS[q.st]);
  const qState = q => S.qDone[q.id] ? 'done' : qVal(q) >= q.goal ? 'claim' : 'go';
  const qCount = k => QUESTS[k].filter(q => S.qDone[q.id]).length;
  const qBonusReady = k => k !== 'utama' && qCount(k) === QUESTS[k].length && !S.qBonus[k];
  const qClaimable = k => QUESTS[k].filter(q => qState(q) === 'claim').length + (qBonusReady(k) ? 1 : 0);
  
  function giveRw(rw) {
    if (rw.gold) S.gold += rw.gold;
    if (rw.gem) S.gem += rw.gem;
    if (rw.soil) addTo(S.ferts, 'soil', rw.soil);
    if (rw.seed) S.seeds.apel += rw.seed;
    if (rw.potion) S.potions.grow += rw.potion;
    if (rw.xp) { S.exp += rw.xp; levelCheck(); }
    return Object.keys(rw).map(k => '+' + fmt(rw[k]) + ' ' + QRN[k]).join(', ');
  }
  const evLeft = () => { const m = Math.max(0, S.eventEnd - now()), d = Math.floor(m / 864e5), h = Math.floor(m % 864e5 / 36e5); return d + ' Hari ' + h + ' Jam'; };

  function renderQuest() {
    document.querySelectorAll('#qTabs button').forEach(b => {
      b.classList.toggle('on', b.dataset.qt === qTab);
      b.querySelector('.qdot').hidden = !qClaimable(b.dataset.qt);
    });
    const list = QUESTS[qTab]; let h = '';
    if (qTab === 'utama') h += `<img class="qban" src="${QI}shop/q_utama.webp" alt="Kisah Utama Fruvia">`;
    if (qTab === 'event') h += `<div class="qbanw"><img class="qban" src="${QI}shop/q_event.webp" alt="Festival Buah"><div class="qtime"><img src="${QV}ui/icons/ic_clock.webp" alt=""><span>Sisa Waktu<b id="qTimer">${evLeft()}</b></span></div></div>`;
    if (qTab !== 'utama') {
      const n = qCount(qTab), tot = list.length, hd = QHEAD[qTab], ready = qBonusReady(qTab);
      let gifts = '';
      for (let i = 0; i < 5; i++) {
        const need = Math.ceil(tot * (i + 1) / 5), got = n >= need, last = i === 4;
        gifts += `<span class="qg ${got ? 'got' : ''} ${last && ready ? 'ready' : ''} ${last && S.qBonus[qTab] ? 'open' : ''}" ${last ? 'data-bonus="' + qTab + '"' : ''}><img src="${QV}ui/tg/tg_gift.webp" alt="">${got && !(last && ready) ? '<i class="ck"></i>' : ''}</span>`;
      }
      h += `<div class="qprog"><img class="qpi" src="${QIC[hd.ic]}" alt=""><div class="qpt"><span>Progres ${hd.n}</span><b>${n} / ${tot}</b></div>
        <div class="qpb"><div class="qpbar"><i style="width:${n / tot * 100}%"></i></div><div class="qgifts">${gifts}</div></div></div>`;
    }
    const ord = { claim: 0, go: 1, done: 2 };
    list.map((q, i) => [q, i]).sort((a, b) => ord[qState(a[0])] - ord[qState(b[0])] || a[1] - b[1]).forEach(([q]) => {
      const st = qState(q), v = qVal(q), main = qTab === 'utama';
      const btn = st === 'claim' ? `<button class="qbtn claim" data-claim="${q.id}">Klaim<i class="rd"></i></button>`
        : st === 'done' ? '<button class="qbtn done" disabled>Selesai</button>' : `<button class="qbtn go" data-go="${q.go}">${q.go === 'Rawat' || q.go === 'Home' || q.go === 'Shop' || q.go === 'Koleksi' ? 'Pergi' : 'Pergi'}</button>`;
      h += `<div class="qrow ${main ? 'main' : ''} ${st}"><img class="qi" src="${QIC[q.ic]}" alt="">
        <div class="qm"><b>${q.t}</b>${q.d ? '<p>' + q.d + '</p>' : ''}${main ? '' : `<div class="qbar"><i style="width:${v / q.goal * 100}%"></i><span>${v} / ${q.goal}</span></div>`}</div>
        <div class="qrw">${main ? '<small>Hadiah:</small>' : ''}<div>${rwHtml(q.rw)}</div></div>
        ${main ? `<div class="qbar"><i style="width:${v / q.goal * 100}%"></i><span>${v} / ${q.goal}</span></div>` : ''}${btn}</div>`;
    });
    const b = $('qBody'), keep = b.scrollTop; b.innerHTML = h; b.scrollTop = keep;
  }
  function openQuest(tab) { closeShop(); closeDaily(); $('koleksi').hidden = true; if (tab) qTab = tab; $('quest').hidden = false; renderQuest(); $('qBody').scrollTop = 0; }
  $('questBtn').addEventListener('click', () => openQuest());
  $('qClose').addEventListener('click', () => { $('quest').hidden = true; });
  $('qTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { qTab = b.dataset.qt; renderQuest(); $('qBody').scrollTop = 0; } });
  $('qBody').addEventListener('click', e => {
    const bonus = e.target.closest('[data-bonus]');
    if (bonus) {
      const k = bonus.dataset.bonus;
      if (S.qBonus[k]) { toast('Hadiah besar sudah diklaim'); return; }
      if (!qBonusReady(k)) { toast('Klaim semua quest ' + QHEAD[k].n + ' dulu'); return; }
      S.qBonus[k] = true; toast('Hadiah besar! ' + giveRw(QBONUS[k])); bump($('curGem')); bump($('curGold')); render(); renderQuest(); return;
    }
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.claim) {
      const q = Object.values(QUESTS).flat().find(x => x.id === b.dataset.claim);
      if (!q || qState(q) !== 'claim') return;
      S.qDone[q.id] = true; toast(giveRw(q.rw)); bump($('curGem')); bump($('curGold')); render(); renderQuest(); return;
    }
    if (b.dataset.go) {
      const g = b.dataset.go; $('quest').hidden = true;
      if (g === 'Koleksi') openKoleksi(); else showTab(g);
    }
  });
  qUpdate = () => {
    const n = Object.keys(QUESTS).reduce((a, k) => a + qClaimable(k), 0), d = $('questDot'); if (d) d.hidden = !n;
    const t = $('qTimer'); if (t) t.textContent = evLeft();
    dUpdate();
  };

  // ================= PENCAPAIAN (berjenjang Stage I-V, mengacu Fruvia_Tales_Achievement_System.md) =================
  // Hanya chain yang fiturnya sudah ada di game. Progres dihitung sejak game dibuka (belum disimpan permanen).
  
  
  
  
  
  const ACH = {
    plant: [
      { id: 'p1', t: 'Petani Pemula',    ic: 'seed',   st: 'plant',   g: [1, 5, 15, 30, 50],          d: n => `Tanam ${fmt(n)} tanaman.`, go: 'Rawat' },
      { id: 'p2', t: 'Tangan Penyiram',  ic: 'can',    st: 'water',   g: [10, 50, 150, 500, 1000],    d: n => `Siram tanaman ${fmt(n)} kali.`, go: 'Rawat' },
      { id: 'p3', t: 'Ahli Pemupukan',   ic: 'soil',   st: 'fert',    g: [5, 25, 75, 200, 500],       d: n => `Gunakan pupuk ${fmt(n)} kali.`, go: 'Rawat' },
      { id: 'p4', t: 'Tukang Pangkas',   ic: 'prune',  st: 'prune',   g: [5, 20, 60, 150, 300],       d: n => `Pangkas tanaman ${fmt(n)} kali.`, go: 'Rawat' },
      { id: 'p5', t: 'Kebun Luas',       ic: 'plot',   fn: () => PL.filter(x => x.planted).length, g: [1, 2, 3, 5, 6], d: n => `Isi ${n} petak kebun dengan tanaman.`, go: 'Rawat' },
      { id: 'p6', t: 'Master Berkebun',  ic: 'crown',  fn: () => aDoneIn('plant', 'p6'), g: [5, 10, 15, 20, 25], d: n => `Selesaikan ${n} stage pencapaian Berkebun.`, go: 'Rawat' }
    ],
    harvest: [
      { id: 'h1', t: 'Panen Melimpah',   ic: 'basket', st: 'harvest', g: [10, 50, 150, 400, 1000],    d: n => `Panen ${fmt(n)} buah.`, go: 'Rawat' },
      { id: 'h2', t: 'Ahli Panen',       ic: 'apple',  st: 'harvest', g: [25, 100, 300, 750, 1500],   d: n => `Panen ${fmt(n)} buah apa saja.`, go: 'Rawat' },
      { id: 'h3', t: 'Legenda Panen',    ic: 'tree',   st: 'harvest', g: [100, 500, 1500, 3000, 5000], d: n => `Kumpulkan ${fmt(n)} buah dari panen.`, go: 'Rawat' },
      { id: 'h4', t: 'Keranjang Penuh',  ic: 'target', st: 'tclaim',  g: [10, 30, 75, 150, 300],      d: n => `Capai Target Panen ${fmt(n)} kali.`, go: 'Rawat' }
    ],
    koleksi: [
      { id: 'k1', t: 'Kolektor Buah',    ic: 'book',   fn: () => dexOwned(), g: [3, 6, 10, 15, 20],   d: n => `Temukan ${n} jenis buah di Koleksi.`, go: 'Koleksi' },
      { id: 'k2', t: 'Kolektor Pot',     ic: 'pot',    fn: () => ownCount(S.potsOwned), g: [2, 4, 6, 10, 15], d: n => `Miliki ${n} jenis pot.`, go: 'Shop' },
      { id: 'k3', t: 'Kolektor Alat',    ic: 'deco',   fn: () => ownCount(S.toolsOwned), g: [2, 5, 8, 12, 18], d: n => `Miliki ${n} jenis alat.`, go: 'Shop' }
    ],
    ekonomi: [
      { id: 'e1', t: 'Pembeli Rajin',    ic: 'shop',   st: 'buy',     g: [5, 20, 50, 150, 300],       d: n => `Belanja di Toko ${fmt(n)} kali.`, go: 'Shop' },
      { id: 'e2', t: 'Pembeli Pot',      ic: 'pot',    st: 'potbuy',  g: [2, 5, 10, 20, 40],          d: n => `Beli ${n} pot di Toko.`, go: 'Shop' },
      { id: 'e3', t: 'Pembeli Alat',     ic: 'deco',   st: 'deco',    g: [2, 10, 25, 50, 100],        d: n => `Beli ${n} alat di Toko.`, go: 'Shop' },
      { id: 'e4', t: 'Dompet Tebal',     ic: 'gold',   fn: () => S.gold, g: [500, 2500, 10000, 50000, 100000], d: n => `Punya ${fmt(n)} Gold dalam satu saldo.`, go: 'Home' }
    ],
    jelajah: [
      { id: 'j1', t: 'Petualang Rajin',  ic: 'map',    st: 'peta',    g: [5, 15, 30, 60, 100],        d: n => `Kunjungi Peta ${n} kali.`, go: 'Peta' },
      { id: 'j2', t: 'Pengetuk Pohon',   ic: 'apple',  st: 'tap',     g: [50, 200, 600, 1500, 4000],  d: n => `Tap pohon di Home ${fmt(n)} kali.`, go: 'Home' }
    ]
  };
  
  
  S.aSt = {}; S.aCatGift = {}; let aTab = 'plant';
  const aSt = c => S.aSt[c.id] || 0;
  const aDoneIn = (cat, skip) => ACH[cat].reduce((s, c) => s + (c.id === skip ? 0 : aSt(c)), 0);
  const aChain = id => Object.values(ACH).flat().find(c => c.id === id);
  const aGoal = c => c.g[Math.min(aSt(c), 4)];
  const aVal = c => Math.min(aGoal(c), c.fn ? c.fn() : QS[c.st]);
  const aState = c => aSt(c) >= 5 ? 'done' : aVal(c) >= aGoal(c) ? 'claim' : 'go';
  const aClaimable = k => ACH[k].filter(c => aState(c) === 'claim').length;
  const aCatTot = k => ACH[k].length * 5, aCatDone = k => ACH[k].reduce((s, c) => s + aSt(c), 0);
  
  function renderAch() {
    const keys = Object.keys(ACH), tot = keys.reduce((s, k) => s + aCatTot(k), 0), n = keys.reduce((s, k) => s + aCatDone(k), 0), pct = Math.round(n / tot * 100);
    $('acSum').innerHTML = `<img class="acmed" src="${QI}ui/btn/ic_star.webp" alt=""><div class="acst"><small>Total Pencapaian</small><b>${n} / ${tot}</b></div><div class="qbar acbar"><i style="width:${pct}%"></i><span>${pct}%</span></div>`;
    document.querySelectorAll('#acTabs button').forEach(b => { b.classList.toggle('on', b.dataset.at === aTab); b.querySelector('.qdot').hidden = !aClaimable(b.dataset.at); });
    const ord = { claim: 0, go: 1, done: 2 };
    $('acBody').innerHTML = ACH[aTab].map((c, i) => [c, i]).sort((x, y) => ord[aState(x[0])] - ord[aState(y[0])] || x[1] - y[1]).map(([c]) => {
      const st = aState(c), s = aSt(c), v = aVal(c), g = aGoal(c), r = ASTG[Math.min(s, 4)];
      const btn = st === 'claim' ? `<button class="qbtn claim" data-aclaim="${c.id}">Klaim</button>` : st === 'done' ? '<button class="qbtn done" disabled>Selesai</button>' : `<button class="qbtn go" data-ago="${c.go}">Lanjut</button>`;
      return `<div class="qrow main acrow ${st}" data-adet="${c.id}"><img class="qi" src="${ACI[c.ic]}" alt=""><div class="qm"><b>${c.t}<em>${st === 'done' ? 'Tamat' : 'Stage ' + ROM[s]}</em></b><p>${c.d(st === 'done' ? c.g[4] : g)}</p><div class="qbar"><i style="width:${st === 'done' ? 100 : v / g * 100}%"></i><span>${fmt(st === 'done' ? c.g[4] : v)} / ${fmt(st === 'done' ? c.g[4] : g)}</span></div></div><div class="acrw"><small>Hadiah</small><div class="acr">${aRewardHtml(r)}</div></div>${btn}</div>`;
    }).join('');
    const k = aTab, d = aCatDone(k), t = aCatTot(k), ready = d >= t && !S.aCatGift[k];
    $('acCat').innerHTML = `<img class="acci" src="${ACI[{ plant: 'seed', harvest: 'basket', koleksi: 'book', ekonomi: 'gold', jelajah: 'map' }[k]]}" alt=""><div class="acct"><small>Progress Kategori</small><b>${ACAT[k]}</b></div><div class="qbar"><i style="width:${d / t * 100}%"></i><span>${d} / ${t}</span></div><button class="acgift ${ready ? 'ready' : ''}" data-acgift="${k}"><img src="${QV}ui/tg/tg_gift.webp" alt="">${S.aCatGift[k] ? '<i class="ck"></i>' : ''}</button>`;
  }
  function aGive(r) {
    if (r.gold) S.gold += r.gold; if (r.gem) S.gem += r.gem; if (r.soil) addTo(S.ferts, 'soil', r.soil);
    if (r.xp) { S.exp += r.xp; levelCheck(); }
    if (r.chest) S.gifts.gChest = (S.gifts.gChest || 0) + r.chest;
    bump($('curGem')); bump($('curGold'));
  }
  function aClaim(id) {
    const c = aChain(id); if (!c || aState(c) !== 'claim') return;
    const r = ASTG[aSt(c)], stg = aSt(c); S.aSt[id] = stg + 1; aGive(r); render(); renderAch(); qUpdate();
    $('acDet').hidden = true;
    const list = [r.gold && ['Gold', QV + 'hud/hd_coin.webp', r.gold], r.gem && ['Gem', QV + 'hud/hd_gem.webp', r.gem], r.soil && ['Pupuk Kompos', QI + 'fertilizers/soil.webp', r.soil], r.xp && ['XP', QI + 'ui/btn/ic_star.webp', r.xp], ['Peti Hadiah', ACHEST, r.chest]].filter(Boolean);
    $('agBody').innerHTML = `<img class="acbig" src="${ACHEST}" alt=""><small>${c.t} • Stage ${ROM[stg]}</small><div class="acgot">${list.map(x => `<span><img src="${x[1]}" alt=""><b>x${fmt(x[2])}</b></span>`).join('')}</div><p>Peti masuk ke Inventori.</p><button class="ubtn" id="agOk">OK</button>`;
    $('acGot').hidden = false; $('agOk').onclick = () => { $('acGot').hidden = true; };
  }
  function aDetail(id) {
    const c = aChain(id), s = aSt(c), st = aState(c), v = c.fn ? c.fn() : QS[c.st];
    const stages = c.g.map((g, i) => `<div class="acs ${i < s ? 'got' : i === s ? 'cur' : ''}"><b>${ROM[i]}</b><span>${fmt(g)}</span>${i < s ? '<i class="ck"></i>' : ''}</div>`).join('');
    const r = ASTG[Math.min(s, 4)], g = aGoal(c);
    $('adBody').innerHTML = `<img class="acbig sm" src="${ACI[c.ic]}" alt=""><h4>${c.t}</h4><p>${c.d(st === 'done' ? c.g[4] : g)}</p><div class="acstages">${stages}</div><div class="qbar"><i style="width:${st === 'done' ? 100 : Math.min(v, g) / g * 100}%"></i><span>${fmt(st === 'done' ? c.g[4] : Math.min(v, g))} / ${fmt(st === 'done' ? c.g[4] : g)}</span></div>${st === 'done' ? '' : `<small>Hadiah Stage ${ROM[s]}</small><div class="acr big">${aRewardHtml(r)}</div>`}${st === 'claim' ? `<button class="ubtn" data-aclaim="${c.id}">Klaim</button>` : st === 'done' ? '<button class="ubtn off" disabled>Selesai</button>' : '<button class="ubtn b" id="adOk">OK</button>'}`;
    $('acDet').hidden = false; const ok = $('adOk'); if (ok) ok.onclick = () => { $('acDet').hidden = true; };
  }
  $('achBtn').addEventListener('click', () => { renderAch(); $('ach').hidden = false; $('acBody').scrollTop = 0; });
  $('acX').addEventListener('click', () => { $('ach').hidden = true; });
  $('adX').addEventListener('click', () => { $('acDet').hidden = true; });
  $('agX').addEventListener('click', () => { $('acGot').hidden = true; });
  $('acTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { aTab = b.dataset.at; renderAch(); $('acBody').scrollTop = 0; } });
  document.addEventListener('click', e => {
    const gf = e.target.closest('[data-acgift]');
    if (gf) { const k = gf.dataset.acgift; if (S.aCatGift[k]) toast('Hadiah kategori sudah diklaim'); else if (aCatDone(k) < aCatTot(k)) toast('Selesaikan semua stage ' + ACAT[k] + ' dulu'); else { S.aCatGift[k] = true; aGive(ACAT_GIFT); toast('Hadiah kategori! +' + ACAT_GIFT.gem + ' Gem, +' + fmt(ACAT_GIFT.gold) + ' Gold'); renderAch(); } return; }
    const c = e.target.closest('[data-aclaim]'); if (c) { e.stopPropagation(); aClaim(c.dataset.aclaim); return; }
    const go = e.target.closest('[data-ago]'); if (go) { const g = go.dataset.ago; $('ach').hidden = true; if (g === 'Koleksi') openKoleksi(); else showTab(g); return; }
    const d = e.target.closest('#acBody [data-adet]'); if (d) aDetail(d.dataset.adet);
  });
  const qUpdate0 = qUpdate; qUpdate = () => { qUpdate0(); const dt = $('achDot'); if (dt) dt.hidden = !Object.keys(ACH).reduce((s, k) => s + aClaimable(k), 0); };

  // ================= MODAL HADIAH: modal bawaan (data-modal="rwModal") =================
  // rwShow({ title, sub, items: [[gambar, jumlah, nama]], ribbon, hero: 'crown'|url, badge, btn }) -- layar penuh tanpa kartu modal
  let rwAt = 0;
  function rwShow(o) {
    let m = $('fx-full');
    if (!m) {
      m = document.createElement('div'); m.id = 'fx-full'; m.hidden = true; screenEl.appendChild(m);
      m.addEventListener('click', () => { if (Date.now() - rwAt > 700) { m.hidden = true; Snd.sfx('click', 100); } });
    }
    const rib = o.ribbon || 'red';
    const hero = o.hero === 'crown'
      ? '<div class="fx-hero"><img class="fx-rays" src="src/assets/images/daily/rays.webp" alt=""><img class="fx-crown" src="src/assets/images/ui/sd/sd_ic_crown.webp" alt="">' + (o.badge != null ? '<div class="fx-star"><img src="src/assets/images/ui/kit/star.webp" alt=""><b>' + o.badge + '</b></div>' : '') + '</div>'
      : o.hero ? '<div class="fx-hero"><img class="fx-rays" src="src/assets/images/daily/rays.webp" alt=""><img class="fx-img" src="' + o.hero + '" alt="">' + (o.badge != null ? '<div class="fx-day">' + o.badge + '</div>' : '') + '</div>' : '';
    const conf = Array.from({ length: 34 }, () => '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + ['#ffd23a', '#e8423a', '#ff9d2e', '#fff3b0', '#c23a2a'][Math.floor(Math.random() * 5)] + ';animation-delay:' + (Math.random() * 3).toFixed(2) + 's;animation-duration:' + (2.6 + Math.random() * 2.4).toFixed(2) + 's"></i>').join('');
    m.innerHTML = '<div class="fx-beams"></div><div class="fx-conf">' + conf + '</div>'
      + '<div class="fx-rib"><img src="src/assets/images/garden/rw/rib_' + rib + '.webp" alt=""><svg viewBox="0 0 100 30" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><path id="fx-arc" d="M10 18 Q50 13 90 18"/></defs><text style="font-size:'+(o.title.length > 13 ? 9.5 : o.title.length > 10 ? 11.5 : 15)+'px"><textPath href="#fx-arc" startOffset="50%" text-anchor="middle">' + o.title + '</textPath></text></svg></div>'
      + hero + (o.sub ? '<p class="fx-sub">' + o.sub + '</p>' : '')
      + '<div class="fx-lbl">Hadiah:</div><div class="fx-items">' + o.items.map(it => '<div class="fx-it" title="' + it[2] + '"><img src="' + it[0] + '" alt=""><b>×' + fmt(it[1]) + '</b></div>').join('') + '</div>'
      + '<div class="fx-tap">' + (o.btn ? o.btn : 'Ketuk untuk Ambil') + '</div>';
    rwAt = Date.now(); m.hidden = false; Snd.sfx('harvest', 0);
  }

  // ================= DAILY REWARD =================
  // angka hadiah masih contoh. Siklus 10 hari berulang; bonus login berturut-turut di hari 7/14/21/28.
  
  
  
  
     // tanggal lokal HP
  let D = { last: 0, streak: 0 };
  try { const v = JSON.parse(localStorage.getItem(DKEY)); if (v && Number.isInteger(v.last) && Number.isInteger(v.streak) && v.streak >= 0) D = v; } catch (e) {}
  const dClaimed = () => D.last >= dayNo();
  const dStreak = () => D.last >= dayNo() - 1 ? D.streak : 0;      // bolong sehari = mulai lagi dari Hari 1
  const dFocus = () => dClaimed() ? dStreak() : dStreak() + 1;
  // Penyiram adalah alat permanen: kalau sudah punya, diganti Gold
  const dReward = day => { const r = DAYS[(day - 1) % DAYS.length]; return r.can && S.toolsOwned.can && day > dStreak() ? { gold: 300 } : r; };
  
  
  function dGive(r) {
    if (r.gold) { S.gold += r.gold; bump($('curGold')); }
    if (r.gem) { S.gem += r.gem; bump($('curGem')); }
    if (r.seed) S.seeds.apel += r.seed;
    if (r.can) giveTool('can');
    if (r.chest) S.gifts.gChest = (S.gifts.gChest || 0) + r.chest;
  }

  let dShown = '';
  function renderDaily() {
    const st = dStreak(), done = dClaimed(), focus = dFocus();
    const base = Math.floor((focus - 1) / 28) * 28, page = Math.floor((focus - 1) / 10) * 10;
    $('drStreak').textContent = st + ' Hari';
    $('drFill').style.width = Math.max(0, Math.min(100, (st - base - 7) / 21 * 100)) + '%';
    $('drLead').style.width = Math.min(100, (st - base) / 7 * 100) + '%';
    $('drMiles').innerHTML = DMILE.map((m, i) => { const day = base + (i + 1) * 7;
      return `<button class="dmile m${i} ${st >= day ? 'got' : ''}" data-mile="${day}" aria-label="Bonus hari ${day}"><img src="${DI}ui/tg/tg_gift.webp" alt=""><i></i><b>${day}</b></button>`; }).join('');
    let h = '';
    for (let day = page + 1; day <= page + 10; day++) {
      const r = dReward(day), k = Object.keys(r)[0], got = day <= st, now_ = !done && day === focus;
      h += `<button class="dday ${got ? 'got' : ''} ${now_ ? 'now' : ''}" data-day="${day}"><span>Hari ${day}</span><img src="${DIT[k].img}" alt="${DIT[k].n}"><b>×${fmt(r[k])}</b>${got ? '<img class="ck" src="' + DI + 'inventory/ic_check.webp" alt="Sudah diklaim">' : ''}</button>`;
    }
    $('drGrid').innerHTML = h;
    $('drClaim').disabled = done; $('drClaim').textContent = done ? 'Sudah Diklaim' : 'Klaim';
    dShown = dayNo() + '|' + D.last;
  }
  
  function dDetail(r, note) {
    const ks = Object.keys(r);
    rwShow({ title: 'Detail Hadiah', sub: note || (ks.length === 1 ? DIT[ks[0]].d : ''), items: dItemsOf(r), btn: 'OK' });
  }
  // klaim langsung (tanpa konfirmasi), lalu tampilkan hadiah di modal
  function dClaim() {
    if (dClaimed()) { renderDaily(); return; }
    const day = dFocus(), r = dReward(day), m = dMile(day);
    D = { last: dayNo(), streak: day };
    try { localStorage.setItem(DKEY, JSON.stringify(D)); } catch (e) {}
    dGive(r); if (m) dGive(m);
    render(); renderDaily();
    rwShow({ title: 'Daily Reward', ribbon: 'blue', hero: DI + 'daily/chest_red.webp', badge: day, sub: 'Login hari ke-' + day + (m ? ' · Bonus ' + day + ' hari!' : ''), items: dItemsOf(r).concat(m ? dItemsOf(m) : []) });
  }
  function dUpdate() {
    $('dailyBadge').style.display = dClaimed() ? 'none' : '';
    if (!$('dreward').hidden && dShown !== dayNo() + '|' + D.last) renderDaily();   // ganti hari saat layar terbuka
  }
  // buka Daily Reward otomatis saat app dibuka / kembali di hari itu dan belum diklaim
  let dAutoDay = -1;
  function dAutoOpen() { if (!dClaimed() && dAutoDay !== dayNo()) { dAutoDay = dayNo(); openDaily(); } }
  setTimeout(dAutoOpen, 900);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) dAutoOpen(); });
  function openDaily() { closeShop(); closeInv(); $('koleksi').hidden = true; $('quest').hidden = true; $('dreward').hidden = false; renderDaily(); }
  function closeDaily() { $('dreward').hidden = true; }
  $('daily').addEventListener('click', openDaily);
  $('drClose').addEventListener('click', closeDaily);
  $('drClaim').addEventListener('click', dClaim);
  $('drGrid').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) dDetail(dReward(+b.dataset.day)); });
  $('drMiles').addEventListener('click', e => { const b = e.target.closest('[data-mile]'); if (b) dDetail(dMile(+b.dataset.mile), 'Bonus ' + b.dataset.mile + ' hari berturut-turut'); });

  function showTab(name, fromRoute) {
    Prof.close(true);
    if (!fromRoute && location.hash !== '#/' + ROUTE[name]) history.pushState({ tab: name }, '', '#/' + ROUTE[name]);
    $('koleksi').hidden = true; $('quest').hidden = true; $('kitchen').hidden = true; $('stove').hidden = true; $('stek').hidden = true; $('stkgo').hidden = name !== 'Rawat'; closeInv(); closeDaily();
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x.dataset.tab === name));
    screenEl.classList.toggle('rawat', name === 'Rawat'); screenEl.classList.toggle('peta', name === 'Peta'); screenEl.classList.toggle('home', name === 'Home'); $('seedpick').hidden = true; $('potpick').hidden = true; $('fertpick').hidden = true; if (name === 'Rawat') renderPlots();
    if (name === 'Peta') qadd('peta');
    Snd.bgm('garden'); Snd.ambient(name === 'Home' || name === 'Rawat'); Wx.close();
    if (name === 'Shop') { openShop(); return; }
    closeShop();
    if (name === 'Inventori') { if (S.unlInv && !S.invSeen) { S.invSeen = true; saveGame(); } openInv(); return; }
  }
  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => showTab(tab.dataset.tab)));

  // ================= PETA: dunia-dunia (Grassland = dunia pertama) =================
  
  
  // Dunia 2-4: (lx, ly) = pusat ikon gembok di gambar peta 941x1672; (cx, cy) = pusat pulau
  
  
  DUNIA.slice(1).forEach(D => { D.soon = true; });   // dunia 2-4: hitam, Coming Soon
  // urutan buka: per dunia dari level terendah, dunia berikutnya menyambung dari area terakhir dunia sebelumnya
  const ALLW = [], wState = {};
  let prevName = null;
  DUNIA.forEach((D, di) => D.worlds.slice().sort((a, b) => a.lv - b.lv).forEach(w => {
    w.prev = prevName; w.di = di; prevName = w.n; ALLW.push(w); wState[w.n] = { open: !!w.open, visited: false };
  }));
  const reqOf = w => { const lvOk = S.lv >= w.lv, prevOk = !w.prev || wState[w.prev].visited; return { lvOk, prevOk, all: lvOk && prevOk }; };

  let curD = 0;
  function renderNodes() {
    const D = DUNIA[curD];
    if (D.soon) { $('pnodes').innerHTML = `<div class="pcs"><img src="${ASSET.pack_map_lock}" alt=""><b>Coming Soon</b><span>Dunia ${curD + 1} sedang disiapkan</span></div>`; return; }
    const k = D.mw / 887;
    // pulau yang belum terbuka diselimuti kabut awan putih dan tidak menampilkan nama
    const fog = D.worlds.filter(w => !wState[w.n].open).map(w => `<i class="pfog" style="left:${(w.cx / D.mw * 100).toFixed(2)}%;top:${((w.cy + 28 * k) / D.mh * 100).toFixed(2)}%;width:${(310 * k / D.mw * 100).toFixed(1)}%;animation-delay:${-(w.lv % 7)}s"></i>`).join('');
    $('pnodes').innerHTML = fog + D.worlds.map(w => `<button class="pnode ${D.old ? '' : 'v2'} ${wState[w.n].open ? 'open' : ''}" data-w="${w.n}" style="left:${(w.x / D.mw * 100).toFixed(2)}%;top:${(w.y / D.mh * 100).toFixed(2)}%">` +
      (wState[w.n].open ? '<span class="opn"><img src="' + ASSET.v2_nv_ic_sprout + '" alt=""></span>' : `<img class="lk" src="${ASSET.pack_map_lock}" alt="">`) +
      `<b class="lv">Lv.${w.lv}</b>` + (wState[w.n].open ? `<span class="nmp"><img src="${ASSET.pack_map_pill}" alt=""><b${w.n.length > 10 ? ' class="long"' : ''}>${w.n}</b></span>` : '') + `</button>`).join('');
  }
  let sliding = false;
  function setDunia(i) {
    i = Math.max(0, Math.min(DUNIA.length - 1, i)); if (i === curD && $('pnodes').children.length) return;
    if (sliding) return;
    const first = curD < 0, dir = i > curD ? 1 : -1, m = $('pmap'), bg = $('pbgImg'), nd = $('pnodes');
    // salin halaman lama sebagai lapisan sementara, supaya bisa ikut bergeser keluar
    let old = null;
    if (!first) { old = document.createElement('div'); old.className = 'pold'; old.append(bg.cloneNode(), nd.cloneNode(true)); old.firstChild.removeAttribute('id'); old.lastChild.removeAttribute('id'); m.append(old); }
    curD = i; bg.src = DUNIA[i].bg; renderNodes();
    $('pDtx').textContent = 'Dunia ' + (i + 1) + '/' + DUNIA.length;
    $('pDots').innerHTML = DUNIA.map((_, k) => `<i data-d="${k}" class="${k < i ? 'done' : k === i ? 'cur' : ''}"></i>`).join('');
    $('pPrev').disabled = i === 0; $('pNext').disabled = i === DUNIA.length - 1;
    if (!old) return;
    // halaman lama geser ke kiri, halaman baru masuk dari kanan (kebalikannya saat mundur); tanpa celah di antaranya
    sliding = true;
    const opt = { duration: 320, easing: 'ease-out', fill: 'both' };
    old.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-100 * dir}%)` }], opt);
    const done = [bg, nd].map(el => el.animate([{ transform: `translateX(${100 * dir}%)` }, { transform: 'translateX(0)' }], opt).finished);
    Promise.all(done).catch(() => {}).then(() => { old.remove(); sliding = false; });
  }
  curD = -1; setDunia(0);
  $('pPrev').addEventListener('click', () => setDunia(curD - 1));
  $('pNext').addEventListener('click', () => setDunia(curD + 1));
  $('pDots').addEventListener('click', e => { const d = e.target.closest('[data-d]'); if (d) setDunia(+d.dataset.d); });
  // geser kiri/kanan untuk pindah dunia
  let sx = 0, sy0 = 0, swAt = 0;
  screenEl.addEventListener('pointerdown', e => { sx = e.clientX; sy0 = e.clientY; });
  screenEl.addEventListener('pointerup', e => {
    if (!screenEl.classList.contains('peta') || !$('kovDetail').hidden || !$('kovConfirm').hidden) return;
    const dx = e.clientX - sx, dy = e.clientY - sy0;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { swAt = Date.now(); setDunia(curD + (dx < 0 ? 1 : -1)); }
  });
  screenEl.addEventListener('click', e => { if (Date.now() - swAt < 400) { e.stopPropagation(); e.preventDefault(); } }, true);

  // potongan gambar pulau dari peta untuk kartu Detail Lokasi (dipusatkan di pulau, mengikuti peregangan peta di layar)
  const thumbStyle = (w, ar) => {
    const D = DUNIA[w.di], k = D.mw / 887, W = 430 * k, sy = D.sy;   // lebar potongan (satuan peta) & rasio regang vertikal peta
    const px = (.5 - w.cx / W) / (1 - D.mw / W) * 100;
    const py = (ar / 2 - (w.cy + 28 * k) * sy / W) / (ar - D.mh * sy / W) * 100;
    return `background-image:url(${D.bg});background-size:${(D.mw / W * 100).toFixed(1)}% ${(D.mh * sy / (W * ar) * 100).toFixed(1)}%;background-position:${px.toFixed(2)}% ${py.toFixed(2)}%`;
  };
  
  let curW = null;
  const showK = (id, on) => { $(id).hidden = !on; };
  function openDetail(w) {
    curW = w; const open = wState[w.n].open, rq = reqOf(w);
    const known = open || wState[w.n].visited;
    let h = `<div class="kthumb ${open ? '' : 'lk fogged'}" style="${open ? thumbStyle(w, .66) : ''}">${open ? '' : `<img class="klock" src="${KIT}lock.webp" alt="">`}</div>
      <div class="kname"><b>${known ? w.n : '???'}</b></div><div class="kdesc">${known ? w.d : 'Area ini masih tertutup kabut tebal. Jelajahi area sebelumnya untuk menyingkapnya.'}</div>`;
    if (open) h += `<div class="kstat">${CHECK}<b>Terbuka</b></div><button class="ubtn" data-act="enter">Masuk</button>`;
    else h += `<div class="kreq"><h5>Syarat Membuka:</h5>
      <div class="kr2"><img src="${KIT}star.webp" alt=""><span>Level ${w.lv}</span><em class="${rq.lvOk ? 'ok' : 'no'}">(${S.lv} / ${w.lv})</em></div>
      <div class="kr2"><img src="${KIT}island.webp" alt=""><span>Kunjungi<br>Area ${wState[w.prev].visited ? w.prev : '???'}</span><em class="${rq.prevOk ? 'ok' : 'no'}">(${rq.prevOk ? 1 : 0} / 1)</em></div></div>
      <button class="ubtn ${rq.all ? 'o' : 'off'}" data-act="unlock">Buka</button>`;
    $('kdBody').innerHTML = h; showK('kovDetail', true);
  }
  function openConfirm(kind) {
    const w = curW, enter = kind === 'enter'; $('kcKind').value = kind;
    $('kcTitle').innerHTML = enter ? 'Konfirmasi<br>Perjalanan' : 'Konfirmasi Buka Area'; $('kcTitle').classList.toggle('two', enter);
    $('kcBody').innerHTML = `<div class="kcrow"><img src="${KIT}${enter ? 'signpost' : 'lock'}.webp" alt=""><p>${enter ? 'Pergi ke lokasi<br>' + w.n + '?' : 'Buka area<br>' + w.n + '<br>sekarang?'}</p></div>
      <div class="ubtns"><button class="ubtn b" data-act="cancel">Batal</button>
      <button class="ubtn ${enter ? '' : 'o'}" data-act="go">${enter ? 'Masuk' : 'Buka'}</button></div>`;
    showK('kovConfirm', true);
  }
  $('pnodes').addEventListener('click', e => { const b = e.target.closest('.pnode'); if (b) openDetail(ALLW.find(x => x.n === b.dataset.w)); });
  $('kovDetail').addEventListener('click', e => {
    const a = e.target.closest('[data-act]'), act = a ? a.dataset.act : '';
    if (act === 'close') showK('kovDetail', false);
    else if (act === 'enter') openConfirm('enter');
    else if (act === 'unlock') { if (!reqOf(curW).all) toast('Syarat pembukaan belum terpenuhi!', 'info'); else openConfirm('unlock'); }
  });
  $('kovConfirm').addEventListener('click', e => {
    const a = e.target.closest('[data-act]'), act = a ? a.dataset.act : '';
    if (act === 'cancel') showK('kovConfirm', false);
    else if (act === 'go') {
      const w = curW; showK('kovConfirm', false); showK('kovDetail', false);
      if ($('kcKind').value === 'enter') {
        wState[w.n].visited = true;
        if (w.n === 'Grassland') { toast('Perjalanan dimulai!', 'star'); showTab('Home'); } else toast(w.n + ' masih dalam pengembangan', 'info');
      } else { wState[w.n].open = true; renderNodes(); toast('Area berhasil dibuka!', 'ok'); }
    }
  });
  ['tggift','klaim','rwtg'].forEach(id => $(id).addEventListener('click', () => {
    if (S.collected < S.goal) { toast('Kumpulkan ' + (S.goal - S.collected) + ' apel lagi'); return; }
    S.collected = 0; S.gem += 50; qadd('tclaim'); bump($('curGem')); render(); toast('Target tercapai! +50 Gem');
  }));
  // ================= RAWAT: 6 petak =================
  
  Object.assign(S, { planted: true, pruned: 0, dead: false, dry: 0, prep: 0, nextFert: now() + 45000 });
  
  while (PL.length < 12) PL.push(mk(0, 0, false));   // 12 slot (3 kolom x 4 baris)
  let sel = -1;   // -1 = tidak ada petak dipilih (panel pohon tersembunyi)
     // tengah tiap sel tanah di background
     // sprite baru: '@nama' = folder apple_stages
  
  // Tanaman biome Grassland (aset: src/assets/images/crops/). Biome lain belum dibuka.
  
  
  
  
  
  
  
  
  const pCare = p => WATER_M[tier(p.moist)] * (p === S ? SOIL_M[soilLv()] : 1);
  const pRate = p => AUTO * (S.lv < 3 ? 6 : 1) * CROPS[cropOf(p)].spd * Wx.grow() * pCare(p) * (1 + toolFx('grow') + potFx('grow')) * (now() < p.fertEnd ? (p.fertMult || FERT_MULT) : 1);          // % tumbuh per detik
  
  

  // 12 petak: 3 gratis, 3 dibeli (Gold), 6 terkunci (level / area peta tertentu)
  // Petak: 1 gratis (petak utama), petak 2-6 berbayar, petak 7-12 terbuka setelah melewati biome di peta
  
  const OWN = PL.map((_, i) => !PLK[i] || !!PLK[i].own);
  const plkOk = i => { const c = PLK[i]; return !c || (c.k === 'lv' ? S.lv >= c.lv : c.k === 'area' ? wState[c.area].open : true); };
  
  const plotsEl = $('plots'), plotStg = [];
  PL.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'plot r' + (Math.floor(i / 3) + 1); el.dataset.i = i; el.style.left = 'calc(' + (CX[i] - 118) + ' * var(--u))';
    el.innerHTML = '<div class="glow"></div><img class="ppot b" alt=""><img class="pimg" alt=""><img class="ppot f" alt=""><div class="bub"><img class="bb" alt=""><img class="bi" alt=""></div><div class="pdirt"></div><img class="pseed" src="' + ASSET_DIR.seeds + 'apple.webp" alt=""><div class="ptime"></div>' +
      '<div class="pbar"><img class="tr" src="' + V2 + 'garden/rw_track.webp" alt=""><div class="pfc"><img src="' + V2 + 'garden/rw_fill.webp" alt=""></div></div>' +
      '<img class="pplus" src="' + V2 + 'garden/rw_plus.webp" alt="Tanam"><div class="plk"><img src="' + ASSET.ui_btn_lock + '" alt=""><b></b></div>';
    plotsEl.appendChild(el); plotEls.push(el);
    el.addEventListener('click', e => onPlot(i, e));
  });

  
  
  
  
  const statusOf = p => prepping(p) ? PREP[p.prep].h : !p.planted ? 'Tap + untuk menanam' : p.dead ? 'Pohon Layu' : p.grow >= 100 ? 'Siap Dipanen!'
    : raining() ? 'Disiram Hujan' : needWater(p) ? 'Butuh Air' : now() < p.fertEnd ? 'Subur (Pupuk Aktif)' : needFert(p) ? 'Butuh Pupuk' : 'Proses Pertumbuhan';
     // tengah tiap baris petak (u)
  const sheetOpen = () => !$('seedpick').hidden || !$('fertpick').hidden;
  function updatePop(showInfo) {   // popover alat melayang tepat di bawah petak terpilih
    const pop = $('tpop');
    if (!showInfo || sheetOpen()) { pop.hidden = true; return; }
    const w = 674, cx = CX[sel], left = Math.max(12, Math.min(941 - w - 12, cx - w / 2));
    pop.style.left = 'calc(' + left + ' * var(--u))'; pop.style.top = 'calc(' + (ROWY[Math.floor(sel / 3)] + 84) + ' * var(--u))';
    pop.style.setProperty('--ax', 'calc(' + (cx - left - 16) + ' * var(--u))'); pop.hidden = false;
  }
  function renderDetail(p) {
    if (!$('ipanel').classList.contains('exp')) return;
    const m = Math.round(p.moist), g = Math.round(Math.max(0, Math.min(100, p.grow)));
    $('dMoist').style.width = m + '%'; $('dMoistT').textContent = m + '%';
    $('dGrow').style.width = g + '%'; $('dGrowT').textContent = p.planted ? g + '%' : 'Menanam';
    $('dFert').textContent = now() < p.fertEnd ? 'Aktif ' + mmss(p.fertEnd - now()) : 'Tidak aktif';
    $('dPrune').textContent = p.pruned ? 'Sudah (+' + pruneBonus() * p.pruned + ' ' + CROPS[cropOf(p)].name.toLowerCase() + ')' : 'Belum dipangkas';
  }
  function renderPlots() {
    if (!screenEl.classList.contains('rawat')) return;
    if (sel >= 0 && !PL[sel].planted && !prepping(PL[sel]) && $('seedpick').hidden) sel = -1;   // petak kosong tanpa panel: batal pilih
    PL.forEach((p, i) => {
      const el = plotEls[i], s = spr(p), img = el.querySelector('.pimg'), bub = el.querySelector('.bub');
      const ns = p.planted ? stageOf(p.grow) : -1;
      if (ns >= 0 && plotStg[i] !== undefined && ns > plotStg[i]) sparkle(el, 900);
      plotStg[i] = ns;
      el.classList.toggle('locked', !OWN[i]); if (!OWN[i]) { el.querySelector('.plk b').textContent = plkLabel(i); el.classList.toggle('ready', PLK[i].k !== 'buy' && plkOk(i)); }
      el.classList.toggle('sel', i === sel); el.classList.toggle('empty', !p.planted); el.classList.toggle('prepping', prepping(p)); el.dataset.prep = prepping(p) ? p.prep : 0;
      el.classList.remove('inpot');   // bibit & tunas langsung di tanah, tanpa pot
      if (s) { const sf = spFor(p, s); setSrc(img, spSrc(sf[0])); img.style.width = 'calc(' + sf[1] + ' * var(--u))'; img.classList.toggle('dry', tier(p.moist) !== 'ok'); }
      let b = null;
      if (prepping(p)) b = PREP[p.prep].b;
      else if (p.planted && !p.dead) b = p.grow >= 100 ? 'cherry' : needWater(p) ? 'water' : needFert(p) ? 'bag' : null;
      if (raining() && p.planted) p.wStage = stageOf(p.grow);
      bub.hidden = !b;
      if (b) { setSrc(bub.querySelector('.bb'), V2 + BUB[b][0] + '.webp'); const bi = bub.querySelector('.bi'); bi.hidden = !BUB[b][1]; if (BUB[b][1]) setSrc(bi, BUB[b][1] === 'garden/rw_i_shovel' ? ASSET.soil_shovel : V2 + BUB[b][1] + '.webp'); }
      { const ps = el.querySelector('.pseed'); const sd = ASSET_DIR.seeds + cropOf(p) + '.webp'; if (ps && ps.getAttribute('src') !== sd) ps.src = sd; }
      el.querySelector('.ptime').textContent = p.dead ? 'Layu' : p.grow >= 100 ? 'Siap!' : hms((100 - p.grow) / pRate(p));
      el.querySelector('.pfc').style.width = Math.max(6, Math.min(100, p.grow)) + '%';
    });
    const p = PL[sel] || { planted: false, prep: 0, grow: 0, moist: 0, pruned: 0, dead: false, fertEnd: 0 };
    const showInfo = sel >= 0 && (p.planted || prepping(p));
    $('ipanel').classList.toggle('shown', showInfo); if (!showInfo) $('ipanel').classList.remove('exp');
    updatePop(showInfo); if (showInfo) renderDetail(p);
    const on = p.planted && !p.dead, pr = prepping(p), st = pr ? PREP[p.prep] : null;
    const cn = CROPS[cropOf(p)].name; $('iname').textContent = pr ? 'Menanam ' + cn : p.planted ? (cropOf(p) === 'apple' ? 'Pohon Apel' : 'Tanaman ' + cn) : 'Petak Kosong';
    $('istxt').textContent = statusOf(p);
    $('itime').textContent = pr ? st.t + ' · ' + p.prep + '/6' : !p.planted ? '--:--:--' : p.dead ? 'Layu' : p.grow >= 100 ? 'Siap Panen!' : hms((100 - p.grow) / pRate(p));
    const spd = $('ispeed'), canSp = p.planted && !p.dead && !pr && p.grow < 100;
    spd.hidden = !canSp; if (canSp) { spd.dataset.c = Math.max(1, Math.ceil((100 - p.grow) / pRate(p) / 300)); $('ispeedN').textContent = spd.dataset.c; }
    $('ifclip').style.width = 'calc(' + (pr ? p.prep / 6 * 100 : p.planted ? Math.max(4, Math.min(100, p.grow)) : 0) + ' * 694 * var(--u) / 100)';
    const hb = pr ? st.btn : null;
    $('bSekop').classList.toggle('off', !(pr && [1, 3, 4].includes(p.prep)));
    $('bBibit').classList.toggle('off', !(pr && p.prep === 2));
    $('bSiram').classList.toggle('off', pr ? p.prep !== 6 : (!on || !needWater(p)));
    $('bPupuk').classList.toggle('off', pr ? p.prep !== 5 : (!on || p.fert2 || S.fertStock <= 0 || now() < p.fertEnd));
    $('bPangkas').classList.toggle('off', !on || p.grow < 30 || !!p.pruned);
    $('bdgR').textContent = potTotal(); $('bdgR').hidden = potTotal() <= 0;
    ['bSekop', 'bBibit', 'bPupuk', 'bSiram'].forEach(id => $(id).classList.toggle('hint', id === hb));
    $('bdgP').textContent = S.fertStock; $('bdgP').hidden = S.fertStock <= 0;
  }

  
  
  function harvestAt(i, x, y) {
    const p = PL[i];
    if (p === S) harvest(x, y);
    else {
      const ck = cropOf(p), cd = DEX.find(f => f.id === ck);
      const n = yieldOf() - 8 + CROPS[ck].yield + p.pruned * pruneBonus() + (p.fertYield || 0), earn = earnOf(n, cd.sell);
      S.gold += earn; S.exp += xpOf(n); S.dex[ck] = 1; addFruit(ck, n); qadd('harvest', n); if (ck === 'apple') S.collected = Math.min(S.goal, S.collected + n);
      floatText('+' + earn + ' Gold', 'gold', x - 30, y - 40); p.grow = 0; p.pruned = 0; p.planted = false; p.prep = 0; p.fertEnd = 0; p.fertYield = 0; Snd.sfx('harvest', 200);
      bump($('curGold'));
    }
    levelCheck(); render();
  }
  function tapPlot(i, e) {
    const p = PL[i];
    if (S.tapE <= 0) { toast('Tap habis! +1 dalam ' + Math.ceil(Math.max(0, S.tapNext - now()) / 1000) + ' detik'); bump($('tapchip')); return; }
    if (S.tapE === tapMax()) S.tapNext = now() + tapRegen();
    S.tapE--; qadd('tap');
    const m = pCare(p), gain = TAP * m;
    p.grow = Math.min(100, p.grow + gain); S.exp += 2;
    floatText('+' + gain.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%', 'xp', e.clientX - 18, e.clientY - 40);
    if (p === S) checkStage(true);
    popPlot(i); levelCheck(); render();
  }
  let plkI = -1;
  function openPlk(i) {
    plkI = i; const c = PLK[i], ok = plkOk(i), nm = 'Petak ' + (i + 1);
    let h = '<div class="plk-ic"><img src="' + ASSET.ui_btn_lock + '" alt=""></div><div class="kname"><b>' + nm + '</b></div>';
    if (c.k === 'buy') {
      h += '<div class="kdesc">Tambah lahan baru untuk menanam lebih banyak pohon.</div><div class="kreq"><h5>Harga:</h5><div class="kr2"><img src="' + ASSET.v2_hd_coin + '" alt=""><span>' + fmt(c.price) + ' Gold</span><em class="' + (S.gold >= c.price ? 'ok' : 'no') + '">(' + fmt(S.gold) + ')</em></div></div>' +
        '<button class="ubtn ' + (S.gold >= c.price ? 'o' : 'off') + '" data-act="plk-go">Beli</button>';
    } else {
      h += '<div class="kdesc">Lahan ini masih terkunci.</div><div class="kreq"><h5>Syarat Membuka:</h5>' +
        (c.k === 'lv' ? '<div class="kr2"><img src="' + KIT + 'star.webp" alt=""><span>Level ' + c.lv + '</span><em class="' + (ok ? 'ok' : 'no') + '">(' + S.lv + ' / ' + c.lv + ')</em></div>'
                      : '<div class="kr2"><img src="' + KIT + 'island.webp" alt=""><span>Buka Area<br>' + c.area + '</span><em class="' + (ok ? 'ok' : 'no') + '">(' + (ok ? 1 : 0) + ' / 1)</em></div>') +
        '</div><button class="ubtn ' + (ok ? 'o' : 'off') + '" data-act="plk-go">Buka</button>';
    }
    $('plkBody').innerHTML = h; $('plkModal').hidden = false;
  }
  $('plkModal').addEventListener('click', e => {
    const a = e.target.closest('[data-act]'); if (!a) return;
    if (a.dataset.act === 'plk-close') { $('plkModal').hidden = true; return; }
    if (a.dataset.act !== 'plk-go') return;
    const i = plkI, c = PLK[i];
    if (c.k === 'buy') { if (S.gold < c.price) { toast('Gold tidak cukup'); return; } S.gold -= c.price; Snd.sfx('buy', 200); bump($('curGold')); }
    else if (!plkOk(i)) { toast('Syarat pembukaan belum terpenuhi!'); return; }
    OWN[i] = true; $('plkModal').hidden = true; Snd.sfx('grow', 300); toast('Petak ' + (i + 1) + ' terbuka!', 'star'); render();
  });
  function onPlot(i, e) {
    if (!OWN[i]) { openPlk(i); return; }
    const p = PL[i];
    if (sel !== i) $('ipanel').classList.remove('exp');
    if (p.planted || prepping(p)) $('seedpick').hidden = true;
    $('fertpick').hidden = true;
    if (!p.planted) {
      sel = i;
      if (p.prep === 0) { Object.assign(p, { prep: 1, grow: 0, pruned: 0, dead: false, dry: 0 }); renderPlots(); return; }
      if (p.prep === 2) { openPick(i); renderPlots(); return; }
      renderPlots(); return;
    }
    if (sel !== i && !(p.grow >= 100 && !p.dead)) { sel = i; renderPlots(); return; }
    sel = i;
    if (p.dead) { p.planted = false; p.prep = 0; toast('Pohon layu dibersihkan. Tanam lagi!'); render(); return; }
    if (p.grow >= 100) { harvestAt(i, e.clientX, e.clientY); return; }
    tapPlot(i, e);
  }

  // ---- pilih bibit ----
  
  let pickIdx = -1;
  function renderPick() {   // hanya bibit yang sudah dibeli/dimiliki (stok > 0)
    const own = SEEDS2.filter(it => it.id && (+S.seeds[it.key] || 0) > 0);
    $('spGrid').innerHTML = own.length ? own.map(it => {
      const nm = it.name.replace('Bibit ', ''), n = S.seeds[it.key];
      if (PL[pickIdx] === S && it.crop !== 'apple') return `<div class="sd locked"><div class="sdi"><img src="${it.img}" alt="">${seedBdg(n)}</div><b>${nm}</b><span class="sdp">Petak Rumah</span></div>`;
      return `<div class="sd" data-pick="${it.id}"><div class="sdi"><img src="${it.img}" alt="">${seedBdg(n)}</div><b>${nm}</b><span class="sdp own">Pakai</span></div>`;
    }).join('') : '<div class="sd-empty"><b>Bibit habis</b><span>Kamu belum punya bibit.</span>' + (S.unlShop ? '<button class="sdgo" data-shop="1">Beli di Shop</button>' : '<small>Shop terbuka setelah semua bibitmu habis ditanam.</small>') + '</div>';
  }
  function openPick(i) { pickIdx = i; renderPick(); $('seedpick').hidden = false; }
  $('spClose').addEventListener('click', () => { $('seedpick').hidden = true; sel = -1; renderPlots(); });
  $('rawat-seed-prev').addEventListener('click', () => $('spGrid').scrollBy({ left: -$('spGrid').clientWidth * .8, behavior: 'smooth' }));
  $('rawat-seed-next').addEventListener('click', () => $('spGrid').scrollBy({ left: $('spGrid').clientWidth * .8, behavior: 'smooth' }));
  // tap area kosong = batal pilih; panel pohon bisa ditutup / digeser
  $('rwbg').addEventListener('click', () => { $('seedpick').hidden = true; $('fertpick').hidden = true; sel = -1; renderPlots(); });
  (function () {
    const ip = $('ipanel'); let y0 = null;
    const down = e => { y0 = e.clientY; };
    const up = e => {
      if (y0 === null) return; const dy = y0 - e.clientY; y0 = null;
      const exp = ip.classList.contains('exp');
      if (Math.abs(dy) < 12) { ip.classList.toggle('exp'); }
      else if (dy < 0) ip.classList.add('exp');          // geser ke bawah: buka detail
      else if (exp) ip.classList.remove('exp'); else { sel = -1; }   // geser ke atas: tutup detail / tutup panel
      renderPlots();
    };
    [$('ihandle'), $('idet')].forEach(el => { el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', () => { y0 = null; }); });
  })();
  $('ispeed').addEventListener('click', e => {   // percepat tumbuh dengan gem (1 gem per ~5 menit)
    e.stopPropagation(); const p = PL[sel], c = +$('ispeed').dataset.c; if (!p || !p.planted || p.dead || p.grow >= 100) return;
    if (S.gem < c) { toast('Gem kurang (' + S.gem + '/' + c + ')'); return; }
    S.gem -= c; S.spdSeen = true; p.grow = 100; if (p === S) checkStage(true); Snd.sfx('grow', 0); floatText('Percepat!', 'xp', ...pc(sel)); toast('Tumbuh instan! -' + c + ' Gem', 'star'); render();
  });
  $('spGrid').addEventListener('click', e => {
    if (e.target.closest('[data-shop]')) { if (!S.unlShop) return; $('seedpick').hidden = true; showTab('Shop'); return; }
    const b = e.target.closest('[data-pick]'); if (!b) return;
    const it = SEEDS2.find(x => x.id === b.dataset.pick) || SEEDS2[0];
    if (!(S.seeds[it.key] > 0)) { toast('Bibit habis. Beli di Shop'); renderPick(); return; }
    S.seeds[it.key]--; seedCheck();
    Object.assign(PL[pickIdx], { crop: it.crop, prep: 3, planted: false, grow: 0, pruned: 0, dead: false, dry: 0 });
    $('seedpick').hidden = true; sel = pickIdx; Snd.sfx('grow', 300); floatText('Bibit masuk', 'xp', ...pc(pickIdx)); render();
  });

  // ---- efek ----
  function fxAdd(i, html, ms) { const d = document.createElement('div'); d.className = 'fxl'; d.innerHTML = html; plotEls[i].appendChild(d); setTimeout(() => d.remove(), ms); }
  const wetFx = i => fxAdd(i, '<div class="wet"></div><b class="rp"></b><b class="rp r2"></b><b class="rp r3"></b>', 2600);
  // dekor Rawat (lentera/sumur/orang-orangan): berkilau + ketuk untuk info
  [['dcLantern', 'lantern'], ['dcWell', 'well'], ['dcScare', 'scare']].forEach(([el, id]) => {
    const e = document.getElementById(el); if (!e) return;
    const sp = document.createElement('div'); sp.className = 'dcspk'; sp.dataset.for = el;
    for (let k = 0; k < 4; k++) sp.innerHTML += '<i style="--x:' + [18, 78, 40, 62][k] + '%;--y:' + [20, 36, 70, 12][k] + '%;--d:' + (k * .7) + 's"></i>';
    e.after(sp);
    const hit = () => { if (seenTool[id]) return; seenTool[id] = 1; const t = TOOLS.find(x => x.id === id); toast(t.name + ': ' + t.perk, 'star'); };   // info alat hanya sekali
    e.addEventListener('click', hit); sp.addEventListener('click', hit);
  });
  const fertFx = i => {
    // butiran pupuk disebar merata di seluruh area tanah petak (grid 5x4 + acak kecil), bukan menumpuk di satu titik
    let h = '<div class="fglow"></div>', k = 0;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++, k++) {
      const dx = (c - 2) * 44 + (Math.random() - .5) * 26, dy = 4 + r * 30 + (Math.random() - .5) * 14;
      h += '<i style="--dx:calc(' + dx.toFixed(1) + ' * var(--u));--dy:calc(' + dy.toFixed(1) + ' * var(--u));--d:' + (Math.random() * 0.9).toFixed(2) + 's"></i>';
    }
    fxAdd(i, h, 3400);
  };
  const dirtFx = i => fxAdd(i, '<i class="dp" style="--dx:calc(-30 * var(--u))"></i><i class="dp" style="--dx:0px"></i><i class="dp" style="--dx:calc(34 * var(--u))"></i>', 900);

  // ---- aksi di panel ----
  function pourAt(i, kind) {
    const fx = $('pour'), s = screenEl.getBoundingClientRect(), k = s.width / 941, r = plotEls[i].getBoundingClientRect();
    const cx = r.left + r.width / 2 - s.left, soilY = r.top - s.top + 215 * k;
    const im = plotEls[i].querySelector('.pimg'), has = !im.hidden && !plotEls[i].classList.contains('empty');
    const top = has ? im.getBoundingClientRect().top - s.top : soilY - 50 * k;
    if (kind === 'dig') { fx.style.width = 150 * k + 'px'; fx.style.left = (cx - 40 * k) + 'px'; fx.style.top = (soilY - 190 * k) + 'px'; return; }
    const w = 207 * k; fx.style.width = w + 'px'; fx.style.left = (cx - 0.12 * w) + 'px'; fx.style.top = (top - 0.9 * w) + 'px';
  }
  const stepMsg = p => toast(PREP[p.prep].t + ': ' + PREP[p.prep].h);
  $('bSekop').addEventListener('click', () => {
    if (S.busy) return; const p = PL[sel], i = sel;
    if (p.planted) { toast('Sekop dipakai saat menanam bibit baru'); return; }
    if (!p.prep) { toast('Tap + untuk mulai menanam'); return; }
    if (![1, 3, 4].includes(p.prep)) { stepMsg(p); return; }
    pourAt(i, 'dig');
    playTool('dig', () => { dirtFx(i); p.prep++; if (p.prep <= 5) floatText(['', '', '', 'Tanah ditimbun', 'Tanah rata'][p.prep - 1] || 'Tergali', 'soil', ...pc(i)); render(); });
  });
  $('bBibit').addEventListener('click', () => {
    if (S.busy) return; const p = PL[sel];
    if (!p || p.planted) { toast('Bibit dipakai saat menanam di petak kosong'); return; }
    if (!p.prep) { toast('Tap + untuk mulai menanam'); return; }
    if (p.prep !== 2) { stepMsg(p); return; }
    openPick(sel); renderPlots();
  });
  $('bSiram').addEventListener('click', () => {
    if (S.busy) return; const p = PL[sel], i = sel;
    if (!p.planted) {
      if (!p.prep) { toast('Petak kosong. Tap + untuk menanam'); return; }
      if (p.prep !== 6) { stepMsg(p); return; }
      pourAt(i, 'water');
      playTool('water', () => { wetFx(i); qadd('plant'); Snd.sfx('grow', 300); Object.assign(p, { planted: true, grow: 0, moist: 80, prep: 0, pruned: 0, wStage: 0, fert2: false, nextFert: now() + 90000 }); if (p === S) { stage = stageOf(S.grow); setSprite(); } S.exp += 5;
        floatText('Bibit tumbuh!', 'water', ...pc(i)); levelCheck(); render(); seedCheck(); });
      return;
    }
    if (p.dead) { toast('Pohon sudah layu'); return; }
    if (raining()) { toast('Sedang hujan, tanaman tidak perlu disiram'); return; }
    if (!needWater(p)) { toast('Sudah disiram untuk tahap ini. Siram lagi saat tanaman naik tahap'); return; }
    pourAt(i, 'water');
    playTool('water', () => { wetFx(i); qadd('water'); p.moist = Math.min(100, p.moist + WATER + toolFx('water')); p.wStage = stageOf(p.grow); S.exp += 3; if (p === S) lastWater = waterLv();
      floatText('+' + (WATER + toolFx('water')) + ' air', 'water', ...pc(i)); levelCheck(); render(); });
  });
  // ---- pupuk: pilih jenis bila punya lebih dari satu ----
  function checkFert(soft) {
    const p = PL[sel];
    if (!p.planted) {
      if (!p.prep) { toast('Petak kosong. Tap + untuk menanam'); return null; }
      if (p.prep !== 5) { stepMsg(p); return null; }
    } else {
      if (p.dead) { toast('Pohon sudah layu'); return null; }
      if (p.fert2) { toast('Tanaman ini sudah dipupuk'); return null; }
      if (now() < p.fertEnd) { toast('Pupuk masih aktif ' + mmss(p.fertEnd - now())); return null; }
    }
    if (S.fertStock <= 0 && !soft) { toast(S.unlShop ? 'Pupuk habis. Beli di Shop' : 'Pupuk habis. Dapatkan dari hadiah level'); return null; }
    return p;
  }
  function renderFertPick() {
    const list = FERTS.filter((f, k, arr) => S.ferts[f.type] > 0 && arr.findIndex(x => x.type === f.type) === k);
    $('fpGrid').innerHTML = list.length ? list.map(f => `<div class="sd" data-fert="${f.type}"><div class="sdi"><img src="${f.img}" alt="">${seedBdg(S.ferts[f.type])}</div><b>${f.name.replace('Pupuk ', '')}</b><small>${f.perk}</small><span class="sdp">Pakai</span></div>`).join('')
      : '<div class="sd-empty"><b>Pupuk habis</b><span>Kamu belum punya pupuk.</span>' + (S.unlShop ? '<button class="sdgo" data-shop="1">Beli di Shop</button>' : '<small>Shop terbuka setelah semua bibitmu habis ditanam. Pupuk juga didapat dari hadiah level.</small>') + '</div>';
  }
  function doFert(type) {
    const p = checkFert(); if (!p) return;
    const f = FERTS.find(x => x.type === type), i = sel;
    $('fertpick').hidden = true; if (S.ferts[type] <= 0) return;
    FX.fert = f.img; pourAt(i, 'fert');
    playTool('fert', () => {
      S.ferts[type]--; fertFx(i); qadd('fert'); S.exp += 3;
      if (!p.planted) { p.prep = 6; floatText('Pupuk meresap', 'fert', ...pc(i)); }
      else { p.fertEnd = now() + f.ms * (p === S ? POT.fert : 1); p.fertMult = f.mult; p.fertYield = f.yield || 0; p.fert2 = true; p.nextFert = p.fertEnd + 120000; floatText('Subur x' + f.mult.toLocaleString('id-ID'), 'fert', ...pc(i)); }
      levelCheck(); render();
    });
  }
  $('bPupuk').addEventListener('click', () => {
    if (S.busy) return; const p = checkFert(true); if (!p) return;
    if (!p.planted && p.prep === 5 && S.fertStock <= 0 && !S.unlShop) { unlockFeat('shop', 'pupuk'); return; }   // pupuk habis saat menanam: di sinilah Shop terbuka
    const owned = Object.keys(S.ferts).filter(k => S.ferts[k] > 0);
    if (owned.length === 1) { doFert(owned[0]); return; }   // cuma satu jenis: langsung pakai (1 tap)
    renderFertPick(); $('fertpick').hidden = false; renderPlots();
  });
  $('fpClose').addEventListener('click', () => { $('fertpick').hidden = true; renderPlots(); });
  $('fpPrev').addEventListener('click', () => $('fpGrid').scrollBy({ left: -$('fpGrid').clientWidth * .8, behavior: 'smooth' }));
  $('fpNext').addEventListener('click', () => $('fpGrid').scrollBy({ left: $('fpGrid').clientWidth * .8, behavior: 'smooth' }));
  $('fpGrid').addEventListener('click', e => {
    if (e.target.closest('[data-shop]')) { if (!S.unlShop) return; $('fertpick').hidden = true; showTab('Shop'); return; }
    const b = e.target.closest('[data-fert]'); if (b) doFert(b.dataset.fert);
  });
  function target() {
    const p = PL[sel]; if (!p) { toast('Pilih pohon dulu'); return null; }
    if (prepping(p)) { toast('Selesaikan menanam dulu'); return null; }
    if (!p.planted) { toast('Petak kosong. Tap + untuk menanam'); return null; }
    if (p.dead) { toast('Pohon sudah layu. Tap petak untuk membersihkan'); return null; }
    return p;
  }
  $('bPangkas').addEventListener('click', () => stekOpen());
  // ---- ramuan: dipakai ke petak terpilih ----
  function renderPots() {
    let h = `<div class="scard"><div class="im"><img src="${V2}garden/rw_i_potion.webp" alt=""></div><h4>Percepat</h4><p>Tumbuh +25% di petak terpilih</p>
      <button class="sbuy ${S.gem >= 5 ? '' : 'poor'}" data-fast="1"><i class="gemi"></i>5</button></div>`;
    POTIONS.forEach(it => {
      const n = S.potions[it.key];
      h += `<div class="scard ${n ? '' : 'locked'}"><div class="im"><img class="pt" src="${V2}${it.img}.webp" alt="">${seedBdg(n)}</div><h4>${it.name}</h4><p>${it.perk}</p>
        <button class="sbuy ${n ? 'own' : 'poor'}" data-use-pt="${it.key}" ${n ? '' : 'disabled'}>${n ? 'Pakai' : 'Habis'}</button></div>`;
    });
    $('ptGrid').innerHTML = h;
    $('bdgR').textContent = potTotal(); $('bdgR').hidden = potTotal() <= 0;
  }
  $('bPercepat').addEventListener('click', () => { closeInv(); $('stek').hidden = false; renderStek(); });
  $('ptClose').addEventListener('click', () => { $('potpick').hidden = true; });
  function usePotion(key) {
    if (S.potions[key] <= 0) return;
    if (!PL[sel]) { toast('Pilih petak dulu'); return; }
    const p = PL[sel], i = sel;
    if (key !== 'grape') { if (prepping(p) || !p.planted || p.dead) { toast('Pilih petak berisi pohon hidup dulu'); return; } }
    if (key === 'grow') { if (p.grow >= 100) { toast('Pohon sudah matang'); return; } p.grow = Math.min(100, p.grow + 15); if (p === S) checkStage(true); floatText('+15%', 'xp', ...pc(i)); popPlot(i); }
    if (key === 'water') { if (p.moist >= 95) { toast('Tanah sudah basah'); return; } p.moist = 100; p.wStage = stageOf(p.grow); if (p === S) lastWater = waterLv(); wetFx(i); floatText('Air penuh', 'water', ...pc(i)); }
    if (key === 'flower') { if (now() < p.fertEnd) { toast('Pupuk masih aktif'); return; } p.fertEnd = now() + 180000; p.fertMult = FERT_MULT; p.fert2 = true; p.nextFert = p.fertEnd + 120000; fertFx(i); floatText('Subur x' + FERT_MULT, 'fert', ...pc(i)); }
    if (key === 'apple') { if (p.grow >= 100) { toast('Sudah matang. Panen dulu'); return; } if (p.pruned >= 3) { toast('Bonus panen sudah maksimal'); return; } p.pruned++; floatText('Hasil +' + pruneBonus(), 'gold', ...pc(i)); }
    if (key === 'grape') { S.exp += 150; floatText('+150 XP', 'xp', ...pc(i)); }
    S.potions[key]--; levelCheck(); render(); renderPots();
  }
  $('ptGrid').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.usePt) { usePotion(b.dataset.usePt); return; }
    if (b.dataset.fast) {
      const p = target(); if (!p) return;
      if (p.grow >= 100) { toast('Sudah matang. Tap petak untuk panen'); return; }
      $('potpick').hidden = true;
      ask({ title: 'Percepat tumbuh +25%?', name: 'Percepat', gem: 5, yes: 'Percepat' }, 'boost', sel);
    }
  });
  $('iinfo').addEventListener('click', () => {
    const p = PL[sel]; toast(p.planted ? 'Air ' + Math.round(p.moist) + '% · ' + statusOf(p) + ' · Stek = bibit & hasil +' + pruneBonus() : 'Menanam: pilih bibit, gali, taruh bibit, timbun, ratakan, pupuk, siram');
  });

  // hujan menyiram bibit yang sudah ditimbun/dipupuk (langkah Siram otomatis)
  function rainPlant(p, i) {
    wetFx(i); qadd('plant'); Snd.sfx('grow', 300);
    Object.assign(p, { planted: true, grow: 0, moist: 100, prep: 0, pruned: 0, wStage: 0, fert2: false, nextFert: now() + 90000 });
    if (p === S) { stage = stageOf(S.grow); setSprite(); }
    S.exp += 5; floatText('Hujan menyiram bibit!', 'water', ...pc(i)); levelCheck(); render(); seedCheck();
  }
  // ---- tumbuh petak lain (petak Home sudah diurus tick utama) ----
  setInterval(() => {
    PL.forEach((p, i) => {
      if (!p.planted && p.prep === 6 && Wx.rain() > 0) { rainPlant(p, i); return; }
      if (p === S || !p.planted || p.dead) return;
      p.moist = Math.min(100, Math.max(0, p.moist - DRAIN * drainMult()) + wetGain());
      p.dry = p.moist <= 0 ? p.dry + 1 : 0;
      if (p.dry >= 180 + toolFx('tough') * 120) { p.dead = true; toast('Sebuah pohon layu karena kehausan!'); }
      if (p.grow < 100) p.grow = Math.min(100, p.grow + pRate(p));
    });
    renderPlots();
  }, 1000);


  // ================= PROGRES: simpan lokal, mulai baru, kunci fitur per level =================
  
  
  
  function newGame() {
    Object.assign(S, { gold: 120, gem: 0, exp: 0, lv: 1, max: maxFor(1), grow: 0, collected: 0, goal: 20, moist: 50, soil: 60,
      fertEnd: 0, soilCd: 0, tapE: TAP_MAX, tapNext: 0, claimed: false, planted: false, pruned: 0, dead: false, dry: 0, prep: 0,
      nextFert: now() + 45000, cleaned: false, invSeen: false, potUse: 'clay', unlInv: false, unlShop: false, unlHouse: false, houseKey: false, houseIn: false });
    S.gem = 10;   // bekal gem untuk mempercepat panen pertama
    S.ferts = { soil: 1, leaf: 0, chicken: 0, fish: 0, cow: 0, honey: 0, flower: 0, water: 0, fruit: 0, boost: 0 };   // 1 pupuk gratis untuk panen pertama
    S.seeds = { apel: 1, stroberi: 0, semangka: 0, wortel: 0, tomat: 0, jagung: 0 };
    S.potions = { grow: 0, water: 0, flower: 0, apple: 0, grape: 0 }; S.ingr = { tepung: 0, gula: 0, telur: 0, susu: 0, mentega: 0 };
    S.toolsOwned = {}; S.toolsOn = {}; S.potsOwned = { clay: true }; S.packBought = {}; S.gifts = {}; S.fruitB = []; S.dex = {};
    S.qDone = {}; S.qBonus = {}; S.aSt = {}; S.aCatGift = {}; S.eventEnd = now() + (5 * 24 + 12) * 3600e3;
    Object.keys(QS).forEach(k => { QS[k] = 0; });
    PL.forEach((p, i) => { if (p !== S) Object.assign(p, mk(0, 0, false)); OWN[i] = !PLK[i]; });
    Object.keys(wState).forEach(k => { wState[k] = { open: false, visited: false }; });
    wState.Grassland.open = true;
    D = { last: 0, streak: 0 };
  }
  
  function saveGame() {
    try {
      const o = { v: 1, S: {}, PL: PL.map(p => p === S ? null : p), OWN, wState, QS, D };
      Object.keys(S).forEach(k => { if (!SKIP.includes(k) && typeof S[k] !== 'function') o.S[k] = S[k]; });
      localStorage.setItem(SKEY, JSON.stringify(o));
    } catch (e) {}
  }
  function loadGame() {
    let o; try { o = JSON.parse(localStorage.getItem(SKEY)); } catch (e) {}
    if (!o || !o.S) return false;
    Object.assign(S, o.S); Object.assign(QS, o.QS || {});
    (o.PL || []).forEach((p, i) => { if (p && PL[i] && PL[i] !== S) Object.assign(PL[i], p); });
    (o.OWN || []).forEach((v, i) => { OWN[i] = v; });
    Object.keys(o.wState || {}).forEach(k => { if (wState[k]) wState[k] = o.wState[k]; });
    if (o.D) D = o.D;
    { const FOLD = { coal: 'chicken', gold: 'cow', crystal: 'fish', fast: 'leaf', time: 'water', magic: 'boost' };
      Object.keys(FOLD).forEach(k => { if (S.ferts[k]) S.ferts[FOLD[k]] = (S.ferts[FOLD[k]] || 0) + S.ferts[k]; delete S.ferts[k]; }); }
    { const fix = (o, keys) => { keys.forEach(k => { o[k] = Math.max(0, Math.floor(num(o[k]))); }); Object.keys(o).forEach(k => { if (!Number.isFinite(o[k])) o[k] = 0; }); };   // lengkapi kunci stok yang belum ada & buang NaN dari save lama
      S.ferts = S.ferts || {}; S.seeds = S.seeds || {}; S.potions = S.potions || {};
      fix(S.ferts, FERTS.map(f => f.type)); fix(S.seeds, ['apel', 'stroberi', 'semangka', 'wortel', 'tomat', 'jagung']); fix(S.potions, POTIONS.map(x => x.key)); }
    if (!S.cut) S.cut = { biasa: 0, bagus: 0, emas: 0 };
    if (!S.stkSlots) S.stkSlots = [null, null, null, null, null, null];
    if (S.unlHouse === undefined) { S.unlHouse = S.lv >= 10; S.houseKey = S.houseIn = S.unlHouse; }
    { const MIG = { basket: 'sickle', gloves: 'pickaxe', hat: 'fork', boots: 'hoe' };   // alat lama -> alat baru (efek setara)
      Object.keys(MIG).forEach(o => { if (S.toolsOwned && S.toolsOwned[o]) { S.toolsOwned[MIG[o]] = true; if (S.toolsOn && S.toolsOn[o]) S.toolsOn[MIG[o]] = true; } if (S.toolsOwned) delete S.toolsOwned[o]; if (S.toolsOn) delete S.toolsOn[o]; }); }
    if (S.giftFirst === undefined) S.giftFirst = S.lv > 1; if (S.unlInv === undefined) S.unlInv = S.lv > 1; if (S.unlShop === undefined) S.unlShop = S.unlInv; if (S.invSeen === undefined) S.invSeen = S.unlInv;
    return true;
  }
  
  if (hadSave) loadGame(); else newGame();
  S.max = maxFor(S.lv); stage = stageOf(S.grow); lastWater = waterLv(); vStage = viewIdx();
  setInterval(saveGame, 4000);
  window.addEventListener('pagehide', saveGame);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });

  // gerbang fitur
  const flk = k => GATE[k].flag ? !S[GATE[k].flag] : S.lv < GATE[k].lv;
  function applyGates() {
    document.querySelectorAll('[data-feat]').forEach(el => el.classList.toggle('flk', flk(el.dataset.feat)));
    Wx.enable(!flk('cuaca'));
    updateHouse();
  }
  function popup(html) {
    let m = $('lvpop'); if (!m) { m = document.createElement('div'); m.id = 'lvpop'; screenEl.appendChild(m); m.addEventListener('click', e => { if (e.target === m || e.target.closest('.ubtn')) m.hidden = true; }); }
    m.innerHTML = '<div class="lvbox">' + html + '<button class="ubtn" type="button">OK</button></div>'; m.hidden = false;
  }
  document.addEventListener('click', e => {
    const el = e.target.closest && e.target.closest('[data-feat]'); if (!el) return;
    const f = GATE[el.dataset.feat]; if (!flk(el.dataset.feat)) return;
    e.stopImmediatePropagation(); e.preventDefault();
    Snd.sfx('click', 150);
    if (el.dataset.feat === 'house') {
      const st = houseStep();
      if (st === 2) return unlockFeat('house');
      return popup('<div class="lvlock"></div><h3>Rumah Terkunci</h3>' + (st === 1 ? '<p>Kunci rumah disembunyikan di sebuah <b>kotak</b> di sekitar rumah. Cari dan ketuk kotaknya!</p>' : '<p>Gembok ini butuh sebuah kunci.</p><p class="lvreq">Kunci muncul di <b>Level 10</b></p><p class="lvnow">Levelmu sekarang: ' + S.lv + '</p>'));
    }
    popup('<div class="lvlock"></div><h3>' + f.n + ' Terkunci</h3><p>' + f.d + '</p>' + (f.flag ? '<p class="lvreq"><b>' + f.how + '</b></p>' : '<p class="lvreq">Buka di <b>Level ' + f.lv + '</b></p><p class="lvnow">Levelmu sekarang: ' + S.lv + '</p>'));
  }, true);
  // ---- Hadiah naik level: koin, gem, bibit, pupuk, ramuan (tergantung level) ----
  function lvReward(L) {
    const r = { gold: 100 + 50 * L, gem: L % 5 === 0 ? 10 + L : L % 2 === 0 ? 5 : 0, seeds: {}, ferts: {}, potions: {} };
    const ks = Object.keys(SEED_LV).filter(k => SEED_LV[k] <= L), nk = Object.keys(SEED_LV).find(k => SEED_LV[k] === L);
    r.seeds[nk || ks[L % ks.length]] = nk ? 3 : 2;      // level yang membuka tanaman baru: bibitnya 3
    if (L === 4) r.ferts.soil = 3;
    else if (L % 3 === 0) r.ferts[L < 10 ? 'soil' : L < 20 ? 'chicken' : 'cow'] = 2;
    if (L % 5 === 0) r.potions[['grow', 'water', 'flower'][(L / 5 - 1) % 3]] = 1;
    return r;
  }
  // hadiah naik level: maksimal 4 jenis, dipilih acak, jumlah menyesuaikan level
  function lvUpShow(from, to) {
    const L = to, n = Math.min(3, Math.max(1, to - from)), rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
    const seedKs = Object.keys(SEED_LV).filter(k => SEED_LV[k] <= L), nk = Object.keys(SEED_LV).find(k => SEED_LV[k] > from && SEED_LV[k] <= to);
    const ferK = L < 10 ? 'soil' : L < 20 ? 'chicken' : 'cow', potK = pick(['grow', 'water', 'flower']);
    const pool = [
      () => ({ img: QV + 'hud/hd_coin.webp', n: rnd(80, 150) * L * n, name: 'Koin', give: q => { S.gold += q; } }),
      () => ({ img: QV + 'hud/hd_gem.webp', n: rnd(2, 4 + Math.floor(L / 3)) * n, name: 'Gem', give: q => { S.gem += q; } }),
      () => { const k = nk || pick(seedKs), sd = SEEDS.find(x => x.key === k); return { img: sd.img, n: rnd(2, 3 + Math.floor(L / 4)) * n, name: sd.name, give: q => { S.seeds[k] = (S.seeds[k] || 0) + q; } }; },
      () => { const f = FERTS.find(x => x.type === ferK); return { img: f.img, n: rnd(1, 2 + Math.floor(L / 5)) * n, name: f.name, give: q => { addTo(S.ferts, ferK, q); } }; },
      () => { const pt = POTIONS.find(x => x.key === potK); return { img: QV + pt.img + '.webp', n: rnd(1, 2) * n, name: pt.name, give: q => { addTo(S.potions, potK, q); } }; }
    ];
    const idx = pool.map((_, k) => k).sort(() => Math.random() - 0.5).slice(0, 4);
    const items = idx.map(k => { const o = pool[k](); o.give(o.n); return [o.img, o.n, o.name]; });
    const nw = Object.values(GATE).filter(f => f.lv && f.lv > from && f.lv <= to).map(f => f.n).concat(SEEDS.filter(x => x.active && seedLv(x.key) > from && seedLv(x.key) <= to).map(x => x.name.replace('Bibit ', '') + ' (baru)'));
    rwShow({ title: 'Naik Level!', ribbon: 'yellow', hero: 'crown', badge: to, sub: 'Level ' + to + (nw.length ? ' · Terbuka: <b>' + nw.join(', ') + '</b>' : ''), items });
  }
  onLevelUp = (from, to) => {
    Snd.sfx('harvest', 200);
    lvUpShow(from, to);
    applyGates(); render();
  };
  document.addEventListener('keydown', () => {});


  // ================= RUMAH: kunci tersembunyi di kotak -> buka gembok -> masuk =================
  const houseStep = () => S.unlHouse ? (S.houseIn ? 0 : 3) : S.lv < 10 ? 0 : S.houseKey ? 2 : 1;
  
  function updateHouse() {
    const st = houseStep(), pop = $('hpop'), bx = $('hotBox'); if (!pop) return;
    bx.style.display = st === 1 ? '' : 'none';
    pop.hidden = !st; pop.dataset.st = st;
    const ic = ['', KEYSVG, ASSET.kit_lock, ASSET.kit_signpost][st];
    const k = 'hp' + st; if (pop.dataset.k !== k) { pop.dataset.k = k; pop.innerHTML = '<img class="hb" src="' + ASSET.v2_rw_b_empty + '" alt=""><img class="hi" src="' + ic + '" alt="">'; }
  }
  $('hotBox').addEventListener('click', () => {
    if (S.houseKey) return; S.houseKey = true; saveGame(); Snd.sfx('harvest', 0);
    popup('<div class="lvkey">🔑</div><h3>Kunci Ditemukan!</h3><p>Sekarang ketuk gembok di pintu rumah untuk membukanya.</p>'); updateHouse();
  });
  $('hpop').addEventListener('click', () => { if (houseStep() === 1) $('hotBox').click(); else $('hotHouse').click(); });
  $('hotHouse').addEventListener('click', () => { if (S.unlHouse && !S.houseIn) { S.houseIn = true; saveGame(); updateHouse(); } });

  // ================= ALUR AWAL: buka gembok Inventori (setelah panen pertama) & Shop (setelah bibit habis) =================
  const seedsTotal = () => Object.values(S.seeds).reduce((a, b) => a + num(b), 0);
  
  function afterHarvest() {
    S.harvN = (S.harvN || 0) + 1;
    if (S.cleaned && !S.unlInv) setTimeout(() => unlockFeat('inv'), 900);
    else if (S.harvN >= 2 && !S.giftFirst) {   // panen kedua: hadiah main pertama
      S.giftFirst = true; dGive(FIRST_GIFT); saveGame(); render();
      setTimeout(() => rwShow({ title: 'Hadiah Pertama!', ribbon: 'yellow', sub: 'Selamat! Panen keduamu berhasil.', items: [[QV + 'hud/hd_coin.webp', FIRST_GIFT.gold, 'Koin'], [QV + 'hud/hd_gem.webp', FIRST_GIFT.gem, 'Gem'], [SEEDS.find(x => x.key === 'apel').img, FIRST_GIFT.seed, 'Bibit Apel']] }), 1200);
    }
  }
  const inPrep = () => PL.some(p => !p.planted && p.prep > 0);
  function seedCheck() { setTimeout(() => { if (S.unlInv && !S.unlShop && seedsTotal() === 0 && !inPrep()) unlockFeat('shop'); }, 1600); }   // cadangan: bibit habis & tidak sedang menanam
  function unlockFeat(k, why) {
    if (S[GATE[k].flag]) return; S[GATE[k].flag] = true; saveGame();
    const isInv = k === 'inv', isH = k === 'house', f = GATE[k], whyP = why === 'pupuk';
    let o = $('unl'); if (!o) { o = document.createElement('div'); o.id = 'unl'; screenEl.appendChild(o); }
    o.innerHTML = '<div class="unlbox"><div class="unlk"><img class="unl-lock" src="' + ASSET.kit_lock + '" alt=""><span class="unl-key">🔑</span></div>'
      + '<h3>' + f.n + ' Terbuka!</h3><p>' + (isInv ? 'Hasil panenmu kini tersimpan di Inventori, bersama 1 bibit apel baru. Yuk lihat!' : isH ? 'Kuncinya pas! Pintu rumah kini terbuka.' : whyP ? 'Pupuk gratismu sudah habis. Beli pupuk dengan koinmu di Shop!' : 'Bibitmu habis. Beli bibit baru dengan koin pertamamu!') + '</p>'
      + '<button class="ubtn" type="button">' + (isInv ? 'Lihat Inventori' : isH ? 'Masuk' : 'Ke Shop') + '</button></div>';
    o.hidden = false; o.className = ''; void o.offsetWidth; o.classList.add('play');
    Snd.sfx('harvest', 0); setTimeout(() => Snd.sfx('buy', 0), 1250);
    setTimeout(() => { const lk = o.querySelector('.unlk'); for (let i = 0; i < 12; i++) { const s = document.createElement('i'); s.textContent = '✨'; s.style.setProperty('--a', (i * 30) + 'deg'); lk.appendChild(s); } }, 1250);
    if (isInv) S.seeds.apel += 1;
    o.querySelector('.ubtn').onclick = () => { o.hidden = true; applyGates(); render(); if (isH) { $('hotHouse').click(); return; } const t = document.querySelector('[data-tab="' + (isInv ? 'Inventori' : 'Shop') + '"]'); t && t.click(); };
    applyGates(); render();
  }
  const GD = { tab: false, plot: -1, inv: false };
  function updateGuide() {
    const tg = $('rwtg'); if (tg) tg.style.display = S.unlInv ? '' : 'none';
    const unlOpen = $('unl') && !$('unl').hidden, invOpen = !!document.querySelector('#inv:not([hidden])');
    const needInv = S.unlInv && !S.invSeen && !unlOpen;
    const need = !S.cleaned || (S.unlInv && S.invSeen && !S.unlShop && seedsTotal() > 0 && !S.planted);
    const t = document.querySelector('.tab[data-tab="Rawat"]'); if (t) t.classList.toggle('guide', need && !screenEl.classList.contains('rawat'));
    const ti = document.querySelector('.tab[data-tab="Inventori"]'); if (ti) ti.classList.toggle('guide', needInv && !invOpen);
    GD.inv = needInv && !invOpen;
    // sorotan petak (tutorial tanam) hanya untuk penanaman pertama; penanaman berikutnya bebas
    const fi = OWN.findIndex(Boolean), pg = S.cleaned && fi >= 0 && screenEl.classList.contains('rawat') && !PL[fi].planted && !PL[fi].prep && seedsTotal() > 0 && !S.unlInv && $('seedpick').hidden;
    plotEls.forEach((el, i) => el.classList.toggle('pguide', !!pg && i === fi));
    GD.tab = need && !screenEl.classList.contains('rawat'); GD.plot = pg ? fi : -1;
  }
  setInterval(updateGuide, 800);


  // ================= STEK: rawat -> popup konfirmasi -> popup hasil -> Inventori; tanam di rumah kaca =================
  const CUT = { biasa: { name: 'Ranting Biasa', img: 'src/assets/images/garden/greenhouse/g_1.webp' }, bagus: { name: 'Ranting Berkualitas', img: 'src/assets/images/garden/greenhouse/g_2.webp' }, emas: { name: 'Bibit Emas', img: 'src/assets/images/garden/greenhouse/e_3.webp' } };
  const STEK_COST = 10;
  const stekRoll = () => Math.random() < 0.10 ? (Math.random() < 0.01 ? 'emas' : 'bagus') : 'biasa';   // 10% ranting berkualitas; 1% dari itu = bibit emas (0,1% total)
  const stkOvs = {};
  function stkOv(id, html, h) {
    let o = stkOvs[id];
    if (!o) {
      o = stkOvs[id] = document.createElement('div'); o.id = id; o.className = 'stk-ov'; o.hidden = true;
      o.addEventListener('click', e => { const b = e.target.closest('[data-stk]'); if (b) o._h(b.dataset.stk); else if (e.target === o) o.hidden = true; });
      screenEl.appendChild(o);
    }
    o._h = h; o.innerHTML = '<div class="stk-card">' + html + '</div>'; o.hidden = false; return o;
  }
  const stkHide = id => { if (stkOvs[id]) stkOvs[id].hidden = true; };
  function stekOpen() {
    const p = PL[sel]; if (!p || !p.planted) { toast('Pilih pohon yang sudah ditanam dulu'); return; }
    if (p.dead) { toast('Pohon sudah layu'); return; }
    if (p.grow < 30) { toast('Pohon masih terlalu kecil untuk distek'); return; }
    if (p.pruned) { toast('Pohon ini sudah distek. Hasil panen +' + pruneBonus()); return; }
    const idx = sel, img = plotEls[idx].querySelector('.pimg').src, ok = S.tapE >= STEK_COST;
    stkOv('stekPop', `
      <div class="stk-head"><img src="src/assets/images/tools/pruners.webp" alt=""><b>Stek</b></div>
      <div class="stk-top2"><div class="stk-tree"><img src="${img}" alt=""></div>
        <div><div class="stk-name">${CROPS[cropOf(p)].name}</div><div class="stk-ok">✔ Siap Stek</div></div></div>
      <div class="stk-sub">Peluang Hasil Stek</div>
      <div class="stk-odds">
        <div class="stk-od"><img src="src/assets/images/garden/greenhouse/g_1.webp" alt=""><b>90%</b></div>
        <div class="stk-od"><img src="src/assets/images/garden/greenhouse/g_2.webp" alt=""><b>10%</b></div>
        <div class="stk-od gold"><img src="src/assets/images/garden/greenhouse/e_3.webp" alt=""><b>1%</b></div>
      </div>
      <p class="stk-note">Bibit Emas 1% dari ranting berkualitas (0,1% per Stek).</p>
      <div class="stk-foot"><span class="stk-en">⚡ ${S.tapE}/${STEK_COST} energi</span>
        <button class="stk-go" data-stk="go" ${ok ? '' : 'disabled'}><img src="src/assets/images/tools/pruners.webp" alt=""><span>Stek</span></button></div>
      <button class="stk-x" data-stk="close" aria-label="Tutup">×</button>`,
      act => { if (act === 'close') return stkHide('stekPop'); if (act === 'go') stekDo(idx); });
  }
  function stekDo(idx) {
    const p = PL[idx]; stkHide('stekPop');
    if (!p.planted || p.dead || p.grow < 30 || p.pruned) return;
    if (S.tapE < STEK_COST) { toast('Energi kurang (' + S.tapE + '/' + STEK_COST + ')'); return; }
    const k = stekRoll();
    S.tapE -= STEK_COST; S.cut[k]++; p.pruned = 1; qadd('prune'); p.grow = Math.min(100, p.grow + 2); S.exp += 5;
    if (p === S) checkStage(true);
    popPlot(idx); Snd.sfx('grow', 200);
    stkOv('stekRes', `
      <div class="stk-head"><b>Hasil Stek!</b></div>
      <img class="stk-res-img${k === 'emas' ? ' glow' : ''}" src="${CUT[k].img}" alt="">
      <div class="stk-name">${CUT[k].name}</div>
      <p class="stk-note">${k === 'emas' ? 'Bibit emas langka! Nanti bisa ditanam di Pot.' : 'Masuk ke Inventori. Tanam di rumah kaca Stek.'}</p>
      <button class="stk-go" data-stk="ok"><span>Oke</span></button>`,
      act => { if (act === 'ok') stkHide('stekRes'); });
    if (k === 'emas') toast('Bibit Emas didapat!', 'star');
    levelCheck(); render();
  }
  // halaman rumah kaca: 6 slot tempat menanam ranting (pusat slot dalam satuan u, di atas dasar batu)
  const STK_POS = [[213, 746], [470, 746], [727, 746], [213, 1096], [470, 1096], [727, 1096]];
  function renderStek() {
    if (!S.cut) S.cut = { biasa: 0, bagus: 0, emas: 0 }; if (!S.stkSlots) S.stkSlots = [null, null, null, null, null, null];
    const box = $('stkSlots'); box.innerHTML = '';
    S.stkSlots.forEach((c, i) => {
      const b = document.createElement('button'); b.className = 'stk-slot' + (c ? ' full' : ''); b.dataset.i = i;
      b.style.left = 'calc(' + STK_POS[i][0] + ' * var(--u))'; b.style.top = 'calc(' + STK_POS[i][1] + ' * var(--u))';
      b.innerHTML = c ? `<img class="spot" src="${ASSET_PREFIX.pot + (S.potUse || 'clay') + '.webp'}" alt=""><img class="smound" src="src/assets/images/garden/soil/mound.webp" alt=""><img class="sp" src="${CUT[c.t].img}" alt=""><b>${CUT[c.t].name}</b>` : '<img class="plus" src="src/assets/images/garden/greenhouse/slot_plus.webp" alt="">';   // pakai pot default dari Shop
      box.appendChild(b);
    });
  }
  function stekPick(i) {
    const have = Object.keys(CUT).filter(k => S.cut[k] > 0);
    if (!have.length) { toast('Belum ada ranting. Stek dulu di Rawat'); return; }
    stkOv('stekPick', '<div class="stk-head"><b>Tanam di Rumah Kaca</b></div>' + have.map(k => `<button class="stk-pick" data-stk="${k}"><img src="${CUT[k].img}" alt=""><span>${CUT[k].name}</span><em>×${S.cut[k]}</em></button>`).join('') + '<button class="stk-x" data-stk="close" aria-label="Tutup">×</button>', act => {
      if (act === 'close') return stkHide('stekPick');
      S.cut[act]--; S.stkSlots[i] = { t: act }; stkHide('stekPick'); renderStek(); render(); toast(CUT[act].name + ' ditanam');
    });
  }
  $('stkSlots').addEventListener('click', e => {
    const b = e.target.closest('.stk-slot'); if (!b) return; const i = +b.dataset.i;
    if (S.stkSlots[i]) { toast(CUT[S.stkSlots[i].t].name + ' sedang ditanam'); return; }
    stekPick(i);
  });
  function openStek() { closeInv(); $('stek').hidden = false; renderStek(); }
  $('stekBack').addEventListener('click', () => { $('stek').hidden = true; });
  $('stkgo').addEventListener('click', openStek);

  // ================= TUTORIAL: sorotan gelap + kursor tangan =================
  (() => {
    const hole = document.createElement('div'), cur = document.createElement('img');
    hole.id = 'spot'; cur.id = 'spcur'; cur.src = ASSET.ui_cursor_hand; cur.alt = '';
    hole.hidden = cur.hidden = true; screenEl.appendChild(hole); screenEl.appendChild(cur);
    const vis = id => { const e = $(id); return e && !e.hidden && e.style.display !== 'none'; };
    function target() {
      if (vis('lvpop') || vis('unl')) return null;
      if (document.querySelector('#kitchen:not([hidden])')) return null;
      const rawat = screenEl.classList.contains('rawat');
      if (!S.cleaned) {
        if (!rawat) return [document.querySelector('.tab[data-tab="Rawat"]'), 14];
        const h = [...document.querySelectorAll('#rwdirty .hmr')].find(b => !b.hidden && !b.classList.contains('hit'));
        return h ? [h, 10] : null;
      }
      if (GD.inv) return [document.querySelector('.tab[data-tab="Inventori"]'), 14];
      if (GD.tab) return [document.querySelector('.tab[data-tab="Rawat"]'), 14];
      if (rawat && GD.plot >= 0) return [plotEls[GD.plot].querySelector('.glow'), 8];
      // tanaman sudah ditanam & sedang tumbuh: arahkan ke percepatan pakai gem (sekali saja)
      if (rawat && sel >= 0 && !S.spdSeen && !$('ispeed').hidden && +$('ispeed').dataset.c <= S.gem) return [$('ispeed'), 8];
      if (!rawat && !screenEl.classList.contains('peta')) {
        const st = houseStep();
        if (st === 1 && $('hotBox').style.display !== 'none') return [$('hotBox'), 6];
        if (st >= 2 && !$('hpop').hidden) return [$('hpop'), 10];
      }
      return null;
    }
    function tick() {
      let t = null; try { t = target(); } catch (e) {}
      if (!t || !t[0]) { hole.hidden = cur.hidden = true; return; }
      const r = t[0].getBoundingClientRect(), sr = screenEl.getBoundingClientRect(), pd = t[1];
      if (!r.width || !r.height) { hole.hidden = cur.hidden = true; return; }
      hole.hidden = cur.hidden = false;
      const w = Math.max(r.width + pd * 2, 54), h = Math.max(r.height + pd * 2, 54), cx = r.left + r.width / 2 - sr.left, cy = r.top + r.height / 2 - sr.top;
      Object.assign(hole.style, { left: cx - w / 2 + 'px', top: cy - h / 2 + 'px', width: w + 'px', height: h + 'px' });
      const cw = Math.max(54, sr.width * .17); cur.style.width = cw + 'px';
      cur.style.left = (cx - cw * .42) + 'px'; cur.style.top = (cy - cw * .02) + 'px';
    }
    setInterval(tick, 90); tick();
  })();

  // ================= RAWAT: perbaiki kebun dengan 3 tombol palu (kincir, bangunan, ladang) =================
  (() => {
    const box = $('rwdirty'), cv = box.querySelector('canvas'), hint = $('rwhint'), ctx = cv.getContext('2d', { willReadFrequently: true });
    const W = 384, H = Math.round(W * 1670 / 941), K = W / 941;
    cv.width = W; cv.height = H;
    const img = new Image(); img.src = ASSET.rawat_dirty;
    const SP = { mill: [610, 150, 130, 150], house: [800, 330, 210, 210], field: [470, 860, 520, 560] };   // pusat x,y dan radius (satuan u)
    const fixed = {}; let ready = false, done = false;
    const inRawat = () => screenEl.classList.contains('rawat');
    const nFixed = () => Object.keys(fixed).length;
    function draw() { ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(img, 0, 0, W, H); Object.keys(fixed).forEach(k => reveal(k, 0)); }
    function setHint() { hint.textContent = 'Ketuk palu untuk memperbaiki! (' + nFixed() + '/3)'; }
    function sync() {
      const need = !S.cleaned && !done;
      box.hidden = !need; hint.hidden = !(need && inRawat()); setHint();
      box.querySelectorAll('.hmr').forEach(b => { b.hidden = !!fixed[b.dataset.k]; });
    }
    function reveal(k, ms) {   // hapus area kotor berbentuk elips yang membesar dengan tepi lembut
      const [cx, cy, rx, ry] = SP[k], t0 = performance.now();
      const step = t => {
        const p = ms ? Math.min(1, (t - t0) / ms) : 1, r = p * 1.2;
        ctx.save(); ctx.globalCompositeOperation = 'destination-out'; ctx.translate(cx * K, cy * K); ctx.scale(rx * K, ry * K);
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, '#000'); g.addColorStop(.72, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(-2, -2, 4, 4); ctx.restore();
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    function puffs(x, y) {   // sinematik ngebul
      for (let i = 0; i < 9; i++) {
        const d = document.createElement('i'); d.className = 'puff'; const s = 110 + Math.random() * 120;
        d.style.cssText = `left:calc(${x + (Math.random() - .5) * 150}*var(--u));top:calc(${y + (Math.random() - .5) * 110}*var(--u));width:calc(${s}*var(--u));height:calc(${s}*var(--u));animation-delay:${i * 70}ms`;
        box.appendChild(d); setTimeout(() => d.remove(), 1800);
      }
    }
    function finish() {
      done = true; S.cleaned = true; box.classList.add('fade'); hint.hidden = true;
      setTimeout(() => { box.hidden = true; box.classList.remove('fade'); }, 900);
      Snd.sfx('grow', 0); S.gold += 50; S.exp += 20; levelCheck(); toast('Kebun pulih! +50 Gold'); render(); saveGame();
    }
    box.querySelectorAll('.hmr').forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); const k = b.dataset.k; if (!ready || done || fixed[k]) return;
      fixed[k] = true; b.classList.add('hit'); Snd.sfx('dig', 0); setTimeout(() => Snd.sfx('dig', 0), 260);
      const [cx, cy] = SP[k]; puffs(k === "house" ? 700 : cx, k === "house" ? 470 : cy); box.classList.add('shake'); setTimeout(() => box.classList.remove('shake'), 500);
      setTimeout(() => { reveal(k, 900); b.hidden = true; setHint(); }, 450);
      if (nFixed() === 3) setTimeout(finish, 1700);
    }));
    img.onload = () => { ready = true; draw(); sync(); };
    new MutationObserver(sync).observe(screenEl, { attributes: true, attributeFilter: ['class'] });
    window.__cleanNow = finish; window.__lf = { S, levelCheck, unlockFeat, afterHarvest, seedCheck };
    sync();
    if (!S.cleaned) setTimeout(() => { if (!S.cleaned && !inRawat()) toast('Ketuk Rawat untuk mulai berkebun!', 'star'); }, 1500);
  })();
  Snd.bgm('garden'); Snd.amb(Wx.info.amb);
  updateDeco();
  applyPot();
  applyGates();
  render();

  // rute awal & tombol Back/Forward browser
  history.replaceState({ tab: routeTab() }, '', '#/' + ROUTE[routeTab()]);
  if (routeTab() !== 'Home') showTab(routeTab(), true);
  window.addEventListener('popstate', () => {
    if (location.hash === '#/profil') { Prof.open(true); return; }
    Prof.close(true);
    ['kovDetail', 'kovConfirm'].forEach(id => showK(id, false)); showTab(routeTab(), true);
  });
  if (location.hash === '#/profil') Prof.open(true);
  $('profbtn').addEventListener('click', () => Prof.open());
