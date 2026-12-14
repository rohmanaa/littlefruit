// Modal "Petak Terkunci" (Tahap 3). Data (harga/syarat) dihitung main.js lalu dikirim lewat store plkView.
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';
import { ASSET } from '../constants/assets.js';
import { KIT } from '../constants/data.js';

const O = { modal: 'plkModal', title: 'Petak Terkunci', bodyId: 'plkBody', closeAttr: 'data-act=plk-close' };

export default function PlkModal() {
  const { plkView: v } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={O}>
      {v && (
        <>
          <div className="plk-ic"><img src={ASSET.ui_btn_lock} alt="" /></div>
          <div className="kname"><b>{v.nm}</b></div>
          {v.buy ? (
            <>
              <div className="kdesc">Tambah lahan baru untuk menanam lebih banyak pohon.</div>
              <div className="kreq">
                <h5>Harga:</h5>
                <div className="kr2"><img src={ASSET.v2_hd_coin} alt="" /><span>{v.priceTx} Gold</span><em className={v.canBuy ? 'ok' : 'no'}>({v.goldTx})</em></div>
              </div>
              <button className={'ubtn ' + (v.canBuy ? 'o' : 'off')} data-act="plk-go">Beli</button>
            </>
          ) : (
            <>
              <div className="kdesc">Lahan ini masih terkunci.</div>
              <div className="kreq">
                <h5>Syarat Membuka:</h5>
                {v.lvReq ? (
                  <div className="kr2"><img src={KIT + 'star.webp'} alt="" /><span>Level {v.lv}</span><em className={v.ok ? 'ok' : 'no'}>({v.lvNow} / {v.lv})</em></div>
                ) : (
                  <div className="kr2"><img src={KIT + 'island.webp'} alt="" /><span>Buka Area<br />{v.area}</span><em className={v.ok ? 'ok' : 'no'}>({v.ok ? 1 : 0} / 1)</em></div>
                )}
              </div>
              <button className={'ubtn ' + (v.ok ? 'o' : 'off')} data-act="plk-go">Buka</button>
            </>
          )}
        </>
      )}
    </ModalFrame>
  );
}
