import { addFruit, fridgeN, fruitStat, moveFruit, rotCheck, sellFruit, sellQuote } from './services/fruits.js';
import { canPay, pay } from './services/shop.js';
import { initShop, openShop, closeShop, renderShop, bindShopGrid } from './views/shop.js';
import { initMap } from './views/map.js';
import { qadd } from './services/progress.js';
import { ALLW, wState } from './stores/state.js';
import { SAVE_VERSION, freshPlayerFields, migrateState } from './stores/save.js';
import { potFor, setPotImages } from './services/pot.js';
import { careMultOf, growMultOf, growRateOf, needFertOf } from './services/garden.js';
import { earnValue, homeYield, plotHarvest, xpValue } from './services/harvest.js';
import { canDig, canSeed, canWaterPlant, fertBlock, fertPatch, harvestResetFields, hasSeed, plantFields, seedPickPatch, startPrepFields } from './services/planting.js';
import { $ } from './utils/dom.js';
import { growAfterTap, regenTap, spendTap, tapGainOf } from './services/tap.js';
import { actionOffs, plotBubble, popPlacement, statusTextOf } from './services/plot-view.js';
import { dailyBase, dailyClaimed, dailyFocus, dailyPage, dailyRewardFor, dailyStreak } from './services/daily.js';
import { bonusReady, claimableCount, questCount, questState, questVal } from './services/quest.js';
import { achCatDone, achCatTotal, achGoal, achState } from './services/achievement.js';
import { fertPickHtml, ownFerts, ownSeeds, potGridHtml, seedPickHtml } from './views/rawat-picks.js';
import { applyPotion } from './services/potion.js';
import { mountCurrency, mountHudTop, mountNav, mountScreens, mountShell, mountTarget, mountToast, mountTap } from './app/mount.jsx';
import { setIfChanged } from './app/ui.js';
import { FX, HAND_F, handFrames, initGardenFx, playTool, pourAt } from './views/garden-fx.js';
import { toast } from './components/common/toast.js';
import { equipTool, toolActive, toolsOnCount, unequipTool } from './services/tools.js';
import { openScreen } from './app/ui.js';
import { initRack, openRack } from './views/rack.js';
import { initInv } from './views/inventory.js';
import { initBuy } from './views/buy.js';
import "./components/common/modal.js";
import { Snd } from "./components/audio/audio.js";
import { Wx } from "./components/weather/weather.js";
import { Prof } from "./components/profile/profile.js";
import { ASSET, ASSET_DIR, ASSET_PREFIX } from './constants/assets.js';
import { ACAT, ACAT_GIFT, ACHEST, ACI, AS, ASTG, AUTO, BTN, BUB, BUY_TABS, CARE_ON, CHECK, CK, CP, CROPS, CUT, CX, DAYS, DECOR_IDS, DECOR_T, DEX, DI, DIT, DKEY, DMILE, DRAIN, DUNIA, EMPTY_TX, FEAT, FERTS, FERT_MS, FERT_MULT, FIRST_GIFT, FR, FRESH_MS, FROW, FRUITS, FR_CAP, FR_X, GATE, GIFTS, HOME_AS, HOME_MAP, HOME_W, INGR, INV_PER, IV, KEYSVG, KIT, PACKS, PK, PLK, POTIONS, POTS, PREP, QBONUS, QHEAD, QI, QIC, QR, QRN, QV, RAK, RAK_PER, RAK_X, RAK_Y, RAR, ROM, ROT_MS, ROUTE, ROWY, SEEDS, SEEDS2, SEED_LV, SELL_TABS, SH, SHIC, SH_PAGE, SI, SKEY, SKIP, SOIL_ADD, SOIL_CD, SOIL_DRAIN, SOIL_M, SP, SPECIAL_F, STAGES, TAB_OF, TAP, TAP_MAX, TAP_REGEN, TOOLS, TOOL_SLOTS, V2, WATER, WATER_M, WILT_PRICE, WORLDS, aktifChip, hadSave, mk2 } from './constants/data.js';
import { plotEls, ALAT_ID, IVIEW_F, aRewardHtml, addTo, bAge, bump, byId, cropOf, dItemsOf, dMile, dText, dayNo, fmt, fmtLeft, giveText, hms, invHint, invPlot, invSrc, invStack, maxFor, mmss, needWater, now, num, ownCount, pc, plkLabel, popPlot, prepping, priceHtml, raining, rakStyle, routeTab, rpFmt, rwHtml, seedBdg, seedLv, setSrc, shopList, spFor, spSrc, spr, stageOf, tier, timeLabel, wetGain } from './utils/helpers.js';
import { PL, QS, S, mk } from './stores/state.js';

  
  const screenEl = $('screen');
  initGardenFx({ S, screenEl, plotEls, render });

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
  
  
  
  function giveTool(id) { S.toolsOwned[id] = true; if (!DECOR_T.includes(id)) equipTool(id); }
  const toolFx = k => TOOLS.reduce((a, t) => a + (toolActive(t.id) && t.fx[k] || 0), 0);
  const pruneBonus = () => 3 + toolFx('prune');
  const yieldOf = () => 8 + toolFx('yield');
  const potFx = k => (POT.fx && POT.fx[k]) || 0;   // efek pot yang dipakai (lihat POTS)
  const tapMax = () => TAP_MAX + potFx('tap');
  const earnOf = (n, per) => earnValue(n, per, 1 + toolFx('earn') + potFx('earn'));
  const xpOf = n => xpValue(n, 1 + toolFx('xp') + potFx('xp'));
  const tapRegen = () => Math.round(TAP_REGEN * (1 - potFx('regen'))) - toolFx('tap');
  const tapOpts = () => ({ max: tapMax(), regen: tapRegen(), now: now() });
  const canTap = st => st.tapE > 0;
  const drainMult = () => Math.max(.2, 1 - toolFx('drain')) * Wx.drain();
  
     // tambah stok; kunci yang belum ada di save lama tidak jadi NaN (stok beli tidak hilang)
  Object.defineProperty(S, 'fertStock', { get() { return Object.values(S.ferts).reduce((a, b) => a + num(b), 0); } });
  
              // hujan/badai: tanaman disiram otomatis
  
  
  
  let POT = { water: 1, soil: 1, fert: 1 };
  const fertOn = () => now() < S.fertEnd;
  const waterLv = () => tier(S.moist), soilLv = () => tier(S.soil);
  const careMult = () => WATER_M[waterLv()] * SOIL_M[soilLv()];            // pengaruh tap
  const growMult = () => growMultOf({ care: careMult(), bonus: 1 + toolFx('grow') + potFx('grow'), fertActive: fertOn(), fertMult: S.fertMult, defaultFert: FERT_MULT });          // pengaruh tumbuh sendiri

  
  // Gelembung perawatan: air muncul setiap ganti tahap (atau saat tanah layu), pupuk cukup sekali lagi saat pohon sudah besar
     // air sekali per tahap tumbuh
  const needFert = p => needFertOf(p, { now: now(), fertStock: S.fertStock });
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
    $('hit').style.pointerEvents = S.planted ? '' : 'none';   // Home kosong: area tap tidak aktif
    const t = now(), wl = waterLv(), sl = soilLv();
    checkView();
    setIfChanged('gold', S.gold); setIfChanged('gem', S.gem); setIfChanged('lv', S.lv); setIfChanged('exp', S.exp); setIfChanged('max', S.max);
    

    // tap energi
    setIfChanged('tapE', S.tapE); setIfChanged('tapMaxV', tapMax());
    setIfChanged('tapNextTx', S.tapE < tapMax() ? '+1 dalam ' + Math.ceil(Math.max(0, S.tapNext - t) / 1000) + 'd' : 'Penuh');

    // pohon & papan
    treeEls.forEach(e => { e.classList.toggle('dry', wl === 'dry'); e.classList.toggle('wilt', wl === 'wilt'); e.classList.toggle('fert', fertOn()); e.classList.toggle('ripe', !!S.planted && S.grow >= 100); });
    const mins = Math.ceil((100 - S.grow) / (AUTO * growMult() * 60));
    setIfChanged('tgTime', S.grow >= 100 ? 'Panen!' : (mins >= 60 ? Math.floor(mins / 60) + 'j ' : '') + (mins % 60) + 'm');
    setIfChanged('collected', S.collected); setIfChanged('goal', S.goal); $('cnum').textContent = S.collected + '/' + S.goal;
    $('klaim').classList.toggle('off', S.collected < S.goal);
    $('ckclip').style.width = 'calc(' + Math.max(3, Math.min(100, S.collected / S.goal * 100)) + ' * (202 * var(--u)) / 100)';
    renderPlots();
  }

  // ================= UTIL =================
  
  
  const seenTool = {};
  window.toastMsg = m => toast(m);
  window.Game = { S, QS, TOOLS, fmt, streak: () => dStreak(), homeRoute: () => '#/' + ROUTE.Home };
  // Aturan toast: pesan sama tidak diulang < 4 dtk; petunjuk ('info') maksimal 1 per 3 dtk; error/sukses/bintang selalu tampil.
   
  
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


  // ================= PANEN =================
  function harvest(x, y) {
    const n = homeYield(FRUITS[stage], toolFx('yield'), S.pruned, pruneBonus()), earn = earnOf(n); S.pruned = 0;
    S.collected = Math.min(S.goal, S.collected + n); S.gold += earn; S.exp += xpOf(n); S.dex.apple = 1; addFruit('apple', n); qadd('harvest', n); afterHarvest();
    floatText('+' + earn + ' Gold', 'gold', x - 30, y - 40);
    S.grow = 0; stage = 0; S.planted = false; S.prep = 0; Snd.sfx('harvest', 200);
    bump($('curGold'));
  }

  // ================= TAP-TAP (dibatasi, isi ulang oleh timer) =================
  $('hit').addEventListener('click', e => {
    if (!S.planted) { toast('Petak Home kosong. Tanam bibit di tab Rawat'); return; }
    if (S.grow >= 100) { harvest(e.clientX, e.clientY); levelCheck(); render(); return; }
    if (!canTap(S)) { toast('Tap habis! +1 dalam ' + Math.ceil(Math.max(0, S.tapNext - now()) / 1000) + ' detik'); bump($('tapchip')); return; }
    spendTap(S, tapOpts()); qadd('tap');
    const gain = tapGainOf(careMult(), TAP);
    S.grow = growAfterTap(S.grow, gain); S.exp += 2;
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
    regenTap(S, { ...tapOpts(), now: t });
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
  S.potsOwned = { clay: true }; S.potUse = 'clay'; 
  const potImg = potEls;
  function applyPot() {
    POT = potFor(S.potUse, POTS, CARE_ON);
    setPotImages(potImg, POT);
    if (S.tapE > tapMax()) S.tapE = tapMax();                                   // pot lebih kecil: potong tap berlebih
    if (S.tapE < tapMax() && !S.tapNext) S.tapNext = now() + tapRegen();        // pot lebih besar: mulai isi ulang
  }
  // Tab Paket: beli Gold (bayar Gem), beli Gem (uang asli, DEMO: belum ada payment gateway) dan paket bundel
  
  
  S.packBought = {};
  
  
  
  

  
  PACKS.push(FEAT);
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  
  initShop();


  // ================= INVENTORI =================
  
  // hadiah & kantong (angka contoh): paket hadiah, kantong Gold/Gem
  
  S.gifts = { gDaily: 1, gQuest: 2, gPetani: 1, gSpec: 1 };
  // hasil panen masuk Inventori sebagai batch bertanggal; buah membusuk seiring waktu
     // di tas: segar 30 mnt, layu sampai 60 mnt (harga 60%), lalu busuk & hilang
     // di kulkas: umur bertambah 6x lebih lambat (segar 3 jam, busuk 6 jam), muat 30 buah
  S.fruitB = [];
     // umur buah (ms setara di tas)
  
  
  
  
  
  
  
  
  const inv = initInv({
    render: (...a) => render(...a), rwShow: (...a) => rwShow(...a), applyPot: (...a) => applyPot(...a),
    openStek: (...a) => openStek(...a), showTab: (...a) => showTab(...a), doFert: (...a) => doFert(...a), usePotion: (...a) => usePotion(...a),
  });
  setInterval(() => { rotCheck(); if (!$('inv').hidden && inv.view === 'fridge' && $('invDetail').hidden && $('invConfirm').hidden) inv.renderInv(); }, 5000);
  
  
  
  
  
  
      // Rak Alat: 6 kotak per halaman
  
  // posisi kotak rak pada gambar rak_alat_bg (1438x2576): pusat kolom & lantai tiap baris
  
  
  
  
  
  
  
  
  
  
  // item yang butuh petak (dijalankan lewat game di Rawat); sisanya langsung
  
  
  
  
  
  
  // daftar item [gambar, jumlah, nama] dari objek give (gold/gem/ferts/potions) untuk layar hadiah
  
  
  
  
  
  
  
  
  
  
  
  
  
  // ================= LAYAR KULKAS: tap kulkas di ruang Inventori -> zoom -> layar kulkas sendiri (pakai penyimpanan kulkas yang sama) =================
  
     // posisi dasar tiap rak (% tinggi gambar)
  
  
  
  
  
  // ---- Dapur: tap rumah di Home -> layar dapur penuh tanpa HUD, hanya tombol Kembali ----
  const openKitchen = () => { $('kitchen').hidden = false; Snd.sfx && Snd.sfx('buy', 120); };
  const closeKitchen = () => { $('kitchen').hidden = true; $('stove').hidden = true; };
  $('hotStove').addEventListener('click', () => { $('stove').hidden = false; });   // tap kompor -> tampilan dekat kompor
  $('sBack').addEventListener('click', () => { $('stove').hidden = true; });
  $('hotHouse').addEventListener('click', openKitchen);
  $('kBack').addEventListener('click', closeKitchen);
  $('hotFridge').addEventListener('click', () => openScreen('fridge'));
  // ================= RAK ALAT: layar sendiri, 6 slot equipment (terhubung ke Rawat). Tap slot -> pilih alat yang dipakai =================
     // kiri/lebar dan atas/tinggi tiap lubang rak (% gambar)
     // rackPick: null = tertutup, nomor slot, atau -1 = Gudang Alat (laci)
  
  
  
  
  
  $('hotCab').addEventListener('click', () => openRack('inv'));
  initRack({ onBack: () => inv.openInv(), onChange: render });
  
  
  
  
  

  
  
  
  
  
  
  
  
  
  const buy = initBuy({
    applyPot: (...a) => applyPot(...a),
    checkStage: (...a) => checkStage(...a),
    floatText: (...a) => floatText(...a),
    giveTool: (...a) => giveTool(...a),
    inv,
    render: (...a) => render(...a),
    rwShow: (...a) => rwShow(...a),
    updateDeco: (...a) => updateDeco(...a),
  });
  bindShopGrid({
    buy, toast,
    usePot: id => { S.potUse = id; applyPot(); return POT.name; },
    lists: [[FERTS, 'fert'], [POTS, 'pot'], [POTIONS, 'potion'], [INGR, 'ingr'], [SEEDS, 'seed'], [TOOLS, 'tool'], [PACKS, 'pack']],
  });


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

  const qVal = q => questVal(q.goal, q.fn ? q.fn() : QS[q.st]);
  const qState = q => questState(!!S.qDone[q.id], qVal(q), q.goal);
  const qCount = k => questCount(QUESTS[k].map(q => q.id), S.qDone);
  const qBonusReady = k => bonusReady(k, QUESTS[k].map(q => q.id), S.qDone, S.qBonus);
  const qClaimable = k => claimableCount(QUESTS[k].map(qState), qBonusReady(k));
  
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
  const aGoal = c => achGoal(c.g, aSt(c));
  const aVal = c => Math.min(aGoal(c), c.fn ? c.fn() : QS[c.st]);
  const aState = c => achState(aSt(c), aVal(c), aGoal(c));
  const aClaimable = k => ACH[k].filter(c => aState(c) === 'claim').length;
  const aCatTot = k => achCatTotal(ACH[k].length), aCatDone = k => achCatDone(ACH[k].map(c => aSt(c)));
  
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
  const dClaimed = () => dailyClaimed(D, dayNo());
  const dStreak = () => dailyStreak(D, dayNo());      // bolong sehari = mulai lagi dari Hari 1
  const dFocus = () => dailyFocus(D, dayNo());
  const dReward = day => dailyRewardFor(day, { days: DAYS, canOwned: !!S.toolsOwned.can, streak: dStreak() });   // penyiram sudah punya -> Gold
  
  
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
    const base = dailyBase(focus), page = dailyPage(focus);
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
    $('drClaim').disabled = false; $('drClaim').textContent = done ? 'Sudah Diklaim' : 'Klaim';
    $('drClose').hidden = done;   // sudah diklaim: X disembunyikan, tombol 'Sudah Diklaim' menutup modal
    dShown = dayNo() + '|' + D.last;
  }
  
  function dDetail(r, note) {
    const ks = Object.keys(r);
    rwShow({ title: 'Detail Hadiah', sub: note || (ks.length === 1 ? DIT[ks[0]].d : ''), items: dItemsOf(r), btn: 'OK' });
  }
  // klaim langsung (tanpa konfirmasi), lalu tampilkan hadiah di modal
  function dClaim() {
    if (dClaimed()) { closeDaily(); return; }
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
  const tutorDone = () => !!(S.cleaned && S.unlInv && S.unlShop);   // tutorial: bersih-bersih, panen, lalu Shop terbuka
  function dAutoOpen() { if (!tutorDone() || dClaimed() || dAutoDay === dayNo()) return; dAutoDay = dayNo(); openDaily(); }
  setTimeout(dAutoOpen, 900);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) dAutoOpen(); });
  function openDaily() { closeShop(); inv.closeInv(); $('koleksi').hidden = true; $('quest').hidden = true; $('dreward').hidden = false; renderDaily(); }
  function closeDaily() { $('dreward').hidden = true; }
  $('daily').addEventListener('click', openDaily);
  $('drClose').addEventListener('click', closeDaily);
  $('drClaim').addEventListener('click', dClaim);
  $('drGrid').addEventListener('click', e => { const b = e.target.closest('[data-day]'); if (b) dDetail(dReward(+b.dataset.day)); });
  $('drMiles').addEventListener('click', e => { const b = e.target.closest('[data-mile]'); if (b) dDetail(dMile(+b.dataset.mile), 'Bonus ' + b.dataset.mile + ' hari berturut-turut'); });

  function showTab(name, fromRoute) {
    Prof.close(true);
    if (!fromRoute && location.hash !== '#/' + ROUTE[name]) history.pushState({ tab: name }, '', '#/' + ROUTE[name]);
    $('koleksi').hidden = true; $('quest').hidden = true; $('kitchen').hidden = true; $('stove').hidden = true; $('stek').hidden = true; $('stkgo').hidden = name !== 'Rawat'; $('stek-lobby').hidden = true; $('stek-pot').hidden = true; inv.closeInv(); closeDaily();
    setIfChanged('tab', name);
    screenEl.classList.toggle('rawat', name === 'Rawat'); screenEl.classList.toggle('peta', name === 'Peta'); screenEl.classList.toggle('home', name === 'Home'); $('seedpick').hidden = true; $('potpick').hidden = true; $('fertpick').hidden = true; if (name === 'Rawat') renderPlots();
    if (name === 'Peta') qadd('peta');
    Snd.bgm('garden'); Snd.ambient(name === 'Home' || name === 'Rawat'); Wx.close();
    if (name === 'Shop') { openShop(); return; }
    closeShop();
    if (name === 'Inventori') { if (S.unlInv && !S.invSeen) { S.invSeen = true; saveGame(); } inv.openInv(); return; }
  }
  // pasang komponen React sebelum kode lama memasang event pada elemennya (initMap, dst.)
  mountNav(name => showTab(name)); mountShell(); mountScreens(); mountCurrency(); mountHudTop(); mountTarget(); mountToast(); mountTap();

  initMap({ render, showTab, onBiomeOpen });
  // ================= RAWAT: 6 petak =================
  
  Object.assign(S, { planted: true, pruned: 0, dead: false, dry: 0, prep: 0, nextFert: now() + 45000 });
  
  while (PL.length < 12) PL.push(mk(0, 0, false));   // 12 slot (3 kolom x 4 baris)
  let sel = -1;   // -1 = tidak ada petak dipilih (panel pohon tersembunyi)
     // tengah tiap sel tanah di background
     // sprite baru: '@nama' = folder apple_stages
  
  // Tanaman biome Grassland (aset: src/assets/images/crops/). Biome lain belum dibuka.
  
  
  
  
  
  
  
  
  const pCare = p => careMultOf(p.moist, p === S ? SOIL_M[soilLv()] : 1, WATER_M, tier);
  const pRate = p => growRateOf({ auto: AUTO, lv: S.lv, spd: CROPS[cropOf(p)].spd, weather: Wx.grow(), care: pCare(p), bonus: 1 + toolFx('grow') + potFx('grow'), fertActive: now() < p.fertEnd, fertMult: p.fertMult, defaultFert: FERT_MULT });          // % tumbuh per detik
  
  

  // 12 petak: 3 gratis, 3 dibeli (Gold), 6 terkunci (level / area peta tertentu)
  // Petak: 1 gratis (petak utama), petak 2-6 berbayar, petak 7-12 terbuka setelah melewati biome di peta
  
  const OWN = PL.map((_, i) => !PLK[i] || !!PLK[i].own);
  const plkOk = i => { const c = PLK[i]; return !c || (c.k === 'lv' ? S.lv >= c.lv : c.k === 'area' ? wState[c.area].open : true); };
  
  const plotsEl = $('plots'), plotStg = [];
  PL.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'plot r' + (Math.floor(i / 3) + 1); el.dataset.i = i; el.style.left = 'calc(' + (CX[i] - 118) + ' * var(--u))';
    el.innerHTML = '<div class="glow"></div><img class="ppot b" alt=""><img class="pimg" alt=""><img class="ppot f" alt=""><div class="bub"><img class="bb" alt=""><img class="bi" alt=""></div><div class="pdirt"></div><img class="pseed" src="' + ASSET_DIR.seeds + 'apple.webp" alt=""><div class="ptime"></div>' +
      '<div class="pbar"><div class="tr"></div><div class="pfc"></div></div>' +
      '<img class="pplus" src="' + V2 + 'garden/rw_plus.webp" alt="Tanam"><div class="plk"><img src="' + ASSET.ui_btn_lock + '" alt=""><b></b></div>';
    plotsEl.appendChild(el); plotEls.push(el);
    el.addEventListener('click', e => onPlot(i, e));
  });

  
  
  
  
  const statusOf = p => statusTextOf(p, { prepHint: prepping(p) ? PREP[p.prep].h : null, now: now(), raining: raining(), needWater: needWater(p), needFert: needFert(p) });
     // tengah tiap baris petak (u)
  const sheetOpen = () => !$('seedpick').hidden || !$('fertpick').hidden;
  function updatePop(showInfo) {   // popover alat melayang tepat di bawah petak terpilih
    const pop = $('tpop');
    if (!showInfo || sheetOpen()) { pop.hidden = true; return; }
    const pl = popPlacement(CX[sel], ROWY[Math.floor(sel / 3)]);
    pop.style.left = 'calc(' + pl.left + ' * var(--u))'; pop.style.top = 'calc(' + pl.top + ' * var(--u))';
    pop.style.setProperty('--ax', 'calc(' + pl.ax + ' * var(--u))'); pop.hidden = false;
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
      const b = plotBubble(p, { pr: prepping(p), prepBubble: prepping(p) ? PREP[p.prep].b : null, needWater: needWater(p), needFert: needFert(p) });
      if (raining() && p.planted) p.wStage = stageOf(p.grow);
      bub.hidden = !b;
      if (b) { setSrc(bub.querySelector('.bb'), V2 + BUB[b][0] + '.webp'); const bi = bub.querySelector('.bi'); bi.hidden = !BUB[b][1]; if (BUB[b][1]) setSrc(bi, BUB[b][1] === 'garden/rw_i_shovel' ? ASSET.soil_shovel : V2 + BUB[b][1] + '.webp'); }
      { const ps = el.querySelector('.pseed'); const sd = ASSET_DIR.seeds + cropOf(p) + '.webp'; if (ps && ps.getAttribute('src') !== sd) ps.src = sd; }
      el.querySelector('.ptime').textContent = p.dead ? 'Layu' : p.grow >= 100 ? 'Siap!' : hms((100 - p.grow) / pRate(p));
      el.querySelector('.pfc').style.width = 'calc((100% - 6 * var(--u)) * ' + Math.max(6, Math.min(100, p.grow)) / 100 + ')';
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
    const offs = actionOffs(p, { pr, on, needWater: needWater(p), fertStock: S.fertStock, now: now() });
    $('bSekop').classList.toggle('off', offs.sekop);
    { const si = $('bSekop').querySelector('img'); if (!S.busy && !si.src.endsWith('hand_1.webp')) si.src = HAND_F[0]; }
    $('bBibit').classList.toggle('off', offs.bibit);
    $('bSiram').classList.toggle('off', offs.siram);
    $('bPupuk').classList.toggle('off', offs.pupuk);
    $('bPangkas').classList.toggle('off', offs.pangkas);
    $('bdgR').textContent = potTotal(); $('bdgR').hidden = potTotal() <= 0;
    ['bSekop', 'bBibit', 'bPupuk', 'bSiram'].forEach(id => $(id).classList.toggle('hint', id === hb));
    $('bdgP').textContent = S.fertStock; $('bdgP').hidden = S.fertStock <= 0;
  }

  
  
  function harvestAt(i, x, y) {
    const p = PL[i];
    if (p === S) harvest(x, y);
    else {
      const ck = cropOf(p), cd = DEX.find(f => f.id === ck);
      const { n, earn, xp } = plotHarvest({ yieldBase: yieldOf(), cropYield: CROPS[ck].yield, pruned: p.pruned, pruneBonus: pruneBonus(), fertYield: p.fertYield, sell: cd.sell, earnMult: 1 + toolFx('earn') + potFx('earn'), xpMult: 1 + toolFx('xp') + potFx('xp') });
      S.gold += earn; S.exp += xp; S.dex[ck] = 1; addFruit(ck, n); qadd('harvest', n); if (ck === 'apple') S.collected = Math.min(S.goal, S.collected + n);
      floatText('+' + earn + ' Gold', 'gold', x - 30, y - 40); Object.assign(p, harvestResetFields()); Snd.sfx('harvest', 200);
      bump($('curGold'));
    }
    levelCheck(); render();
  }
  function tapPlot(i, e) {
    const p = PL[i];
    if (!canTap(S)) { toast('Tap habis! +1 dalam ' + Math.ceil(Math.max(0, S.tapNext - now()) / 1000) + ' detik'); bump($('tapchip')); return; }
    spendTap(S, tapOpts()); qadd('tap');
    const gain = tapGainOf(pCare(p), TAP);
    p.grow = growAfterTap(p.grow, gain); S.exp += 2;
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
      if (p.prep === 0) { Object.assign(p, startPrepFields()); renderPlots(); return; }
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
    $('spGrid').innerHTML = seedPickHtml({ own: ownSeeds(SEEDS2, S.seeds), seeds: S.seeds, isHome: PL[pickIdx] === S, unlShop: S.unlShop, badge: seedBdg });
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
    if (!hasSeed(S.seeds, it.key)) { toast('Bibit habis. Beli di Shop'); renderPick(); return; }
    S.seeds[it.key]--; seedCheck();
    Object.assign(PL[pickIdx], seedPickPatch(it.crop));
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
  const stepMsg = p => toast(PREP[p.prep].t + ': ' + PREP[p.prep].h);
  $('bSekop').addEventListener('click', () => {
    if (S.busy) return; const p = PL[sel], i = sel;
    if (!p) { toast('Pilih petak dulu'); return; }
    if (p.planted) { toast('Sekop dipakai saat menanam bibit baru'); return; }
    if (!p.prep) { toast('Tap + untuk mulai menanam'); return; }
    if (!canDig(p.prep)) { stepMsg(p); return; }
    pourAt(i, 'dig');
    const hit = toolActive('trowel') ? 1400 : 2900;   // sekop: gali cepat; tangan: lambat
    playTool('dig', () => { dirtFx(i); p.prep++; if (p.prep <= 5) floatText(['', '', '', 'Tanah ditimbun', 'Tanah rata'][p.prep - 1] || 'Tergali', 'soil', ...pc(i)); render(); }, hit, toolActive('trowel') ? null : handFrames(p.prep));
  });
  $('bBibit').addEventListener('click', () => {
    if (S.busy) return; const p = PL[sel];
    if (!p || p.planted) { toast('Bibit dipakai saat menanam di petak kosong'); return; }
    if (!p.prep) { toast('Tap + untuk mulai menanam'); return; }
    if (!canSeed(p.prep)) { stepMsg(p); return; }
    openPick(sel); renderPlots();
  });
  $('bSiram').addEventListener('click', () => {
    if (S.busy) return; const p = PL[sel], i = sel;
    if (!p) { toast('Pilih petak dulu'); return; }
    if (!p.planted) {
      if (!p.prep) { toast('Petak kosong. Tap + untuk menanam'); return; }
      if (!canWaterPlant(p.prep)) { stepMsg(p); return; }
      pourAt(i, 'water');
      playTool('water', () => { wetFx(i); qadd('plant'); Snd.sfx('grow', 300); Object.assign(p, plantFields(now())); if (p === S) { stage = stageOf(S.grow); setSprite(); } S.exp += 5;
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
    if (!p) { toast('Pilih petak dulu'); return null; }
    const b = fertBlock(p, { soft, fertStock: S.fertStock, unlShop: S.unlShop, now: now(), left: mmss(p.fertEnd - now()) });
    if (b) { if (b.step) stepMsg(p); else toast(b.msg); return null; }
    return p;
  }
  function renderFertPick() {
    $('fpGrid').innerHTML = fertPickHtml({ list: ownFerts(FERTS, S.ferts).filter(f => fertOpen(f.type)), ferts: S.ferts, unlShop: S.unlShop, badge: seedBdg });
  }
  function doFert(type) {
    const p = checkFert(); if (!p) return;
    const f = FERTS.find(x => x.type === type), i = sel;
    $('fertpick').hidden = true; if (S.ferts[type] <= 0 || !fertOpen(type)) return;
    FX.fert = f.img; pourAt(i, 'fert');
    playTool('fert', () => {
      S.ferts[type]--; fertFx(i); qadd('fert'); S.exp += 3;
      Object.assign(p, fertPatch(p, f, { now: now(), potMult: p === S ? POT.fert : 1 }));
      if (!p.planted) floatText('Pupuk meresap', 'fert', ...pc(i));
      else floatText('Subur x' + f.mult.toLocaleString('id-ID'), 'fert', ...pc(i));
      levelCheck(); render();
    });
  }
  $('bPupuk').addEventListener('click', () => {
    if (S.busy) return; const p = checkFert(true); if (!p) return;
    if (!p.planted && p.prep === 5 && S.fertStock <= 0 && !S.unlShop) { unlockFeat('shop', 'pupuk'); return; }   // pupuk habis saat menanam: di sinilah Shop terbuka
    const owned = Object.keys(S.ferts).filter(k => S.ferts[k] > 0 && fertOpen(k));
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
    $('ptGrid').innerHTML = potGridHtml({ gem: S.gem, potions: S.potions, potionList: POTIONS, potionIconDir: V2, badge: seedBdg, fastImg: V2 + 'garden/rw_i_potion.webp' });
    $('bdgR').textContent = potTotal(); $('bdgR').hidden = potTotal() <= 0;
  }
  $('bPercepat').addEventListener('click', () => { inv.closeInv(); $('stek').hidden = false; renderStek(); });
  $('ptClose').addEventListener('click', () => { $('potpick').hidden = true; });
  function usePotion(key) {
    if (S.potions[key] <= 0) return;
    if (!PL[sel]) { toast('Pilih petak dulu'); return; }
    const p = PL[sel], i = sel;
    const r = applyPotion(p, key, { now: now(), stage: stageOf, fertMult: FERT_MULT, pruneBonus: pruneBonus() });
    if (r.error) { toast(r.error); return; }
    if (r.exp) S.exp += r.exp;
    if (r.fx === 'grow' && p === S) checkStage(true);
    if (r.fx === 'water' && p === S) lastWater = waterLv();
    if (r.fx === 'water') wetFx(i);
    if (r.fx === 'fert') fertFx(i);
    if (r.fx === 'grow') popPlot(i);
    floatText(r.text, r.kind, ...pc(i));
    S.potions[key]--; levelCheck(); render(); renderPots();
  }
  $('ptGrid').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.usePt) { usePotion(b.dataset.usePt); return; }
    if (b.dataset.fast) {
      const p = target(); if (!p) return;
      if (p.grow >= 100) { toast('Sudah matang. Tap petak untuk panen'); return; }
      $('potpick').hidden = true;
      buy.ask({ title: 'Percepat tumbuh +25%?', name: 'Percepat', gem: 5, yes: 'Percepat' }, 'boost', sel);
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
    Object.assign(S, freshPlayerFields(now(), { max: maxFor(1), tapMax: TAP_MAX }));   // nilai awal: lihat stores/save.js
    Object.keys(QS).forEach(k => { QS[k] = 0; });
    PL.forEach((p, i) => { if (p !== S) Object.assign(p, mk(0, 0, false)); OWN[i] = !PLK[i]; });
    Object.keys(wState).forEach(k => { wState[k] = { open: false, visited: false }; });
    wState.Grassland.open = true;
    D = { last: 0, streak: 0 };
  }
  
  function saveGame() {
    try {
      const o = { v: SAVE_VERSION, S: {}, PL: PL.map(p => p === S ? null : p), OWN, wState, QS, D };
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
    migrateState(S, { FERTS, POTIONS, num });   // lihat src/stores/save.js
    return true;
  }
  
  if (hadSave) loadGame(); else newGame();
  S.max = maxFor(S.lv); stage = stageOf(S.grow); lastWater = waterLv(); vStage = viewIdx();
  setInterval(saveGame, 4000);
  window.addEventListener('pagehide', saveGame);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });

  // gerbang fitur
  const flk = k => GATE[k].flag ? !S[GATE[k].flag] : S.lv < GATE[k].lv;
  const FERT_ORDER = FERTS.map(f => f.type).filter(t => t !== 'soil');   // urutan pupuk yang terbuka per biome
  const fertOpen = t => !!(S.fertUnl && S.fertUnl[t]);
  function onBiomeOpen() {   // satu biome dibuka: satu jenis pupuk berikutnya terbuka
    const next = FERT_ORDER.find(t => !fertOpen(t)); if (!next) return;
    S.fertUnl[next] = true; saveGame(); toast(FERTS.find(f => f.type === next).name + ' terbuka!', 'star');
  }
  function applyGates() {
    document.querySelectorAll('[data-feat]:not(.tab)').forEach(el => el.classList.toggle('flk', flk(el.dataset.feat)));
    setIfChanged('locked', Object.fromEntries(['peta', 'inv', 'shop'].map(f => [f, flk(f)])));   // tab navigasi dikendalikan React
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
  }
  // hadiah main pertama: tampil saat pertama kali main; ketuk modal = klaim
  function showFirstGift() {
    rwShow({ title: 'Hadiah Pertama!', ribbon: 'yellow', sub: 'Selamat datang di kebunmu!', items: [[QV + 'hud/hd_coin.webp', FIRST_GIFT.gold, 'Koin'], [QV + 'hud/hd_gem.webp', FIRST_GIFT.gem, 'Gem'], [SEEDS.find(x => x.key === 'apel').img, FIRST_GIFT.seed, 'Bibit Apel']] });
  }
  const inPrep = () => PL.some(p => !p.planted && p.prep > 0);
  function seedCheck() { setTimeout(() => { if (S.unlInv && !S.unlShop && seedsTotal() === 0 && !inPrep()) unlockFeat('shop'); }, 1600); }   // cadangan: bibit habis & tidak sedang menanam
  function unlockFeat(k, why) {
    if (S[GATE[k].flag]) return; S[GATE[k].flag] = true; saveGame();
    if (k === 'shop') setTimeout(dAutoOpen, 2500);   // tutorial selesai: daily reward muncul setelahnya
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
    setIfChanged('tgShow', !!S.unlInv);
    const unlOpen = $('unl') && !$('unl').hidden, invOpen = !!document.querySelector('#inv:not([hidden])');
    const needInv = S.unlInv && !S.invSeen && !unlOpen;
    const need = !S.cleaned || (S.unlInv && S.invSeen && !S.unlShop && seedsTotal() > 0 && !S.planted);
    setIfChanged('guide', { Rawat: need && !screenEl.classList.contains('rawat'), Inventori: needInv && !invOpen });
    GD.inv = needInv && !invOpen;
    // sorotan petak (tutorial tanam) hanya untuk penanaman pertama; penanaman berikutnya bebas
    const fi = OWN.findIndex(Boolean), pg = S.cleaned && fi >= 0 && screenEl.classList.contains('rawat') && !PL[fi].planted && !PL[fi].prep && seedsTotal() > 0 && !S.unlInv && $('seedpick').hidden;
    plotEls.forEach((el, i) => el.classList.toggle('pguide', !!pg && i === fi));
    GD.tab = need && !screenEl.classList.contains('rawat'); GD.plot = pg ? fi : -1;
  }
  setInterval(updateGuide, 800);


  // ================= STEK: rawat -> popup konfirmasi -> popup hasil -> Inventori; tanam di rumah kaca =================
  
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
  const STK_POS = [[213, 950], [470, 950], [727, 950], [213, 1353], [470, 1353], [727, 1353]];   // alas pot menapak papan rak (bukan melayang)
  function renderStek() {
    if (!S.cut) S.cut = { biasa: 0, bagus: 0, emas: 0 }; if (!S.stkSlots) S.stkSlots = [null, null, null, null, null, null];
    const box = $('stkSlots'); box.innerHTML = '';
    S.stkSlots.forEach((c, i) => {
      const b = document.createElement('button'); b.className = 'stk-slot' + (c ? ' full' : ''); b.dataset.i = i;
      b.style.left = 'calc(' + STK_POS[i][0] + ' * var(--u))'; b.style.top = 'calc(' + STK_POS[i][1] + ' * var(--u))';
      b.innerHTML = c ? `<img class="spot" src="${ASSET_PREFIX.pot + (S.potUse || 'clay') + '.webp'}" alt=""><img class="smound" src="src/assets/images/garden/greenhouse/soil_fit.webp" alt=""><img class="sp" src="${CUT[c.t].img}" alt=""><b>${CUT[c.t].name}</b>` : '<img class="plus" src="src/assets/images/garden/greenhouse/slot_plus.webp" alt="">';   // pakai pot default dari Shop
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
  function openStek() { inv.closeInv(); $('stek-lobby').hidden = true; $('stek').hidden = false; renderStek(); }

  // ===== Pot Bibit (rumah kaca): tanam Golden Seed, hasil Gold pasif, 5 klaim lalu butuh Stek; pot tidak pernah mati =====
  const POT_MATURE = 120000, POT_CYCLE = 60000, POT_CLAIMS = 5, GSEED_PRICE = 300, POT_UPG_COST = 200;
  const POT_RATE = [10, 12, 15];   // gold per siklus untuk upgrade 0,1,2
  const POT_KIND = ['clay', 'wood', 'basket', 'stone', 'cream', 'blue'];
  const potTick = s => {   // hasilkan gold yang terkumpul sejak terakhir dicek
    if (!s || s.need || !s.at) return;
    while (s.last + POT_CYCLE <= now()) { s.pend += POT_RATE[s.upg]; s.last += POT_CYCLE; }
  };
  const potStageImg = s => { const e = now() - s.at; return e < 40000 ? 'pot_stage_1' : e < POT_MATURE ? 'pot_stage_2' : 'pot_stage_3'; };
  const POT_PL_W = { pot_stage_1: .26, pot_stage_2: .47, pot_stage_3: .54 };   // lebar tanaman (tanpa tanah) relatif lebar pot
  const SOIL = [[50, 25, 70, 1.017], [50, 24, 66, .937], [50, 22, 62, .943], [49, 25, 64, .943], [50, 24, 68, 1.033], [50, 25, 68, .993]];   // [pusat x %, tepi bawah tanah % tinggi pot, lebar % pot, tinggi/lebar pot]
  const SOIL_AR = 2.3;
  const soilGeo = (i, WU) => {
    const [cx, by, w, r] = SOIL[i], sw = WU * w / 100, sh = sw / SOIL_AR, ph = WU * r, top = ph * by / 100 - sh;
    return { cx: WU * cx / 100, sw, sh, ph, top, left: WU * cx / 100 - sw / 2, base: top + sh * .62 };
  };
  function renderPot() {
    if (!S.potSlots) S.potSlots = Array(6).fill(null);
    if (!S.goldenSeed) S.goldenSeed = 0;
    $('stek-pot-seeds').textContent = S.goldenSeed;
    const box = $('stek-pot-slots'); box.innerHTML = '';
    S.potSlots.forEach((s, i) => {
      potTick(s);
      const b = document.createElement('button'); b.className = 'stk-slot stek-pot-slot' + (s ? ' full' : ''); b.dataset.i = i;
      b.style.left = 'calc(' + STK_POS[i][0] + ' * var(--u))'; b.style.top = 'calc(' + STK_POS[i][1] + ' * var(--u))';
      const pot = `<img class="spot" src="src/assets/images/pots/pot_${POT_KIND[i]}.webp" alt="">`;
      let inner;
      if (!s) inner = '<img class="plus" src="src/assets/images/garden/greenhouse/slot_plus.webp" alt="">';
      else if (s.need) inner = pot + '<b>Butuh Stek</b>';
      else {
        const left = Math.max(0, Math.ceil((s.at + POT_MATURE - now()) / 1000));
        const tag = left > 0 ? left + ' dtk' : (s.pend > 0 ? 'Gold ' + s.pend : 'Tumbuh');
        const st = potStageImg(s), g = soilGeo(i, 150), pw = 150 * POT_PL_W[st], px = v => `calc(${v.toFixed(1)}*var(--u))`;
        const soilImg = `<img class="smound" src="src/assets/images/garden/greenhouse/soil_fit.webp" alt="" style="left:${px(20 + g.left)};margin-left:0;width:${px(g.sw)};height:${px(g.sh)};bottom:${px(34 + g.ph - g.top - g.sh)}">`;
        inner = pot + soilImg + `<img class="sp" src="src/assets/images/crops/${st}.webp" alt="" style="left:${px(20 + g.cx - pw / 2)};margin-left:0;width:${px(pw)};bottom:${px(34 + g.ph - g.base)}"><b>${tag}</b>`;
      }
      b.innerHTML = inner; box.appendChild(b);
    });
  }
  function potPop(i) {
    if (!S.potSlots) S.potSlots = Array(6).fill(null);
    const s = S.potSlots[i]; potTick(s);
    const btn = (act, label, ok = true) => `<button class="stk-go" data-stk="${act}" ${ok ? '' : 'disabled'}><span>${label}</span></button>`;
    let body = '', title = 'Pot ' + (i + 1);
    if (!s) {
      title = 'Pot kosong';
      body = btn('plant', 'Tanam Golden Seed', S.goldenSeed > 0) + btn('buy', 'Beli Golden Seed (' + GSEED_PRICE + ' gold)', S.gold >= GSEED_PRICE);
    } else if (s.need) {
      title = 'Butuh Stek';
      const have = Object.keys(S.cut || {}).some(k => (S.cut[k] || 0) > 0);
      body = btn('stek', 'Pakai 1 Stek', have);
    } else {
      const ready = s.at + POT_MATURE <= now();
      body = (s.pend > 0 ? btn('claim', 'Klaim ' + s.pend + ' Gold') : btn('claim', 'Klaim', false));
      if (s.upg < 2) body += btn('upg', 'Upgrade (' + POT_UPG_COST * (s.upg + 1) + ' gold)', S.gold >= POT_UPG_COST * (s.upg + 1));
      body += `<p class="stk-note">${ready ? 'Tanaman sudah menghasilkan. Klaim ' + (POT_CLAIMS - s.claims) + ' kali lagi sebelum butuh Stek.' : 'Tanaman masih tumbuh.'} Hasil saat ini: ${POT_RATE[s.upg]} gold per siklus.</p>`;
    }
    body += '<button class="stk-go" disabled><span>Klaim otomatis (segera hadir)</span></button>';
    stkOv('stek-pot-pop', '<div class="stk-head"><b>' + title + '</b></div>' + body + '<button class="stk-x" data-stk="close" aria-label="Tutup">×</button>',
      act => {
        if (act === 'close') return stkHide('stek-pot-pop');
        const q = S.potSlots[i]; let msg = '';
        if (act === 'buy') { if (S.gold < GSEED_PRICE) return; S.gold -= GSEED_PRICE; S.goldenSeed = (S.goldenSeed || 0) + 1; msg = 'Golden Seed dibeli'; }
        if (act === 'plant') { if (!S.goldenSeed) return; S.goldenSeed--; S.potSlots[i] = { at: now(), last: now() + POT_MATURE, pend: 0, claims: 0, upg: 0, need: false }; msg = 'Golden Seed ditanam'; }
        if (act === 'claim' && q) { potTick(q); if (q.pend > 0) { S.gold += q.pend; q.pend = 0; q.claims++; msg = 'Gold diklaim'; if (q.claims >= POT_CLAIMS) { q.need = true; msg = 'Gold diklaim. Pot butuh Stek'; } } }
        if (act === 'upg' && q) { const c = POT_UPG_COST * (q.upg + 1); if (S.gold < c || q.upg >= 2) return; S.gold -= c; q.upg++; msg = 'Pot ditingkatkan'; }
        if (act === 'stek' && q && q.need) { const k = Object.keys(S.cut || {}).find(x => (S.cut[x] || 0) > 0); if (!k) return; S.cut[k]--; S.potSlots[i] = null; msg = CUT[k].name + ' dipakai'; }
        stkHide('stek-pot-pop'); renderPot(); render(); if (msg) toast(msg);
      });
  }
  function openPot() { inv.closeInv(); $('stek-lobby').hidden = true; $('stek-pot').hidden = false; renderPot(); }
  $('stek-pot-back').addEventListener('click', () => { $('stek-pot').hidden = true; openLobby(); });
  $('stek-pot-slots').addEventListener('click', e => { const b = e.target.closest('.stk-slot'); if (b) potPop(+b.dataset.i); });
  setInterval(() => { if (!$('stek-pot').hidden) renderPot(); }, 1000);
  $('stekBack').addEventListener('click', () => { $('stek').hidden = true; openLobby(); });
  // ===== Rumah Kaca (lobi): ringkasan kondisi rak; tanam tetap di halaman masing-masing =====
  function fitLobby() {   // panggung seukuran gambar (cover), supaya posisi pot menempel di rak di semua layar
    const L = $('stek-lobby'), st = $('stek-lobby-stage'), k = Math.max(L.clientWidth / 941, L.clientHeight / 1672);
    if (!k) return; st.style.width = 941 * k + 'px'; st.style.height = 1672 * k + 'px'; st.style.setProperty('--lu', k + 'px');
  }
  window.addEventListener('resize', () => { if (!$('stek-lobby').hidden) fitLobby(); });
  function renderLobby() {
    fitLobby();
    const stekN = (S.stkSlots || []).filter(Boolean).length;
    $('stek-lobby-stek-tx').textContent = stekN ? stekN + '/6 ditanam' : 'Kosong';
    let pend = 0, need = 0, grow = 0;
    (S.potSlots || []).forEach(s => { if (!s) return; potTick(s); if (s.need) need++; else { pend += s.pend; if (s.at + POT_MATURE > now()) grow++; } });
    $('stek-lobby-pot-tx').textContent = pend > 0 ? 'Gold ' + pend + ' siap klaim' : need ? need + ' pot butuh Stek' : grow ? grow + ' pot tumbuh' : 'Kosong';
    $('stek-lobby-pot').classList.toggle('is-claim', pend > 0);
    // isi rak sesuai kondisi: ranting di kiri, pot (+ tanaman, + gold siap klaim) di kanan
    const X = [[17.5, 29.5, 41.5], [58.5, 70.5, 82.5]], Y = [52.2, 62.8], box = $('stek-lobby-items'); let html = '';
    // ukuran tanah mengikuti mulut tiap pot: [pusat x %, tepi bawah tanah % dari tinggi pot, lebar tanah % dari lebar pot, rasio tinggi/lebar gambar pot]
    const WU = 112;
    const soilFor = (i, pw) => {
      const { cx, sw, sh, ph, top, left, base } = soilGeo(i, WU);
      const soil = `<img class="stek-lobby-soil" src="src/assets/images/garden/greenhouse/soil_fit.webp" alt="" style="left:calc(${left.toFixed(1)}*var(--lu));top:calc(${top.toFixed(1)}*var(--lu));width:calc(${sw.toFixed(1)}*var(--lu));height:calc(${sh.toFixed(1)}*var(--lu))">`;
      return { soil, plantStyle: `left:calc(${cx.toFixed(1)}*var(--lu));bottom:calc(${(ph - base).toFixed(1)}*var(--lu))` + (pw ? `;width:${(pw * 100).toFixed(1)}%` : '') };
    };
    const potEl = (x, y, i, plant, tag, empty) => empty ? '' : `<div class="stek-lobby-it${empty ? ' is-empty' : ''}" style="left:${x}%;top:${y}%">${plant}<img class="stek-lobby-pot" src="src/assets/images/pots/pot_${POT_KIND[i]}.webp" alt="">${tag}</div>`;
    for (let i = 0; i < 6; i++) {
      const sx = X[0][i % 3], sy = Y[i < 3 ? 0 : 1], px = X[1][i % 3];
      const c = (S.stkSlots || [])[i];
      { const f = soilFor(i); html += potEl(sx, sy, i, c ? f.soil + `<img class="stek-lobby-pl is-cut" src="${CUT[c.t].img}" alt="" style="${f.plantStyle}">` : '', '', !c); }
      const q = (S.potSlots || [])[i];
      html += potEl(px, sy, i, q && !q.need ? (() => { const st = potStageImg(q), f = soilFor(i, POT_PL_W[st]); return f.soil + `<img class="stek-lobby-pl" src="src/assets/images/crops/${st}.webp" alt="" style="${f.plantStyle}">`; })() : '',
        q && !q.need && q.pend > 0 ? `<b class="stek-lobby-coin">+${q.pend}</b>` : q && q.need ? '<b class="stek-lobby-coin is-need">Stek</b>' : '', !q);
    }
    box.innerHTML = html;
  }
  function openLobby() { inv.closeInv(); $('stek').hidden = true; $('stek-pot').hidden = true; $('stek-lobby').hidden = false; renderLobby(); }
  $('stkgo').addEventListener('click', openLobby);
  $('stek-lobby-stek').addEventListener('click', openStek);
  $('stek-lobby-pot').addEventListener('click', openPot);
  $('stek-lobby-back').addEventListener('click', () => { $('stek-lobby').hidden = true; });
  setInterval(() => { if (!$('stek-lobby').hidden) renderLobby(); }, 1000);

  // ================= TUTORIAL: sorotan gelap + kursor tangan =================
  (() => {
    const hole = document.createElement('div'), cur = document.createElement('img');
    hole.id = 'spot'; cur.id = 'spcur'; cur.src = ASSET.ui_cursor_hand; cur.alt = '';
    hole.hidden = cur.hidden = true; screenEl.appendChild(hole); screenEl.appendChild(cur);
    const vis = id => { const e = $(id); return e && !e.hidden && e.style.display !== 'none'; };
    function target() {
      if (vis('lvpop') || vis('unl')) return null;
      if (document.querySelector('#kitchen:not([hidden]), #stek-lobby:not([hidden]), #stek:not([hidden]), #stek-pot:not([hidden])')) return null;   // halaman penuh: tidak ada sorotan tutorial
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
  if (!S.giftFirst) { S.giftFirst = true; dGive(FIRST_GIFT); saveGame(); render(); setTimeout(showFirstGift, 700); }


  // rute awal & tombol Back/Forward browser
  history.replaceState({ tab: routeTab() }, '', '#/' + ROUTE[routeTab()]);
  if (routeTab() !== 'Home') showTab(routeTab(), true);
  window.addEventListener('popstate', () => {
    if (location.hash === '#/profil') { Prof.open(true); return; }
    Prof.close(true);
    ['kovDetail', 'kovConfirm'].forEach(id => { $(id).hidden = true; }); showTab(routeTab(), true);
  });
  if (location.hash === '#/profil') Prof.open(true);
  $('profbtn').addEventListener('click', () => Prof.open());
