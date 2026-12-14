import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyPotion, FLOWER_MS, FLOWER_GAP_MS } from '../src/services/potion.js';

const stage = g => Math.min(7, Math.floor(g / 12.5));
const opt = { now: 1000, stage, fertMult: 2, pruneBonus: 4 };
const live = (o = {}) => ({ planted: true, dead: false, grow: 50, moist: 40, wStage: 0, fertEnd: 0, fert2: false, nextFert: 0, pruned: 0, ...o });

test('ramuan anggur menambah XP tanpa perlu petak hidup', () => {
  const p = { planted: false, dead: false };
  const r = applyPotion(p, 'grape', opt);
  assert.equal(r.ok, true); assert.equal(r.exp, 150);
});

test('petak kosong atau layu tidak menerima ramuan', () => {
  assert.equal(applyPotion({ planted: false, dead: false, grow: 0 }, 'grow', opt).error, 'Pilih petak berisi pohon hidup dulu');
  assert.equal(applyPotion(live({ dead: true }), 'water', opt).error, 'Pilih petak berisi pohon hidup dulu');
});

test('ramuan tumbuh +15 dibatasi 100, dan ditolak jika sudah matang', () => {
  const p = live({ grow: 90 });
  const r = applyPotion(p, 'grow', opt);
  assert.equal(p.grow, 100); assert.equal(r.text, '+15%'); assert.equal(r.fx, 'grow');
  assert.equal(applyPotion(live({ grow: 100 }), 'grow', opt).error, 'Pohon sudah matang');
});

test('ramuan air mengisi penuh dan memperbarui tahap siram', () => {
  const p = live({ moist: 60, grow: 40 });
  applyPotion(p, 'water', opt);
  assert.equal(p.moist, 100); assert.equal(p.wStage, stage(40));
  assert.equal(applyPotion(live({ moist: 95 }), 'water', opt).error, 'Tanah sudah basah');
});

test('ramuan bunga memberi pupuk berjalan dan menjadwalkan pengingat', () => {
  const p = live();
  applyPotion(p, 'flower', opt);
  assert.equal(p.fertEnd, 1000 + FLOWER_MS);
  assert.equal(p.fertMult, 2); assert.equal(p.fert2, true);
  assert.equal(p.nextFert, 1000 + FLOWER_MS + FLOWER_GAP_MS);
  assert.equal(applyPotion(live({ fertEnd: 5000 }), 'flower', opt).error, 'Pupuk masih aktif');
});

test('ramuan apel menambah pangkas sampai batas 3', () => {
  const p = live({ pruned: 1 });
  const r = applyPotion(p, 'apple', opt);
  assert.equal(p.pruned, 2); assert.equal(r.text, 'Hasil +4');
  assert.equal(applyPotion(live({ pruned: 3 }), 'apple', opt).error, 'Bonus panen sudah maksimal');
  assert.equal(applyPotion(live({ grow: 100 }), 'apple', opt).error, 'Sudah matang. Panen dulu');
});
