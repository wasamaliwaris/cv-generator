import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('site shell does not load analytics or third-party web fonts', async () => {
  const [html, fonts, privacy] = await Promise.all([
    read('../index.html'),
    read('../src/fonts.css'),
    read('../src/pages.tsx'),
  ]);

  assert.doesNotMatch(html, /googletagmanager|google-analytics|gtag\s*\(/i);
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/i);
  assert.match(fonts, /\.woff2/);
  assert.doesNotMatch(fonts, /https?:\/\//i);
  assert.match(privacy, /does not use analytics/i);
  assert.match(privacy, /fonts are self-hosted/i);
});
