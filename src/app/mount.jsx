// Pemasangan komponen React ke markup lama. flushSync memastikan DOM sudah ada sebelum kode lama memakainya.
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import Shell from './Shell.jsx';
import Fridge from './screens/Fridge.jsx';
import Nav from './Nav.jsx';
import Currency from './Currency.jsx';
import HudTop from './HudTop.jsx';
import TargetPanel from './TargetPanel.jsx';
import Toast from './Toast.jsx';
import TapChip from './TapChip.jsx';

function mountInto(id, node) {
  const el = document.getElementById(id);
  if (!el) return;
  const root = createRoot(el);
  flushSync(() => root.render(node));
}

// Cangkang React (belum merender apa pun).
export function mountShell() {
  let el = document.getElementById('ui-react');
  if (!el) { el = document.createElement('div'); el.id = 'ui-react'; document.body.appendChild(el); }
  createRoot(el).render(<Shell />);
}

export const mountScreens = () => mountInto('ui-fridge', <Fridge />);   // layar Kulkas (display: contents)
export const mountNav = onSelect => mountInto('ui-nav', <Nav onSelect={onSelect} />);
export const mountCurrency = () => mountInto('ui-currency', <Currency />);
export const mountHudTop = () => mountInto('ui-hud', <HudTop />);
export const mountTarget = () => mountInto('ui-target', <TargetPanel />);
export const mountToast = () => mountInto('ui-toast', <Toast />);
export const mountTap = () => mountInto('ui-tap', <TapChip />);
