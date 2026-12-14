// HUD atas: nama, level, bar XP, dan tombol profil (Tahap 3). Nilai dibaca dari store ui.js.
import { useSyncExternalStore } from 'react';
import { getUi, subscribe } from './ui.js';

export default function HudTop() {
  const { name, lv, exp, max } = useSyncExternalStore(subscribe, getUi);
  const pct = Math.max(4, Math.min(100, exp / max * 100));
  return (
    <>
      <div className="a" id="hdpanel"><img src="/src/assets/images/bags/profile_bar.webp" alt="" /></div>
      <div className="a nm gb" id="nm">{name}</div>
      <div className="a lvt gb">Lv. <span id="lv">{lv}</span></div>
      <div className="a" id="xpbox">
        <img className="tr fill" style={{ position: 'absolute' }} src="/src/assets/images/hud/hd_xptrack.webp" alt="" />
        <div id="xpclip" style={{ width: `calc(${pct} * (178 * var(--u)) / 100)` }}><img src="/src/assets/images/hud/hd_xpfill.webp" alt="" /></div>
        <b className="center gb" id="xptxt">{exp}/{max}</b>
      </div>
      <div className="a" id="avatar"><img src="/src/assets/images/hud/hd_avatar.webp" alt="" /></div>
      <img className="a" id="ring" src="/src/assets/images/hud/hd_ring.webp" alt="" />
      <button className="a" id="profbtn" aria-label="Profil Pemain"></button>
    </>
  );
}
