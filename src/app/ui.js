// Store UI kecil (Zustand, mode vanilla): layar yang dibuka dari luar React, tab aktif, dan penanda navigasi.
// Kode lama mengubah state lewat patchUi / openScreen / closeScreen; React membaca lewat useSyncExternalStore.
import { createStore } from 'zustand/vanilla';

const store = createStore(() => ({ screen: null, tab: 'Home', guide: {}, locked: {}, gold: 0, gem: 0, name: 'PetaniBuah', lv: 1, exp: 0, max: 1000, tgTime: '12m', collected: 0, goal: 600, tgShow: false, toastMsg: '', toastType: 'info', toastShow: false, tapE: 0, tapMaxV: 20, tapNextTx: '', delOpenN: 0, accInfo: { name: 'PetaniBuah', id: '' }, wx: null, wxLeft: '', mapDetail: null, mapConfirm: null, invDet: null, invCfm: null, spView: null, fpView: null, plkView: null, achView: null, achDet: null, achGot: null, buyView: null }));
export const getUi = store.getState;
export const subscribe = store.subscribe;
export const patchUi = p => store.setState(p);
export const getScreen = () => store.getState().screen;
export const openScreen = name => { if (store.getState().screen !== name) patchUi({ screen: name }); };
export const closeScreen = name => { const s = store.getState(); if (!name || s.screen === name) patchUi({ screen: null }); };
// Ubah satu kunci hanya bila nilainya memang berbeda (hindari render ulang berulang).
export const setIfChanged = (key, val) => { if (JSON.stringify(store.getState()[key]) !== JSON.stringify(val)) patchUi({ [key]: val }); };
