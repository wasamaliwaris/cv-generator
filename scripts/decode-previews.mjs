/**
 * Decodes the committed base64 template preview thumbnails
 * (previews-src/*.webp.b64) into public/previews/*.webp before the Vite
 * build copies them to dist/. The WebP files are stored base64-encoded
 * in git because the repository write tooling used for this project
 * only accepts UTF-8 text; the decoded output is gitignored.
 * Regenerate with: npm run generate:previews
 */
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const rootDir = process.cwd();
const srcDir = path.join(rootDir, 'previews-src');
const outDir = path.join(rootDir, 'public', 'previews');
await mkdir(outDir, { recursive: true });
const files = (await readdir(srcDir)).filter((name) => name.endsWith('.webp.b64')).sort();
if (files.length === 0) throw new Error('No preview thumbnails in previews-src/. Run npm run generate:previews.');
for (const file of files) {
  const encoded = await readFile(path.join(srcDir, file), 'utf8');
  await writeFile(path.join(outDir, file.replace(/\.b64$/, '')), Buffer.from(encoded, 'base64'));
}
console.log(`Decoded ${files.length} template preview thumbnails to public/previews/`);
