// Pembuat HTML panel pilih bibit, pupuk, dan ramuan di Rawat. Murni: data dan lencana (badge) diberikan pemanggil.

// Bibit yang punya stok (> 0).
export function ownSeeds(seedList, seeds) {
  return seedList.filter(it => it.id && (+seeds[it.key] || 0) > 0);
}

// Pupuk yang punya stok, satu kartu per jenis.
export function ownFerts(fertList, ferts) {
  return fertList.filter((f, k, arr) => ferts[f.type] > 0 && arr.findIndex(x => x.type === f.type) === k);
}

const emptyBox = (title, text, unlShop, shopHint) => '<div class="sd-empty"><b>' + title + '</b><span>' + text + '</span>' +
  (unlShop ? '<button class="sdgo" data-shop="1">Beli di Shop</button>' : '<small>' + shopHint + '</small>') + '</div>';

export function seedPickHtml({ own, seeds, isHome, unlShop, badge }) {
  if (!own.length) return emptyBox('Bibit habis', 'Kamu belum punya bibit.', unlShop, 'Shop terbuka setelah semua bibitmu habis ditanam.');
  return own.map(it => {
    const nm = it.name.replace('Bibit ', ''), n = seeds[it.key];
    if (isHome && it.crop !== 'apple') return `<div class="sd locked"><div class="sdi"><img src="${it.img}" alt="">${badge(n)}</div><b>${nm}</b><span class="sdp">Petak Rumah</span></div>`;
    return `<div class="sd" data-pick="${it.id}"><div class="sdi"><img src="${it.img}" alt="">${badge(n)}</div><b>${nm}</b><span class="sdp own">Pakai</span></div>`;
  }).join('');
}

export function fertPickHtml({ list, ferts, unlShop, badge }) {
  if (!list.length) return emptyBox('Pupuk habis', 'Kamu belum punya pupuk.', unlShop, 'Shop terbuka setelah semua bibitmu habis ditanam. Pupuk juga didapat dari hadiah level.');
  return list.map(f => `<div class="sd" data-fert="${f.type}"><div class="sdi"><img src="${f.img}" alt="">${badge(ferts[f.type])}</div><b>${f.name.replace('Pupuk ', '')}</b><small>${f.perk}</small><span class="sdp">Pakai</span></div>`).join('');
}

export function potGridHtml({ gem, potions, potionList, potionIconDir, badge, fastImg }) {
  let h = `<div class="scard"><div class="im"><img src="${fastImg}" alt=""></div><h4>Percepat</h4><p>Tumbuh +25% di petak terpilih</p>
      <button class="sbuy ${gem >= 5 ? '' : 'poor'}" data-fast="1"><i class="gemi"></i>5</button></div>`;
  potionList.forEach(it => {
    const n = potions[it.key];
    h += `<div class="scard ${n ? '' : 'locked'}"><div class="im"><img class="pt" src="${potionIconDir}${it.img}.webp" alt="">${badge(n)}</div><h4>${it.name}</h4><p>${it.perk}</p>
        <button class="sbuy ${n ? 'own' : 'poor'}" data-use-pt="${it.key}" ${n ? '' : 'disabled'}>${n ? 'Pakai' : 'Habis'}</button></div>`;
  });
  return h;
}
