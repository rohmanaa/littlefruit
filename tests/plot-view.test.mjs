import { test } from 'node:test';
import assert from 'node:assert/strict';
import { actionOffs, plotBubble } from '../src/services/plot-view.js';

const base = { planted: true, dead: false, grow: 50, prep: 0, pruned: 0, fert2: false, fertEnd: 0 };
const ctx = { pr: false, on: true, needWater: false, fertStock: 5, now: 1000 };

test('tombol aksi saat petak sedang disiapkan mengikuti langkah prep', () => {
  for (let prep = 1; prep <= 6; prep++) {
    const o = actionOffs({ ...base, prep, planted: false }, { ...ctx, pr: true, on: false });
    assert.equal(o.sekop, ![1, 3, 4].includes(prep));
    assert.equal(o.bibit, prep !== 2);
    assert.equal(o.siram, prep !== 6);
    assert.equal(o.pupuk, prep !== 5);
    assert.equal(o.pangkas, true);
  }
});

test('tombol aksi petak tanaman hidup', () => {
  const o = actionOffs(base, ctx);
  assert.deepEqual(o, { sekop: true, bibit: true, siram: true, pupuk: false, pangkas: false });
  assert.equal(actionOffs(base, { ...ctx, needWater: true }).siram, false);
});

test('pupuk mati saat stok habis, sudah dipupuk, atau masih cooldown', () => {
  assert.equal(actionOffs(base, { ...ctx, fertStock: 0 }).pupuk, true);
  assert.equal(actionOffs({ ...base, fert2: true }, ctx).pupuk, true);
  assert.equal(actionOffs({ ...base, fertEnd: 5000 }, ctx).pupuk, true);
});

test('pangkas hanya untuk tanaman tumbuh >= 30 dan belum dipangkas', () => {
  assert.equal(actionOffs({ ...base, grow: 29 }, ctx).pangkas, true);
  assert.equal(actionOffs({ ...base, grow: 30 }, ctx).pangkas, false);
  assert.equal(actionOffs({ ...base, pruned: 1 }, ctx).pangkas, true);
  assert.equal(actionOffs({ ...base, dead: true }, { ...ctx, on: false }).pangkas, true);
});

test('gelembung: persiapan, panen, siram, pupuk, lalu kosong', () => {
  assert.equal(plotBubble({ ...base, prep: 2, planted: false }, { pr: true, prepBubble: 'seed' }), 'seed');
  assert.equal(plotBubble({ ...base, grow: 100 }, { pr: false, needWater: true, needFert: true }), 'cherry');
  assert.equal(plotBubble(base, { pr: false, needWater: true, needFert: true }), 'water');
  assert.equal(plotBubble(base, { pr: false, needWater: false, needFert: true }), 'bag');
  assert.equal(plotBubble(base, { pr: false, needWater: false, needFert: false }), null);
  assert.equal(plotBubble({ ...base, dead: true }, { pr: false, needWater: true, needFert: true }), null);
  assert.equal(plotBubble({ ...base, planted: false }, { pr: false, needWater: true, needFert: true }), null);
});
