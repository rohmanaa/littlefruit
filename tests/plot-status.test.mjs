import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statusTextOf, popPlacement } from '../src/services/plot-view.js';

const base = { planted: true, dead: false, grow: 50, fertEnd: 0 };
const ctx = { prepHint: null, now: 1000, raining: false, needWater: false, needFert: false };

test('petak sedang disiapkan memakai teks langkahnya', () => {
  assert.equal(statusTextOf({ ...base, planted: false, prep: 2 }, { ...ctx, prepHint: 'Taruh bibit' }), 'Taruh bibit');
});

test('petak kosong, layu, siap panen', () => {
  assert.equal(statusTextOf({ ...base, planted: false }, ctx), 'Tap + untuk menanam');
  assert.equal(statusTextOf({ ...base, dead: true }, ctx), 'Pohon Layu');
  assert.equal(statusTextOf({ ...base, grow: 100 }, ctx), 'Siap Dipanen!');
});

test('urutan kondisi tanaman hidup: hujan, air, pupuk aktif, pupuk, lalu proses', () => {
  assert.equal(statusTextOf(base, { ...ctx, raining: true, needWater: true }), 'Disiram Hujan');
  assert.equal(statusTextOf(base, { ...ctx, needWater: true, needFert: true }), 'Butuh Air');
  assert.equal(statusTextOf({ ...base, fertEnd: 5000 }, { ...ctx, needFert: true }), 'Subur (Pupuk Aktif)');
  assert.equal(statusTextOf(base, { ...ctx, needFert: true }), 'Butuh Pupuk');
  assert.equal(statusTextOf(base, ctx), 'Proses Pertumbuhan');
});

test('popover tetap di dalam layar dan panahnya menunjuk ke petak', () => {
  const mid = popPlacement(470, 600);
  assert.deepEqual(mid, { left: 133, top: 684, ax: 470 - 133 - 16 });
  const kiri = popPlacement(213, 600);
  assert.equal(kiri.left, 12);
  const kanan = popPlacement(727, 600);
  assert.equal(kanan.left, 941 - 674 - 12);
});
