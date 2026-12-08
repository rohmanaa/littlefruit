// Membuat src/manifest.json: daftar semua gambar yang dimuat di layar loading.
// Jalankan lagi setiap menambah/mengganti gambar:  node scripts/gen-manifest.mjs
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
const EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif']);
const out = [];
(function walk(dir) {
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (EXT.has(extname(f).toLowerCase())) out.push(p.split('\\').join('/'));
  }
})('src/assets');
writeFileSync('src/manifest.json', JSON.stringify(out));
console.log(out.length + ' gambar -> src/manifest.json');
