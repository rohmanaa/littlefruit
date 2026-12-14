// Modal Kelola Akun (Tahap 3). Data (nama, ID) diisi profil lewat store accInfo saat modal dibuka.
import { useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';

const O = { modal: 'accModal', title: 'Kelola Akun', bodyId: 'accBody', closeAttr: 'data-act=acc-close' };

export default function AccModal() {
  const { accInfo } = useSyncExternalStore(subscribe, getUi);
  return (
    <ModalFrame o={O}>
      <div className="acc-row"><span>Status</span><b>Tamu (belum tertaut)</b></div>
      <div className="acc-row"><span>Nama</span><b>{accInfo.name}</b></div>
      <div className="acc-row"><span>ID Pemain</span><b>{accInfo.id}</b></div>
      <p className="acc-note">Progres kamu tersimpan di perangkat ini. Login dan tautkan akun (Google / Facebook) agar progres bisa dipindah ke perangkat lain.</p>
      <div className="ubtns acc-btns">
        <button className="ubtn b off" data-act="acc-soon">Tautkan Akun</button>
        <button className="ubtn" data-act="acc-copy">Salin ID</button>
      </div>
    </ModalFrame>
  );
}
