// Profil Pemain: 5 tab (Profil, Statistik, Gelar, Aktivitas, Pengaturan).
// Angka asli diambil dari window.Game (main.js); sisanya angka contoh (BASE) yang ditambah aktivitas nyata.
(() => {
  const KEY = 'lf_prof', IMG = 'src/assets/images/profil/';
  const $ = id => document.getElementById(id);
  const im = (n, c) => '<img' + (c ? ' class="' + c + '"' : '') + ' src="' + IMG + n + '.webp" alt="">';
  const G = () => window.Game;
  const fmt = n => Math.round(n).toLocaleString('id-ID');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const day = t => { const d = new Date(t); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; };
  const GAME_NAME = 'Little Fruit';

  // angka contoh (dasar), ditambah aktivitas nyata selama bermain
  const BASE = { plant: 324, harvest: 684, sell: 52300, water: 280, fert: 186, other: 246, playMs: (12 * 60 + 36) * 6e4, days: 24, explore: 36, ach: 42, kebun: 0 };
  const BADGES = ['wb_sprout', 'wb_apple', 'wb_coins', 'wb_book', 'wb_map', 'bd_sprout', 'bd_apple', 'bd_coins', 'bd_map', 'bd_crown', 'bd_basket', 'bd_can', 'bd_weather'];

  // ---------- simpan ----------
  let P = {};
  try { P = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { P = {}; }
  const def = (o, k, v) => { if (o[k] === undefined) o[k] = v; };
  def(P, 'id', 'FT-' + (100000 + Math.floor(Math.random() * 900000)));
  def(P, 'title', 'andal'); def(P, 'badges', BADGES.slice(0, 5)); def(P, 'playMs', 0);
  def(P, 'first', day(Date.now()) - (BASE.days - 1)); def(P, 'rec', { harvest: 120, sell: 8500, online: 134 * 6e4 });
  def(P, 'set', {}); def(P, 'log', []);
  ['gelar', 'badge', 'friend', 'view', 'vib', 'cloud'].forEach(k => def(P.set, k, true));
  ['stat', 'hideOn'].forEach(k => def(P.set, k, false));
  def(P.set, 'mv', 80); def(P.set, 'sv', 80);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };

  // riwayat contoh supaya daftar tidak kosong (hanya sekali)
  if (!P.seeded) {
    const H = 36e5, now = Date.now();
    const seed = [
      ['water', 'Menyiram Tanaman', 'Menyiram 6 tanaman di kebun.', 'berkebun', 'ac_can', .5],
      ['harvest', 'Melakukan Panen', 'Memanen 12 buah Apel.', 'panen', 'ac_basket', 1.2],
      ['sell', 'Menjual Hasil Panen', 'Menjual buah senilai 2.400 Koin.', 'ekonomi', 'ac_coins', 1.7],
      ['plant', 'Menanam Bibit', 'Menanam 3 bibit baru.', 'berkebun', 'ac_sprout', 19],
      ['peta', 'Menjelajah Pulau', 'Menyelesaikan area Pulau Hijau.', 'eksplorasi', 'ac_map', 21],
      ['ach', 'Menyelesaikan Pencapaian', 'Meraih pencapaian “Perawat Hebat”.', 'lainnya', 'ac_trophy', 51]
    ];
    const ext = [['water', 'Menyiram Tanaman', 'Menyiram 4 tanaman di kebun.', 'berkebun', 'ac_can'], ['harvest', 'Melakukan Panen', 'Memanen 8 buah Apel.', 'panen', 'ac_basket'],
      ['sell', 'Menjual Hasil Panen', 'Menjual buah senilai 1.800 Koin.', 'ekonomi', 'ac_coins'], ['plant', 'Menanam Bibit', 'Menanam 2 bibit baru.', 'berkebun', 'ac_sprout']];
    for (let i = 0; i < 24; i++) { const e = ext[i % 4]; seed.push([e[0], e[1], e[2], e[3], e[4], 56 + i * 5.3]); }
    P.log = seed.map(s => ({ k: s[0], t: s[1], d: s[2], c: s[3], i: s[4], ts: now - s[5] * H, n: 1, seed: 1 })).concat(P.log);
    P.seeded = 1; save();
  }

  // ---------- waktu bermain ----------
  let lastTick = Date.now();
  setInterval(() => {
    const n = Date.now(), dt = Math.min(n - lastTick, 5000); lastTick = n;
    if (document.hidden) return;
    P.playMs += dt; P.ses = (P.ses || 0) + dt;
    if (P.ses > P.rec.online) P.rec.online = P.ses;
  }, 1000);
  setInterval(save, 15000);
  document.addEventListener('visibilitychange', save);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && open_) close(); });
  addEventListener('pagehide', save);

  // ---------- log aktivitas (dipanggil dari qadd di main.js) ----------
  const ACT = {
    water: ['Menyiram Tanaman', n => 'Menyiram ' + n + ' kali di kebun.', 'berkebun', 'ac_can'],
    plant: ['Menanam Bibit', n => 'Menanam ' + n + ' bibit baru.', 'berkebun', 'ac_sprout'],
    fert: ['Memupuk Tanaman', n => 'Memupuk ' + n + ' kali di kebun.', 'berkebun', 'ac_sprout'],
    prune: ['Memangkas Pohon', n => 'Memangkas ' + n + ' kali.', 'berkebun', 'ac_sprout'],
    harvest: ['Melakukan Panen', n => 'Memanen ' + n + ' buah Apel.', 'panen', 'ac_basket'],
    buy: ['Belanja di Toko', n => 'Membeli ' + n + ' item di toko.', 'ekonomi', 'ac_coins'],
    potbuy: ['Membeli Pot', n => 'Membeli ' + n + ' pot baru.', 'ekonomi', 'ac_coins'],
    tclaim: ['Klaim Hadiah', n => 'Mengklaim ' + n + ' hadiah.', 'ekonomi', 'ac_coins'],
    peta: ['Menjelajah Pulau', n => 'Membuka Peta Dunia' + (n > 1 ? ' ' + n + ' kali.' : '.'), 'eksplorasi', 'ac_map'],
    deco: ['Memasang Dekorasi', n => 'Memasang ' + n + ' dekorasi.', 'lainnya', 'ac_trophy']
  };
  function log(k, n) {
    const a = ACT[k]; if (!a) return;
    const top = P.log[0], t = Date.now();
    if (top && !top.seed && top.k === k && t - top.ts < 120000) { top.n += n; top.d = a[1](top.n); top.ts = t; }
    else P.log.unshift({ k, t: a[0], d: a[1](n), c: a[2], i: a[3], ts: t, n });
    if (P.log.length > 160) P.log.length = 160;
    if (k === 'harvest' && n > P.rec.harvest) P.rec.harvest = n;
    if (open_) { if (tab === 'aktivitas' || tab === 'statistik' || tab === 'profil') render(); }
  }

  // ---------- data turunan ----------
  const dec = () => { const g = G(); return g ? g.TOOLS.filter(t => t.pos && g.S.toolsOwned[t.id]).length : 0; };
  const hari = () => Math.max(BASE.days, day(Date.now()) - P.first + 1);
  const stat = () => {
    const g = G(), S = g.S, Q = g.QS;
    return {
      lv: S.lv, exp: S.exp, max: S.max, gold: S.gold,
      tanam: BASE.plant + Q.plant, panen: BASE.harvest + Q.harvest, jual: BASE.sell, aktif: S.plants, slots: S.slots, deco: dec(),
      water: BASE.water + Q.water, fert: BASE.fert + Q.fert, plant: BASE.plant + Q.plant, other: BASE.other + Q.prune + Q.deco + Q.buy,
      explore: Math.min(100, BASE.explore + Q.peta), peta: Q.peta,
      ach: Math.min(100, BASE.ach + Math.floor(Q.tclaim / 2)), hari: hari(), play: BASE.playMs + P.playMs
    };
  };
  const dur = ms => { const m = Math.floor(ms / 6e4); return m >= 60 ? Math.floor(m / 60) + ' jam ' + (m % 60) + ' menit' : m + ' menit'; };

  // ---------- gelar ----------
  const TITLES = [
    { id: 'andal', n: 'Petani Andal', d: 'Merawat tanaman dengan baik.', long: 'Petani berpengalaman dalam merawat berbagai tanaman.', bar: 'purple', ic: 'bd_sprout', p: s => [s.lv, 10] },
    { id: 'buah', n: 'Pecinta Buah', d: 'Mengumpulkan banyak jenis buah.', long: 'Pecinta sejati segala jenis buah.', bar: 'blue', ic: 'bd_apple', p: s => [1, 1] },
    { id: 'pulau', n: 'Penjelajah Pulau', d: 'Menjelajahi berbagai area di pulau.', long: 'Berani menjelajah ke seluruh penjuru pulau.', bar: 'green', ic: 'bd_map', p: s => [3 + s.peta, 3] },
    { id: 'dagang', n: 'Pedagang Cerdas', d: 'Melakukan banyak penjualan.', long: 'Pandai berdagang dan selalu untung.', bar: 'orange', ic: 'bd_coins', p: s => [s.jual, 10000] },
    { id: 'juragan', n: 'Juragan Koin', d: 'Kumpulkan 10.000 Koin.', long: 'Dompetnya selalu penuh koin.', bar: 'orange', ic: 'bd_crown', p: s => [s.gold, 10000] },
    { id: 'kolektor', n: 'Kolektor Buah', d: 'Kumpulkan 40 jenis buah.', long: 'Mengoleksi 40 jenis buah.', bar: 'blue', ic: 'bd_basket', p: s => [28, 40] },
    { id: 'rawat', n: 'Ahli Perawatan', d: 'Rawat tanaman 500 kali.', long: 'Tangan dingin perawat tanaman.', bar: 'blue', ic: 'bd_can', p: s => [s.water + s.fert, 500] },
    { id: 'legend', n: 'Petani Legendaris', d: 'Capai Level 50.', long: 'Legenda dunia perkebunan.', bar: 'purple', ic: 'bd_crown', sp: 1, p: s => [s.lv, 50] },
    { id: 'musim', n: 'Penakluk Musim', d: 'Selesaikan 10 event musim.', long: 'Menaklukkan setiap musim.', bar: 'green', ic: 'bd_weather', sp: 1, p: s => [6, 10] },
    { id: 'rajin', n: 'Pemanen Rajin', d: 'Panen 1.000 buah.', long: 'Rajin memanen setiap hari.', bar: 'orange', ic: 'bd_basket', p: s => [s.panen, 1000] },
    { id: 'hias', n: 'Pecinta Dekorasi', d: 'Pasang 30 dekorasi.', long: 'Kebunnya cantik penuh hiasan.', bar: 'green', ic: 'bd_sprout', p: s => [s.deco + 13, 30] },
    { id: 'setia', n: 'Tamu Setia', d: 'Bermain selama 30 hari.', long: 'Selalu kembali ke kebun.', bar: 'purple', ic: 'bd_weather', p: s => [s.hari, 30] }
  ];
  const tget = id => TITLES.find(t => t.id === id) || TITLES[0];
  const earned = (t, s) => { const [a, b] = t.p(s); return a >= b; };

  // ---------- ikon SVG ----------
  const BR = '#6b3410';
  const SV = {
    profil: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.4" fill="#fff4dc" stroke="' + BR + '" stroke-width="2.2"/><path d="M3.6 21c.4-4.6 3.8-7 8.4-7s8 2.4 8.4 7z" fill="#fff4dc" stroke="' + BR + '" stroke-width="2.2" stroke-linejoin="round"/></svg>',
    statistik: '<svg viewBox="0 0 24 24"><rect x="2.5" y="12" width="5" height="9.5" rx="1" fill="' + BR + '"/><rect x="9.5" y="6" width="5" height="15.5" rx="1" fill="' + BR + '"/><rect x="16.5" y="2" width="5" height="19.5" rx="1" fill="' + BR + '"/></svg>',
    aktivitas: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3" fill="#fff4dc" stroke="' + BR + '" stroke-width="2"/><path d="M3 10h18M8 2.5v5M16 2.5v5" stroke="' + BR + '" stroke-width="2.2" stroke-linecap="round"/><g fill="' + BR + '"><rect x="6" y="12.5" width="2.6" height="2.2"/><rect x="10.7" y="12.5" width="2.6" height="2.2"/><rect x="15.4" y="12.5" width="2.6" height="2.2"/><rect x="6" y="16.5" width="2.6" height="2.2"/><rect x="10.7" y="16.5" width="2.6" height="2.2"/><rect x="15.4" y="16.5" width="2.6" height="2.2"/></g></svg>',
    pengaturan: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6" fill="none" stroke="' + BR + '" stroke-width="4.2" stroke-dasharray="3.4 3.2"/><circle cx="12" cy="12" r="6.2" fill="none" stroke="' + BR + '" stroke-width="3.6"/></svg>',
    semua: '<svg viewBox="0 0 24 24" fill="none" stroke="' + BR + '" stroke-width="2.4"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
    cek: '<svg viewBox="0 0 24 24"><path d="M3.5 12.5l5.2 5.2L20.5 5.8" fill="none" stroke="#2fa51a" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    kunci: '<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3" fill="none" stroke="' + BR + '" stroke-width="2.4"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="#d9b27a" stroke="' + BR + '" stroke-width="2"/><circle cx="12" cy="15.3" r="1.7" fill="' + BR + '"/></svg>',
    cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="#fff4dc" stroke="#7a4a2a" stroke-width="2.2"/><path d="M3.5 10h17M8 2.8v4M16 2.8v4" stroke="#7a4a2a" stroke-width="2.2" stroke-linecap="round"/></svg>',
    cv: '<svg class="cv" viewBox="0 0 14 22"><path d="M3 3l8 8-8 8" fill="none" stroke="#5b2a14" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    kiri: '<svg viewBox="0 0 14 22"><path d="M11 3L3 11l8 8" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    kanan: '<svg viewBox="0 0 14 22"><path d="M3 3l8 8-8 8" fill="none" stroke="#fff" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const TABS = [['profil', 'Profil', SV.profil], ['statistik', 'Statistik', SV.statistik], ['gelar', 'Gelar', im('ic_crown2')], ['aktivitas', 'Aktivitas', SV.aktivitas], ['pengaturan', 'Pengaturan', SV.pengaturan]];

  // ---------- kerangka ----------
  const root = $('profile');
  let open_ = false, tab = 'profil', gFil = 'semua', aFil = 'semua', aPg = 0, edBadge = false, edName = false;
  root.innerHTML =
    '<div class="pf-frame"><div class="shop-head"><b class="gt">Profil Pemain</b><button data-a="back" aria-label="Tutup profil"><img src="src/assets/images/ui_btn_close.webp" alt=""></button></div>' +
    '<div class="pf-tabs" id="pfTabs"></div><div class="pf-body" id="pfBody"></div></div>';
  const body = $('pfBody');

  const nameNow = () => { const e = $('nm'); return (P.name || (e && e.textContent) || 'PetaniBuah'); };
  const bar = (pct, txt, c) => '<div class="ui-bar"><i class="' + (c || '') + '" style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i>' + (txt ? '<b>' + txt + '</b>' : '') + '</div>';
  const plaque = t => '<div class="pf-plq">' + im('bar_' + t.bar) + im(t.ic, 'ic') + '<b>' + esc(t.n) + '</b></div>';

  // ---------- tab: Profil ----------
  function vProfil(s) {
    const t = tget(P.title), pct = s.exp / s.max * 100;
    return '<div class="pf-pane">' +
      '<div class="pf-card pf-who">' +
        '<div class="pf-av">' + im('av_boy') + '<button class="ui-btn sq pf-edit" data-a="soon" aria-label="Ubah avatar">' + im('ic_pencil') + '</button></div>' +
        '<div class="pf-right">' + im('il_house', 'pf-home') +
          '<div class="pf-nrow">' + (edName ? '<input class="pf-nm-in" id="pfNm" maxlength="14" value="' + esc(nameNow()) + '">' : '<span class="pf-nm lil">' + esc(nameNow()) + '</span>') + '<button class="ui-btn sq pf-sq" data-a="name" aria-label="Ubah nama">' + im('ic_pencil') + '</button></div>' +
          '<div class="pf-id">ID : ' + P.id + '<button data-a="copy" aria-label="Salin ID">' + im('ic_copy') + '</button></div>' +
          '<div class="pf-lv"><div class="sh">' + im('lv_shield') + '<span>Lv</span><b class="lil">' + s.lv + '</b></div>' + bar(pct, fmt(s.exp) + ' / ' + fmt(s.max) + ' XP') + '</div>' +
        '</div>' +
        '<div class="pf-ttl">' + plaque(t) + '<button class="ui-btn pf-ybtn" data-a="tab:gelar">Ganti Gelar</button></div>' +
      '</div>' +
      '<div class="pf-card"><div class="pf-bhead"><span class="ui-chip pf-chip">' + im('il_star') + 'Badge Pilihan</span><button class="ui-btn n lg pf-ghost" data-a="edbadge">' + im('ic_pencil') + '<span>' + (edBadge ? 'Selesai' : 'Ubah<br>Tampilan') + '</span></button></div>' +
        '<div class="pf-badges">' + P.badges.map((b, i) => '<button class="' + (edBadge ? 'ed' : '') + '" data-a="badge:' + i + '">' + im(b) + '</button>').join('') + '</div></div>' +
      '<div class="pf-card pf-grow"><span class="pf-h">' + im('ic_leaves') + 'Ringkasan Perkembangan</span><div class="pf-sum">' +
        tile('st_pot', 'Tanaman Aktif', s.aktif) + tile('st_apple', 'Total Panen', fmt(s.panen)) + tile('st_coins', 'Total Penjualan', fmt(s.jual)) + tile('st_plot', 'Petak Kebun', s.aktif + ' / ' + Math.max(12, s.slots)) + tile('st_flower', 'Dekorasi Terpasang', s.deco) + '</div></div>' +
      '<div class="pf-card pf-two"><div class="pf-ach"><span class="pf-h">' + im('il_trophy') + 'Pencapaian</span><div class="t">' + s.ach + ' / 100</div>' + bar(s.ach, s.ach + '%', 'b') + '</div>' +
        '<div><span class="pf-h">' + im('il_star') + 'Level Berikutnya</span><div class="pf-next"><p>Capai ' + fmt(s.max) + ' XP untuk naik ke<br>Level ' + (s.lv + 1) + '</p>' + im('il_gift') + '</div></div></div>' +
      '</div>';
  }
  const tile = (i, l, v) => '<div class="pf-tile">' + im(i) + '<span>' + l + '</span><b>' + v + '</b></div>';

  // ---------- tab: Statistik ----------
  function vStat(s) {
    const tot = s.plant + s.water + s.fert + s.other, a = [['Menanam', s.plant, '#5fcb2e'], ['Menyiram', s.water, '#33a8f5'], ['Memupuk', s.fert, '#a855e8'], ['Lainnya', s.other, '#ffbf1f']];
    let acc = 0; const cg = a.map(x => { const from = acc / tot * 100; acc += x[1]; return x[2] + ' ' + from + '% ' + acc / tot * 100 + '%'; }).join(',');
    const lvs = [4, 3, 2, 1, 0].map(d => s.lv - d), hts = [34, 52, 70, 88, 100];
    return '<div class="pf-pane">' +
      '<div class="pf-card pf-sh">' + im('il_house', 'home') + '<div class="mid"><h2 class="lil">Statistik Permainan</h2><div class="pf-time">' + im('st_clock') + '<div><small>Total Waktu Bermain</small><b>' + dur(s.play) + '</b></div></div></div>' +
        '<div class="pf-cal"><div class="top">Hari Main</div><div class="bt"><b class="lil">' + s.hari + '</b><small>Hari</small></div></div></div>' +
      '<div class="pf-card pf-s4">' + tile('st_pot', 'Tanaman Ditanam', fmt(s.tanam)) + tile('st_basket', 'Total Panen', fmt(s.panen)) + tile('st_coins', 'Total Penjualan', fmt(s.jual)) + tile('st_plot', 'Petak Kebun Aktif', s.aktif + ' / ' + Math.max(12, s.slots)) + '</div>' +
      '<div class="pf-ch pf-grow">' +
        '<div class="pf-card"><span class="pf-h">' + im('ic_leaves') + 'Aktivitas Berkebun</span><div class="pf-donut"><div class="pf-dn" style="background:conic-gradient(' + cg + ')"><div><small>Total</small><b class="lil">' + fmt(tot) + '</b><small>Aktivitas</small></div></div>' +
          '<div class="pf-leg">' + a.map(x => '<p><i style="background:' + x[2] + '"></i>' + x[0] + '<em>' + Math.round(x[1] / tot * 100) + '%</em></p>').join('') + '</div></div></div>' +
        '<div class="pf-card"><span class="pf-h">' + im('il_star') + 'Perkembangan Level</span><div class="pf-lvc">' + lvs.map((l, i) => '<div class="c' + (i === 4 ? ' cur' : '') + '"><i style="height:' + hts[i] + '%"></i>' + (i === 4 ? im('il_star') : '') + '<em>' + l + '</em></div>').join('') + '</div><div class="pf-lvx"></div></div></div>' +
      '<div class="pf-ch pf-grow">' +
        '<div class="pf-card pf-rec"><span class="pf-h">' + im('il_trophy') + 'Rekor Pribadi</span>' +
          '<p>' + im('st_apple') + 'Panen Terbanyak<b>' + fmt(P.rec.harvest) + '</b></p><p>' + im('st_coins') + 'Penjualan Terbesar<b>' + fmt(P.rec.sell) + '</b></p><p>' + im('st_clock') + 'Waktu Online Terlama<b>' + dur(P.rec.online) + '</b></p></div>' +
        '<div class="pf-card"><span class="pf-h">' + im('ic_medal') + 'Ringkasan Progres</span><div class="pf-prg">' +
          prg('ac_sprout', 'Pengembangan Kebun', Math.round(s.slots / Math.max(12, s.slots) * 100), '') + prg('wb_book', 'Eksplorasi Pulau', s.explore, 'b') + prg('ic_crown2', 'Pencapaian', s.ach, 'p') + '</div></div></div>' +
      '</div>';
  }
  const prg = (i, l, v, c) => im(i) + '<div><small>' + l + '</small>' + bar(v, '', c).replace('class="ui-bar"', 'class="ui-bar sm"') + '</div><b>' + v + '%</b>';

  // ---------- tab: Gelar ----------
  function vGelar(s) {
    const list = TITLES.map(t => ({ t, e: earned(t, s) }));
    const n = list.filter(x => x.e).length, a = tget(P.title);
    const shown = list.filter(x => gFil === 'semua' || (gFil === 'diperoleh' && x.e) || (gFil === 'terkunci' && !x.e) || (gFil === 'spesial' && x.t.sp));
    const FB = [['semua', 'Semua', SV.semua], ['diperoleh', 'Diperoleh', SV.cek], ['terkunci', 'Terkunci', SV.kunci], ['spesial', 'Spesial', im('il_star')]];
    return '<div class="pf-pane">' +
      '<div class="pf-card pf-act">' + im('il_char_point', 'ch') + '<div class="c"><span class="pf-lbl lil">Gelar Aktif</span>' + plaque(a) + '<p>' + esc(a.long).replace(/ (dalam|di) /, '<br>$1 ') + '</p></div></div>' +
      '<div class="pf-fil">' + FB.map(f => '<button class="ui-tab sm pf-fb' + (gFil === f[0] ? ' on' : '') + '" data-a="gf:' + f[0] + '">' + f[2] + f[1] + '</button>').join('') + '<div class="pf-tot">' + im('ic_crown2') + '<div>Total Gelar<b>' + n + ' / ' + TITLES.length + '</b></div></div></div>' +
      '<div class="pf-tg pf-grow">' + (shown.length ? shown.map(x => {
        const t = x.t, on = x.e && P.title === t.id, [p, g] = t.p(s);
        return '<button class="pf-tc' + (on ? ' on' : x.e ? '' : ' lk') + '" data-a="title:' + t.id + '">' + (on ? '<span class="st">Aktif</span>' : x.e ? '<span class="st">Diperoleh</span>' : '<span class="st"></span>') +
          plaque(t) + '<p>' + esc(t.d) + '</p>' + (x.e ? '' : bar(p / g * 100, fmt(Math.min(p, g)) + ' / ' + fmt(g))) + '</button>';
      }).join('') : '<div class="pf-empty" style="grid-column:1/-1">Belum ada gelar di kategori ini.</div>') + '</div></div>';
  }

  // ---------- tab: Aktivitas ----------
  const CATS = [['semua', 'Semua', SV.semua], ['berkebun', 'Berkebun', im('ac_sprout')], ['panen', 'Panen', im('ac_basket')], ['ekonomi', 'Ekonomi', im('ac_coins')], ['eksplorasi', 'Eksplorasi', im('ac_map')], ['lainnya', 'Lainnya', '<svg viewBox="0 0 24 24"><g fill="none" stroke="' + BR + '" stroke-width="2.4"><circle cx="4.5" cy="12" r="2.4"/><circle cx="12" cy="12" r="2.4"/><circle cx="19.5" cy="12" r="2.4"/></g></svg>']];
  const when = ts => {
    const d = new Date(ts), hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), k = day(Date.now()) - day(ts);
    return (k <= 0 ? 'Hari ini' : k === 1 ? 'Kemarin' : k + ' hari lalu') + '<br>' + hm;
  };
  function vAkt() {
    const all = P.log.filter(l => aFil === 'semua' || l.c === aFil), pages = Math.max(1, Math.ceil(all.length / 6));
    aPg = Math.min(aPg, pages - 1);
    return '<div class="pf-pane">' +
      '<div class="pf-card pf-ah">' + im('av_boy', 'ch') + '<div><h2 class="lil">Riwayat Aktivitas</h2><p>Catatan kegiatan kamu di ' + GAME_NAME + '.</p></div>' + im('ac_calendar', 'ic') + '</div>' +
      '<div class="pf-fil">' + CATS.map(f => '<button class="ui-tab sm pf-fb' + (aFil === f[0] ? ' on' : '') + '" style="font-size:calc(25*var(--p))" data-a="af:' + f[0] + '">' + f[2] + f[1] + '</button>').join('') + '</div>' +
      '<div class="pf-lst pf-grow">' + (all.length ? all.slice(aPg * 6, aPg * 6 + 6).map(l => '<div class="pf-ar">' + im(l.i) + '<div><b>' + esc(l.t) + '</b><span>' + esc(l.d) + '</span></div><div class="tm">' + SV.cal + '<span>' + when(l.ts) + '</span></div></div>').join('') : '<div class="pf-empty">Belum ada aktivitas.</div>') + '</div>' +
      '<div class="pf-card pf-pg"><button class="nv" data-a="pg:-1"' + (aPg === 0 ? ' disabled' : '') + '>' + SV.kiri + '</button><div>Halaman ' + (aPg + 1) + ' / ' + pages + '</div><button class="nv" data-a="pg:1"' + (aPg >= pages - 1 ? ' disabled' : '') + '>' + SV.kanan + '</button></div>' +
      '</div>';
  }

  // ---------- tab: Pengaturan ----------
  const sw = k => '<button class="ui-switch pf-sw' + (P.set[k] ? ' on' : '') + '" data-a="sw:' + k + '" role="switch" aria-checked="' + !!P.set[k] + '"></button>';
  const rg = k => '<input class="ui-range pf-rg" type="range" min="0" max="100" value="' + P.set[k] + '" style="--v:' + P.set[k] + '%" data-rg="' + k + '">';
  const row = (i, l, c) => '<div class="pf-row">' + (i.startsWith('<') ? i : im(i)) + '<span>' + l + '</span>' + c + '</div>';
  const nav = (i, l, a) => '<button class="pf-row nav" data-a="' + a + '">' + im(i) + '<span>' + l + '</span>' + SV.cv + '</button>';
  const grp = (t, ti, ill, rows) => '<div class="pf-card pf-sg"><div class="l"><span class="ui-chip pf-chip">' + im(ti) + t + '</span>' + im(ill) + '</div><div class="r">' + rows + '</div></div>';
  function vSet() {
    return '<div class="pf-pane">' +
      '<div class="pf-card pf-sh" >' + im('il_char_point', 'home') + '<div class="mid" style="align-items:flex-start"><h2 class="lil">Pengaturan Profil</h2><div style="font-size:calc(26*var(--p));line-height:1.2">Atur tampilan, privasi, dan preferensi akun kamu di ' + GAME_NAME + '.</div></div>' + im('il_gears', 'home') + '</div>' +
      grp('Tampilan Profil', 'ic_crown', 'il_idcard', row('ic_crown2', 'Tampilkan Gelar', sw('gelar')) + row('ic_medal', 'Tampilkan Badge Pencapaian', sw('badge')) + row('ic_eye', 'Tampilkan Statistik Singkat', sw('stat'))) +
      grp('Privasi', 'il_shield_lock', 'il_shield_lock', row('ic_group', 'Izinkan pemain lain melihat profil', sw('view')) + row('ic_adduser', 'Izinkan permintaan pertemanan', sw('friend')) + row('ic_eyeoff', 'Sembunyikan waktu terakhir online', sw('hideOn'))) +
      grp('Preferensi Game', 'il_gamepad', 'il_gamepad', row('ic_speaker', 'Musik Latar', rg('mv')) + row('ic_speaker', 'Efek Suara (SFX)', rg('sv')) + row('ic_vibrate', 'Getaran', sw('vib'))) +
      grp('Akun', 'ic_cloudsync', 'il_cloud', row('ic_cloudsync', 'Simpan Progress ke Cloud', sw('cloud')) + nav('ic_logout', 'Kelola Akun (Login / Tautkan)', 'acc') + nav('ic_trash', 'Hapus Akun', 'del')) +
      '</div>';
  }

  // ---------- render ----------
  function render() {
    if (!open_ || !G()) return;
    const keep = body.scrollTop;
    $('pfTabs').innerHTML = TABS.map(t => '<button class="ui-tab pf-tab' + (tab === t[0] ? ' on' : '') + '" data-a="tab:' + t[0] + '">' + t[2] + t[1] + '</button>').join('');
    const s = stat();
    body.innerHTML = { profil: vProfil, statistik: vStat, gelar: vGelar, aktivitas: vAkt, pengaturan: vSet }[tab](s);
    body.scrollTop = keep;
    if (edName) { const i = $('pfNm'); if (i) { i.focus(); i.select(); } }
  }
  const say = m => window.toastMsg && window.toastMsg(m);

  // ---------- pengaturan: terapkan ke audio ----------
  function applyAudio() {
    if (!window.Snd) return;
    if (window.Snd.vol) { window.Snd.vol('mv', P.set.mv / 80); window.Snd.vol('sv', P.set.sv / 80); }
    window.Snd.cfg.vib = !!P.set.vib;
  }

  // ---------- kelola & hapus akun (modal reusable) ----------
  const accM = $('accModal'), delM = $('delModal');
  function openAcc() {
    $('accBody').innerHTML =
      '<div class="acc-row"><span>Status</span><b>Tamu (belum tertaut)</b></div>' +
      '<div class="acc-row"><span>Nama</span><b>' + esc(nameNow()) + '</b></div>' +
      '<div class="acc-row"><span>ID Pemain</span><b>' + esc(P.id) + '</b></div>' +
      '<p class="acc-note">Progres kamu tersimpan di perangkat ini. Login dan tautkan akun (Google / Facebook) agar progres bisa dipindah ke perangkat lain.</p>' +
      '<div class="ubtns acc-btns"><button class="ubtn b off" data-act="acc-soon">Tautkan Akun</button><button class="ubtn" data-act="acc-copy">Salin ID</button></div>';
    accM.hidden = false;
  }
  function openDel() {
    $('delBody').innerHTML =
      '<p class="acc-note"><b>Semua data akun ini akan dihapus permanen</b>: profil, gelar, pengaturan, dan progres daily reward di perangkat ini. Tindakan ini tidak bisa dibatalkan.</p>' +
      '<p class="acc-note">Ketik <b>HAPUS</b> untuk melanjutkan:</p>' +
      '<input class="acc-in" id="delIn" autocomplete="off" autocapitalize="characters" placeholder="HAPUS">' +
      '<div class="ubtns acc-btns"><button class="ubtn" data-act="del-close">Batal</button><button class="ubtn o off" id="delGo" data-act="del-go">Hapus Akun</button></div>';
    delM.hidden = false;
    const i = $('delIn'); i.addEventListener('input', () => $('delGo').classList.toggle('off', i.value.trim().toUpperCase() !== 'HAPUS'));
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'acc-close') accM.hidden = true;
    else if (a === 'del-close') delM.hidden = true;
    else if (a === 'acc-soon') say('Login / Tautkan segera hadir!');
    else if (a === 'acc-copy') { try { navigator.clipboard.writeText(P.id); } catch (x) {} say('ID berhasil disalin'); }
    else if (a === 'del-go') {
      if (b.classList.contains('off')) { say('Ketik HAPUS dulu'); return; }
      try { Object.keys(localStorage).filter(k => k.indexOf('lf_') === 0).forEach(k => localStorage.removeItem(k)); } catch (x) {}
      location.reload();
    }
  });

  // ---------- interaksi ----------
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const [a, v] = b.dataset.a.split(':');
    if (a === 'back') close();
    else if (a === 'tab') { tab = v; edBadge = false; edName = false; render(); body.scrollTop = 0; }
    else if (a === 'soon') say('Segera hadir!');
    else if (a === 'acc') openAcc();
    else if (a === 'del') openDel();
    else if (a === 'copy') { try { navigator.clipboard.writeText(P.id); } catch (x) {} say('ID berhasil disalin'); }
    else if (a === 'name') {
      if (!edName) { edName = true; render(); return; }
      const i = $('pfNm'), nv = (i && i.value.trim()) || ''; edName = false;
      if (nv) { P.name = nv; $('nm').textContent = nv; save(); say('Nama berhasil diubah'); }
      render();
    }
    else if (a === 'edbadge') { edBadge = !edBadge; if (edBadge) say('Sentuh badge untuk menggantinya'); render(); }
    else if (a === 'badge') { if (!edBadge) return; const i = +v, cur = BADGES.indexOf(P.badges[i]); P.badges[i] = BADGES[(cur + 1) % BADGES.length]; save(); render(); }
    else if (a === 'gf') { gFil = v; render(); }
    else if (a === 'af') { aFil = v; aPg = 0; render(); }
    else if (a === 'pg') { aPg = Math.max(0, aPg + +v); render(); }
    else if (a === 'title') {
      const t = tget(v), s = stat();
      if (!earned(t, s)) { const [p, g] = t.p(s); say('Gelar terkunci: ' + t.d + ' (' + fmt(Math.min(p, g)) + '/' + fmt(g) + ')'); return; }
      P.title = t.id; save(); render(); say('Gelar aktif: ' + t.n);
    }
    else if (a === 'sw') { P.set[v] = !P.set[v]; save(); if (v === 'vib' && P.set.vib && navigator.vibrate) navigator.vibrate(30); applyAudio(); render(); }
  });
  body.addEventListener('input', e => {
    const r = e.target.closest('[data-rg]'); if (!r) return;
    P.set[r.dataset.rg] = +r.value; r.style.setProperty('--v', r.value + '%'); applyAudio();
  });
  body.addEventListener('change', e => { if (e.target.closest('[data-rg]')) { save(); if (e.target.dataset.rg === 'sv' && window.Snd) window.Snd.sfx('coin', 0); } });
  body.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'pfNm') root.querySelector('[data-a="name"]').click(); });

  // ---------- buka / tutup ----------
  function openP(fromRoute) {
    if (open_) return;
    open_ = true; tab = 'profil'; edBadge = false; edName = false; aPg = 0;
    root.hidden = false; $('profscrim').hidden = false; render(); body.scrollTop = 0;
    if (!fromRoute) history.pushState({ prof: 1 }, '', '#/profil');
  }
  function close(fromRoute) {
    if (!open_) return;
    open_ = false; root.hidden = true; $('profscrim').hidden = true; save();
    if (!fromRoute) { if (history.state && history.state.prof) history.back(); else if (G()) history.replaceState({ tab: 'Home' }, '', G().homeRoute()); }
  }
  if (P.name) { const e = $('nm'); if (e) e.textContent = P.name; }
  applyAudio();
  window.Prof = { open: openP, close, log };
})();
