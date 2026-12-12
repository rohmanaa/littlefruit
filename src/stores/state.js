// Data dinamis: state pemain yang berubah saat bermain (disimpan ke localStorage lewat saveGame).
import { TAP_MAX } from '../constants/data.js';
import { now } from '../utils/helpers.js';

export const S = { gold: 12450, gem: 320, exp: 620, max: 1000, lv: 25, grow: 88, collected: 255, goal: 600, plants: 1, slots: 4,
              moist: 62, soil: 70, fertEnd: 0, soilCd: 0,
              tapE: TAP_MAX, tapNext: 0, claimed: false, busy: false };

export const QS = { harvest: 0, water: 0, plant: 0, fert: 0, tap: 0, buy: 0, potbuy: 0, deco: 0, tclaim: 0, prune: 0, peta: 0 };

export const mk = (grow, moist, planted = true, nf = 30000) => ({ grow, moist, fertEnd: 0, pruned: 0, planted, dead: false, dry: 0, prep: 0, nextFert: now() + nf });

export const PL = [mk(14, 34, true, 20000), mk(52, 30, true, 40000), S, mk(70, 28, true, 60000)];


// progres peta: daftar area dan status buka/kunjungi (dinamis; diisi saat init peta)
export const ALLW = [], wState = {};
