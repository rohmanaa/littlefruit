#!/usr/bin/env node
// Pengecek penamaan class/id (anti duplikat).  Jalankan:  node scripts/check-names.mjs
//   --write-baseline   simpan nama lama (legacy) yang belum dimigrasi ke scripts/names-baseline.json
//   --list             tampilkan semua nama legacy per kelompok (untuk rencana migrasi)
// Aturan:
//  1. Nama BARU harus  <fitur>-<bagian>[-<varian>]  (kebab-case) dengan <fitur> dari names.config.json,
//     atau state  is-* / has-*.  Nama lama yang belum dimigrasi dicatat di names-baseline.json (ratchet:
//     daftar ini hanya boleh menyusut).
//  2. id tidak boleh kembar (di HTML, atau di HTML dan literal id="..." di JS).
//  3. Selector CSS yang sama persis tidak boleh didefinisikan di dua file CSS berbeda.
//  4. File CSS bernama <fitur>.css hanya boleh memuat nama berawalan <fitur>- (atau is-/has-).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts/names.config.json'), 'utf8'));
const basePath = path.join(root, 'scripts/names-baseline.json');
const args = new Set(process.argv.slice(2));
const prefixes = Object.keys(cfg.prefixes);
const NAME_RE = new RegExp(`^(${[...prefixes, ...cfg.states].join('|')})(-[a-z0-9]+)+$`);

// ---- util file glob sederhana (mendukung * dan **) ----
function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.name === 'node_modules' || f.name.startsWith('.') || f.name === 'assets') continue;
    const p = path.join(dir, f.name);
    f.isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}
const rel = p => path.relative(root, p).split(path.sep).join('/');
const globRe = g => new RegExp('^' + g.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*\//g, '(?:.*/)?').replace(/\*/g, '[^/]*') + '$');
const all = walk(root).map(rel);
const pick = globs => globs.flatMap(g => all.filter(f => globRe(g).test(f)));
const cssFiles = pick(cfg.css), htmlFiles = pick(cfg.html), jsFiles = pick(cfg.js);

// ---- kumpulkan nama ----
const decl = [];   // {name, kind:'class'|'id', file, src:'css'|'html'|'js'}
const add = (name, kind, file, src) => { if (name && /^[A-Za-z_][\w-]*[A-Za-z0-9_]$|^[A-Za-z_]$/.test(name) && !/[${}]/.test(name)) decl.push({ name, kind, file, src }); };   // abaikan token dinamis ('t-' + x) dan sisa kode
const clsTokens = s => s.replace(/\$\{[^}]*\}/g, ' ').split(/\s+/).filter(Boolean);

const htmlIds = [], jsIds = [];
for (const f of htmlFiles) {
  const t = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of t.matchAll(/\bid="([^"]+)"/g)) { add(m[1], 'id', f, 'html'); htmlIds.push([m[1], f]); }
  for (const m of t.matchAll(/\bclass="([^"]*)"/g)) clsTokens(m[1]).forEach(c => add(c, 'class', f, 'html'));
}
for (const f of jsFiles) {
  const t = fs.readFileSync(path.join(root, f), 'utf8');
  for (const m of t.matchAll(/\bid=\\?["']([^"'\\$]+)\\?["']/g)) { add(m[1], 'id', f, 'js'); jsIds.push([m[1], f]); }
  for (const m of t.matchAll(/\bclass=\\?["']([^"'\\]*)\\?["']/g)) clsTokens(m[1]).forEach(c => add(c, 'class', f, 'js'));
  for (const m of t.matchAll(/classList\.(?:add|remove|toggle|contains)\(\s*'([^']+)'/g)) add(m[1], 'class', f, 'js');
  for (const m of t.matchAll(/\.className\s*=\s*'([^']+)'/g)) clsTokens(m[1]).forEach(c => add(c, 'class', f, 'js'));
  for (const m of t.matchAll(/\.id\s*=\s*'([^']+)'/g)) { add(m[1], 'id', f, 'js'); jsIds.push([m[1], f]); }
}
const selectors = [];   // {sel, file}
for (const f of cssFiles) {
  let t = fs.readFileSync(path.join(root, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of t.matchAll(/([^{}]+)\{/g)) {
    let sel = m[1].trim();
    if (!sel || sel.startsWith('@')) continue;
    sel = sel.replace(/\s+/g, ' ');
    selectors.push({ sel, file: f });
    const clean = sel.replace(/"[^"]*"|'[^']*'|\[[^\]]*\]|\([^)]*\)/g, ' ');
    for (const n of clean.matchAll(/\.([A-Za-z_][\w-]*)/g)) add(n[1], 'class', f, 'css');
    for (const n of clean.matchAll(/#([A-Za-z_][\w-]*)/g)) add(n[1], 'id', f, 'css');
  }
}

const validName = n => NAME_RE.test(n);
const legacyNow = [...new Set(decl.filter(d => !validName(d.name)).map(d => d.name))].sort();

// ---- pemilik file CSS (<fitur>.css) ----
const ownerViol = new Set();
for (const d of decl) {
  if (d.src !== 'css') continue;
  const base = path.basename(d.file, '.css');
  if (!prefixes.includes(base)) continue;
  if (!(d.name.startsWith(base + '-') || cfg.states.some(s => d.name.startsWith(s + '-')))) ownerViol.add(`${d.file}:${d.name}`);
}
// ---- id kembar ----
const dupIds = new Set();
const cnt = {};
for (const [n] of htmlIds) cnt[n] = (cnt[n] || 0) + 1;
for (const [n, c] of Object.entries(cnt)) if (c > 1) dupIds.add(`${n} (HTML ${c}x)`);
const htmlSet = new Set(htmlIds.map(x => x[0]));
for (const [n, f] of jsIds) if (htmlSet.has(n)) dupIds.add(`${n} (HTML dan ${f})`);
// ---- selector kembar lintas file ----
const selFiles = {};
for (const { sel, file } of selectors) (selFiles[sel] ||= new Set()).add(file);
const dupSel = Object.entries(selFiles).filter(([, s]) => s.size > 1).map(([sel, s]) => `${sel}  [${[...s].join(', ')}]`).sort();

// ---- baseline ----
const baseline = fs.existsSync(basePath) ? JSON.parse(fs.readFileSync(basePath, 'utf8')) : { names: [], owner: [], dupSelectors: [] };
if (args.has('--write-baseline')) {
  fs.writeFileSync(basePath, JSON.stringify({ _doc: 'Nama lama yang belum dimigrasi. Boleh menyusut, tidak boleh bertambah.', names: legacyNow, owner: [...ownerViol].sort(), dupSelectors: dupSel }, null, 1) + '\n');
  console.log(`baseline ditulis: ${legacyNow.length} nama lama, ${ownerViol.size} pelanggaran pemilik, ${dupSel.length} selector kembar`);
  process.exit(0);
}
if (args.has('--list')) {
  const g = {};
  legacyNow.forEach(n => { const k = (n.match(/^[a-zA-Z]{1,3}/) || [''])[0].toLowerCase(); (g[k] ||= []).push(n); });
  Object.entries(g).sort((a, b) => b[1].length - a[1].length).forEach(([k, v]) => console.log(`${k.padEnd(4)} (${v.length}): ${v.slice(0, 14).join(' ')}${v.length > 14 ? ' ...' : ''}`));
  process.exit(0);
}
const bSet = new Set(baseline.names), bOwner = new Set(baseline.owner), bDup = new Set(baseline.dupSelectors);
const newBad = legacyNow.filter(n => !bSet.has(n));
const newOwner = [...ownerViol].filter(x => !bOwner.has(x));
const newDupSel = dupSel.filter(x => !bDup.has(x));
const migrated = baseline.names.filter(n => !legacyNow.includes(n)).length;

let fail = false;
const section = (title, arr, hint) => { if (!arr.length) return; fail = true; console.error(`\n✗ ${title} (${arr.length})${hint ? '\n  ' + hint : ''}`); arr.slice(0, 40).forEach(x => console.error('  - ' + x)); if (arr.length > 40) console.error(`  ... +${arr.length - 40} lagi`); };
section('id kembar', [...dupIds], 'Satu id hanya boleh ada satu kali. Ganti salah satu dengan awalan fiturnya.');
section('nama baru tidak sesuai aturan', newBad, `Pakai <fitur>-<bagian>, fitur: ${prefixes.join(', ')} (atau is-/has- untuk state).`);
section('file CSS fitur memuat nama fitur lain', newOwner, 'File <fitur>.css hanya boleh berisi nama berawalan <fitur>-.');
section('selector sama di dua file CSS', newDupSel, 'Satu selector, satu file pemilik.');

console.log(`\nStatus penamaan: ${legacyNow.length} nama lama tersisa (baseline ${baseline.names.length}, sudah dimigrasi ${migrated}); ${decl.length} deklarasi diperiksa.`);
if (fail) { console.error('\nGAGAL: ada pelanggaran baru.'); process.exit(1); }
console.log('OK: tidak ada pelanggaran baru.');
