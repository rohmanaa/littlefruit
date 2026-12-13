// Rekam baseline Tahap 0: tangkapan layar, jumlah request aset, 404, dan error konsol.
// Jalankan dengan server statis di http://localhost:8765 (python3 -m http.server 8765):
//   NODE_PATH=$(npm root -g) node scripts/capture-baseline.mjs [outDir]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright'); // dipasang global; NODE_PATH=$(npm root -g)

const out = path.resolve(process.argv[2] || 'baseline');
const BASE = process.env.LF_URL || 'http://localhost:8765/index.html';
const SIZES = [[393, 742], [360, 800]];
const TABS = ['Home', 'Rawat', 'Peta', 'Inventori', 'Shop'];
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const report = { note: 'errors berisi ERR_FAILED dari font yang sengaja diblokir (Google dan berkas woff2 lokal)', generated: new Date().toISOString(), sizes: {} };

for (const [w, h] of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h } });
  const page = await ctx.newPage();
  const reqs = { total: 0, byType: {}, failed: [] };
  const errors = [];
  page.on('request', r => { reqs.total++; const t = r.resourceType(); reqs.byType[t] = (reqs.byType[t] || 0) + 1; });
  page.on('response', r => { if (r.status() >= 400) reqs.failed.push(r.status() + ' ' + r.url()); });
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  await page.route(/fonts\.(googleapis|gstatic)|\.woff2?(\?|$)/, r => r.abort()); // font diblok agar hasil stabil dan setara antar-versi
  await page.goto(BASE);
  await page.waitForTimeout(2500);
  const shots = [];
  for (const tab of TABS) {
    await page.evaluate(t => document.querySelector(`[data-tab="${t}"]`)?.click(), tab);
    await page.waitForTimeout(900);
    const f = `${out}/${w}x${h}-${tab.toLowerCase()}.png`;
    await page.screenshot({ path: f, animations: 'disabled' });
    shots.push(path.basename(f));
  }
  report.sizes[`${w}x${h}`] = { shots, requests: reqs, consoleErrors: errors };
  await ctx.close();
}

// Sample save untuk uji kompatibilitas (dibuat dari game baru yang sudah dimainkan sedikit)
const ctx = await browser.newContext({ viewport: { width: 393, height: 742 } });
const page = await ctx.newPage();
await page.route(/fonts\.(googleapis|gstatic)|\.woff2?(\?|$)/, r => r.abort());
await page.goto(BASE);
await page.waitForTimeout(5000); // game menyimpan tiap 4 detik
const save = await page.evaluate(() => { try { return localStorage.getItem('lf_save'); } catch (e) { return null; } });
if (save) fs.writeFileSync(`${out}/save-sample-v0.json`, save);
report.saveSample = save ? 'save-sample-v0.json' : 'tidak ada lf_save pada game baru';
await ctx.close();
await browser.close();

fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 2));
console.log(JSON.stringify(Object.fromEntries(Object.entries(report.sizes).map(([k, v]) => [k, { total: v.requests.total, failed: v.requests.failed.length, errors: v.consoleErrors.length }])), null, 2));
console.log(report.saveSample);
