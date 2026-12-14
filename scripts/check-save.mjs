// Uji regresi simpanan: muat baseline/save-fixture-progres.json, catat nilai kunci, bandingkan snapshot.
//   LF_URL=http://localhost:5173/index.html NODE_PATH=$(npm root -g) node scripts/check-save.mjs          # cek
//   LF_URL=... NODE_PATH=... node scripts/check-save.mjs --write                                        # tulis snapshot
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FIX = path.join(root, 'baseline/save-fixture-progres.json');
const SNAP = path.join(root, 'baseline/save-fixture-progres.snapshot.json');
const URL_ = process.env.LF_URL || 'http://localhost:5173/index.html';
const KEYS = ['gold', 'gem', 'lv', 'exp', 'seeds', 'ferts', 'potions', 'cut', 'unlInv', 'unlShop', 'unlHouse', 'giftFirst', 'harvN', 'cleaned', 'collected'];

const fixture = fs.readFileSync(FIX, 'utf8');
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 393, height: 742 } });
await ctx.addInitScript(s => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('lf_save', s); sessionStorage.setItem('seeded', '1'); } }, fixture);
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.route(/fonts\.(googleapis|gstatic)|\.woff2?(\?|$)/, r => r.abort());
await page.goto(URL_);
await page.waitForTimeout(3500);
const snap = await page.evaluate(keys => {
  const S = window.__lf.S, o = {};
  keys.forEach(k => { o[k] = S[k]; });
  return o;
}, KEYS);
await browser.close();

const got = JSON.parse(JSON.stringify({ snap, errors }));
if (process.argv.includes('--write')) {
  fs.writeFileSync(SNAP, JSON.stringify(got, null, 2));
  console.log('snapshot ditulis:', path.relative(root, SNAP));
} else {
  const want = JSON.parse(fs.readFileSync(SNAP, 'utf8'));
  const a = JSON.stringify(want), b = JSON.stringify(got);
  if (a === b) console.log('OK: simpanan termuat sama dengan snapshot');
  else { console.log('BEDA\nharapan:', a, '\nhasil:', b); process.exitCode = 1; }
}
