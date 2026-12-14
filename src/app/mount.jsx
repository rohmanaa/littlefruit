import { createRoot } from 'react-dom/client';
import Shell from './Shell.jsx';
import Fridge from './screens/Fridge.jsx';
import Nav from './Nav.jsx';

// Pasang cangkang React ke elemen #ui-react (dibuat di sini bila belum ada).
export function mountShell() {
  let el = document.getElementById('ui-react');
  if (!el) { el = document.createElement('div'); el.id = 'ui-react'; document.body.appendChild(el); }
  createRoot(el).render(<Shell />);
}

// Layar yang punya tempat sendiri di markup (#ui-fridge, display: contents agar tata letak tetap).
export function mountScreens() {
  const el = document.getElementById('ui-fridge');
  if (el) createRoot(el).render(<Fridge />);
}

// Navigasi bawah: menggantikan tombol tab di markup; klik memanggil onSelect(nama tab).
export function mountNav(onSelect) {
  const el = document.getElementById('ui-nav');
  if (el) createRoot(el).render(<Nav onSelect={onSelect} />);
}
