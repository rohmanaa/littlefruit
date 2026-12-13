import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fertPickHtml, ownFerts, ownSeeds, potGridHtml, seedPickHtml } from '../src/views/rawat-picks.js';

const badge = n => n > 0 ? `<b class="bdg">${n}</b>` : '';
const SEEDS = [
  { id: 'apel', key: 'apple', crop: 'apple', name: 'Bibit Apel', img: 'a.webp' },
  { id: 'anggur', key: 'grape', crop: 'grape', name: 'Bibit Anggur', img: 'g.webp' },
  { id: 'kosong', key: 'pear', crop: 'pear', name: 'Bibit Pir', img: 'p.webp' },
];
const seeds = { apple: 3, grape: 0, pear: 2 };

test('ownSeeds hanya bibit dengan stok > 0', () => {
  assert.deepEqual(ownSeeds(SEEDS, seeds).map(s => s.id), ['apel', 'kosong']);
  assert.deepEqual(ownSeeds([{ key: 'x', id: '' }], { x: 5 }), []);
});

test('seedPickHtml: petak Rumah mengunci bibit selain apel', () => {
  const h = seedPickHtml({ own: ownSeeds(SEEDS, seeds), seeds, isHome: true, unlShop: false, badge });
  assert.match(h, /data-pick="apel"/);
  assert.doesNotMatch(h, /data-pick="kosong"/);
  assert.match(h, /class="sd locked"/);
  assert.match(h, /Petak Rumah/);
});

test('seedPickHtml: petak biasa semua bisa dipakai', () => {
  const h = seedPickHtml({ own: ownSeeds(SEEDS, seeds), seeds, isHome: false, unlShop: false, badge });
  assert.match(h, /data-pick="kosong"/);
  assert.doesNotMatch(h, /locked/);
});

test('seedPickHtml: kosong menampilkan tombol Shop hanya jika Shop terbuka', () => {
  const none = { apple: 0 };
  const off = seedPickHtml({ own: [], seeds: none, isHome: false, unlShop: false, badge });
  const on = seedPickHtml({ own: [], seeds: none, isHome: false, unlShop: true, badge });
  assert.match(off, /Bibit habis/);
  assert.match(off, /Shop terbuka setelah/);
  assert.doesNotMatch(off, /Beli di Shop/);
  assert.match(on, /data-shop="1"/);
});

const FERTS = [
  { type: 'basic', name: 'Pupuk Dasar', img: 'b.webp', perk: 'x2' },
  { type: 'basic', name: 'Pupuk Dasar', img: 'b.webp', perk: 'x2' },
  { type: 'rich', name: 'Pupuk Kaya', img: 'r.webp', perk: 'x3' },
];
test('ownFerts satu kartu per jenis dan hanya yang ada stok', () => {
  const list = ownFerts(FERTS, { basic: 2, rich: 0 });
  assert.deepEqual(list.map(f => f.type), ['basic']);
  assert.equal(ownFerts(FERTS, { basic: 0, rich: 0 }).length, 0);
});

test('fertPickHtml: kartu dan nama tanpa awalan "Pupuk "', () => {
  const h = fertPickHtml({ list: ownFerts(FERTS, { basic: 2 }), ferts: { basic: 2 }, unlShop: true, badge });
  assert.match(h, /data-fert="basic"/);
  assert.match(h, /<b>Dasar<\/b>/);
  assert.match(h, /<b class="bdg">2<\/b>/);
});

test('fertPickHtml kosong: pesan dan tombol Shop', () => {
  const h = fertPickHtml({ list: [], ferts: {}, unlShop: false, badge });
  assert.match(h, /Pupuk habis/);
  assert.match(h, /hadiah level/);
});

test('potGridHtml: ramuan habis dinonaktifkan, Percepat hijau hanya jika gem cukup', () => {
  const POTS = [{ key: 'water', name: 'Air', img: 'w', perk: 'Air penuh' }, { key: 'grow', name: 'Tumbuh', img: 'g', perk: '+15%' }];
  const h = potGridHtml({ gem: 4, potions: { water: 2, grow: 0 }, potionList: POTS, potionIconDir: 'v/', badge, fastImg: 'f.webp' });
  assert.match(h, /class="sbuy poor" data-fast/);
  assert.match(h, /data-use-pt="water"/);
  assert.match(h, /class="sbuy own" data-use-pt="water"/);
  assert.match(h, /class="sbuy poor" data-use-pt="grow" disabled/);
  assert.match(h, /class="scard locked"/);
  const rich = potGridHtml({ gem: 5, potions: {}, potionList: POTS, potionIconDir: 'v/', badge, fastImg: 'f.webp' });
  assert.match(rich, /class="sbuy " data-fast="1"/);
  assert.doesNotMatch(rich, /poor" data-fast/);
});
