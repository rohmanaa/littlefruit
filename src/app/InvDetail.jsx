// Detail item inventori (Tahap 3). Tampilan dikirim views/inventory.js lewat store invDet; logika tetap di sana.
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';

const O = { modal: 'invDetail', title: 'Detail Item', titleId: 'idTitle', closeId: 'idClose' };
const IMG = '/src/assets/images/inventory/';

export default function InvDetail() {
  const { invDet } = useSyncExternalStore(subscribe, getUi);
  // selalu dirender (tombol dipasang listener saat startup); nilai kosong sebelum ada item dipilih
  const d = invDet || { img: '', name: '', desc: '', own: '', bub: '', showQty: false, num: 1, minusDim: true, plusDim: true, useTx: 'Gunakan', useOff: false, showSell: false };
  return (
    <ModalFrame o={O}>
      {(
        <>
          <div className="irow">
            <div className="islot"><img src={IMG + 'slot_sq.webp'} alt="" /><img className="ii" id="idImg" src={d.img} alt="" /></div>
            <div className="itx"><h4 id="idName">{d.name}</h4><p id="idDesc">{d.desc}</p><span className="icnt" id="idOwn">{d.own}</span></div>
          </div>
          <div className="ibub" id="idBub"><img src={IMG + 'bubble.webp'} alt="" /><img className="bi" src={IMG + 'ic_info.webp'} alt="" /><span id="idBubTx">{d.bub}</span></div>
          <div className="iqty" id="idQty" hidden={!d.showQty}>
            <button id="iqMinus" aria-label="Kurangi" className={d.minusDim ? 'dim' : ''}><img src={IMG + 'q_minus.webp'} alt="" /></button>
            <div className="iqn"><img src={IMG + 'q_num.webp'} alt="" /><b id="iqNum">{d.num}</b></div>
            <button id="iqPlus" aria-label="Tambah" className={d.plusDim ? 'dim' : ''}><img src={IMG + 'q_plus.webp'} alt="" /></button>
            <button id="iqMax" aria-label="Maksimal" className={d.plusDim ? 'dim' : ''}><img src={IMG + 'q_max.webp'} alt="" /><b>Maks</b></button>
          </div>
          <div className="ubtns">
            <button className="ubtn b" id="idUse2" hidden={!d.showSell}><span>Jual</span></button>
            <button className={'ubtn' + (d.useOff ? ' used' : '')} id="idUse" disabled={d.useOff}><span id="idUseTx">{d.useTx}</span></button>
          </div>
        </>
      )}
    </ModalFrame>
  );
}
