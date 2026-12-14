import { test } from 'node:test';
import assert from 'node:assert/strict';
import { freshPlayerFields } from '../src/stores/save.js';

const f = freshPlayerFields(1000, { max: 60, tapMax: 20 });

test('pemain baru: koin, gem, dan bekal awal sesuai aturan', () => {
  assert.equal(f.gold, 120);
  assert.equal(f.gem, 10);
  assert.equal(f.lv, 1);
  assert.equal(f.max, 60);
  assert.equal(f.tapE, 20);
  assert.equal(f.ferts.soil, 1);
  assert.equal(f.seeds.apel, 1);
  assert.equal(f.potsOwned.clay, true);
  assert.equal(f.potUse, 'clay');
});

test('waktu acuan: pupuk pertama dan event dihitung dari waktu sekarang', () => {
  assert.equal(f.nextFert, 1000 + 45000);
  assert.equal(f.eventEnd, 1000 + (5 * 24 + 12) * 3600e3);
});

test('setiap pemain baru mendapat objek sendiri (tidak berbagi referensi)', () => {
  const a = freshPlayerFields(0, { max: 1, tapMax: 1 }), b = freshPlayerFields(0, { max: 1, tapMax: 1 });
  a.ferts.soil = 99;
  assert.equal(b.ferts.soil, 1);
});
