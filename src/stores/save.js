// Simpanan pemain: versi struktur dan migrasi dari versi lama.
// Setiap perubahan bentuk S wajib menaikkan SAVE_VERSION dan menambah langkah di migrateState.
// Migrasi bersifat idempoten: aman dijalankan pada simpanan yang sudah baru.

export const SAVE_VERSION = 2;

// Versi 1 = simpanan sebelum saveVersion dicatat. Semua langkah di sini membaca bentuk lama.
export function migrateState(S, { FERTS, POTIONS, num }) {
  { const FOLD = { coal: 'chicken', gold: 'cow', crystal: 'fish', fast: 'leaf', time: 'water', magic: 'boost' };
    Object.keys(FOLD).forEach(k => { if (S.ferts[k]) S.ferts[FOLD[k]] = (S.ferts[FOLD[k]] || 0) + S.ferts[k]; delete S.ferts[k]; }); }
  { const fix = (o, keys) => { keys.forEach(k => { o[k] = Math.max(0, Math.floor(num(o[k]))); }); Object.keys(o).forEach(k => { if (!Number.isFinite(o[k])) o[k] = 0; }); };   // lengkapi kunci stok yang belum ada & buang NaN dari save lama
    S.ferts = S.ferts || {}; S.seeds = S.seeds || {}; S.potions = S.potions || {};
    fix(S.ferts, FERTS.map(f => f.type)); fix(S.seeds, ['apel', 'stroberi', 'semangka', 'wortel', 'tomat', 'jagung']); fix(S.potions, POTIONS.map(x => x.key)); }
  if (!S.cut) S.cut = { biasa: 0, bagus: 0, emas: 0 };
  if (!S.stkSlots) S.stkSlots = [null, null, null, null, null, null];
  if (S.unlHouse === undefined) { S.unlHouse = S.lv >= 10; S.houseKey = S.houseIn = S.unlHouse; }
  // pupuk: kompos dari awal; jenis lain terbuka satu per biome. Save lama (lv > 1) tetap punya semua.
  if (S.fertUnl === undefined) S.fertUnl = S.lv > 1 ? Object.fromEntries(FERTS.map(f => [f.type, true])) : { soil: true };
  { const MIG = { basket: 'sickle', gloves: 'pickaxe', hat: 'fork', boots: 'hoe' };   // alat lama -> alat baru (efek setara)
    Object.keys(MIG).forEach(o => { if (S.toolsOwned && S.toolsOwned[o]) { S.toolsOwned[MIG[o]] = true; if (S.toolsOn && S.toolsOn[o]) S.toolsOn[MIG[o]] = true; } if (S.toolsOwned) delete S.toolsOwned[o]; if (S.toolsOn) delete S.toolsOn[o]; }); }
  if (S.giftFirst === undefined) S.giftFirst = S.lv > 1; if (S.unlInv === undefined) S.unlInv = S.lv > 1; if (S.unlShop === undefined) S.unlShop = S.unlInv; if (S.invSeen === undefined) S.invSeen = S.unlInv;
  return S;
}

// Nilai awal pemain baru. Dipakai newGame di main.js; isinya harus sama dengan versi lama.
export function freshPlayerFields(t, { max, tapMax }) {
  return {
    gold: 120, gem: 10, exp: 0, lv: 1, max, grow: 0, collected: 0, goal: 20, moist: 50, soil: 60,
    fertEnd: 0, soilCd: 0, tapE: tapMax, tapNext: 0, claimed: false, planted: false, pruned: 0, dead: false, dry: 0, prep: 0,
    nextFert: t + 45000, cleaned: false, invSeen: false, potUse: 'clay', unlInv: false, unlShop: false, unlHouse: false, houseKey: false, houseIn: false,
    ferts: { soil: 1, leaf: 0, chicken: 0, fish: 0, cow: 0, honey: 0, flower: 0, water: 0, fruit: 0, boost: 0 },
    fertUnl: { soil: true },   // hanya pupuk kompos di Grassland; jenis lain terbuka per biome
    seeds: { apel: 1, stroberi: 0, semangka: 0, wortel: 0, tomat: 0, jagung: 0 },
    potions: { grow: 0, water: 0, flower: 0, apple: 0, grape: 0 },
    ingr: { tepung: 0, gula: 0, telur: 0, susu: 0, mentega: 0 },
    toolsOwned: {}, toolsOn: {}, potsOwned: { clay: true }, packBought: {}, gifts: {}, fruitB: [], dex: {},
    qDone: {}, qBonus: {}, aSt: {}, aCatGift: {}, eventEnd: t + (5 * 24 + 12) * 3600e3,
  };
}
