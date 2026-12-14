// Efek alat di Rawat (siram, gali, pupuk): animasi tuang dan jeda sebelum hasil.
// Dependensi (S, layar, petak, render) diberikan lewat initGardenFx agar modul ini tidak bergantung ke main.js.
import { Snd } from '../components/audio/audio.js';
import { ASSET } from '../constants/assets.js';
import { $ } from '../utils/dom.js';

export const FX = { water: ASSET.tool_can, fert: ASSET.fert_soil, dig: ASSET.tools_trowel };
const handPath = n => 'src/assets/images/tools/hand/hand_' + n + '.webp';
export const HAND_F = Array.from({ length: 10 }, (_, i) => handPath(i + 1));
// frame per langkah tangan (prep): 1 gali (menggali ke bawah), 3 urug (menyapu tanah), 4 ratakan (tap-tap dengan kilau)
export const HAND_STEP = { 1: [2, 3, 7, 8], 3: [5, 6], 4: [4, 9] };
export const handFrames = prep => HAND_STEP[prep] && HAND_STEP[prep].map(handPath);

let deps = null;
export function initGardenFx(d) { deps = d; }

export function pourAt(i, kind) {
  const { screenEl, plotEls } = deps;
  const fx = $('pour'), s = screenEl.getBoundingClientRect(), k = s.width / 941, r = plotEls[i].getBoundingClientRect();
  const cx = r.left + r.width / 2 - s.left, soilY = r.top - s.top + 215 * k;
  const im = plotEls[i].querySelector('.pimg'), has = !im.hidden && !plotEls[i].classList.contains('empty');
  const top = has ? im.getBoundingClientRect().top - s.top : soilY - 50 * k;
  if (kind === 'dig') { fx.style.width = 150 * k + 'px'; fx.style.left = (cx - 40 * k) + 'px'; fx.style.top = (soilY - 190 * k) + 'px'; return; }
  const w = 207 * k; fx.style.width = w + 'px'; fx.style.left = (cx - 0.12 * w) + 'px'; fx.style.top = (top - 0.9 * w) + 'px';
}

export function playTool(kind, onHit, hit = 700, frames = null) {
  const { S, render } = deps;   // hit: ms sampai efek kena; selesai 800 ms setelahnya
  S.busy = true; Snd.sfx({ water: 'water', dig: 'dig', fert: 'grow' }[kind] || 'click', 300);
  const fx = $('pour'), img = $('pourimg'); fx.dataset.kind = kind;
  if (frames) {   // tangan: frame 1..10 diputar selama menggali
    let k = 0; img.src = frames[0];
    const cyc = setInterval(() => { img.src = frames[++k % frames.length]; }, 140);
    setTimeout(() => clearInterval(cyc), hit);
  } else img.src = FX[kind];
  const go = () => { fx.classList.remove('go'); void fx.offsetWidth; fx.classList.add('go'); };
  go();
  const rep = hit > 1500 ? setInterval(go, 1400) : null;   // gali lambat: animasi diulang sampai kena
  setTimeout(() => { if (rep) clearInterval(rep); onHit(); }, hit);
  setTimeout(() => { S.busy = false; fx.classList.remove('go'); render(); }, hit + 800);
}
