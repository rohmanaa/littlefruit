// Modal Hapus Akun (Tahap 3). Dibuka dari profil lewat store (delOpenN) + properti hidden #delModal.
import { useEffect, useState, useSyncExternalStore } from 'react';
import ModalFrame from './ModalFrame.jsx';
import { getUi, subscribe } from './ui.js';

const O = { modal: 'delModal', title: 'Hapus Akun', bodyId: 'delBody', closeAttr: 'data-act=del-close' };

export default function DelModal() {
  const { delOpenN } = useSyncExternalStore(subscribe, getUi);
  const [v, setV] = useState('');
  useEffect(() => { setV(''); }, [delOpenN]);   // kosongkan kolom setiap kali modal dibuka
  const ok = v.trim().toUpperCase() === 'HAPUS';
  return (
    <ModalFrame o={O}>
      <p className="acc-note"><b>Semua data akun ini akan dihapus permanen</b>: profil, gelar, pengaturan, dan progres daily reward di perangkat ini. Tindakan ini tidak bisa dibatalkan.</p>
      <p className="acc-note">Ketik <b>HAPUS</b> untuk melanjutkan:</p>
      <input className="acc-in" id="delIn" autoComplete="off" autoCapitalize="characters" placeholder="HAPUS" value={v} onChange={e => setV(e.target.value)} />
      <div className="ubtns acc-btns">
        <button className="ubtn" data-act="del-close">Batal</button>
        <button className={'ubtn o' + (ok ? '' : ' off')} id="delGo" data-act="del-go">Hapus Akun</button>
      </div>
    </ModalFrame>
  );
}
