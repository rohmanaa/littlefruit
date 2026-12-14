import { test } from 'node:test';
import assert from 'node:assert/strict';
const TAP = 0.8;   // sama dengan TAP di constants/data.js
import { tapGainOf, growAfterTap, spendTap, regenTap } from '../src/services/tap.js';

test('tapGainOf = TAP * faktor perawatan', () => {
  assert.equal(tapGainOf(1, TAP), TAP);
  assert.equal(tapGainOf(2, TAP), TAP * 2);
});

test('growAfterTap dibatasi 100', () => {
  assert.equal(growAfterTap(99.5, 2), 100);
  assert.equal(growAfterTap(10, 1.5), 11.5);
});

test('spendTap memulai timer saat jatah penuh', () => {
  const s = { tapE: 20, tapNext: 0 };
  spendTap(s, { max: 20, regen: 6000, now: 1000 });
  assert.equal(s.tapE, 19);
  assert.equal(s.tapNext, 7000);
  spendTap(s, { max: 20, regen: 6000, now: 1500 });
  assert.equal(s.tapE, 18);
  assert.equal(s.tapNext, 7000, 'timer tidak direset saat sudah berjalan');
});

test('regenTap mengisi jatah yang jatuh tempo lalu menghentikan timer saat penuh', () => {
  const s = { tapE: 18, tapNext: 7000 };
  regenTap(s, { max: 20, regen: 6000, now: 19000 });
  assert.equal(s.tapE, 20);
  assert.equal(s.tapNext, 0);
});

test('regenTap belum jatuh tempo tidak mengubah apa pun', () => {
  const s = { tapE: 5, tapNext: 9000 };
  regenTap(s, { max: 20, regen: 6000, now: 8999 });
  assert.deepEqual(s, { tapE: 5, tapNext: 9000 });
});
