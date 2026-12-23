/**
 * Regenerates the static template preview thumbnails in public/previews/
 * from the real template components, so previews never drift from the
 * designs. Run locally after changing a template or a preview persona:
 *
 *   npm run generate:previews
 *
 * How it works: builds the site, serves dist/ with `vite preview`,
 * screenshots the internal /_preview/:templateId route (one template at
 * exact A4 794x1123 CSS px with its fictional persona from
 * src/preview-personas.ts) in headless Chrome at 2x, then downscales to
 * WebP with ffmpeg: <id>-thumb.webp (480x679) and <id>-full.webp
 * (960x1358). Requires a Chrome/Chromium binary (CHROME_PATH env var or
 * a standard install location) and ffmpeg on PATH. Neither is a runtime
 * or bundle dependency; this script is dev-only and never runs on Vercel.
 */
import { execFile, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const rootDir = process.cwd();
const outDir = path.join(rootDir, 'public', 'previews');
const PORT = 4173;
const TEMPLATE_IDS = [
  'clear', 'executive', 'modern', 'aurora', 'compact', 'editorial', 'timeline', 'bold',
  'minimal', 'metro', 'sidebar', 'classic', 'academic', 'sleek', 'noir', 'fresh',
];

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/opt/meta-chromium/chrome',
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium', '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  const found = candidates.find((candidate) => existsSync(candidate));
  if (!found) throw new Error('No Chrome/Chromium found. Set CHROME_PATH to your Chrome binary.');
  return found;
}

async function waitForServer(url, attempts = 60) {
  for (let i = 0; i < attempts; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch { /* not up yet */ }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Preview server did not start at ${url}`);
}

const chrome = findChrome();
console.log('Building site…');
await run('npm', ['run', 'build'], { cwd: rootDir, maxBuffer: 64 * 1024 * 1024 });

const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], {
  cwd: rootDir, stdio: 'ignore',
});
const scratch = await mkdtemp(path.join(tmpdir(), 'pathcv-previews-'));
try {
  await waitForServer(`http://localhost:${PORT}/`);
  await mkdir(outDir, { recursive: true });
  let total = 0;
  for (const id of TEMPLATE_IDS) {
    const shot = path.join(scratch, `${id}.png`);
    await run(chrome, [
      '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
      '--window-size=794,1123', '--force-device-scale-factor=2',
      '--virtual-time-budget=8000', `--screenshot=${shot}`,
      `http://localhost:${PORT}/_preview/${id}`,
    ], { maxBuffer: 16 * 1024 * 1024 });
    for (const [suffix, width, height, quality] of [['thumb', 480, 679, 80], ['full', 960, 1358, 82]]) {
      const out = path.join(outDir, `${id}-${suffix}.webp`);
      await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', shot,
        '-vf', `scale=${width}:${height}:flags=lanczos`, '-c:v', 'libwebp', '-quality', String(quality), out]);
      const { size } = await stat(out);
      total += size;
      // Commit-ready base64 source (repo write tooling is UTF-8 only);
      // scripts/decode-previews.mjs restores the WebP at build time.
      const srcDir = path.join(rootDir, 'previews-src');
      await mkdir(srcDir, { recursive: true });
      await writeFile(path.join(srcDir, `${id}-${suffix}.webp.b64`),
        (await readFile(out)).toString('base64').replace(/(.{76})/g, '$1\n') + '\n');
      console.log(`${id}-${suffix}.webp  ${(size / 1024).toFixed(1)} KB`);
    }
  }
  console.log(`Done: ${TEMPLATE_IDS.length * 2} images, ${(total / 1024).toFixed(0)} KB total in public/previews/`);
} finally {
  server.kill();
  await rm(scratch, { recursive: true, force: true });
}
