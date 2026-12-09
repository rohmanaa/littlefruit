// Audio: musik (BGM), efek (SFX) dan suara cuaca. Browser baru boleh bunyi setelah ada sentuhan pertama.
(() => {
  const D = 'src/assets/audio/';
  const BGM = { garden: 'bgm-main-garden.ogg', relax: 'bgm-relaxing.ogg', acoustic: 'bgm-acoustic.ogg' };
  const SFX = { click: 'sfx-button-click.mp3', water: 'sfx-watering.mp3', dig: 'sfx-shovel.mp3', grow: 'sfx-plant-grow.mp3', harvest: 'sfx-harvest.mp3', buy: 'sfx-purchase.mp3', coin: 'sfx-coin.mp3', thunder: 'sfx-thunder.mp3' };
  const AMB = { garden: 'ambience-garden.mp3', rain: 'ambience-rain.mp3' };
  let cfg = { music: true, sfx: true };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem('lf_snd') || '{}')); } catch (e) {}
  const save = () => { try { localStorage.setItem('lf_snd', JSON.stringify(cfg)); } catch (e) {} };
  let unlocked = false, bgmKey = null, ambKey = null, ambOn = true, bgmEl = null, ambEl = null;
  const VOL = { bgm: .35, amb: .15, sfx: .9 }, AMBK = { garden: 1, rain: .6 };   // hujan lebih pelan dari ambient kebun   // ambient dikecilkan (sebelumnya .5)
  const KV = { click: .8, coin: .7, water: .85, dig: 1.15, thunder: .55 };   // penyeimbang per efek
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
  function applyBgm() { swap('bgm', bgmKey, BGM[bgmKey], VOL.bgm, cfg.music); }
  function applyAmb() { swap('amb', ambKey, AMB[ambKey], VOL.amb * (AMBK[ambKey] || 1), cfg.music && ambOn); }

  function unlock() {
    if (unlocked) return; unlocked = true;
    ['pointerdown', 'keydown', 'touchstart'].forEach(e => window.removeEventListener(e, unlock, true));
    if (bgmKey) applyBgm(); if (ambKey) applyAmb();
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach(e => window.addEventListener(e, unlock, true));
  document.addEventListener('visibilitychange', () => {
    [bgmEl, ambEl].forEach(a => { if (!a) return; if (document.hidden) a.pause(); else if (unlocked) a.play().catch(() => {}); });
  });

  window.Snd = {
    cfg,
    bgm(key) { if (key === bgmKey) return; bgmKey = key; if (unlocked) applyBgm(); },
    amb(key) { if (key === ambKey) return; ambKey = key; if (unlocked) applyAmb(); },
    ambient(on) { if (on === ambOn) return; ambOn = on; if (unlocked) applyAmb(); },
    sfx(key, gap = 60) {
      if (!cfg.sfx || !unlocked || !SFX[key]) return;
      const t = performance.now(); if (last[key] && t - last[key] < gap) return; last[key] = t;
      const base = cache[key] || (cache[key] = mk(SFX[key], false, VOL.sfx));
      const a = base.cloneNode(); a.volume = Math.min(1, VOL.sfx * (KV[key] || 1)); a.play().catch(() => {});
    },
    set(k, v) { cfg[k] = !!v; save(); if (k === 'music') { applyBgm(); applyAmb(); } },
  };

  // klik tombol / tab / item apa pun → suara klik
  document.addEventListener('click', e => {
    if (e.target.closest('button, .tab, .ubtn, [data-act], [data-buy]')) window.Snd.sfx('click', 80);
  }, true);
})();
