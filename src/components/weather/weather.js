import '../common/modal.js';   // modal.js harus jalan dulu (mengubah [data-modal] jadi elemen)
import { ASSET_DIR } from '../../constants/assets.js';
import { Snd } from '../audio/audio.js';
// Cuaca: berganti berdasarkan jam (sama setelah reload). Efek ringan ke permainan + tampilan hujan/petir + info.
  const $ = id => document.getElementById(id);
  const W = ASSET_DIR.weather;
  const SLOT = 4 * 60 * 1000;  // ganti cuaca tiap 4 menit
  const TYPES = {
    sunny:  { n: 'Cerah',        ic: 'i_sun',    big: 'w_sun_cloud', w: 32, amb: 'garden',  d: 'Langit cerah. Tanah cepat kering, tapi tanaman tumbuh sedikit lebih cepat.', fx: ['Tanah mengering 20% lebih cepat', 'Tumbuh +10%'], drain: 1.2, grow: 1.1, rain: 0 },
    partly: { n: 'Berawan Tipis', short: 'Berawan', ic: 'i_partly', big: 'w_partly',   w: 26, amb: 'garden',  d: 'Matahari malu-malu di balik awan. Cuaca paling santai untuk berkebun.', fx: ['Tidak ada pengaruh'], drain: 1, grow: 1, rain: 0 },
    cloud:  { n: 'Mendung',      ic: 'i_cloud',  big: 'w_partly',    w: 12, amb: 'garden',  d: 'Langit abu-abu, udara sejuk. Tanah lebih lambat kering.', fx: ['Tanah mengering 20% lebih lambat'], drain: .8, grow: 1, rain: 0 },
    rain:   { n: 'Hujan',        ic: 'i_rain',   big: 'w_rain',      w: 20, amb: 'rain',    d: 'Hujan turun. Semua tanaman disiram alam, tidak perlu menyiram. Genangan mulai muncul di petak.', fx: ['Tanah terisi air otomatis', 'Bibit ditimbun disiram hujan', 'Tumbuh +5%'], drain: .5, grow: 1.05, rain: 5 },
    storm:  { n: 'Badai',        ic: 'i_storm',  big: 'w_storm',     w: 10, amb: 'rain', d: 'Hujan deras dan petir! Tanah cepat penuh air dan genangan makin luas.', fx: ['Tanah terisi air otomatis', 'Bibit ditimbun disiram hujan', 'Tumbuh +15%'], drain: .3, grow: 1.15, rain: 8 },
  };
  const KEYS = Object.keys(TYPES), TOTAL = KEYS.reduce((a, k) => a + TYPES[k].w, 0);
  const hash = n => { n = (n ^ 61) ^ (n >>> 16); n = (n + (n << 3)) | 0; n ^= n >>> 4; n = Math.imul(n, 0x27d4eb2d); n ^= n >>> 15; return (n >>> 0) / 4294967296; };
  const kindAt = s => { let r = hash(s * 2654435761 % 4294967296) * TOTAL; for (const k of KEYS) { r -= TYPES[k].w; if (r < 0) return k; } return 'partly'; };
  const slot = () => Math.floor(Date.now() / SLOT);
  let cur = kindAt(slot());
  const todName = () => { const h = new Date().getHours(); return h >= 5 && h < 10 ? ['t_dawn', 'Pagi'] : h < 16 ? ['t_day', 'Siang'] : h < 19 ? ['t_dusk', 'Sore'] : ['t_night', 'Malam']; };

  // ---- chip di HUD (hanya di Rawat) ----
  const chip = document.createElement('button'); chip.type = 'button'; chip.id = 'wxchip'; chip.className = 'a rw wxchip'; chip.setAttribute('aria-label', 'Cuaca');
  chip.innerHTML = '<img class="wi" alt=""><span class="wt"></span>';
  document.querySelector('.ly-top').append(chip);
  const snd = document.createElement('button'); snd.type = 'button'; snd.id = 'sndbtn'; snd.className = 'a rw wxchip sndbtn'; snd.setAttribute('aria-label', 'Suara');
  document.querySelector('.ly-top').append(snd);
  const sndIcon = () => { const on = Snd && (Snd.cfg.music || Snd.cfg.sfx); snd.innerHTML = on ? '&#128266;' : '&#128263;'; };
  sndIcon();

  // ---- lapisan visual ----
  const fx = document.createElement('div'); fx.id = 'wxfx'; fx.setAttribute('aria-hidden', 'true');
  fx.innerHTML = '<div class="wx-tint"></div><canvas class="wx-cv"></canvas><div class="wx-flash"></div><div class="wx-sun"></div>';
  document.getElementById('screen').insertBefore(fx, document.querySelector('.ly-top'));
  const cv = fx.querySelector('canvas'), ctx = cv.getContext('2d'), flash = fx.querySelector('.wx-flash');
  let drops = [], cw = 0, ch = 0, raf = 0, nextBolt = 0;
  function size() { const r = fx.getBoundingClientRect(); cw = cv.width = Math.max(1, r.width | 0); ch = cv.height = Math.max(1, r.height | 0); }
  new ResizeObserver(size).observe(fx); size();
  let inten = 0, shape = { want: 150, sp: 1, slant: .14 };   // inten: 0..1, naik/turun pelan supaya hujan muncul & reda halus
  function loop(t) {
    raf = 0; const T = TYPES[cur], on = !!T.rain;
    if (on) shape = { want: cur === 'storm' ? 260 : 150, sp: cur === 'storm' ? 1.35 : 1, slant: cur === 'storm' ? .28 : .14 };
    inten += ((on ? 1 : 0) - inten) * .018;
    if (!on && inten < .01) { inten = 0; drops = []; ctx.clearRect(0, 0, cw, ch); return; }
    while (drops.length < shape.want) drops.push({ x: Math.random() * (cw * 1.2), y: Math.random() * ch, l: (.03 + Math.random() * .03) * ch, v: (.012 + Math.random() * .01) * ch });
    const n = Math.round(shape.want * inten);
    ctx.clearRect(0, 0, cw, ch); ctx.lineWidth = Math.max(1, cw / 560); ctx.strokeStyle = 'rgba(210,235,255,' + (.4 * Math.min(1, inten * 1.5)).toFixed(3) + ')'; ctx.beginPath();
    for (let k = 0; k < drops.length; k++) {
      const d = drops[k];
      if (k < n) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.l * shape.slant, d.y + d.l); }
      d.y += d.v * shape.sp; d.x -= d.v * shape.sp * shape.slant;
      if (d.y > ch) { d.y = -d.l; d.x = Math.random() * cw * 1.2; }
    }
    ctx.stroke();
    if (cur === 'storm' && t > nextBolt) {
      nextBolt = t + 4500 + Math.random() * 7000;
      flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
      if (fx.offsetParent && Snd) setTimeout(() => { if (cur === 'storm') Snd.sfx('thunder', 500); }, 250 + Math.random() * 600);   // petir menyusul tepat setelah kilat
    }
    raf = requestAnimationFrame(loop);
  }

  function apply(announce) {
    const T = TYPES[cur];
    fx.dataset.w = cur; chip.querySelector('.wi').src = W + T.ic + '.webp'; chip.querySelector('.wt').textContent = T.short || T.n;
    nextBolt = performance.now() + 2500;
    if (!raf) raf = requestAnimationFrame(loop);   // hujan dibiarkan reda perlahan (loop berhenti sendiri saat sudah hilang)
    if (Snd) Snd.amb(T.amb);
    if (announce && window.toastMsg) window.toastMsg('Cuaca: ' + T.n);
    if (!modal.hidden) render();
  }

  // ---- modal info (memakai modal reusable) ----
  const modal = $('wxModal');
  const body = $('wxBody');
  const fmtT = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function render() {
    const T = TYPES[cur], rest = (slot() + 1) * SLOT - Date.now(), td = todName();
    let fc = '';
    for (let i = 1; i <= 3; i++) { const k = kindAt(slot() + i), K = TYPES[k]; fc += `<div class="wxf"><img src="${W}${K.ic}.webp" alt=""><b>${K.n}</b><em>+${i * 4}m</em></div>`; }
    body.innerHTML = `<div class="wxbig"><img src="${W}${T.big}.webp" alt=""></div>
      <div class="wxname"><b>${T.n}</b><span><img src="${W}${td[0]}.webp" alt="">${td[1]}</span></div>
      <div class="kdesc">${T.d}</div>
      <ul class="wxfx">${T.fx.map(x => `<li>${x}</li>`).join('')}</ul>
      <div class="wxnext">Berganti dalam <b id="wxLeft">${fmtT(rest)}</b></div>
      <div class="wxfc">${fc}</div>
      <div class="ubtns"><button class="ubtn ${Snd.cfg.music ? '' : 'off'}" data-snd="music">Musik: ${Snd.cfg.music ? 'Nyala' : 'Mati'}</button><button class="ubtn ${Snd.cfg.sfx ? '' : 'off'}" data-snd="sfx">Efek: ${Snd.cfg.sfx ? 'Nyala' : 'Mati'}</button></div>`;
  }
  const open = on => { if (on) render(); modal.hidden = !on; };
  chip.addEventListener('click', () => open(true));
  snd.addEventListener('click', () => open(true));
  modal.addEventListener('click', e => {
    if (e.target.closest('[data-act="close"]')) return open(false);
    const b = e.target.closest('[data-snd]'); if (!b) return;
    Snd.set(b.dataset.snd, !Snd.cfg[b.dataset.snd]); render(); sndIcon();
  });

  let lastSlot = slot(), pud = 0, off = false;
  const plotsEl = $('plots');
  setInterval(() => {
    pud = Math.max(0, Math.min(1, pud + (cur === 'storm' ? 1 / 10 : cur === 'rain' ? 1 / 20 : -1 / 90)));   // genangan naik saat hujan, surut perlahan
    if (plotsEl) plotsEl.style.setProperty('--pud', pud.toFixed(3));
    if (off) return;
    if (slot() !== lastSlot) { lastSlot = slot(); const k = kindAt(lastSlot); if (k !== cur) { cur = k; apply(true); } }
    const l = $('wxLeft'); if (l && !modal.hidden) l.textContent = fmtT((slot() + 1) * SLOT - Date.now());
  }, 1000);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });

  export const Wx = {
    get kind() { return cur; }, get info() { return TYPES[cur]; },
    drain: () => off ? 1 : TYPES[cur].drain, grow: () => off ? 1 : TYPES[cur].grow, rain: () => off ? 0 : TYPES[cur].rain,
    enable(on) { if (on === !off) return; off = !on; chip.style.display = on ? '' : 'none'; if (off) { pud = 0; cur = 'partly'; apply(false); } else { lastSlot = slot(); cur = kindAt(lastSlot); apply(false); } },
    close: () => open(false), puddle: v => { pud = v; }, set(k) { if (TYPES[k]) { cur = k; apply(false); } },
  };
  apply(false);
