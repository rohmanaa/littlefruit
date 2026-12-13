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
