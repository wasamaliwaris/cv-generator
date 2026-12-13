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

test('resume and ATS keywords appear naturally on their relevant pages', async () => {
  const [html, landing, pages, ats] = await Promise.all([
    read('../index.html'),
    read('../src/landing.tsx'),
    read('../src/pages.tsx'),
    read('../src/ats-checker.tsx'),
  ]);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]?.replaceAll('&amp;', '&');
  assert.ok(title, 'homepage title should be present');
  assert.equal(title, 'Free CV & Resume Builder | ATS Score Checker | PathCV');
  assert.ok(title.length >= 50 && title.length <= 60, `title should be 50–60 characters, got ${title.length}`);
  assert.match(landing, /<h1>Build a free CV or resume,/);
  assert.match(landing, /free ATS resume checker/);
  assert.match(landing, /10 free CV &amp; resume templates/);
  assert.match(landing, /Build my CV or resume/);
  assert.match(landing, /free resume maker/);
  assert.match(landing, /title: 'Free CV & Resume Builder \| ATS Score Checker \| PathCV'/);
  assert.match(pages, /10 Free CV & Resume Templates \| ATS-Friendly \| PathCV/);
  assert.match(ats, /Free ATS Resume Checker \| CV Score in Seconds \| PathCV/);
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
