import { ASSET } from '../../constants/assets.js';
// Modal reusable: satu bingkai (panel kayu + judul + tombol X) untuk semua popup.
// Cara pakai di index.html (isi bebas ditaruh di dalamnya):
//   <div data-modal="idModal" data-title="Judul">...isi...</div>
// Opsional: data-sheet (panel bawah, mis. Pilih Bibit), data-title-id, data-body-id, data-close-id, data-close-attr="nama=nilai", data-size="lg"
// Buka/tutup: atur properti `hidden` pada #idModal. Ketuk latar belakang = tombol X.
// Tombol di dalam modal memakai class "ubtn" (hijau), "ubtn b" (biru), "ubtn o" (oranye), "ubtn off" (krem).
  const make = (tag, cls) => { const el = document.createElement(tag); if (cls) el.className = cls; return el; };
  function build(src) {
    const o = src.dataset;
    const sheet = 'sheet' in o;   // sheet = panel bawah tanpa latar gelap, kebun tetap bisa diketuk
    const root = sheet ? make('section', 'a rw psheet') : make('div', 'kov um'); root.id = o.modal; root.hidden = true;
    const box = make('div', 'wood shop-panel kmodal' + (o.size ? ' ' + o.size : ''));
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', o.title);
    const head = make('div', 'shop-head');
    const title = make('b', 'gt'); title.textContent = o.title; if (o.titleId) title.id = o.titleId;
    const x = make('button'); x.type = 'button'; x.setAttribute('aria-label', 'Tutup'); if (o.closeId) x.id = o.closeId;
    if (o.closeAttr) { const [k, v] = o.closeAttr.split('='); x.setAttribute(k, v); }
    const img = make('img'); img.src = ASSET.ui_btn_close; img.alt = ''; x.append(img);
    const body = make('div', 'kbody umbody'); if (o.bodyId) body.id = o.bodyId;
    body.append(...src.childNodes);
    head.append(title, x); box.append(head, body); root.append(box);
    if (!sheet) root.addEventListener('click', e => { if (e.target === root) x.click(); });
    src.replaceWith(root);
  }
  document.querySelectorAll('[data-modal]').forEach(build);
