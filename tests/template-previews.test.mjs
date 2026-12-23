import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const TEMPLATE_IDS = [
  'clear', 'executive', 'modern', 'aurora', 'compact', 'editorial', 'timeline', 'bold',
  'minimal', 'metro', 'sidebar', 'classic', 'academic', 'sleek', 'noir', 'fresh',
];

test('every template has thumb and full WebP previews at sane sizes', async () => {
  let total = 0;
  for (const id of TEMPLATE_IDS) {
    for (const suffix of ['thumb', 'full']) {
      const file = new URL(`../previews-src/${id}-${suffix}.webp.b64`, import.meta.url);
      const decoded = Buffer.from(await readFile(file, 'utf8'), 'base64');
      const size = decoded.length;
      total += size;
      assert.ok(size > 5_000, `${id}-${suffix}.webp suspiciously small (${size} bytes)`);
      if (suffix === 'thumb') assert.ok(size < 60_000, `${id}-thumb.webp too heavy (${size} bytes)`);
      assert.equal(decoded.subarray(0, 4).toString('ascii'), 'RIFF');
      assert.equal(decoded.subarray(8, 12).toString('ascii'), 'WEBP');
    }
  }
  assert.ok(total < 1_600_000, `preview set too heavy (${total} bytes)`);
});

test('gallery uses static thumbnails with alt text and lazy/eager loading, not live template mounts', async () => {
  const pages = await readFile(new URL('../src/pages.tsx', import.meta.url), 'utf8');
  assert.match(pages, /templatePreviewThumb\(id\)/);
  assert.match(pages, /alt=\{templatePreviewAlt\(id\)\}/);
  assert.match(pages, /width=\{480\} height=\{679\}/);
  assert.match(pages, /loading=\{index < 4 \? 'eager' : 'lazy'\}/);
  assert.match(pages, /fetchpriority: index < 4 \? 'high' : 'auto'/);
  assert.doesNotMatch(pages, /<CVPreview/);
  assert.match(pages, /role="dialog" aria-modal="true"/);
  assert.match(pages, /\/builder\?template=\$\{previewId\}/);
});

test('persona content stays out of gallery/homepage modules', async () => {
  for (const file of ['../src/pages.tsx', '../src/landing.tsx', '../src/template-previews.ts']) {
    const source = await readFile(new URL(file, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /from '\.\/preview-personas'/, `${file} must not import persona data`);
  }
  const route = await readFile(new URL('../src/preview-route.tsx', import.meta.url), 'utf8');
  assert.match(route, /noindex, nofollow/);
});
