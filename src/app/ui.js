// Layar yang dibuka dari luar React (kode lama memanggil ini; React membaca lewat useSyncExternalStore).
let screen = null;
const subs = new Set();
export const getScreen = () => screen;
export const subscribe = f => { subs.add(f); return () => subs.delete(f); };
const set = v => { if (screen === v) return; screen = v; subs.forEach(f => f()); };
export const openScreen = name => set(name);
export const closeScreen = name => { if (!name || screen === name) set(null); };
