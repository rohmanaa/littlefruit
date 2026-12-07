  const $ = id => document.getElementById(id);
  const screenEl = $('screen');

  // ================= DATA (angka contoh, belum final) =================
  const STAGES = ['Benih','Kecambah','Tunas','Pohon Muda','Berkembang','Berbunga','Berbuah','Matang'];
  const FRUITS = [0,0,0,0,0,0,5,8];
  const AUTO = 0.02;            // % tumbuh per detik
  const TAP = 0.8;              // % per tap
  const TAP_MAX = 20;           // batas tap tersimpan
  const TAP_REGEN = 6000;       // ms per 1 tap kembali
  const DRAIN = 0.08;           // air turun per detik
  const WATER = 35;             // air per siram
  const SOIL_DRAIN = 0;      // kualitas tanah turun per detik
  const SOIL_ADD = 40;          // per skop
  const SOIL_CD = 5000;         // ms jeda skop
  const FERT_MS = 60000;        // lama pupuk aktif
  const FERT_MULT = 1.8;        // pengali tumbuh saat pupuk aktif

  const now = () => Date.now();
  const S = { gold: 12450, gem: 320, exp: 620, max: 1000, lv: 25, grow: 88, collected: 255, goal: 600, plants: 1, slots: 4,
              moist: 62, soil: 70, fertStock: 3, fertEnd: 0, soilCd: 0,
              tapE: TAP_MAX, tapNext: 0, claimed: false, busy: false };

  // tingkat 3 kondisi untuk air & tanah
  const tier = v => v >= 40 ? 'ok' : v >= 15 ? 'dry' : 'wilt';
  const WATER_M = { ok: 1, dry: 0.5, wilt: 0.15 };
  const SOIL_M  = { ok: 1, dry: 0.8, wilt: 0.5 };
  let POT = { water: 1, soil: 1, fert: 1 };
  const fertOn = () => now() < S.fertEnd;
  const waterLv = () => tier(S.moist), soilLv = () => tier(S.soil);
  const careMult = () => WATER_M[waterLv()] * SOIL_M[soilLv()];            // pengaruh tap
  const growMult = () => careMult() * (fertOn() ? FERT_MULT : 1);          // pengaruh tumbuh sendiri

  const stageOf = g => Math.min(7, Math.floor(g / 12.5));
  let stage = stageOf(S.grow), lastWater = waterLv();
  const fmt = n => n.toLocaleString('id-ID');
  const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const timeLabel = m => m <= 0 ? 'Siap panen!' : '± ' + (m >= 60 ? Math.floor(m / 60) + 'j ' : '') + (m % 60) + 'm';
  const treeImg = $('tree');

  const bigImg = $('big'), potEls = ['.pot-back', '.pot-front'].map(q => document.querySelector(q));
  const treeEls = [treeImg, bigImg];
  // Sprite Home: 6 gambar pohon apel (home_1..6) dipetakan ke 8 tahap
  const HOME_AS = 'src/assets/images/apple_stages/';
  const HOME_MAP = [1, 1, 2, 2, 3, 4, 5, 6];                 // indeks tahap -> home_N
  const HOME_W = { 1: 221, 2: 214, 3: 345, 4: 363, 5: 414, 6: 508 };  // lebar (satuan --u)
  function setSprite() {
    const n = HOME_MAP[stage];
    treeImg.style.display = potEls[0].style.display = potEls[1].style.display = 'none';
    $('bigw').style.display = '';
    bigImg.src = HOME_AS + 'home_' + n + '.png';
    bigImg.style.width = 'calc(' + HOME_W[n] + ' * var(--u))';
    bigImg.style.position = 'relative'; bigImg.style.left = 'calc(-16 * var(--u))';   // pusatkan dasar pohon ke tengah lingkaran batu
  }
  setSprite();

  // ================= RENDER =================
  function render() {
    const t = now(), wl = waterLv(), sl = soilLv();
    $('gold').textContent = fmt(S.gold); $('gem').textContent = fmt(S.gem); $('lv').textContent = S.lv;
    $('xpclip').style.width = 'calc(' + Math.max(4, Math.min(100, S.exp / S.max * 100)) + ' * (178 * var(--u)) / 100)';
    $('xptxt').textContent = S.exp + '/' + S.max;
    

    // tap energi
    $('tapfill').style.width = S.tapE / TAP_MAX * 100 + '%';
    $('taptxt').textContent = S.tapE + '/' + TAP_MAX;
    $('tapnext').textContent = S.tapE < TAP_MAX ? '+1 dalam ' + Math.ceil(Math.max(0, S.tapNext - t) / 1000) + 'd' : 'Penuh';
    $('tapchip').classList.toggle('zero', S.tapE === 0);

    // pohon & papan
    treeEls.forEach(e => { e.classList.toggle('dry', wl === 'dry'); e.classList.toggle('wilt', wl === 'wilt'); e.classList.toggle('fert', fertOn()); });
    const mins = Math.ceil((100 - S.grow) / (AUTO * growMult() * 60));
    $('timetxt').textContent = S.grow >= 100 ? 'Panen!' : (mins >= 60 ? Math.floor(mins / 60) + 'j ' : '') + (mins % 60) + 'm';
    $('tgnum').textContent = $('cnum').textContent = S.collected + '/' + S.goal;
    $('tgclip').style.width = 'calc(' + Math.max(3, Math.min(100, S.collected / S.goal * 100)) + ' * (579 * var(--u)) / 100)';
    $('kTan').textContent = S.plants + '/' + S.slots;
    const ready = S.grow >= 100 ? 1 : 0, need = (wl !== 'ok' ? 1 : 0) + (sl !== 'ok' ? 1 : 0);
    $('kPanen').textContent = ready; $('kRawat').textContent = need;
    $('kPanen').classList.toggle('n', ready === 0); $('kRawat').classList.toggle('n', need > 0);
    $('klaim').classList.toggle('off', S.collected < S.goal);
    $('ckclip').style.width = 'calc(' + Math.max(3, Math.min(100, S.collected / S.goal * 100)) + ' * (202 * var(--u)) / 100)';
    renderPlots();
  }

  // ================= UTIL =================
  let tt;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 1500);
  }
  document.querySelectorAll('[data-toast]').forEach(b => b.addEventListener('click', () => toast(b.dataset.toast)));
  function floatText(txt, cls, x, y) {
    const f = document.createElement('div'); f.className = 'float gt ' + cls; f.textContent = txt;
    const r = screenEl.getBoundingClientRect(); f.style.left = (x - r.left) + 'px'; f.style.top = (y - r.top) + 'px';
    screenEl.appendChild(f); setTimeout(() => f.remove(), 1000);
  }
  const bump = el => { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); };
  const pop = () => { treeEls.forEach(e => { e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }); };
  function levelCheck() { if (S.exp >= S.max) { S.exp -= S.max; S.lv++; toast('Naik level! Lv ' + S.lv); } }
  function plantCenter() { const r = $('hit').getBoundingClientRect(); return [r.left + r.width / 2 - 20, r.top + r.height * .45]; }

  function checkStage(announce) {
    const s = stageOf(S.grow);
    if (s !== stage) { stage = s; setSprite(); pop(); if (announce) toast('Tahap baru: ' + STAGES[stage] + '!'); }
  }

  // ================= EFEK ALAT (siram / pupuk / skop) =================
  const FX = { water: 'src/assets/images/tool_can.png', fert: 'src/assets/images/tools/fert_green.png', dig: 'src/assets/images/tools/trowel.png' };
  function playTool(kind, onHit) {
    S.busy = true;
    const fx = $('pour'); fx.dataset.kind = kind; $('pourimg').src = FX[kind];
    fx.classList.remove('go'); void fx.offsetWidth; fx.classList.add('go');
    setTimeout(onHit, 700);
    setTimeout(() => { S.busy = false; fx.classList.remove('go'); render(); }, 1500);
  }

  // ================= PANEN =================
  function harvest(x, y) {
    const n = FRUITS[stage] + S.pruned * 3, earn = n * 35; S.pruned = 0;
    S.collected = Math.min(S.goal, S.collected + n); S.gold += earn; S.exp += n * 5;
    floatText('+' + earn + ' Gold', 'gold', x - 30, y - 40);
    S.grow = 0; stage = 0; setSprite(); pop();
    toast('Panen ' + n + ' apel! Masuk koleksi'); bump($('curGold'));
  }

  // ================= TAP-TAP (dibatasi, isi ulang oleh timer) =================
  $('hit').addEventListener('click', e => {
    if (S.grow >= 100) { harvest(e.clientX, e.clientY); levelCheck(); render(); return; }
    if (S.tapE <= 0) { toast('Tap habis! +1 dalam ' + Math.ceil(Math.max(0, S.tapNext - now()) / 1000) + ' detik'); bump($('tapchip')); return; }
    if (S.tapE === TAP_MAX) S.tapNext = now() + TAP_REGEN;
    S.tapE--;
    const m = careMult(), gain = TAP * m;
    S.grow = Math.min(100, S.grow + gain); S.exp += 2;
    floatText('+' + gain.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%', 'xp', e.clientX - 18, e.clientY - 40);
    if (m < 1 && S.tapE % 5 === 4) toast(waterLv() !== 'ok' ? 'Tanaman kurang air, tap kurang efektif' : 'Tanah padat, gembur dengan skop');
    pop(); checkStage(true); levelCheck(); render();
    if (S.grow >= 100) toast('Matang! Tap pohon untuk panen');
  });

  // ================= TICK 1 DETIK =================
  setInterval(() => {
    const t = now();
    S.moist = Math.max(0, S.moist - DRAIN * POT.water); S.soil = Math.max(0, S.soil - SOIL_DRAIN * POT.soil);
    const wl = waterLv();
    if (wl !== lastWater) {
      if (wl === 'dry' && lastWater === 'ok') toast('Tanaman mulai haus. Siram yuk!');
      if (wl === 'wilt') toast('Tanaman layu! Pertumbuhan melambat');
      lastWater = wl;
    }
    while (S.tapE < TAP_MAX && t >= S.tapNext) { S.tapE++; S.tapNext += TAP_REGEN; }
    if (S.tapE >= TAP_MAX) S.tapNext = 0;
    if (S.grow < 100) { S.grow = Math.min(100, S.grow + AUTO * growMult()); checkStage(true); }
    render();
  }, 1000);

  // ================= DAILY =================
  $('daily').addEventListener('click', () => {
    if (S.claimed) { toast('Sudah diklaim hari ini'); return; }
    S.claimed = true; S.gem += 10; S.fertStock += 1; $('dailyBadge').remove();
    bump($('curGem')); render(); toast('Daily Reward: +10 Gem, +1 Pupuk!');
  });

  // ================= TOKO =================
  const POTS = [
    { id: 'clay',  name: 'Pot Tanah Liat', price: 0,    perk: 'Pot awal',                 water: 1,  soil: 1,   fert: 1 },
    { id: 'wood',  name: 'Pot Kayu',       price: 400,  perk: 'Air awet +10%',            water: .9, soil: 1,   fert: 1 },
    { id: 'stone', name: 'Pot Batu',       price: 900,  perk: 'Air awet +20%',            water: .8, soil: 1,   fert: 1 },
    { id: 'cream', name: 'Pot Bibit',      price: 1500, perk: 'Tanah awet +25%',          water: 1,  soil: .75, fert: 1 },
    { id: 'blue',  name: 'Pot Awan',       price: 2800, perk: 'Air awet +30%',            water: .7, soil: 1,   fert: 1 },
    { id: 'gold',  name: 'Pot Emas',       price: 6000, perk: 'Air & tanah awet +30%',    water: .7, soil: .7,  fert: 1 },
    { id: 'magic', name: 'Pot Ajaib',      gem: 25,     perk: 'Pupuk 1,5x lebih lama',    water: 1,  soil: 1,   fert: 1.5 }
  ];
  const FERTS = [
    { id: 'fertG', name: 'Pupuk Hijau',  img: 'src/assets/images/tools/fert_green.png',  price: 120, give: 1, perk: 'Tumbuh 1,8x selama 1 menit' },
    { id: 'fertY', name: 'Paket Pupuk',  img: 'src/assets/images/tools/fert_yellow.png', gem: 10,    give: 5, perk: '5 pupuk sekaligus, hemat' }
  ];
  const SEEDS = [
    { name: 'Bibit Apel', img: 'src/assets/images/fruits/apple.png', perk: 'Sedang ditanam', active: true },
    { name: 'Bibit Pisang',     img: 'src/assets/images/fruits/banana.png' },
    { name: 'Bibit Anggur',     img: 'src/assets/images/fruits/grape.png' },
    { name: 'Bibit Jeruk',      img: 'src/assets/images/fruits/orange.png' },
    { name: 'Bibit Stroberi',   img: 'src/assets/images/fruits/strawberry.png' },
    { name: 'Bibit Mangga',     img: 'src/assets/images/fruits/mango.png' }
  ];
  S.potsOwned = { clay: true }; S.potUse = 'clay'; let shopTab = 'pupuk';
  const potImg = potEls;
  function applyPot() { POT = POTS.find(p => p.id === S.potUse); potImg.forEach(i => i.src = 'src/assets/images/pot_' + POT.id + '.png'); }
  const priceHtml = it => it.gem ? '<i class="gemi"></i>' + it.gem : '<i class="coin"></i>' + fmt(it.price);
  const canPay = it => it.gem ? S.gem >= it.gem : S.gold >= it.price;
  const pay = it => { if (it.gem) S.gem -= it.gem; else S.gold -= it.price; };

  function renderShop() {
    document.querySelectorAll('#shopTabs button').forEach(b => b.classList.toggle('on', b.dataset.st === shopTab));
    const g = $('shopGrid'); let h = '';
    if (shopTab === 'pupuk') FERTS.forEach(it => {
      h += `<div class="scard"><div class="im"><img src="${it.img}" alt=""></div><h4>${it.name}</h4><p>${it.perk}</p>
        <button class="sbuy ${canPay(it) ? '' : 'poor'}" data-buy="${it.id}">${priceHtml(it)}</button></div>`;
    });
    if (shopTab === 'pot') POTS.forEach(it => {
      const own = S.potsOwned[it.id], used = S.potUse === it.id;
      const btn = used ? '<button class="sbuy used" disabled>Dipakai</button>'
        : own ? `<button class="sbuy own" data-use="${it.id}">Pakai</button>`
        : `<button class="sbuy ${canPay(it) ? '' : 'poor'}" data-buy="${it.id}">${priceHtml(it)}</button>`;
      h += `<div class="scard">${used ? '<span class="tagon">Aktif</span>' : ''}<div class="im"><img src="src/assets/images/pot_${it.id}.png" alt=""></div><h4>${it.name}</h4><p>${it.perk}</p>${btn}</div>`;
    });
    if (shopTab === 'bibit') SEEDS.forEach(it => {
      h += `<div class="scard ${it.active ? '' : 'locked'}"><div class="im"><img src="${it.img}" alt=""></div><h4>${it.name}</h4><p>${it.perk || 'Segera hadir'}</p>
        <button class="sbuy ${it.active ? 'used' : 'poor'}" disabled>${it.active ? 'Dimiliki' : 'Terkunci'}</button></div>`;
    });
    g.innerHTML = h; g.scrollTop = 0;
  }
  function openShop() { $('shop').hidden = false; renderShop(); }
  function closeShop() { $('shop').hidden = true; $('modal').hidden = true; }
  $('shopClose').addEventListener('click', () => showTab('Home'));
  $('shopTabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { shopTab = b.dataset.st; renderShop(); } });

  let pending = null;
  function ask(it, kind, idx) {
    if (!canPay(it)) { toast((it.gem ? 'Gem' : 'Gold') + ' kurang'); return; }      // tidak ada yang berkurang
    pending = { it, kind, idx };
    $('mTitle').textContent = it.title || 'Beli ' + it.name + '?'; $('mPrice').innerHTML = priceHtml(it);
    $('modal').hidden = false;
  }
  $('mNo').addEventListener('click', () => { pending = null; $('modal').hidden = true; });
  $('mYes').addEventListener('click', () => {
    const p = pending; pending = null; $('modal').hidden = true;
    if (!p) return;
    if (!canPay(p.it)) { toast('Saldo tidak cukup'); return; }
    pay(p.it);
    if (p.kind === 'fert') { S.fertStock += p.it.give; toast('+' + p.it.give + ' pupuk dibeli'); }
    if (p.kind === 'boost') { const q = PL[p.idx]; q.grow = Math.min(100, q.grow + 25); if (q === S) checkStage(true); floatText('+25%', 'xp', ...pc(p.idx)); toast('Tumbuh lebih cepat!'); }
    if (p.kind === 'plant') { Object.assign(PL[p.idx], { planted: true, grow: 0, moist: 70, fertEnd: 0, pruned: 0, dead: false, dry: 0 }); toast('Bibit apel ditanam! Jangan lupa disiram'); }
    if (p.kind === 'pot') { S.potsOwned[p.it.id] = true; S.potUse = p.it.id; applyPot(); toast(p.it.name + ' dipasang!'); }
    bump($('curGold')); render(); renderShop();
  });
  $('shopGrid').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.use) { S.potUse = b.dataset.use; applyPot(); toast('Pakai ' + POT.name); renderShop(); return; }
    if (b.dataset.buy) {
      const f = FERTS.find(x => x.id === b.dataset.buy); if (f) return ask(f, 'fert');
      const p = POTS.find(x => x.id === b.dataset.buy); if (p) return ask(p, 'pot');
    }
  });

  // navigasi bawah: Shop membuka toko, tab lain menutupnya
  function showTab(name) {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x.dataset.tab === name));
    screenEl.classList.toggle('rawat', name === 'Rawat'); if (name === 'Rawat') renderPlots();
    if (name === 'Shop') { openShop(); return; }
    closeShop();
    if (name === 'Peta' || name === 'Inventori') toast('Menu: ' + name + ' (segera hadir)');
  }
  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => showTab(tab.dataset.tab)));
  ['tggift','klaim'].forEach(id => $(id).addEventListener('click', () => {
    if (S.collected < S.goal) { toast('Kumpulkan ' + (S.goal - S.collected) + ' apel lagi'); return; }
    S.collected = 0; S.gem += 50; bump($('curGem')); render(); toast('Target tercapai! +50 Gem');
  }));
  // ================= RAWAT: 6 petak =================
  const mk = (grow, moist, planted = true) => ({ grow, moist, fertEnd: 0, pruned: 0, planted, dead: false, dry: 0 });
  Object.assign(S, { planted: true, pruned: 0, dead: false, dry: 0 });
  const PL = [mk(14, 34), mk(52, 30), S, mk(70, 28), mk(0, 0, false), mk(0, 0, false)];
  let sel = 3;
  const CX = [230, 470, 712, 217, 477, 731];
  const AS = 'src/assets/images/apple_stages/';   // sprite baru: '@nama' = folder apple_stages
  const SP = { seed: ['rw_t_seed', 96], sprout: ['@rawat_1', 92], bush: ['@rawat_2', 88], flower: ['@rawat_3', 126],
               fruit: ['@rawat_4', 127], ready: ['@rawat_5', 182], dead: ['rw_t_dead', 130] };
  const spSrc = n => n[0] === '@' ? AS + n.slice(1) + '.png' : V2 + n + '.png';
  const YIELD = 8, PRUNE = 3;
  const spr = p => !p.planted ? null : p.dead ? 'dead' : p.grow >= 100 ? 'ready' : p.grow < 10 ? 'seed' : p.grow < 30 ? 'sprout' : p.grow < 50 ? 'bush' : p.grow < 70 ? 'flower' : 'fruit';
  const pCare = p => WATER_M[tier(p.moist)] * (p === S ? SOIL_M[soilLv()] : 1);
  const pRate = p => AUTO * pCare(p) * (now() < p.fertEnd ? FERT_MULT : 1);          // % tumbuh per detik
  const hms = s => { s = Math.max(0, Math.ceil(s)); const f = n => String(n).padStart(2, '0'); return f(Math.floor(s / 3600)) + ':' + f(Math.floor(s % 3600 / 60)) + ':' + f(s % 60); };
  const V2 = 'src/assets/images/v2/';

  const plotsEl = $('plots'), plotEls = [];
  PL.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'plot ' + (i < 3 ? 'r1' : 'r2'); el.dataset.i = i; el.style.left = 'calc(' + (CX[i] - 118) + ' * var(--u))';
    el.innerHTML = '<div class="glow"></div><img class="pimg" alt=""><img class="bub" alt=""><div class="ptime"></div>' +
      '<div class="pbar"><img class="tr" src="' + V2 + 'rw_track.png" alt=""><div class="pfc"><img src="' + V2 + 'rw_fill.png" alt=""></div></div>' +
      '<img class="pplus" src="' + V2 + 'rw_plus.png" alt="Tanam">';
    plotsEl.appendChild(el); plotEls.push(el);
    el.addEventListener('click', e => onPlot(i, e));
  });

  const setSrc = (img, src) => { if (img.dataset.s !== src) { img.dataset.s = src; img.src = src; } };
  const statusOf = p => !p.planted ? 'Tap + untuk menanam' : p.dead ? 'Pohon Layu' : p.grow >= 100 ? 'Siap Dipanen!'
    : tier(p.moist) !== 'ok' ? 'Butuh Air' : now() < p.fertEnd ? 'Subur (Pupuk Aktif)' : 'Proses Pertumbuhan';
  function renderPlots() {
    if (!screenEl.classList.contains('rawat')) return;
    PL.forEach((p, i) => {
      const el = plotEls[i], s = spr(p), img = el.querySelector('.pimg'), bub = el.querySelector('.bub');
      el.classList.toggle('sel', i === sel); el.classList.toggle('empty', !p.planted);
      if (s) { setSrc(img, spSrc(SP[s][0])); img.style.width = 'calc(' + SP[s][1] + ' * var(--u))'; img.classList.toggle('dry', tier(p.moist) !== 'ok'); }
      const b = p.planted && !p.dead ? (p.grow >= 100 ? 'rw_b_cherry' : tier(p.moist) !== 'ok' ? 'rw_b_water' : null) : null;
      bub.hidden = !b; if (b) setSrc(bub, V2 + b + '.png');
      el.querySelector('.ptime').textContent = p.dead ? 'Layu' : p.grow >= 100 ? 'Siap!' : hms((100 - p.grow) / pRate(p));
      el.querySelector('.pfc').style.width = Math.max(6, Math.min(100, p.grow)) + '%';
    });
    const p = PL[sel], on = p.planted && !p.dead;
    $('iname').textContent = p.planted ? 'Pohon Apel' : 'Petak Kosong';
    $('istxt').textContent = statusOf(p);
    $('itime').textContent = !p.planted ? '--:--:--' : p.dead ? 'Layu' : p.grow >= 100 ? 'Siap Panen!' : hms((100 - p.grow) / pRate(p));
    $('ifclip').style.width = 'calc(' + (p.planted ? Math.max(4, Math.min(100, p.grow)) : 0) + ' * 426 * var(--u) / 100)';
    $('ihx').textContent = 'x' + (p.planted ? YIELD + p.pruned * PRUNE : 0);
    $('bSiram').classList.toggle('off', !on || p.moist >= 95);
    $('bPupuk').classList.toggle('off', !on || S.fertStock <= 0 || now() < p.fertEnd);
    $('bPangkas').classList.toggle('off', !on || p.grow < 30 || !!p.pruned);
    $('bPercepat').classList.toggle('off', !on || p.grow >= 100);
    $('bdgP').textContent = S.fertStock; $('bdgP').hidden = S.fertStock <= 0;
  }

  const pc = i => { const r = plotEls[i].getBoundingClientRect(); return [r.left + r.width / 2 - 30, r.top + r.height * .45]; };
  const popPlot = i => { const im = plotEls[i].querySelector('.pimg'); im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; plotEls[i].classList.remove('hit'); void plotEls[i].offsetWidth; plotEls[i].classList.add('hit'); };
  function harvestAt(i, x, y) {
    const p = PL[i];
    if (p === S) harvest(x, y);
    else {
      const n = YIELD + p.pruned * PRUNE, earn = n * 35;
      S.gold += earn; S.exp += n * 5; S.collected = Math.min(S.goal, S.collected + n);
      floatText('+' + earn + ' Gold', 'gold', x - 30, y - 40); p.grow = 0; p.pruned = 0; p.moist = Math.max(p.moist, 40);
      toast('Panen ' + n + ' apel! Masuk koleksi'); bump($('curGold'));
    }
    levelCheck(); render();
  }
  function tapPlot(i, e) {
    const p = PL[i];
    if (S.tapE <= 0) { toast('Tap habis! +1 dalam ' + Math.ceil(Math.max(0, S.tapNext - now()) / 1000) + ' detik'); bump($('tapchip')); return; }
    if (S.tapE === TAP_MAX) S.tapNext = now() + TAP_REGEN;
    S.tapE--;
    const m = pCare(p), gain = TAP * m;
    p.grow = Math.min(100, p.grow + gain); S.exp += 2;
    floatText('+' + gain.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + '%', 'xp', e.clientX - 18, e.clientY - 40);
    if (m < 1 && S.tapE % 5 === 4) toast('Tanaman kurang air, tap kurang efektif');
    if (p === S) checkStage(true);
    popPlot(i); levelCheck(); render();
    if (p.grow >= 100) toast('Matang! Tap petak untuk panen');
  }
  function onPlot(i, e) {
    const p = PL[i];
    if (!p.planted) { sel = i; renderPlots(); ask({ title: 'Tanam bibit apel?', name: 'Bibit Apel', price: 50 }, 'plant', i); return; }
    if (sel !== i && !(p.grow >= 100 && !p.dead)) { sel = i; renderPlots(); return; }
    sel = i;
    if (p.dead) { p.planted = false; toast('Pohon layu dibersihkan. Tanam lagi!'); render(); return; }
    if (p.grow >= 100) { harvestAt(i, e.clientX, e.clientY); return; }
    tapPlot(i, e);
  }

  // ---- aksi di panel ----
  function target() {
    const p = PL[sel];
    if (!p.planted) { toast('Petak kosong. Tap + untuk menanam'); return null; }
    if (p.dead) { toast('Pohon sudah layu. Tap petak untuk membersihkan'); return null; }
    return p;
  }
  function pourAt(i) {
    const fx = $('pour'), r = plotEls[i].getBoundingClientRect(), s = screenEl.getBoundingClientRect();
    fx.style.left = (r.left - s.left + r.width * .42) + 'px'; fx.style.top = (r.top - s.top + r.height * (i < 3 ? .02 : .0)) + 'px'; fx.style.width = '22cqw';
  }
  $('bSiram').addEventListener('click', () => {
    if (S.busy) return; const p = target(); if (!p) return; const i = sel;
    if (p.moist >= 95) { toast('Tanah sudah basah. Tidak perlu disiram'); return; }
    pourAt(i);
    playTool('water', () => { p.moist = Math.min(100, p.moist + WATER); S.exp += 3; if (p === S) lastWater = waterLv();
      floatText('+' + WATER + ' air', 'water', ...pc(i)); levelCheck(); render(); });
  });
  $('bPupuk').addEventListener('click', () => {
    if (S.busy) return; const p = target(); if (!p) return; const i = sel;
    if (now() < p.fertEnd) { toast('Pupuk masih aktif ' + mmss(p.fertEnd - now())); return; }
    if (S.fertStock <= 0) { toast('Pupuk habis. Beli di Shop'); return; }
    pourAt(i);
    playTool('fert', () => { S.fertStock--; p.fertEnd = now() + FERT_MS * (p === S ? POT.fert : 1); S.exp += 3;
      floatText('Subur x' + FERT_MULT, 'fert', ...pc(i)); levelCheck(); render(); });
  });
  $('bPangkas').addEventListener('click', () => {
    const p = target(); if (!p) return;
    if (p.grow < 30) { toast('Pohon masih terlalu kecil untuk dipangkas'); return; }
    if (p.pruned) { toast('Sudah dipangkas. Hasil panen +' + PRUNE); return; }
    p.pruned = 1; p.grow = Math.min(100, p.grow + 2); S.exp += 5; if (p === S) checkStage(true);
    floatText('Hasil +' + PRUNE, 'gold', ...pc(sel)); popPlot(sel); toast('Dipangkas! Panen berikutnya +' + PRUNE + ' apel'); levelCheck(); render();
  });
  $('bPercepat').addEventListener('click', () => {
    const p = target(); if (!p) return;
    if (p.grow >= 100) { toast('Sudah matang. Tap petak untuk panen'); return; }
    ask({ title: 'Percepat tumbuh +25%?', name: 'Percepat', gem: 5 }, 'boost', sel);
  });
  $('ihasil').addEventListener('click', e => {
    const p = PL[sel]; if (p.planted && !p.dead && p.grow >= 100) harvestAt(sel, e.clientX, e.clientY);
    else toast(p.planted ? 'Hasil panen: ' + (YIELD + p.pruned * PRUNE) + ' apel' : 'Petak kosong');
  });
  $('iinfo').addEventListener('click', () => {
    const p = PL[sel]; toast(p.planted ? 'Air ' + Math.round(p.moist) + '% · ' + statusOf(p) + ' · Pangkas = hasil +' + PRUNE : 'Tanam bibit apel Rp 50 Gold');
  });

  // ---- tumbuh petak lain (petak Home sudah diurus tick utama) ----
  setInterval(() => {
    PL.forEach(p => {
      if (p === S || !p.planted || p.dead) return;
      p.moist = Math.max(0, p.moist - DRAIN);
      p.dry = p.moist <= 0 ? p.dry + 1 : 0;
      if (p.dry >= 180) { p.dead = true; toast('Sebuah pohon layu karena kehausan!'); }
      if (p.grow < 100) p.grow = Math.min(100, p.grow + pRate(p));
    });
    renderPlots();
  }, 1000);

  applyPot();
  render();
