import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));

test('saved drafts are opened only by explicit ID and profile reuse is explicit', async () => {
  const vite = await createServer({
    configFile: false,
    root,
    appType: 'custom',
    logLevel: 'silent',
    server: { middlewareMode: true },
  });
  try {
    const { resolveBuilderEntry } = await vite.ssrLoadModule('/src/model.ts');
    const saved = [{ id: 'previous-cv', updatedAt: '2026-01-01T00:00:00.000Z' }];

    assert.deepEqual(resolveBuilderEntry('', saved), { kind: 'start' });
    assert.deepEqual(resolveBuilderEntry('?new=1', saved), { kind: 'start' });
    assert.deepEqual(resolveBuilderEntry('?id=previous-cv', saved), { kind: 'existing', id: 'previous-cv' });
    assert.deepEqual(resolveBuilderEntry('?template=clear', saved), {
      kind: 'template', templateId: 'clear', sample: false, useProfile: false,
    });
    assert.deepEqual(resolveBuilderEntry('?template=clear&profile=1', saved), {
      kind: 'template', templateId: 'clear', sample: false, useProfile: true,
    });
  } finally {
    await vite.close();
  }

  const builder = await readFile(new URL('../src/builder.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(builder, /seedProfileFromLatest|openedLatest|carriedOver/);
  assert.match(builder, /entry\.useProfile \? data\.profile : emptyProfile\(\)/);
  assert.match(builder, /Nothing from your profile or saved CVs is copied into this draft/);
});
