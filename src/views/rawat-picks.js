// Data panel pilih bibit & pupuk di Rawat (Tahap 3): fungsi murni yang menghasilkan data untuk komponen React
// (app/PickSeed.jsx, app/PickFert.jsx). Lencana jumlah dan markup dibuat di komponen.

// Bibit yang punya stok (> 0).
export function ownSeeds(seedList, seeds) {
  return seedList.filter(it => it.id && (+seeds[it.key] || 0) > 0);
}

// Pupuk yang punya stok, satu kartu per jenis.
export function ownFerts(fertList, ferts) {
  return fertList.filter((f, k, arr) => ferts[f.type] > 0 && arr.findIndex(x => x.type === f.type) === k);
}

const EMPTY = {
  seed: { title: 'Bibit habis', text: 'Kamu belum punya bibit.', hint: 'Shop terbuka setelah semua bibitmu habis ditanam.' },
  fert: { title: 'Pupuk habis', text: 'Kamu belum punya pupuk.', hint: 'Shop terbuka setelah semua bibitmu habis ditanam. Pupuk juga didapat dari hadiah level.' },
};

// Bibit: kartu siap pakai, atau keadaan kosong (dengan tombol Shop bila Shop sudah terbuka).
export function seedPickView({ own, seeds, isHome, unlShop }) {
  if (!own.length) return { empty: { ...EMPTY.seed, shop: !!unlShop }, items: [] };
  return {
    empty: null,
    items: own.map(it => ({ id: it.id, img: it.img, nm: it.name.replace('Bibit ', ''), n: seeds[it.key], locked: isHome && it.crop !== 'apple' })),
  };
}

// Pupuk: kartu per jenis, atau keadaan kosong.
export function fertPickView({ list, ferts, unlShop }) {
  if (!list.length) return { empty: { ...EMPTY.fert, shop: !!unlShop }, items: [] };
  return {
    empty: null,
    items: list.map(f => ({ type: f.type, img: f.img, nm: f.name.replace('Pupuk ', ''), perk: f.perk, n: ferts[f.type] })),
  };
}
