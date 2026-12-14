// Modal "Beli?" / "Jual?" bersama (Tahap 3). Teks & jumlah dikirim views/buy.js lewat store buyView.
// Tombol tetap punya id (mNo, mYes, qPlus, ...) karena buy.js memasang listener saat startup.
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';

const IMG = '/src/assets/images/ui/icons/';
const O = { modal: 'modal', titleId: 'mTitle', closeId: 'mX' };

export default function BuyModal() {
  const { buyView: v } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={{ ...O, title: v ? v.title : 'Beli?' }}>
      <div className="mqty" id="mQty" hidden={!(v && v.showQty)}>
        <button id="qMinus" aria-label="Kurangi" className={v && v.minusDim ? 'dim' : ''}><img src={IMG + 'qty_minus.webp'} alt="" /></button>
        <div className="qn"><img src={IMG + 'qty_num.webp'} alt="" /><b id="qNum">{v ? v.qty : 1}</b></div>
        <button id="qPlus" aria-label="Tambah" className={v && v.plusDim ? 'dim' : ''}><img src={IMG + 'qty_plus.webp'} alt="" /></button>
      </div>
      <div className="mp" id="mPrice" dangerouslySetInnerHTML={{ __html: v ? v.priceHtml : '' }} />
      <button className={'qmax' + (v && v.maxDim ? ' dim' : '')} id="qMax" hidden={!(v && v.maxShow)}>Jual semua</button>
      <div className="ubtns">
        <button className="ubtn b" id="mNo">Batal</button>
        <button className="ubtn" id="mYes">{v ? v.yes : "Beli"}</button>
      </div>
    </ModalFrame>
  );
}
