// Layar Kulkas (Tahap 3, percobaan pertama). Markup dan id sama dengan versi lama agar CSS #fridge tetap jalan.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { fridgeN, fruitStat, moveFruit, rotCheck } from '../../services/fruits.js';
import { DEX, FR, FROW, FR_CAP } from '../../constants/data.js';
import { toast } from '../../components/common/toast.js';
import { closeScreen, getScreen, subscribe } from '../ui.js';

const nameOf = id => DEX.find(f => f.id === id).name;

export default function Fridge() {
  const open = useSyncExternalStore(subscribe, getScreen) === 'fridge';
  const [man, setMan] = useState(false);          // mode Kelola: ambil / simpan
  const [, setRev] = useState(0);
  const refresh = () => setRev(n => n + 1);       // data kulkas berubah di luar React: render ulang

  useEffect(() => {
    if (!open) return;
    setMan(false); refresh();
    const id = setInterval(refresh, 1000);
    return () => clearInterval(id);
  }, [open]);

  const store = id => {
    rotCheck(); const have = fruitStat(id, false).n;
    if (have <= 0) { toast('Tidak ada buah di Tas'); return; }
    const got = moveFruit(id, have, true);
    if (got <= 0) { toast('Kulkas penuh!'); return; }
    toast(got + ' ' + nameOf(id) + ' disimpan di Kulkas'); refresh();
  };
  const take = id => {
    const n = fruitStat(id, true).n; if (!n) return;
    const got = moveFruit(id, n, false);
    toast(got + ' ' + nameOf(id) + ' diambil ke Tas'); refresh();
  };

  const used = fridgeN();
  const list = DEX.filter(f => fruitStat(f.id, true).n > 0);
  const rows = FROW.map((b, r) => ({ b, r, items: list.slice(r * 4, r * 4 + 4) })).filter(x => x.items.length);
  const tas = man ? DEX.filter(f => fruitStat(f.id, false).n > 0) : [];

  return (
    <section className={'a' + (man ? ' man' : '')} id="fridge" hidden={!open} aria-label="Kulkas">
      <div className="fimg" id="fImg">
        <img className="fbg" src="/src/assets/images/inventory/fridge/bg.webp" alt="" />
        <div className="fshelves" id="fShelves"
          onClick={e => { const b = e.target.closest('.fit'); if (!b) return; if (man) take(b.dataset.f); else toast(nameOf(b.dataset.f) + ' tersimpan awet di Kulkas'); }}>
          {rows.map(({ b, r, items }) => (
            <div className="frow" key={r} style={{ top: (b - 11.4).toFixed(1) + '%' }}>
              {items.map(f => (
                <button key={f.id} className="fit" data-f={f.id}>
                  <img src={FR + f.id + '.webp'} alt={f.name} />
                  <b>x{fruitStat(f.id, true).n}</b>
                </button>
              ))}
            </div>
          ))}
          {!list.length && <div className="fempty">Kulkas masih kosong.<br />Tap Kelola untuk menyimpan buah dari Tas.</div>}
        </div>
      </div>
      <div className="ftop">
        <button className="fman" id="fManage" onClick={() => { setMan(m => !m); refresh(); }}><b>Kelola</b></button>
        <div className="fcap">
          <img src="/src/assets/images/fruits/apple.webp" alt="" />
          <div>
            <small>Kapasitas</small>
            <div className="fbar">
              <i id="fFill" style={{ width: Math.min(100, used / FR_CAP * 100) + '%' }} />
              <b id="fCapTx">{used} / {FR_CAP}</b>
            </div>
          </div>
        </div>
      </div>
      <div className="fpanel" id="fPanel" hidden={!man}
        onClick={e => { const b = e.target.closest('button[data-s]'); if (b) store(b.dataset.s); }}>
        {man && (
          <>
            <h5>Simpan dari Tas</h5>
            <p>Di kulkas buah awet 6x lebih lama. Tap buah di kulkas untuk mengambilnya.</p>
            {tas.length
              ? tas.map(f => (
                <div className="frw" key={f.id}>
                  <img src={FR + f.id + '.webp'} alt="" />
                  <span>{f.name}<small>Di Tas: {fruitStat(f.id, false).n}</small></span>
                  <button data-s={f.id}>Simpan</button>
                </div>
              ))
              : <p>Belum ada buah di Tas.</p>}
          </>
        )}
      </div>
      <button className="bkbtn" id="fBack" aria-label="Kembali ke Inventori" onClick={() => { setMan(false); closeScreen('fridge'); }}>
        <svg className="bk-ar" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 4 7 12l8 8" fill="none" stroke="#0a2a7a" strokeWidth="7.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15 4 7 12l8 8" fill="none" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <b>Kembali</b>
      </button>
    </section>
  );
}
