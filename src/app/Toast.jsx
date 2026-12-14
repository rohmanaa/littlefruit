// Notifikasi singkat (Tahap 3). Isi & jenis dibaca dari store ui.js; logika muncul/hilang ada di components/common/toast.js.
import { useSyncExternalStore } from 'react';
import { getUi, subscribe } from './ui.js';

export default function Toast() {
  const { toastMsg, toastType, toastShow } = useSyncExternalStore(subscribe, getUi);
  return <div className={'toast' + (toastShow ? ' show' : '') + ' t-' + toastType} id="toast">{toastMsg}</div>;
}
