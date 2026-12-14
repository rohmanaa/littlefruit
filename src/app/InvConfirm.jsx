// Konfirmasi pemakaian / penjualan item (Tahap 3). Teks dikirim views/inventory.js lewat store invCfm.
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';

const O = { modal: 'invConfirm', title: 'Konfirmasi', closeId: 'icX' };

export default function InvConfirm() {
  const { invCfm: c } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={O}>
      <p className="icq" id="icText">{c ? c.text : ''}</p>
      <div className="ubtns">
        <button className="ubtn b" id="icNo"><span>Batal</span></button>
        <button className="ubtn" id="icYes"><span>{c ? c.yes : 'Gunakan'}</span></button>
      </div>
    </ModalFrame>
  );
}
