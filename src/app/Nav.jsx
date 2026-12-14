// Navigasi bawah (Tahap 3). Posisi dan kelas sama dengan markup lama; state dibaca dari store ui.js.
import { useSyncExternalStore } from 'react';
import { getUi, subscribe } from './ui.js';

const TABS = [
  { tab: 'Peta', feat: 'peta', left: '0.0', dx: '19', ic: 'nv_ic_map' },
  { tab: 'Rawat', left: '188.2', dx: '7', ic: 'nv_ic_sprout' },
  { tab: 'Home', left: '376.4', dx: '0', ic: 'nv_ic_home' },
  { tab: 'Inventori', feat: 'inv', left: '564.6', dx: '-3', ic: 'nv_ic_bag' },
  { tab: 'Shop', feat: 'shop', left: '752.8', dx: '-16', ic: 'nv_ic_shop' },
];

export default function Nav({ onSelect }) {
  const ui = useSyncExternalStore(subscribe, getUi);
  return TABS.map(t => {
    const cls = ['a', 'tab', ui.tab === t.tab && 'active', ui.guide[t.tab] && 'guide', t.feat && ui.locked[t.feat] && 'flk'].filter(Boolean).join(' ');
    return (
      <button key={t.tab} className={cls} data-tab={t.tab} {...(t.feat ? { 'data-feat': t.feat } : {})}
        style={{ left: `calc(${t.left}*var(--u))`, '--dx': `calc(${t.dx}*var(--u))` }} onClick={() => onSelect(t.tab)}>
        <img className="tile" src={`/src/assets/images/nav/nv_yellow.webp`} alt="" />
        <img className="ic" src={`/src/assets/images/nav/${t.ic}.webp`} alt="" />
        <span className="tl gb">{t.tab}</span>
      </button>
    );
  });
}
