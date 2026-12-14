import { createRoot } from 'react-dom/client';
import Shell from './Shell.jsx';

// Pasang cangkang React ke elemen #react-root (dibuat di sini bila belum ada).
export function mountShell() {
  let el = document.getElementById('react-root');
  if (!el) { el = document.createElement('div'); el.id = 'react-root'; document.body.appendChild(el); }
  createRoot(el).render(<Shell />);
}
