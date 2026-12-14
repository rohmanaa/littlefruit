import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyClaimed, dailyStreak, dailyFocus, dailyBase, dailyPage, dailyRewardFor } from '../src/services/daily.js';

test('streak lanjut bila klaim kemarin, reset bila bolong sehari', () => {
  assert.equal(dailyStreak({ last: 10, streak: 4 }, 11), 4);   // kemarin sudah klaim
  assert.equal(dailyStreak({ last: 10, streak: 4 }, 10), 4);   // hari ini sudah klaim
  assert.equal(dailyStreak({ last: 9, streak: 4 }, 11), 0);    // bolong
});

test('hari fokus: sudah klaim = streak, belum = streak + 1', () => {
  assert.equal(dailyClaimed({ last: 10, streak: 4 }, 10), true);
  assert.equal(dailyFocus({ last: 10, streak: 4 }, 10), 4);
  assert.equal(dailyFocus({ last: 9, streak: 4 }, 10), 5);
  assert.equal(dailyFocus({ last: 0, streak: 0 }, 50), 1);      // baru mulai
});

test('halaman dan siklus 28 hari', () => {
  assert.equal(dailyPage(1), 0);
  assert.equal(dailyPage(10), 0);
  assert.equal(dailyPage(11), 10);
  assert.equal(dailyBase(28), 0);
  assert.equal(dailyBase(29), 28);
});

test('hadiah: penyiram diganti Gold bila sudah punya dan belum pernah diklaim', () => {
  const days = [{ gold: 100 }, { can: true }];
  assert.deepEqual(dailyRewardFor(2, { days, canOwned: false, streak: 0 }), { can: true });
  assert.deepEqual(dailyRewardFor(2, { days, canOwned: true, streak: 0 }), { gold: 300 });
  assert.deepEqual(dailyRewardFor(2, { days, canOwned: true, streak: 5 }), { can: true });
  assert.deepEqual(dailyRewardFor(3, { days, canOwned: true, streak: 0 }), { gold: 100 });   // siklus berulang
});
