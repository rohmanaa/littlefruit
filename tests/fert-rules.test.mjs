import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fertBlock, fertPatch } from '../src/services/planting.js';

const kosong = { planted: false, prep: 5, dead: false, fert2: false, fertEnd: 0 };
const tanam = { planted: true, prep: 0, dead: false, fert2: false, fertEnd: 0 };
const ctx = { soft: false, fertStock: 3, unlShop: true, now: 1000, left: '00:30' };

test('petak kosong: harus tap + dulu, lalu hanya boleh pupuk di tahap 5', () => {
  assert.deepEqual(fertBlock({ ...kosong, prep: 0 }, ctx), { msg: 'Petak kosong. Tap + untuk menanam' });
  assert.deepEqual(fertBlock({ ...kosong, prep: 2 }, ctx), { step: true });
  assert.equal(fertBlock(kosong, ctx), null);
});

test('tanaman: layu, sudah dipupuk, masih aktif', () => {
  assert.deepEqual(fertBlock({ ...tanam, dead: true }, ctx), { msg: 'Pohon sudah layu' });
  assert.deepEqual(fertBlock({ ...tanam, fert2: true }, ctx), { msg: 'Tanaman ini sudah dipupuk' });
  assert.deepEqual(fertBlock({ ...tanam, fertEnd: 5000 }, ctx), { msg: 'Pupuk masih aktif 00:30' });
  assert.equal(fertBlock(tanam, ctx), null);
});

test('stok habis: pesan mengikuti status Shop, dan dilewati saat soft', () => {
  assert.deepEqual(fertBlock(tanam, { ...ctx, fertStock: 0 }), { msg: 'Pupuk habis. Beli di Shop' });
  assert.deepEqual(fertBlock(tanam, { ...ctx, fertStock: 0, unlShop: false }), { msg: 'Pupuk habis. Dapatkan dari hadiah level' });
  assert.equal(fertBlock(tanam, { ...ctx, fertStock: 0, soft: true }), null);
});

test('efek pupuk: petak kosong pindah ke tahap 6, tanaman dapat durasi dan hasil', () => {
  const f = { ms: 60000, mult: 2, yield: 1 };
  assert.deepEqual(fertPatch(kosong, f, { now: 1000, potMult: 1 }), { prep: 6 });
  assert.deepEqual(fertPatch(tanam, f, { now: 1000, potMult: 1.5 }), {
    fertEnd: 1000 + 90000, fertMult: 2, fertYield: 1, fert2: true, nextFert: 1000 + 90000 + 120000,
  });
  assert.equal(fertPatch(tanam, { ms: 1, mult: 1 }, { now: 0, potMult: 1 }).fertYield, 0);
});
