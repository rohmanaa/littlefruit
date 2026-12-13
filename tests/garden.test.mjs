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
