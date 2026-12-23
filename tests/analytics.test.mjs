import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { transformWithEsbuild } from 'vite';

test('analytics commands are queued as arguments objects and page views carry the path only', async (t) => {
  const source = await readFile(new URL('../src/gtag.ts', import.meta.url), 'utf8');
  const { code } = await transformWithEsbuild(source, 'gtag.ts');
  const scripts = [];
  globalThis.window = {};
  globalThis.document = { createElement: () => ({}), head: { appendChild: (node) => scripts.push(node) } };
  t.after(() => { delete globalThis.window; delete globalThis.document; });

  const { loadAnalytics, sendPageView } = await import(`data:text/javascript,${encodeURIComponent(code)}`);
  loadAnalytics();
  loadAnalytics();
  sendPageView('/builder');

  const queue = window.dataLayer;
  assert.equal(scripts.length, 1);
  assert.equal(queue.length, 3);
  for (const entry of queue) assert.equal(Object.prototype.toString.call(entry), '[object Arguments]');
  assert.deepEqual(Array.from(queue[1]).slice(0, 2), ['config', 'G-3G8T5MM6CR']);
  assert.deepEqual(Array.from(queue[2]), ['event', 'page_view', { page_path: '/builder', page_location: 'https://www.pathcv.com/builder' }]);
});
