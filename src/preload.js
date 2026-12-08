// Layar loading: memuat semua gambar (daftar dari src/manifest.json) sebelum game ditampilkan.
(function () {
  const L = document.getElementById('loader'); if (!L) return;
  const bar = document.getElementById('ldBar'), pct = document.getElementById('ldPct'), msg = document.getElementById('ldMsg');
  const t0 = Date.now(), POOL = 10, PER_IMG_TIMEOUT = 20000, MIN_SHOW = 700;
  let done = 0, total = 0, failed = 0;
  const paint = () => {
    const p = total ? Math.round(done / total * 100) : 0;
    bar.style.clipPath = 'inset(0 ' + (100 - p) + '% 0 0)'; pct.textContent = p + '%';
  };
  const loadOne = src => new Promise(res => {
    const i = new Image(); let fin = false;
    const end = ok => { if (fin) return; fin = true; clearTimeout(tm); if (!ok) failed++; done++; paint(); res(); };
    const tm = setTimeout(() => end(false), PER_IMG_TIMEOUT);
    i.onload = () => end(true); i.onerror = () => end(false); i.src = src;
  });
  async function list() {
    try { const r = await fetch('src/manifest.json', { cache: 'no-cache' }); if (!r.ok) throw 0; return await r.json(); }
    catch (e) { return [...new Set([...document.images].map(i => i.getAttribute('src')).filter(Boolean))]; }
  }
  async function run() {
    const files = await list(); total = files.length; paint();
    let k = 0;
    await Promise.all(Array.from({ length: POOL }, async () => { while (k < files.length) await loadOne(files[k++]); }));
    msg.textContent = 'Menyiapkan kebun…';
    if (document.fonts && document.fonts.ready) await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 4000))]);
    const wait = MIN_SHOW - (Date.now() - t0); if (wait > 0) await new Promise(r => setTimeout(r, wait));
    L.classList.add('out'); document.documentElement.classList.add('ready');
    setTimeout(() => L.remove(), 450);
    window.dispatchEvent(new Event('appready'));
  }
  run();
})();
