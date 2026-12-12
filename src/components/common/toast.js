import { now } from '../../utils/helpers.js';
import { $ } from '../../utils/dom.js';

export function toastType(m) {
    if (/kurang|gagal|tidak dapat|terkunci|belum terpenuhi|belum cukup|habis|layu|penuh/i.test(m)) return 'err';
    if (/naik level|target tercapai|koleksi lengkap|perjalanan dimulai|selamat/i.test(m)) return 'star';
    if (/^\+|panen|berhasil|terjual|dibeli|masuk tas|klaim|dipakai|terpasang|hadiah/i.test(m)) return 'ok';
    return 'info';
  }

export function toast(msg, type) {
    type = type || toastType(msg);
    const n = now();
    if (toastSeen[msg] && n - toastSeen[msg] < 4000) return;
    toastSeen[msg] = n;
    if (type === 'info') { if (n - toastInfoAt < 3000) return; toastInfoAt = n; }
    const t = $('toast'); t.textContent = msg; t.className = 'toast show t-' + type;
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 1800);
  }

export let tt;

export const toastSeen = {};

export let toastInfoAt = 0;
