// Bingkai modal bersama (Tahap 3): panel kayu + judul + tombol X.
// Dua mode isi: (a) nodes = isi asli dari index.html yang dipindah ke badan modal;
// (b) children = isi React langsung di badan modal. Buka/tutup tetap lewat properti `hidden`.
import { useRef } from 'react';
import { ASSET } from '../constants/assets.js';

export default function ModalFrame({ o, nodes = [], children }) {
  const xRef = useRef(null);
  const Root = o.sheet ? 'section' : 'div';
  const closeAttr = o.closeAttr ? Object.fromEntries([o.closeAttr.split('=')]) : {};
  // isi asli dipasang sekali ke badan modal; React tidak merender ulang isinya
  const bodyRef = el => { if (el && !el.childNodes.length && nodes.length) el.append(...nodes); };
  // latar gelap (bukan sheet) diketuk = tombol X
  const onBg = o.sheet ? undefined : e => { if (e.target === e.currentTarget && xRef.current) xRef.current.click(); };

  return (
    <Root id={o.modal} className={o.sheet ? 'a rw psheet' : 'kov um'} hidden onClick={onBg}>
      <div className={'wood shop-panel kmodal' + (o.size ? ' ' + o.size : '')} role="dialog" aria-label={o.title}>
        <div className="shop-head">
          <b className={"gt" + (o.titleClass ? " " + o.titleClass : "")} id={o.titleId}>{o.titleNode ?? o.title}</b>
          <button ref={xRef} type="button" aria-label="Tutup" id={o.closeId} {...closeAttr}>
            <img src={ASSET.ui_btn_close} alt="" />
          </button>
        </div>
        <div className="kbody umbody" id={o.bodyId} ref={bodyRef}>{children}</div>
      </div>
    </Root>
  );
}
