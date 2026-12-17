import test from 'node:test';
import assert from 'node:assert/strict';
import { createDecipheriv, createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import {
  aiCvConfig, createAiCvHandler, decryptLicense, easyPaisaHashedRequest,
  encryptLicense, jazzCashHash, licenseHash, makeLicenseKey,
  sanitizeGeneratedProfile, verifyStripeSignature,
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
    if (href === 'https://api.stripe.com/v1/checkout/sessions') {
      const form = new URLSearchParams(options.body);
      assert.equal(form.get('line_items[0][price_data][unit_amount]'), '100');
      assert.equal(form.get('line_items[0][price_data][currency]'), 'usd');
      return Response.json({ id: 'cs_test_123', url: 'https://checkout.stripe.com/test' });
    }
    if (href === 'https://api.stripe.com/v1/checkout/sessions/cs_test_123') {
      return Response.json({ id: 'cs_test_123', payment_status: 'paid', amount_total: 100, currency: 'usd' });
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
  return { store, calls, fetcher };
}

const env = {
  AI_CV_LICENSE_SECRET: secret,
  AI_CV_REDIS_URL: 'https://redis.example',
  AI_CV_REDIS_TOKEN: 'test-token',
  AI_CV_PRICE_PKR: '280',
  STRIPE_SECRET_KEY: 'sk_test_example',
  STRIPE_WEBHOOK_SECRET: 'whsec_example',
  JAZZCASH_MERCHANT_ID: 'MC12345',
  JAZZCASH_PASSWORD: 'jazz-password',
  JAZZCASH_INTEGRITY_SALT: 'jazz-salt',
  JAZZCASH_ENV: 'sandbox',
  EASYPAISA_STORE_ID: '12345',
  EASYPAISA_HASH_KEY: '1234567890abcdef',
  EASYPAISA_ENV: 'sandbox',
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
  assert.equal(aiCvConfig(env).priceUsdCents, 100);
  assert.deepEqual(aiCvConfig(env).providers, { stripe: true, jazzcash: true, easypaisa: true });
  assert.equal(aiCvConfig({}).providers.stripe, false);
  assert.equal(aiCvConfig({ AI_CV_LICENSE_SECRET: secret, KV_REST_API_URL: 'https://redis.example', KV_REST_API_TOKEN: 't' }).coreReady, true);
  assert.equal(aiCvConfig({ AI_CV_LICENSE_SECRET: secret, UPSTASH_REDIS_REST_URL: 'https://redis.example', UPSTASH_REDIS_REST_TOKEN: 't' }).coreReady, true);
});

test('provider signatures and hashes verify', () => {
  const fields = { pp_MerchantID: 'MC1', pp_Amount: '28000', pp_TxnCurrency: 'PKR', ppmpf_1: 'order1' };
  assert.match(jazzCashHash(fields, 'salt'), /^[A-F0-9]{64}$/);
  assert.notEqual(jazzCashHash({ ...fields, pp_Amount: '100' }, 'salt'), jazzCashHash(fields, 'salt'));

  const easyFields = {
    amount: '280.0', autoRedirect: '1', emailAddr: 'a@example.com', mobileNum: '',
    orderRefNum: 'order1', paymentMethod: 'MA_PAYMENT_METHOD',
    postBackURL: 'https://www.pathcv.com/api/ai-cv?action=easypaisa-return', storeId: '12345',
  };
  const encrypted = easyPaisaHashedRequest(easyFields, '1234567890abcdef');
  const decipher = createDecipheriv('aes-128-ecb', Buffer.from('1234567890abcdef'), null);
  const plain = Buffer.concat([decipher.update(Buffer.from(encrypted, 'base64')), decipher.final()]).toString();
  assert.match(plain, /^amount=280\.0&autoRedirect=1&emailAddr=a@example\.com/);

  const raw = '{"type":"checkout.session.completed"}';
  const timestamp = 1_800_000_000;
  const signature = createHmac('sha256', 'whsec_example').update(`${timestamp}.${raw}`).digest('hex');
  assert.equal(verifyStripeSignature(raw, `t=${timestamp},v1=${signature}`, 'whsec_example', timestamp), true);
  assert.equal(verifyStripeSignature(raw, `t=${timestamp},v1=${signature}`, 'wrong', timestamp), false);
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

test('Stripe $1 checkout claims a permanent license, unlocks and generates', async (t) => {
  const services = fakeServices();
  const { request } = await harness(t, services.fetcher);
  const config = await request('config');
  assert.equal(config.body.priceUsd, '1.00');
  assert.equal(config.body.unlocked, false);
  const checkout = await request('checkout', { email: 'ayesha@example.com', provider: 'stripe' });
  assert.equal(checkout.body.url, 'https://checkout.stripe.com/test');
  const stripeCall = services.calls.find((call) => call.href === 'https://api.stripe.com/v1/checkout/sessions');
  const successUrl = new URLSearchParams(stripeCall.options.body).get('success_url');
  const claim = new URL(successUrl).searchParams.get('claim');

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

test('JazzCash and EasyPaisa checkouts return signed hosted forms', async (t) => {
  const services = fakeServices();
  const { request } = await harness(t, services.fetcher);
  const jazz = await request('checkout', { email: 'ayesha@example.com', provider: 'jazzcash' });
  assert.equal(jazz.status, 200);
  assert.match(jazz.body.formAction, /sandbox\.jazzcash\.com\.pk/);
  assert.equal(jazz.body.fields.pp_Amount, '28000');
  assert.equal(jazz.body.fields.pp_SecureHash, jazzCashHash(jazz.body.fields, env.JAZZCASH_INTEGRITY_SALT));

  const easy = await request('checkout', { email: 'ayesha@example.com', provider: 'easypaisa' });
  assert.equal(easy.status, 200);
  assert.match(easy.body.formAction, /easypaystg\.easypaisa\.com\.pk/);
  assert.equal(easy.body.fields.amount, '280.0');
  assert.ok(easy.body.fields.merchantHashedReq);
});
