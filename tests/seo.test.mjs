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

test('homepage title includes the target phrase at the recommended length', async () => {
  const html = await read('../index.html');
  const landing = await read('../src/landing.tsx');
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]?.replaceAll('&amp;', '&');
  assert.ok(title, 'homepage title should be present');
  assert.match(title, /Build a Free CV/);
  assert.ok(title.length >= 50 && title.length <= 60, `title should be 50–60 characters, got ${title.length}`);
  assert.match(landing, /title: 'Build a Free CV & ATS Score Checker \| 10 Templates \| PathCV'/);
});

test('GEO entity, authorship, and public contact details are explicit and consistent', async () => {
  const [html, footer, landing, resources, about, site] = await Promise.all([
    read('../index.html'),
    read('../src/ui.tsx'),
    read('../src/landing.tsx'),
    read('../src/resources.tsx'),
    read('../src/pages.tsx'),
    read('../src/site.ts'),
  ]);
  const schemaText = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  assert.ok(schemaText, 'site shell should provide structured data');
  const graph = JSON.parse(schemaText)['@graph'];
  const org = graph.find((item) => item['@id'] === 'https://www.pathcv.com/#organization');
  const person = graph.find((item) => item['@id'] === 'https://www.pathcv.com/#person');
  assert.equal(org.founder['@id'], person['@id']);
  assert.equal(person.name, 'Muhammad Wasam');
  assert.equal(org.contactPoint.telephone, site.match(/CONTACT_PHONE = '([^']+)'/)?.[1]);
  assert.equal(org.contactPoint.email, undefined, 'do not expose the email address site-wide in metadata');
  assert.doesNotMatch(html, /wasamaliwaris@gmail\.com/);
  assert.match(footer, /Questions or ideas\? <Link to="\/contact">Contact PathCV<\/Link>/);
  assert.match(landing, /A real person behind PathCV/);
  assert.match(landing, /Muhammad Wasam as a one-person project/);
  assert.match(landing, /PathCV details last reviewed <time dateTime="2026-12">December 2026<\/time>/);
  assert.match(resources, /By <Link to="\/about" rel="author">Muhammad Wasam<\/Link>/);
  assert.match(resources, /#person/);
  assert.match(about, /Muhammad Wasam, based in Lahore, Pakistan/);
});
