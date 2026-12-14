// Pasang semua [data-modal] dari index.html menjadi bingkai React (ModalFrame).
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import ModalFrame from './ModalFrame.jsx';
import DelModal from './DelModal.jsx';
import AccModal from './AccModal.jsx';
import WxModal from './WxModal.jsx';
import MapDetail from './MapDetail.jsx';
import MapConfirm from './MapConfirm.jsx';

export function mountModals() {
  document.querySelectorAll('[data-modal]').forEach(src => {
    const host = document.createElement('div');
    host.style.display = 'contents';            // tata letak tetap seperti sebelumnya
    src.replaceWith(host);
    const nodes = [...src.childNodes];
    const o = { ...src.dataset, sheet: 'sheet' in src.dataset };
    flushSync(() => createRoot(host).render(<ModalFrame o={o} nodes={nodes} />));
  });
  // modal yang isinya dirender React (bukan dari index.html)
  flushSync(() => createRoot(document.getElementById('ui-del')).render(<DelModal />));
  flushSync(() => createRoot(document.getElementById('ui-acc')).render(<AccModal />));
  flushSync(() => createRoot(document.getElementById('ui-wx')).render(<WxModal />));
  flushSync(() => createRoot(document.getElementById('ui-mdet')).render(<MapDetail />));
  flushSync(() => createRoot(document.getElementById('ui-mcfm')).render(<MapConfirm />));
}
