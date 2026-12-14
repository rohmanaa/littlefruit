// Chip energi tap di HUD atas (Tahap 3). Nilai dibaca dari store ui.js.
import { useSyncExternalStore } from 'react';
import { getUi, subscribe } from './ui.js';

export default function TapChip() {
  const { tapE, tapMaxV, tapNextTx } = useSyncExternalStore(subscribe, getUi);
  return (
    <div className={'a tapchip rw' + (tapE === 0 ? ' zero' : '')} id="tapchip">
      <svg viewBox="0 0 24 24" fill="none" stroke="#7a3d12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11V5.5a1.6 1.6 0 0 1 3.2 0V11m0-1.2a1.6 1.6 0 0 1 3.2 0v1.4m0-.4a1.6 1.6 0 0 1 3.2 0V15a6 6 0 0 1-6 6h-1.2a6 6 0 0 1-4.6-2.2L4 15.6a1.6 1.6 0 0 1 2.6-1.8L9 16.2" fill="#fff1cf" /></svg>
      <span>Tap</span>
      <div className="tb"><i id="tapfill" style={{ width: (tapE / tapMaxV * 100) + '%' }}></i></div>
      <b id="taptxt">{tapE + '/' + tapMaxV}</b>
      <em id="tapnext">{tapNextTx}</em>
    </div>
  );
}
