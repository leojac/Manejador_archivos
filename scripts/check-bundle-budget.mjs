import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const assetsDir = join(process.cwd(), 'dist', 'assets');
const files = await readdir(assetsDir);
const jsFiles = files.filter((file) => file.endsWith('.js'));
if (jsFiles.length === 0) throw new Error('No se encontró ningún chunk JavaScript en dist/assets.');
const oversized = [];
for (const file of jsFiles) {
  const size = (await stat(join(assetsDir, file))).size;
  if (size > 500 * 1024) oversized.push(`${file}: ${(size / 1024).toFixed(1)} KB`);
}
if (oversized.length > 0) throw new Error(`Chunks mayores a 500 KB:\n${oversized.join('\n')}`);
console.log(`Presupuesto OK: ${jsFiles.length} chunks JavaScript bajo 500 KB.`);
