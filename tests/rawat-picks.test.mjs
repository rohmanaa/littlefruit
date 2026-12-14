import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fertPickView, ownFerts, ownSeeds, seedPickView } from '../src/views/rawat-picks.js';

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

test('seedPickView: petak Rumah mengunci bibit selain apel', () => {
  const v = seedPickView({ own: ownSeeds(SEEDS, seeds), seeds, isHome: true, unlShop: false });
  assert.equal(v.empty, null);
  const byId = Object.fromEntries(v.items.map(i => [i.id, i]));
  assert.equal(byId.apel.locked, false);
  assert.equal(byId.kosong.locked, true);
  assert.equal(byId.apel.n, 3);
  assert.equal(byId.apel.nm, 'Apel');
});

test('seedPickView: petak biasa semua bisa dipakai', () => {
  const v = seedPickView({ own: ownSeeds(SEEDS, seeds), seeds, isHome: false, unlShop: false });
  assert.ok(v.items.every(i => i.locked === false));
});

test('seedPickView: kosong menandai tombol Shop hanya jika Shop terbuka', () => {
  const off = seedPickView({ own: [], seeds: { apple: 0 }, isHome: false, unlShop: false });
  const on = seedPickView({ own: [], seeds: { apple: 0 }, isHome: false, unlShop: true });
  assert.equal(off.empty.title, 'Bibit habis');
  assert.match(off.empty.hint, /Shop terbuka setelah/);
  assert.equal(off.empty.shop, false);
  assert.equal(on.empty.shop, true);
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

test('fertPickView: kartu dan nama tanpa awalan "Pupuk "', () => {
  const v = fertPickView({ list: ownFerts(FERTS, { basic: 2 }), ferts: { basic: 2 }, unlShop: true });
  assert.equal(v.items.length, 1);
  assert.equal(v.items[0].type, 'basic');
  assert.equal(v.items[0].nm, 'Dasar');
  assert.equal(v.items[0].n, 2);
});

test('fertPickView kosong: pesan dan tombol Shop', () => {
  const v = fertPickView({ list: [], ferts: {}, unlShop: false });
  assert.equal(v.empty.title, 'Pupuk habis');
  assert.match(v.empty.hint, /hadiah level/);
  assert.equal(v.empty.shop, false);
});
