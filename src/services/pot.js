// Pot yang dipilih untuk Rawat: data pot digabung dengan efek perawatan (jika mode perawatan aktif).
import { ASSET_PREFIX } from '../constants/assets.js';

export function potFor(id, POTS, careOn) {
  const p = POTS.find(x => x.id === id), c = careOn ? p.care : { water: 1, soil: 1, fert: 1 };
  return Object.assign({}, p, c);
}

// Ganti gambar pot di semua elemen yang menampilkannya.
export function setPotImages(list, pot) {
  list.forEach(i => { i.src = ASSET_PREFIX.pot + pot.id + '.webp'; i.dataset.pot = pot.id; });
}
