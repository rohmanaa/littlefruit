import { S } from '../stores/state.js';

export const canPay = (it, q = 1) => it.rp ? true : it.gem ? S.gem >= it.gem * q : S.gold >= it.price * q;

export const pay = (it, q = 1) => { if (it.rp) return; if (it.gem) S.gem -= it.gem * q; else S.gold -= it.price * q; };
