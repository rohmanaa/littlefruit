// Uji: model tumbuh baru harus menghasilkan angka yang sama dengan rumus lama di main.js.
// Jalankan: node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { growMultOf, growRateOf } from '../src/services/garden.js';

const FERT_MULT = 2.5, AUTO = 0.012;
// rumus lama (salinan persis dari main.js sebelum refactor)
const oldRate = (a) => AUTO * (a.lv < 3 ? 6 : 1) * a.spd * a.weather * a.care * a.bonus * (a.now < a.fertEnd ? (a.fertMult || FERT_MULT) : 1);
const oldMult = (a) => a.care * a.bonus * (a.fertOn ? (a.fertMult || FERT_MULT) : 1);

let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = arr => arr[Math.floor(rnd() * arr.length)];

test('growRateOf sama dengan rumus lama (acak 2000 kasus)', () => {
  for (let i = 0; i < 2000; i++) {
    const a = { lv: Math.floor(rnd() * 30) + 1, spd: 0.5 + rnd(), weather: 0.5 + rnd(), care: 0.2 + rnd() * 2, bonus: 1 + rnd() * 0.6,
      now: 1e6, fertEnd: rnd() < .5 ? 2e6 : 5e5, fertMult: pick([undefined, 0, 2, 3.2]) };
    const want = oldRate(a);
    const got = growRateOf({ auto: AUTO, lv: a.lv, spd: a.spd, weather: a.weather, care: a.care, bonus: a.bonus,
      fertActive: a.now < a.fertEnd, fertMult: a.fertMult, defaultFert: FERT_MULT });
    assert.equal(got, want);
  }
});

test('growMultOf sama dengan rumus lama (acak 2000 kasus)', () => {
  for (let i = 0; i < 2000; i++) {
    const a = { care: 0.2 + rnd() * 2, bonus: 1 + rnd() * 0.6, fertOn: rnd() < .5, fertMult: pick([undefined, 0, 2, 3.2]) };
    assert.equal(growMultOf({ care: a.care, bonus: a.bonus, fertActive: a.fertOn, fertMult: a.fertMult, defaultFert: FERT_MULT }), oldMult(a));
  }
});

import { careMultOf, needFertOf } from '../src/services/garden.js';
const tierOld = v => v >= 40 ? 'ok' : v >= 15 ? 'dry' : 'wilt';
const WM = { ok: 1, dry: 0.7, wilt: 0.4 };

test('careMultOf sama dengan rumus lama (acak 2000 kasus)', () => {
  for (let i = 0; i < 2000; i++) {
    const moist = rnd() * 100, soilM = pick([1, 0.8, 1.25, 1.5]);
    assert.equal(careMultOf(moist, soilM, WM, tierOld), WM[tierOld(moist)] * soilM);
  }
});

test('needFertOf sama dengan rumus lama (acak 4000 kasus)', () => {
  const old = (p, now, fertStock) => p.planted && !p.dead && p.grow >= 50 && p.grow < 90 && !p.fert2 && now >= p.fertEnd && fertStock > 0;
  for (let i = 0; i < 4000; i++) {
    const p = { planted: rnd() < .8, dead: rnd() < .1, grow: rnd() * 100, fert2: rnd() < .3, fertEnd: rnd() * 1e6 };
    const now = rnd() * 1e6, fertStock = pick([0, 1, 5]);
    assert.equal(needFertOf(p, { now, fertStock }), old(p, now, fertStock));
  }
});

import { homeYield, plotYield, earnValue } from '../src/services/harvest.js';
test('hasil panen dan nilai jual sama dengan rumus lama (acak 3000 kasus)', () => {
  for (let i = 0; i < 3000; i++) {
    const fr = Math.floor(rnd() * 9), ty = Math.floor(rnd() * 4), pr = Math.floor(rnd() * 4), pb = 3 + Math.floor(rnd() * 3);
    assert.equal(homeYield(fr, ty, pr, pb), fr + (fr ? ty : 0) + pr * pb);
    const yb = 8 + Math.floor(rnd() * 4), cy = Math.floor(rnd() * 5), fy = pick([undefined, 0, 2, 5]);
    assert.equal(plotYield(yb, cy, pr, pb, fy), yb - 8 + cy + pr * pb + (fy || 0));
    const n = Math.floor(rnd() * 40), per = pick([undefined, 20, 35, 60]), mult = 1 + rnd() * 0.5 + rnd() * 0.3;
    assert.equal(earnValue(n, per, mult), Math.round(n * (per || 35) * mult));
  }
});

import { canDig, canFert, canSeed, canWaterPlant, harvestResetFields, plantFields, startPrepFields } from '../src/services/planting.js';
test('alur tanam: langkah yang boleh dan isi petak', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(canDig), [false, true, false, true, true, false, false]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(canSeed), [false, false, true, false, false, false, false]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(canFert), [false, false, false, false, false, true, false]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(canWaterPlant), [false, false, false, false, false, false, true]);
  assert.deepEqual(startPrepFields(), { prep: 1, grow: 0, pruned: 0, dead: false, dry: 0 });
  assert.deepEqual(plantFields(1000), { planted: true, grow: 0, moist: 80, prep: 0, pruned: 0, wStage: 0, fert2: false, nextFert: 91000 });
  assert.deepEqual(harvestResetFields(), { grow: 0, pruned: 0, planted: false, prep: 0, fertEnd: 0, fertYield: 0 });
});

import { plotHarvest, xpValue } from '../src/services/harvest.js';
test('plotHarvest dan xpValue sama dengan rumus lama (acak 3000 kasus)', () => {
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let k = 0; k < 3000; k++) {
    const o = { yieldBase: rnd(8, 20) | 0, cropYield: rnd(0, 6) | 0, pruned: rnd(0, 5) | 0, pruneBonus: 3 + (rnd(0, 2) | 0),
      fertYield: rnd(0, 2) | 0, sell: [35, 50, 80][k % 3], earnMult: 1 + rnd(0, 1), xpMult: 1 + rnd(0, 1) };
    const old = {
      n: o.yieldBase - 8 + o.cropYield + o.pruned * o.pruneBonus + (o.fertYield || 0),
    };
    old.earn = Math.round(old.n * (o.sell || 35) * o.earnMult);
    old.xp = Math.round(old.n * 5 * o.xpMult);
    assert.deepEqual(plotHarvest(o), old);
    assert.equal(xpValue(old.n, o.xpMult), old.xp);
  }
});
