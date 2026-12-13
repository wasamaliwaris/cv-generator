import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('LLM discovery file describes PathCV accurately and links to existing canonical pages', async () => {
  const [llms, app, sitemap, robots] = await Promise.all([
    read('../public/llms.txt'),
    read('../src/App.tsx'),
    read('../public/sitemap.xml'),
    read('../public/robots.txt'),
  ]);

  assert.match(llms, /^# PathCV/m);
  assert.match(robots, /https:\/\/www\.pathcv\.com\/llms\.txt/);
  assert.match(llms, /English-language tool/i);
  assert.match(llms, /do not guarantee/i);
  const urls = [...llms.matchAll(/https:\/\/www\.pathcv\.com(\/[^\s):]*)/g)].map((match) => match[1]);
  assert.ok(urls.length > 0, 'expected links to canonical PathCV pages');
  for (const url of urls) {
    const route = url === '/' ? 'path="/"' : `path="${url}"`;
    assert.ok(app.includes(route), `PathCV route ${url} should exist in the app`);
    assert.ok(sitemap.includes(`https://www.pathcv.com${url}`), `PathCV route ${url} should exist in the sitemap`);
  }
});
