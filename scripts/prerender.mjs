import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { PassThrough } from 'node:stream';
import React from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { createServer } from 'vite';
import { parse, parseFragment, serialize } from 'parse5';
const SITE_URL = 'https://www.pathcv.com';

const rootDir = process.cwd();
const outputDir = path.join(rootDir, 'dist');
const template = await readFile(path.join(outputDir, 'index.html'), 'utf8');
const vite = await createServer({
  configFile: path.join(rootDir, 'vite.config.ts'),
  mode: 'production',
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
  resolve: {
    conditions: ['module', 'import', 'browser'],
    alias: [{ find: 'react-router-dom', replacement: path.join(rootDir, 'node_modules/react-router-dom/dist/index.mjs') }],
  },
  optimizeDeps: { noDiscovery: true, include: [] },
});

function visit(node, callback) {
  if (callback(node) === false) return;
  for (const child of node.childNodes ?? []) visit(child, callback);
  if (node.content) visit(node.content, callback);
}

function getElement(root, predicate) {
  let found;
  visit(root, (node) => {
    if (node.tagName && predicate(node)) {
      found = node;
      return false;
    }
  });
  return found;
}

function attribute(element, name) {
  return element.attrs?.find((item) => item.name === name)?.value;
}

function setAttribute(element, name, value) {
  element.attrs ??= [];
  const existing = element.attrs.find((item) => item.name === name);
  if (existing) existing.value = value;
  else element.attrs.push({ name, value });
}

function addOrUpdateMeta(document, selector, attrs, content) {
  const head = getElement(document, (node) => node.tagName === 'head');
  let element = getElement(head, (node) => node.tagName === 'meta' && Object.entries(selector).every(([key, value]) => attribute(node, key) === value));
  if (!element) {
    element = { nodeName: 'meta', tagName: 'meta', attrs: [], namespaceURI: 'http://www.w3.org/1999/xhtml', childNodes: [], parentNode: head };
    for (const [key, value] of Object.entries(selector)) setAttribute(element, key, value);
    head.childNodes.push(element);
  }
  for (const [key, value] of Object.entries(attrs)) setAttribute(element, key, value);
  setAttribute(element, 'content', content);
}

function addOrUpdateCanonical(document, href) {
  const head = getElement(document, (node) => node.tagName === 'head');
  let element = getElement(head, (node) => node.tagName === 'link' && attribute(node, 'rel') === 'canonical');
  if (!element) {
    element = { nodeName: 'link', tagName: 'link', attrs: [], namespaceURI: 'http://www.w3.org/1999/xhtml', childNodes: [], parentNode: head };
    setAttribute(element, 'rel', 'canonical');
    head.childNodes.push(element);
  }
  setAttribute(element, 'href', href);
}

function removeElement(document, predicate) {
  visit(document, (node) => {
    if (!node.tagName || !predicate(node)) return;
    const siblings = node.parentNode?.childNodes;
    const index = siblings?.indexOf(node) ?? -1;
    if (index >= 0) siblings.splice(index, 1);
    return false;
  });
}

function textContent(node) {
  if (node.nodeName === '#text') return node.value ?? '';
  return (node.childNodes ?? []).map(textContent).join('');
}

function assertRenderedDocument(document, routePath) {
  const viewport = getElement(document, (node) => node.tagName === 'meta' && attribute(node, 'name') === 'viewport');
  if (!viewport || !attribute(viewport, 'content')?.includes('width=device-width')) {
    throw new Error(`Missing responsive viewport metadata for ${routePath}.`);
  }
  let hasHeading = false;
  const internalAnchorTargets = new Map();
  visit(document, (node) => {
    if (node.tagName === 'h1') hasHeading = true;
    if ((node.tagName === 'b' || node.tagName === 'strong') && !textContent(node).trim()) {
      throw new Error(`Empty <${node.tagName}> element on ${routePath}.`);
    }
    if (node.tagName === 'img' && attribute(node, 'alt') === undefined) {
      throw new Error(`Image missing alt text on ${routePath}.`);
    }
    if (node.tagName === 'a') {
      const href = attribute(node, 'href') ?? '';
      const isInternal = href.startsWith('/') && !href.startsWith('//');
      const label = (attribute(node, 'aria-label') ?? textContent(node)).replace(/\s+/g, ' ').trim().toLocaleLowerCase();
      if (isInternal && href.includes('?') && !attribute(node, 'rel')?.split(/\s+/).includes('nofollow')) {
        throw new Error(`Internal query link must be nofollow on ${routePath}: ${href}`);
      }
      if (isInternal && label) {
        const previousTarget = internalAnchorTargets.get(label);
        if (previousTarget && previousTarget !== href) {
          throw new Error(`Repeated internal anchor text points to different URLs on ${routePath}: ${label}`);
        }
        internalAnchorTargets.set(label, href);
      }
    }
  });
  if (!hasHeading) throw new Error(`Rendered page is missing an H1 on ${routePath}.`);
  const root = getElement(document, (node) => node.tagName === 'div' && attribute(node, 'id') === 'root');
  if (!root?.childNodes?.length) throw new Error(`Rendered page DOM is empty on ${routePath}.`);
}

function addStructuredData(document, data) {
  const head = getElement(document, (node) => node.tagName === 'head');
  const script = parseFragment(`<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`).childNodes[0];
  script.parentNode = head;
  head.childNodes.push(script);
}

function setTitle(document, title) {
  const element = getElement(document, (node) => node.tagName === 'title');
  element.childNodes = [{ nodeName: '#text', value: title, parentNode: element }];
}

function replaceRoot(document, html, hydrate) {
  const root = getElement(document, (node) => node.tagName === 'div' && attribute(node, 'id') === 'root');
  root.childNodes = parseFragment(html).childNodes;
  for (const child of root.childNodes) child.parentNode = root;
  setAttribute(root, 'data-hydrate', hydrate ? 'true' : 'false');
}

function render(element) {
  return new Promise((resolve, reject) => {
    let html = '';
    const destination = new PassThrough();
    destination.setEncoding('utf8');
    destination.on('data', (chunk) => { html += chunk; });
    destination.on('end', () => resolve(html));
    destination.on('error', reject);
    let controller;
    let settled = false;
    const timeout = setTimeout(() => {
      if (settled) return;
      settled = true;
      controller?.abort();
      reject(new Error('Timed out while prerendering a route.'));
    }, 30_000);
    controller = renderToPipeableStream(element, {
      onAllReady() {
        if (settled) return;
        controller.pipe(destination);
      },
      onError(error) {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          reject(error);
        }
      },
      onShellError(error) {
        if (!settled) {
          settled = true;
          clearTimeout(timeout);
          reject(error);
        }
      },
    });
    destination.on('end', () => { settled = true; clearTimeout(timeout); });
  });
}

function validMonth(value) {
  const match = value?.match(/^([A-Za-z]+) (\d{4})$/);
  if (!match) return null;
  const months = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
  const month = months.indexOf(match[1].toLowerCase());
  return month < 0 ? null : `${match[2]}-${String(month + 1).padStart(2, '0')}`;
}

try {
  const [{ default: App }, { PageMetadataProvider }, { ARTICLES }] = await Promise.all([
    vite.ssrLoadModule('/src/App.tsx'),
    vite.ssrLoadModule('/src/ui.tsx'),
    vite.ssrLoadModule('/src/resources.tsx'),
  ]);

  const articlePaths = ARTICLES.map((article) => `/resources/${article.slug}`);
  const paths = [
    '/', '/ai-cv', '/ats-checker', '/builder', '/express', '/templates', '/profile', '/my-cvs',
    '/cover-letter', '/help', '/privacy', '/terms', '/about', '/contact', '/resources',
    '/cv-for-students', '/cv-for-engineers', '/cv-for-designers', '/cv-for-teachers', '/cv-for-healthcare', '/cv-for-retail-service',
    ...articlePaths,
  ];
  /* Set a page's date here when its content really changes. */
  const pageUpdated = { '/': '2026-12-23', '/cv-for-students': '2026-12-23', '/cv-for-engineers': '2026-12-23', '/cv-for-designers': '2026-12-23', '/cv-for-teachers': '2026-12-23', '/cv-for-healthcare': '2026-12-23', '/cv-for-retail-service': '2026-12-23', '/templates': '2026-12-23', '/resources': '2026-12-23', '/ai-cv': '2026-12-19', '/cover-letter': '2026-12-23', '/ats-checker': '2026-12-23', '/express': '2026-12-23' };
  const sitemapRecords = [];
  const prerenderPaths = new Set(['/', '/ai-cv', '/templates', '/help', '/privacy', '/terms', '/about', '/contact', '/resources', '/cv-for-students', '/cv-for-engineers', '/cv-for-designers', '/cv-for-teachers', '/cv-for-healthcare', '/cv-for-retail-service', ...articlePaths]);
  const seenTitles = new Map();
  const seenDescriptions = new Map();

  function assertUniqueMetadata(routePath, metadata) {
    const title = metadata.title?.trim();
    const description = metadata.description?.trim();
    if (!title || !description) {
      throw new Error(`Missing page title or meta description for ${routePath}.`);
    }
    const normalizedTitle = title.toLocaleLowerCase();
    const normalizedDescription = description.toLocaleLowerCase();
    if (seenTitles.has(normalizedTitle)) {
      throw new Error(`Duplicate page title for ${routePath} and ${seenTitles.get(normalizedTitle)}: ${title}`);
    }
    if (seenDescriptions.has(normalizedDescription)) {
      throw new Error(`Duplicate meta description for ${routePath} and ${seenDescriptions.get(normalizedDescription)}.`);
    }
    seenTitles.set(normalizedTitle, routePath);
    seenDescriptions.set(normalizedDescription, routePath);
  }

  for (const routePath of paths) {
    const collector = {};
    const app = React.createElement(PageMetadataProvider, { collector }, React.createElement(App, { staticLocation: routePath }));
    const markup = await render(app);
    const metadata = collector.current;
    if (!metadata || metadata.path !== routePath) {
      throw new Error(`Page metadata was not collected correctly for ${routePath}.`);
    }
    assertUniqueMetadata(routePath, metadata);

    const document = parse(template);
    const canonical = `${SITE_URL}${metadata.path}`;
    setTitle(document, metadata.title);
    addOrUpdateMeta(document, { name: 'description' }, {}, metadata.description ?? '');
    addOrUpdateCanonical(document, canonical);
    addOrUpdateMeta(document, { property: 'og:title' }, {}, metadata.title);
    addOrUpdateMeta(document, { property: 'og:description' }, {}, metadata.description ?? '');
    addOrUpdateMeta(document, { property: 'og:url' }, {}, canonical);
    addOrUpdateMeta(document, { name: 'twitter:title' }, {}, metadata.title);
    addOrUpdateMeta(document, { name: 'twitter:description' }, {}, metadata.description ?? '');
    if (metadata.robots) addOrUpdateMeta(document, { name: 'robots' }, {}, metadata.robots);
    replaceRoot(document, markup, prerenderPaths.has(routePath));
    assertRenderedDocument(document, routePath);
    const output = routePath === '/' ? path.join(outputDir, 'index.html') : path.join(outputDir, `${routePath.slice(1)}.html`);
    await mkdir(path.dirname(output), { recursive: true });
    await writeFile(output, serialize(document));

    if (!metadata.robots?.includes('noindex')) {
      const article = ARTICLES.find((item) => routePath === `/resources/${item.slug}`);
      const lastmod = article ? validMonth(article.updated) : (pageUpdated[routePath] ?? '2026-12-18');
      sitemapRecords.push({
        loc: canonical,
        ...(lastmod ? { lastmod } : {}),
        ...(article ? { changefreq: 'monthly' } : {}),
      });
    }
  }

  const notFoundCollector = {};
  const notFound = React.createElement(PageMetadataProvider, { collector: notFoundCollector }, React.createElement(App, { staticLocation: '/__pathcv_not_found__' }));
  const notFoundMarkup = await render(notFound);
  const notFoundDocument = parse(template);
  const notFoundTitle = 'Page not found — PathCV';
  const notFoundDescription = 'We could not find that page. Check the address or return to PathCV to build a CV, check a CV, or browse the guides.';
  assertUniqueMetadata('/404', { title: notFoundTitle, description: notFoundDescription });
  setTitle(notFoundDocument, notFoundTitle);
  addOrUpdateMeta(notFoundDocument, { name: 'description' }, {}, notFoundDescription);
  addOrUpdateMeta(notFoundDocument, { property: 'og:title' }, {}, notFoundTitle);
  addOrUpdateMeta(notFoundDocument, { property: 'og:description' }, {}, notFoundDescription);
  addOrUpdateMeta(notFoundDocument, { name: 'twitter:title' }, {}, notFoundTitle);
  addOrUpdateMeta(notFoundDocument, { name: 'twitter:description' }, {}, notFoundDescription);
  removeElement(notFoundDocument, (node) => node.tagName === 'link' && attribute(node, 'rel') === 'canonical');
  removeElement(notFoundDocument, (node) => node.tagName === 'meta' && attribute(node, 'property') === 'og:url');
  addOrUpdateMeta(notFoundDocument, { name: 'robots' }, {}, 'noindex,follow');
  replaceRoot(notFoundDocument, notFoundMarkup, true);
  assertRenderedDocument(notFoundDocument, '/404');
  await writeFile(path.join(outputDir, '404.html'), serialize(notFoundDocument));

  const urls = sitemapRecords.map(({ loc, lastmod, changefreq }) => `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${changefreq ? `<changefreq>${changefreq}</changefreq>` : ''}</url>`).join('\n');
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  await Promise.all([
    writeFile(path.join(outputDir, 'sitemap.xml'), sitemap),
    writeFile(path.join(rootDir, 'public/sitemap.xml'), sitemap),
  ]);
  console.log(`Prerendered ${paths.length} routes and added ${sitemapRecords.length} indexable URLs to sitemap.xml.`);
} finally {
  await vite.close();
}
