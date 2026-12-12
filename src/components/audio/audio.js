import { ASSET_DIR } from '../../constants/assets.js';
// Audio: musik (BGM), efek (SFX) dan suara cuaca. Browser baru boleh bunyi setelah ada sentuhan pertama.
  const D = ASSET_DIR.audio;
  const BGM = { garden: 'bgm-main-garden.ogg', relax: 'bgm-relaxing.ogg', acoustic: 'bgm-acoustic.ogg' };
  const SFX = { click: 'sfx-button-click.mp3', water: 'sfx-watering.mp3', dig: 'sfx-shovel.mp3', grow: 'sfx-plant-grow.mp3', harvest: 'sfx-harvest.mp3', buy: 'sfx-purchase.mp3', coin: 'sfx-coin.mp3', thunder: 'sfx-thunder.mp3' };
  const AMB = { garden: 'ambience-garden.mp3', rain: 'ambience-rain.mp3' };
  let cfg = { music: true, sfx: true, mv: 1, sv: 1, vib: true };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('lf_snd') || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem('lf_snd', JSON.stringify(cfg)); } catch (e) {} };
  let ctx = null, unlocked = false, bgmKey = null, ambKey = null, ambOn = true, bgmEl = null, ambEl = null;
  const VOL = { bgm: .35, amb: .15, sfx: .9 }, AMBK = { garden: 1, rain: .6 };   // hujan lebih pelan dari ambient kebun   // ambient dikecilkan (sebelumnya .5)
  const KV = {};   // loudness tiap file SFX sudah diseragamkan langsung di file-nya (ffmpeg), jadi tidak perlu pengali per efek
  const mk = (src, loop, vol) => { const a = new Audio(D + src); a.loop = loop; a.volume = vol; a.preload = 'auto'; return a; };
  const cache = {}, last = {};

  function fade(el, to, ms, done) {
    if (!el) return; const from = el.volume, t0 = performance.now();
    (function step(t) { const k = Math.min(1, (t - t0) / ms), e = k * k * (3 - 2 * k); el.volume = Math.max(0, Math.min(1, from + (to - from) * e)); if (k < 1) requestAnimationFrame(step); else if (done) done(); })(t0);   // easing halus
  }
  function swap(kind, key, file, vol, on) {
    const cur = kind === 'bgm' ? bgmEl : ambEl;
    if (cur) { const old = cur; fade(old, 0, kind === 'amb' ? 3000 : 700, () => old.pause()); }
    let el = null;
    if (key && on && unlocked) { el = mk(file, true, 0); el.play().catch(() => {}); fade(el, vol, kind === 'amb' ? 3500 : 900); }
    if (kind === 'bgm') bgmEl = el; else ambEl = el;
  }
  function applyBgm() { swap('bgm', bgmKey, BGM[bgmKey], VOL.bgm * cfg.mv, cfg.music); }
  // Ambient: bukan loop terus-menerus. Kebun = muncul sebentar lalu hening lama (jarang-jarang); hujan = nyambung, tiap potongan saling tumpang (crossfade) supaya mulus.
  const AMBP = {
    garden: { len: [22, 38], gap: [40, 100], fi: 5, fo: 7, vol: VOL.amb, first: [6, 16] },
    rain:   { len: [50, 80], gap: [0, 0],    fi: 6, fo: 8, vol: VOL.amb * AMBK.rain, first: [0, 1] }
  };
  const rnd = r => r[0] + Math.random() * (r[1] - r[0]);
  let ambTimer = 0, ambEls = [];
  function ambStopAll(ms) { clearTimeout(ambTimer); ambTimer = 0; ambEls.forEach(el => fade(el, 0, ms, () => el.pause())); ambEls = []; }
  function ambSeg(first) {
    clearTimeout(ambTimer);
    if (!ambKey || !AMB[ambKey] || !cfg.music || !ambOn || !unlocked) return;
    const key = ambKey, P = AMBP[key];
    ambTimer = setTimeout(() => {
      if (key !== ambKey) return;
      const el = new Audio(D + AMB[key]); el.preload = 'auto'; el.volume = 0;
      const go = () => {
        if (key !== ambKey || !cfg.music || !ambOn) return;
        const dur = isFinite(el.duration) && el.duration > 0 ? el.duration : 60;
        const len = Math.min(rnd(P.len), Math.max(8, dur - 1));
        try { el.currentTime = Math.random() * Math.max(0, dur - len - .5); } catch (e) {}
        el.play().catch(() => {});
        fade(el, P.vol * cfg.mv, P.fi * 1000); ambEls.push(el);
        setTimeout(() => fade(el, 0, P.fo * 1000, () => { el.pause(); ambEls = ambEls.filter(x => x !== el); }), Math.max(1000, (len - P.fo) * 1000));
        ambTimer = setTimeout(() => ambSeg(false), (P.gap[1] ? len + rnd(P.gap) : len - P.fo * .85) * 1000);
      };
      if (el.readyState >= 1) go(); else el.addEventListener('loadedmetadata', go, { once: true });
    }, (first ? rnd(P.first) : 0) * 1000);
  }
  function applyAmb() { ambStopAll(3500); ambSeg(true); }

  function unlock() {
    if (unlocked) return; unlocked = true;
    ['pointerdown', 'keydown', 'touchstart'].forEach(e => window.removeEventListener(e, unlock, true));
    if (bgmKey) applyBgm(); if (ambKey) applyAmb();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(e => window.addEventListener(e, unlock, true));
  document.addEventListener('visibilitychange', () => {
    [bgmEl, ...ambEls].forEach(a => { if (!a) return; if (document.hidden) a.pause(); else if (unlocked) a.play().catch(() => {}); });
  });

  export const Snd = {
    cfg,
    bgm(key) { if (key === bgmKey) return; bgmKey = key; if (unlocked) applyBgm(); },
    amb(key) { if (key === ambKey) return; ambKey = key; if (unlocked) applyAmb(); },
    ambient(on) { if (on === ambOn) return; ambOn = on; if (unlocked) applyAmb(); },
    sfx(key, gap = 60) {
      if (!cfg.sfx || !unlocked || !SFX[key]) return;
      const t = performance.now(); if (last[key] && t - last[key] < gap) return; last[key] = t;
      const base = cache[key] || (cache[key] = mk(SFX[key], false, VOL.sfx));
      const a = base.cloneNode(), g = cfg.sv * 1.6;   // slider linear; di atas 1.0 diperkeras lewat GainNode
      try {
        const C = ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)()); if (C.state === 'suspended') C.resume();
        const n = C.createGain(); n.gain.value = g; C.createMediaElementSource(a).connect(n); n.connect(C.destination); a.volume = 1;
      } catch (e) { a.volume = Math.min(1, VOL.sfx * cfg.sv); }
      a.play().catch(() => {});
    },
    vol(k, v) { cfg[k] = Math.max(0, Math.min(1.25, v)); save(); if (k === 'mv') { if (bgmEl) bgmEl.volume = Math.min(1, VOL.bgm * cfg.mv); ambEls.forEach(a => { a.volume = Math.min(1, VOL.amb * cfg.mv); }); } },
    set(k, v) { cfg[k] = !!v; save(); if (k === 'music') { applyBgm(); applyAmb(); } },
  };

  // klik tombol / tab / item apa pun → suara klik
  document.addEventListener('click', e => {
    if (e.target.closest('button, .tab, .ubtn, [data-act], [data-buy]')) { Snd.sfx('click', 80); if (cfg.vib !== false && navigator.vibrate) navigator.vibrate(8); }
  }, true);
