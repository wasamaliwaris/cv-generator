import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('analytics is consent-gated and web fonts are self-hosted', async () => {
  const [html, fonts, privacy, consent] = await Promise.all([
    read('../index.html'),
    read('../src/fonts.css'),
    read('../src/pages.tsx'),
    read('../src/analytics.tsx'),
  ]);

  assert.doesNotMatch(html, /googletagmanager|google-analytics|gtag\s*\(/i);
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/i);
  assert.match(fonts, /\.woff2/);
  assert.doesNotMatch(fonts, /https?:\/\//i);
  assert.match(privacy, /uses Google Analytics only if you choose “Allow analytics”/);
  assert.match(consent, /if \(choice !== 'granted'\) return;\s+loadAnalytics\(\);/);
  assert.match(privacy, /fonts are self-hosted/i);
});
