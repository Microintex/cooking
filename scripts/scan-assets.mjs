import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/assets/', import.meta.url));
const output = new URL('../src/game/data/assetCatalog.json', import.meta.url);

async function scan(directory) {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) found.push(...await scan(filename));
    else if (entry.isFile() && /\.png$/i.test(entry.name)) {
      const key = path.relative(root, filename).split(path.sep).join('/');
      const buffer = await readFile(filename);
      const validHeader = buffer.length >= 24 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
      found.push({
        key, path: `/assets/${key.split('/').map(encodeURIComponent).join('/')}`,
        width: validHeader ? buffer.readUInt32BE(16) : 200,
        height: validHeader ? buffer.readUInt32BE(20) : 200,
      });
    }
  }
  return found;
}

const catalog = (await scan(root)).sort((a, b) => a.key.localeCompare(b.key, 'en'));
const content = `${JSON.stringify(catalog, null, 2)}\n`;
let previous = '';
try { previous = await readFile(output, 'utf8'); } catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
if (previous !== content) await writeFile(output, content);
console.log(`Каталог PNG: ${catalog.length} файлов. Оригинальные изображения не изменены.`);
