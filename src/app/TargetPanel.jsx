// Panel target panen dan timer panen di HUD (Tahap 3). Nilai dibaca dari store ui.js.
import { useSyncExternalStore } from 'react';
import { getUi, subscribe } from './ui.js';

export default function TargetPanel() {
  const { tgTime, collected, goal, tgShow } = useSyncExternalStore(subscribe, getUi);
  const full = collected >= goal;
  const pct = Math.max(3, Math.min(100, collected / goal * 100));
  return (
    <>
      <div className="a" id="tgpanel"><img className="fill" src="/src/assets/images/ui/tg/tg_panel.webp" alt="" /></div>
      <img className="a" id="tgapple" src="/src/assets/images/ui/tg/tg_apple.webp" alt="" />
      <div className="a" id="tgttl">Apel</div>
      <div className="a" id="tgtrack">
        <img className="fill" style={{ position: 'absolute' }} src="/src/assets/images/ui/tg/tg_track.webp" alt="" />
        <div id="tgclip" style={{ width: `calc(${pct} * (270 * var(--u)) / 100)` }}><img src="/src/assets/images/ui/tg/tg_fill.webp" alt="" /></div>
        <b className="center gb" id="tgnum">{collected}/{goal}</b>
      </div>
      <button className="a" id="tggift"><img src="/src/assets/images/ui/tg/tg_gift.webp" alt="" /></button>
      <div className="a" id="timer">
        <img className="fill" style={{ position: 'absolute' }} src="/src/assets/images/ui/tg/tg_timer.webp" alt="" />
        <b className="center gb" id="timetxt">{tgTime}</b>
      </div>
      <button className={'a rw' + (full ? ' full' : '')} id="rwtg" aria-label="Target Panen" style={{ display: tgShow ? '' : 'none' }}>
        <img className="tga" src="/src/assets/images/ui/tg/tg_apple.webp" alt="" />
        <span>Target Panen</span>
        <b id="rwtgnum">{collected}/{goal}</b>
      </button>
    </>
  );
}
