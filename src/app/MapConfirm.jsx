// Konfirmasi perjalanan / buka area di peta (Tahap 3). Data dikirim views/map.js lewat store mapConfirm.
import { Fragment, useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';
import { KIT } from '../constants/data.js';

const O = { modal: 'kovConfirm', title: 'Konfirmasi', titleId: 'kcTitle', bodyId: 'kcBody', closeAttr: 'data-act=cancel' };
const withBr = lines => lines.map((t, i) => <Fragment key={i}>{i > 0 && <br />}{t}</Fragment>);

export default function MapConfirm() {
  const { mapConfirm: c } = useSyncExternalStore(subscribe, getUi);
  const o = c ? { ...O, titleClass: c.two ? 'two' : '', titleNode: withBr(c.titleLines) } : O;
  return (
    <ModalFrame o={o}>
      {c && (
        <>
          <div className="kcrow"><img src={KIT + c.icon + '.webp'} alt="" /><p>{withBr(c.lines)}</p></div>
          <div className="ubtns">
            <button className="ubtn b" data-act="cancel">Batal</button>
            <button className={'ubtn ' + (c.goOrange ? 'o' : '')} data-act="go">{c.go}</button>
          </div>
        </>
      )}
    </ModalFrame>
  );
}
