import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hasSeed, seedPickPatch } from '../src/services/planting.js';

test('stok bibit: habis bila 0 atau tidak ada', () => {
  assert.equal(hasSeed({ apel: 1 }, 'apel'), true);
  assert.equal(hasSeed({ apel: 0 }, 'apel'), false);
  assert.equal(hasSeed({}, 'apel'), false);
});

test('pilih bibit: petak masuk tahap 3 dengan tanaman baru', () => {
  assert.deepEqual(seedPickPatch('wortel'), { crop: 'wortel', prep: 3, planted: false, grow: 0, pruned: 0, dead: false, dry: 0 });
});
