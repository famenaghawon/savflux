import { test } from 'node:test';
import assert from 'node:assert/strict';

// Never point automated checks at a public or production domain.
const base = new URL(process.env.SAVFLUX_PREVIEW_URL || 'http://localhost:39359');
if (!['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname)) {
  throw new Error('Preview tests only accept a local loopback URL.');
}

async function get(path) {
  return fetch(new URL(path, base), { signal: AbortSignal.timeout(10_000) });
}

test('key pages respond with useful content', async () => {
  for (const path of [
    '/',
    '/about',
    '/work',
    '/lab',
    '/writing',
    '/technology',
    '/contact',
    '/now',
    '/open-source',
    '/accessibility',
    '/search',
  ]) {
    const response = await get(path);
    assert.equal(response.status, 200, `${path} did not load`);
    assert.match(response.headers.get('content-type') ?? '', /text\/html/);
    assert.match(await response.text(), /<h1\b/i, `${path} has no page heading`);
  }
});

test('homepage presents Freedom and his real-world work', async () => {
  const response = await get('/');
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /I build systems that make/i);
  assert.match(html, /Freedom Evbakoe Amenaghawon/i);
  assert.match(html, /PrimeShieldHub/i);
  assert.match(html, /BuildMart/i);
  assert.match(html, /freedom-portrait\.webp/i);
});

test('contact offers a working mailto path instead of a dead form', async () => {
  const response = await get('/contact');
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /href="mailto:[^"]+"/);
  assert.doesNotMatch(html, /<form\b[^>]*action="#"/i);
  assert.match(html, /sensitive personal information/i);
});

test('practice-area ribbon has an accessible motion control', async () => {
  const response = await get('/');
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /data-practice-rail/);
  assert.match(html, /data-practice-rail-toggle/);
  assert.match(html, /aria-label="Pause moving practice areas"/);
  assert.match(html, /class="practice-rail__group" aria-hidden="true"/);
});

test('robots directives honor page-level noindex and keep the local preview private', async () => {
  const home = await get('/');
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.match(
    homeHtml,
    /<meta name="robots" content="index, follow(?:, max-image-preview:large)?"\s*\/?\s*>/,
  );
  assert.equal(home.headers.get('x-robots-tag'), 'noindex, nofollow');

  const search = await get('/search');
  assert.equal(search.status, 200);
  assert.match(await search.text(), /<meta name="robots" content="noindex, nofollow"\s*\/?\s*>/);
});

test('dynamic responses include security headers', async () => {
  const response = await get('/');
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.match(response.headers.get('content-security-policy') ?? '', /default-src 'self'/);
});

test('search index includes selected projects', async () => {
  const response = await get('/search-index.json');
  assert.equal(response.status, 200);
  const records = await response.json();
  assert.ok(Array.isArray(records));
  for (const path of [
    '/work/primeshieldhub',
    '/work/primeshieldhub-buildmart',
    '/work/cancer-biomarker-discovery',
  ]) {
    assert.ok(
      records.some((record) => record.href === path),
      `Missing ${path}`,
    );
  }
});

test('social card is served as PNG', async () => {
  const response = await get('/og/index.png');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type') ?? '', /image\/png/);
  assert.equal(
    Buffer.from(await response.arrayBuffer())
      .subarray(0, 8)
      .toString('hex'),
    '89504e470d0a1a0a',
  );
});
