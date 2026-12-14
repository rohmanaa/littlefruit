// Bagian bersama panel pilih bibit & pupuk (Tahap 3): lencana jumlah dan kotak kosong.
import { PK } from '../constants/data.js';

export const Badge = ({ n }) => n > 0 ? (
  <span className="seed-bdg"><img src={PK + 'btn_tag_r.webp'} alt="" /><b>{n}</b></span>
) : null;

export function EmptyBox({ e }) {
  return (
    <div className="sd-empty">
      <b>{e.title}</b><span>{e.text}</span>
      {e.shop ? <button className="sdgo" data-shop="1">Beli di Shop</button> : <small>{e.hint}</small>}
    </div>
  );
}
