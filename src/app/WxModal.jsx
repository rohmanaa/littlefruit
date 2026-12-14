// Modal Cuaca Kebun (Tahap 3). Data cuaca & hitung mundur dikirim weather.js lewat store (wx, wxLeft).
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';
import { ASSET_DIR } from '../constants/assets.js';

const O = { modal: 'wxModal', title: 'Cuaca Kebun', bodyId: 'wxBody', closeAttr: 'data-act=close' };
const W = ASSET_DIR.weather;

export default function WxModal() {
  const { wx, wxLeft } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={O}>
      {wx && (
        <>
          <div className="wxbig"><img src={W + wx.big + '.webp'} alt="" /></div>
          <div className="wxname"><b>{wx.name}</b><span><img src={W + wx.td[0] + '.webp'} alt="" />{wx.td[1]}</span></div>
          <div className="kdesc">{wx.desc}</div>
          <ul className="wxfx">{wx.fx.map(x => <li key={x}>{x}</li>)}</ul>
          <div className="wxnext">Berganti dalam <b id="wxLeft">{wxLeft}</b></div>
          <div className="wxfc">
            {wx.fc.map((f, i) => (
              <div className="wxf" key={i}><img src={W + f.ic + '.webp'} alt="" /><b>{f.n}</b><em>+{f.m}m</em></div>
            ))}
          </div>
          <div className="ubtns">
            <button className={'ubtn ' + (wx.music ? '' : 'off')} data-snd="music">Musik: {wx.music ? 'Nyala' : 'Mati'}</button>
            <button className={'ubtn ' + (wx.sfx ? '' : 'off')} data-snd="sfx">Efek: {wx.sfx ? 'Nyala' : 'Mati'}</button>
          </div>
        </>
      )}
    </ModalFrame>
  );
}
