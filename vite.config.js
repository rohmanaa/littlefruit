// Tahap 1: game yang sama, dijalankan Vite.
//
// Dua jenis rujukan aset:
//  - HTML dan CSS: Vite memproses dan memberi nama hash (dist/assets/*.webp).
//  - JS dan src/manifest.json: string path biasa ("src/assets/..."), tidak diproses Vite.
//    Berkas ini disalin ke dist/src/assets agar path tetap jalan.
// Agar aset tidak diunduh dua kali, manifest diganti ke nama hash bila Vite sudah
// menghasilkannya. Jumlah request sama dengan versi statis.
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';

const ROOT_COPY = ['src/assets', 'src/preload.js'];
const MANIFEST = 'src/manifest.json';

function staticPaths() {
  let hashed = new Map();   // "src/assets/..." -> "assets/<hash>.webp"
  return {
    name: 'static-paths',
    apply: 'build',
    generateBundle(_, bundle) {
      for (const f of Object.values(bundle)) {
        if (f.type !== 'asset') continue;
        for (const o of f.originalFileNames || []) {
          const key = o.split(path.sep).join('/');
          if (key.startsWith('src/assets/')) hashed.set(key, f.fileName);
        }
      }
    },
    closeBundle() {
      const out = path.resolve('dist');
      for (const rel of ROOT_COPY) {
        const from = path.resolve(rel);
        if (fs.existsSync(from)) fs.cpSync(from, path.join(out, rel), { recursive: true });
      }
      const list = JSON.parse(fs.readFileSync(path.resolve(MANIFEST), 'utf8'));
      const next = list.map(p => (hashed.has(p) ? hashed.get(p) : p));
      fs.mkdirSync(path.join(out, 'src'), { recursive: true });
      fs.writeFileSync(path.join(out, MANIFEST), JSON.stringify(next));
      console.log(`manifest: ${list.length} berkas, ${hashed.size} sudah dihash Vite`);
    },
  };
}

export default defineConfig({
  publicDir: 'public',
  plugins: [react(), staticPaths()],
  build: { outDir: 'dist', emptyOutDir: true },
});
