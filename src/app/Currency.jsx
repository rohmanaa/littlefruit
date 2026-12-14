// Pill koin dan gem di HUD (Tahap 3). Angka dibaca dari store ui.js; kelas bump tetap diatur bump() lewat DOM.
import { useSyncExternalStore } from 'react';
import { getUi, subscribe } from './ui.js';
import { fmt } from '../utils/helpers.js';

export default function Currency() {
  const { gold, gem } = useSyncExternalStore(subscribe, getUi);
  return (
    <>
      <div className="cw cur2" id="curGold">
        <img className="c cpill" src="/src/assets/images/hud/hd_pill1.webp" alt="" />
        <div className="c gt center cval" id="gold">{fmt(gold)}</div>
        <img className="c cico" src="/src/assets/images/hud/hd_coin.webp" alt="" />
      </div>
      <div className="cw cur2" id="curGem">
        <img className="c cpill" src="/src/assets/images/hud/hd_pill2.webp" alt="" />
        <div className="c gt center cval" id="gem">{fmt(gem)}</div>
        <img className="c cico gem" src="/src/assets/images/hud/hd_gem.webp" alt="" />
      </div>
    </>
  );
}
