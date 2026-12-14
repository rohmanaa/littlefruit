// Sheet "Pilih Pupuk" di Rawat (Tahap 3). Data dari store fpView (views/rawat-picks.js); klik tetap ditangani main.js lewat data-fert.
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { Badge, EmptyBox } from './PickCards.jsx';
import { getUi, subscribe } from './ui.js';

const O = { modal: 'fertpick', title: 'Pilih Pupuk', closeId: 'fpClose', sheet: true };

export default function PickFert() {
  const { fpView: v } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={O}>
      <button className="spar" id="fpPrev" aria-label="Sebelumnya">&#8249;</button>
      <div id="fpGrid" className="sdgrid">
        {v && (v.empty ? <EmptyBox e={v.empty} /> : v.items.map(f => (
          <div className="sd" data-fert={f.type} key={f.type}><div className="sdi"><img src={f.img} alt="" /><Badge n={f.n} /></div><b>{f.nm}</b><small>{f.perk}</small><span className="sdp">Pakai</span></div>
        )))}
      </div>
      <button className="spar" id="fpNext" aria-label="Berikutnya">&#8250;</button>
    </ModalFrame>
  );
}
