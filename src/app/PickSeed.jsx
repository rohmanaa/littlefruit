// Sheet "Pilih Bibit" di Rawat (Tahap 3). Data dari store spView (views/rawat-picks.js); klik tetap ditangani main.js lewat data-pick.
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { Badge, EmptyBox } from './PickCards.jsx';
import { getUi, subscribe } from './ui.js';

const O = { modal: 'seedpick', title: 'Pilih Bibit', closeId: 'spClose', sheet: true };

export default function PickSeed() {
  const { spView: v } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={O}>
      <button className="spar" id="rawat-seed-prev" aria-label="Sebelumnya">&#8249;</button>
      <div id="spGrid">
        {v && (v.empty ? <EmptyBox e={v.empty} /> : v.items.map(it => it.locked ? (
          <div className="sd locked" key={it.id}><div className="sdi"><img src={it.img} alt="" /><Badge n={it.n} /></div><b>{it.nm}</b><span className="sdp">Petak Rumah</span></div>
        ) : (
          <div className="sd" data-pick={it.id} key={it.id}><div className="sdi"><img src={it.img} alt="" /><Badge n={it.n} /></div><b>{it.nm}</b><span className="sdp own">Pakai</span></div>
        )))}
      </div>
      <button className="spar" id="rawat-seed-next" aria-label="Berikutnya">&#8250;</button>
    </ModalFrame>
  );
}
