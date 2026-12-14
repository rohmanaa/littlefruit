import { $ } from '../utils/dom.js';
import { ASSET } from '../constants/assets.js';
import { DUNIA, KIT, CHECK } from '../constants/data.js';
import { S, ALLW, wState } from '../stores/state.js';
import { bump } from '../utils/helpers.js';
import { toast } from '../components/common/toast.js';
import { qadd } from '../services/progress.js';

export function initMap({ render, showTab, onBiomeOpen }) {
  const screenEl = $('screen');
  // ================= PETA: dunia-dunia (Grassland = dunia pertama) =================
  
  
  // Dunia 2-4: (lx, ly) = pusat ikon gembok di gambar peta 941x1672; (cx, cy) = pusat pulau
  
  
  DUNIA.slice(1).forEach(D => { D.soon = true; });   // dunia 2-4: hitam, Coming Soon
  // urutan buka: per dunia dari level terendah, dunia berikutnya menyambung dari area terakhir dunia sebelumnya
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
      } else { wState[w.n].open = true; onBiomeOpen && onBiomeOpen(); renderNodes(); toast('Area berhasil dibuka!', 'ok'); }
    }
  });
  ['tggift','klaim','rwtg'].forEach(id => $(id).addEventListener('click', () => {
    if (S.collected < S.goal) { toast('Kumpulkan ' + (S.goal - S.collected) + ' apel lagi'); return; }
    S.collected = 0; S.gem += 50; qadd('tclaim'); bump($('curGem')); render(); toast('Target tercapai! +50 Gem');
  }));
}
