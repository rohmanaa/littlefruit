// Aturan quest (nilai, status, jumlah selesai, hadiah kotak besar). Murni: tanpa DOM dan tanpa state global.
// doneMap = S.qDone (id -> true), bonusMap = S.qBonus (nama tab -> true).

export const questVal = (goal, current) => Math.min(goal, current);
export const questState = (done, val, goal) => (done ? 'done' : val >= goal ? 'claim' : 'go');
export const questCount = (ids, doneMap) => ids.filter(id => doneMap[id]).length;
// Kotak besar tab: siap diambil saat semua quest di tab sudah selesai. Tab utama tidak punya kotak besar.
export const bonusReady = (key, ids, doneMap, bonusMap) => key !== 'utama' && questCount(ids, doneMap) === ids.length && !bonusMap[key];
// Jumlah yang bisa diklaim di tab (untuk titik merah): quest bernilai 'claim' + kotak besar bila siap.
export const claimableCount = (states, bonus) => states.filter(s => s === 'claim').length + (bonus ? 1 : 0);
