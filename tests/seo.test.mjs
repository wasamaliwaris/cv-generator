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
  assert.match(llms, /can guarantee passing/i);
  const urls = [...llms.matchAll(/https:\/\/www\.pathcv\.com(\/[^\s):]*)/g)].map((match) => match[1]);
  assert.ok(urls.length > 0, 'expected links to canonical PathCV pages');
  for (const url of urls) {
    const route = url.startsWith('/resources/') ? 'path="/resources/:slug"' : `path="${url}"`;
    assert.ok(app.includes(route), `PathCV route ${url} should exist in the app`);
    assert.ok(sitemap.includes(`https://www.pathcv.com${url}`), `PathCV route ${url} should exist in the sitemap`);
  }
});

test('resume and ATS keywords appear naturally on their relevant pages', async () => {
  const [html, landing, pages, ats] = await Promise.all([
    read('../index.html'),
    read('../src/landing.tsx'),
    read('../src/pages.tsx'),
    read('../src/ats-checker.tsx'),
  ]);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]?.replaceAll('&amp;', '&');
  assert.ok(title, 'homepage title should be present');
  assert.equal(title, 'Free CV Maker | No Signup CV Builder | PathCV');
  assert.ok(title.length <= 60, `title should be at most 60 characters, got ${title.length}`);
  assert.ok(landing.includes(`title: '${title}'`), 'homepage component and site shell titles should match');
  assert.match(landing, /<h1>Free CV maker &amp; resume builder,/);
  assert.match(landing, /free ATS score checker/);
  assert.match(pages, /16 Free CV & Resume Templates \| ATS-Friendly \| PathCV/);
  assert.match(ats, /Free ATS Score Checker & Resume Checker \| PathCV/);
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
  assert.equal(org.email, site.match(/CONTACT_EMAIL = '([^']+)'/)?.[1]);
  assert.match(footer, /Questions or ideas\? <Link to="\/contact">Contact PathCV<\/Link>/);
  assert.match(landing, /A real person behind PathCV/);
  assert.match(landing, /Muhammad Wasam as a one-person project/);
  assert.match(landing, /PathCV details last reviewed <time dateTime="2026-12">December 2026<\/time>/);
  assert.match(resources, /By <Link to="\/about" rel="author">Muhammad Wasam<\/Link>/);
  assert.match(resources, /#person/);
  assert.match(about, /Muhammad Wasam, based in Lahore, Pakistan/);
});

test('template counts match the templates that exist', async () => {
  const [model, landing, pages] = await Promise.all([
    read('../src/model.ts'), read('../src/landing.tsx'), read('../src/pages.tsx'),
  ]);
  const order = model.match(/TEMPLATE_ORDER[^=]*=\s*\[([\s\S]*?)\]/)?.[1];
  assert.equal(order.match(/'[a-z]+'/g).length, 16);
  assert.match(landing, /value: 16, suffix: '', label: 'Original templates'/);
  assert.doesNotMatch(landing + pages, /\b(ten|10) (free )?(CV|resume|templates)/i);
  assert.doesNotMatch(pages, /<CVPreview/, 'gallery uses static thumbnails, not live template mounts that could add H1s');
});
