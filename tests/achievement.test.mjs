import { test } from 'node:test';
import assert from 'node:assert/strict';
import { achGoal, achState, achCatTotal, achCatDone } from '../src/services/achievement.js';

const g = [1, 5, 15, 30, 50];

test('target stage aktif mengikuti stage dan berhenti di target terakhir', () => {
  assert.equal(achGoal(g, 0), 1);
  assert.equal(achGoal(g, 2), 15);
  assert.equal(achGoal(g, 4), 50);
  assert.equal(achGoal(g, 5), 50);
});

test('status: tamat, bisa klaim, atau masih jalan', () => {
  assert.equal(achState(5, 0, 50), 'done');
  assert.equal(achState(1, 5, 5), 'claim');
  assert.equal(achState(1, 4, 5), 'go');
});

test('total dan jumlah stage per kategori', () => {
  assert.equal(achCatTotal(6), 30);
  assert.equal(achCatDone([5, 0, 2]), 7);
  assert.equal(achCatDone([]), 0);
});
