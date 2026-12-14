// Store UI kecil: layar yang dibuka dari luar React, tab aktif, dan penanda navigasi.
// Kode lama mengubah state lewat patchUi / openScreen / closeScreen; React membaca lewat useSyncExternalStore.
let state = { screen: null, tab: 'Home', guide: {}, locked: {}, gold: 0, gem: 0, name: 'PetaniBuah', lv: 1, exp: 0, max: 1000, tgTime: '12m', collected: 0, goal: 600, tgShow: false, toastMsg: '', toastType: 'info', toastShow: false, tapE: 0, tapMaxV: 20, tapNextTx: '', delOpenN: 0, accInfo: { name: 'PetaniBuah', id: '' }, wx: null, wxLeft: '', mapDetail: null, mapConfirm: null, invDet: null, invCfm: null, spView: null, fpView: null, plkView: null, achView: null, achDet: null, achGot: null, buyView: null };
const subs = new Set();
const emit = () => subs.forEach(f => f());
export const getUi = () => state;
export const subscribe = f => { subs.add(f); return () => subs.delete(f); };
export const patchUi = p => { state = { ...state, ...p }; emit(); };
export const getScreen = () => state.screen;
export const openScreen = name => { if (state.screen !== name) patchUi({ screen: name }); };
export const closeScreen = name => { if (!name || state.screen === name) patchUi({ screen: null }); };
// Ubah satu kunci hanya bila nilainya memang berbeda (hindari render ulang berulang).
export const setIfChanged = (key, val) => { if (JSON.stringify(state[key]) !== JSON.stringify(val)) patchUi({ [key]: val }); };
