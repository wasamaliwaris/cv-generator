import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import {
  aiCvConfig, claimTokenFor, createAiCvHandler, decryptLicense,
  encryptLicense, licenseHash, makeLicenseKey, markOrderPaid,
  sanitizeGeneratedProfile, sha256,
} from '../server/ai-cv.mjs';

const secret = 'ai cv test secret with at least thirty two chars';

function fakeServices() {
  const store = new Map();
  const calls = [];
  const fetcher = async (url, options = {}) => {
    const href = String(url);
    calls.push({ href, options });
    if (href.startsWith('https://redis.example')) {
      const command = JSON.parse(options.body);
      let result = null;
      if (command[0] === 'GET') result = store.get(command[1]) ?? null;
      if (command[0] === 'SET') { store.set(command[1], command[2]); result = 'OK'; }
      if (command[0] === 'EVAL') {
        const key = command[3];
        result = Number(store.get(key) || 0) + 1;
        store.set(key, String(result));
      }
      return Response.json({ result });
    }
    if (href === 'https://api.openai.com/v1/chat/completions') {
      return Response.json({ choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({
        personal: { firstName: 'Ayesha', lastName: 'Khan', headline: 'Frontend Developer', email: '', phone: '', city: 'Lahore', country: 'Pakistan', website: '', linkedin: '' },
        summary: 'Frontend developer with React experience.',
        workExperience: [{ title: 'Frontend Developer', employer: 'Example Studio', location: 'Lahore', startDate: { month: 1, year: 2023 }, endDate: null, current: true, description: 'Built React interfaces.', achievements: '' }],
        education: [], skills: ['React', 'TypeScript'], languages: [{ language: 'Urdu', proficiency: 'Native' }], projects: [],
      }) } }] });
    }
    throw new Error(`Unexpected fetch ${href}`);
  };
  // Direct Redis-shaped client over the same store, for seeding a paid order
  // the way a future payment provider's verified callback will.
  const redis = async (command, key, value) => {
    if (command === 'GET') return store.get(key) ?? null;
    if (command === 'SET') { store.set(key, value); return 'OK'; }
    throw new Error(`Unexpected redis command ${command}`);
  };
  return { store, calls, fetcher, redis };
}

const env = {
  AI_CV_LICENSE_SECRET: secret,
  AI_CV_REDIS_URL: 'https://redis.example',
  AI_CV_REDIS_TOKEN: 'test-token',
  AI_CV_PRICE_PKR: '280',
  OPENAI_API_KEY: 'sk-openai-example',
};

async function harness(t, fetcher) {
  const server = createServer(createAiCvHandler(env, fetcher));
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = async (action, data, extras = {}) => {
    const response = await fetch(`${origin}/api/ai-cv?action=${action}`, {
      method: data === undefined ? 'GET' : 'POST',
      body: data === undefined ? undefined : JSON.stringify(data),
      headers: { Origin: origin, 'Content-Type': 'application/json', ...extras },
      redirect: 'manual',
    });
    return { status: response.status, headers: response.headers, body: await response.json().catch(() => ({})) };
  };
  return { origin, request };
}

test('license keys are permanent-format, hashed and encrypted at rest', () => {
  const key = makeLicenseKey();
  assert.match(key, /^PATHCV-[A-Z0-9]{5}(-[A-Z0-9]{5}){3}$/);
  assert.equal(licenseHash(key.toLowerCase()), licenseHash(key));
  assert.equal(decryptLicense(secret, encryptLicense(secret, key)), key);
});

test('config reports core/AI readiness and closed checkout', () => {
  const config = aiCvConfig(env);
  assert.equal(config.priceUsdCents, 100);
  assert.equal(config.pricePkr, 280);
  assert.equal(config.coreReady, true);
  assert.equal(config.aiReady, true);
  assert.equal(config.checkoutAvailable, false);
  assert.equal(aiCvConfig({}).coreReady, false);
  assert.equal(aiCvConfig({ AI_CV_LICENSE_SECRET: secret, KV_REST_API_URL: 'https://redis.example', KV_REST_API_TOKEN: 't' }).coreReady, true);
  assert.equal(aiCvConfig({ AI_CV_LICENSE_SECRET: secret, UPSTASH_REDIS_REST_URL: 'https://redis.example', UPSTASH_REDIS_REST_TOKEN: 't' }).coreReady, true);
});

test('generated profiles are sanitized to the template model shape', () => {
  const profile = sanitizeGeneratedProfile({
    personal: { firstName: ' Ayesha ', headline: 'Developer' },
    summary: 'Summary', skills: ['React', 42, ''],
    workExperience: [{ title: 'Developer', employer: 'Studio', startDate: { month: 13, year: 2024 } }],
    languages: [{ language: 'English', proficiency: 'Expert' }],
  });
  assert.equal(profile.personal.firstName, 'Ayesha');
  assert.deepEqual(profile.skills, ['React', '42']);
  assert.equal(profile.workExperience[0].startDate, null);
  assert.equal(profile.languages[0].proficiency, 'Intermediate');
});

test('a paid order claims a permanent license, unlocks and generates', async (t) => {
  const services = fakeServices();
  const { request } = await harness(t, services.fetcher);
  const config = await request('config');
  assert.equal(config.body.priceUsd, '1.00');
  assert.equal(config.body.pricePkr, 280);
  assert.equal(config.body.coreReady, true);
  assert.equal(config.body.checkoutAvailable, false);
  assert.equal(config.body.unlocked, false);

  // Checkout is closed until a new payment provider is connected.
  const checkout = await request('checkout', { email: 'ayesha@example.com' });
  assert.equal(checkout.status, 404);

  // Seed an order and mark it paid, as a verified provider callback will.
  const order = {
    id: 'order-test-1', email: 'ayesha@example.com', provider: 'manual',
    amount: 280, currency: 'PKR', status: 'pending',
    createdAt: new Date().toISOString(),
    claimHash: sha256(claimTokenFor(secret, 'order-test-1')),
  };
  services.store.set(`pathcv:ai-cv:order:${order.id}`, JSON.stringify(order));
  await markOrderPaid({ redis: services.redis, env, fetcher: services.fetcher, order, providerReference: 'test-ref' });
  const claim = `${order.id}.${claimTokenFor(secret, order.id)}`;

  const claimed = await request('claim', { claim });
  assert.equal(claimed.status, 200);
  assert.match(claimed.body.licenseKey, /^PATHCV-/);
  assert.match(claimed.headers.get('set-cookie'), /HttpOnly/);
  const cookie = claimed.headers.get('set-cookie').split(';')[0];

  const reused = await request('claim', { claim });
  assert.equal(reused.status, 403);

  const unlocked = await request('unlock', { email: 'ayesha@example.com', licenseKey: claimed.body.licenseKey });
  assert.equal(unlocked.status, 200);
  const wrong = await request('unlock', { email: 'other@example.com', licenseKey: claimed.body.licenseKey });
  assert.equal(wrong.status, 403);

  const generated = await request('generate', {
    email: 'ayesha@example.com', name: 'Ayesha Khan', targetRole: 'Frontend Developer',
    location: 'Lahore, Pakistan', consent: true,
    details: 'Frontend developer at Example Studio in Lahore since January 2023. I build React and TypeScript interfaces and speak Urdu natively.',
  }, { Cookie: cookie });
  assert.equal(generated.status, 200);
  assert.equal(generated.body.profile.personal.firstName, 'Ayesha');
  assert.deepEqual(generated.body.profile.skills, ['React', 'TypeScript']);
});
