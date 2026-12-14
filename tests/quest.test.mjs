import { test } from 'node:test';
import assert from 'node:assert/strict';
import { questVal, questState, questCount, bonusReady, claimableCount } from '../src/services/quest.js';

test('nilai quest dibatasi target', () => {
  assert.equal(questVal(5, 3), 3);
  assert.equal(questVal(5, 9), 5);
});

test('status: selesai, bisa klaim, atau belum', () => {
  assert.equal(questState(true, 0, 5), 'done');
  assert.equal(questState(false, 5, 5), 'claim');
  assert.equal(questState(false, 4, 5), 'go');
});

test('kotak besar tab harian/mingguan/event: siap bila semua selesai dan belum diambil', () => {
  const ids = ['a', 'b'];
  assert.equal(questCount(ids, { a: true }), 1);
  assert.equal(bonusReady('harian', ids, { a: true, b: true }, {}), true);
  assert.equal(bonusReady('harian', ids, { a: true, b: true }, { harian: true }), false);
  assert.equal(bonusReady('harian', ids, { a: true }, {}), false);
});

test('tab utama tidak punya kotak besar', () => {
  assert.equal(bonusReady('utama', ['a'], { a: true }, {}), false);
});

test('titik klaim menghitung quest siap klaim dan kotak besar', () => {
  assert.equal(claimableCount(['claim', 'go', 'claim'], false), 2);
  assert.equal(claimableCount(['done', 'go'], true), 1);
  assert.equal(claimableCount([], false), 0);
});
