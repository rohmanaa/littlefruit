// Detail Lokasi peta (Tahap 3). Data dikirim views/map.js lewat store mapDetail.
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';
import { KIT } from '../constants/data.js';

const O = { modal: 'kovDetail', title: 'Detail Lokasi', bodyId: 'kdBody', closeAttr: 'data-act=close', size: 'lg' };

export default function MapDetail() {
  const { mapDetail: d } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={O}>
      {d && (
        <>
          <div className={'kthumb ' + (d.open ? '' : 'lk fogged')} ref={el => { if (el) el.style.cssText = d.open ? d.thumb : ''; }}>
            {!d.open && <img className="klock" src={KIT + 'lock.webp'} alt="" />}
          </div>
          <div className="kname"><b>{d.name}</b></div>
          <div className="kdesc">{d.desc}</div>
          {d.open ? (
            <>
              <div className="kstat"><i><svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.6 4.6L19 7.5" /></svg></i><b>Terbuka</b></div>
              <button className="ubtn" data-act="enter">Masuk</button>
            </>
          ) : (
            <>
              <div className="kreq">
                <h5>Syarat Membuka:</h5>
                <div className="kr2"><img src={KIT + 'star.webp'} alt="" /><span>Level {d.lvNeed}</span><em className={d.lvOk ? 'ok' : 'no'}>({d.lvNow} / {d.lvNeed})</em></div>
                <div className="kr2"><img src={KIT + 'island.webp'} alt="" /><span>Kunjungi<br />Area {d.prevName}</span><em className={d.prevOk ? 'ok' : 'no'}>({d.prevOk ? 1 : 0} / 1)</em></div>
              </div>
              <button className={'ubtn ' + (d.all ? 'o' : 'off')} data-act="unlock">Buka</button>
            </>
          )}
        </>
      )}
    </ModalFrame>
  );
}
