import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url);
const source = new URL('../src/content/projects/', import.meta.url);

test('build emits the production Cloudflare Worker entry', async () => {
  await access(new URL('_worker.js/index.js', dist));
});

test('the bundled site origin remains the production domain', async () => {
  const chunks = await readdir(new URL('_worker.js/chunks/', dist));
  const siteChunk = chunks.find((name) => /^site_.*\.mjs$/.test(name));
  assert.ok(siteChunk, 'the site metadata chunk should be emitted');
  const bundle = await readFile(new URL(`_worker.js/chunks/${siteChunk}`, dist), 'utf8');
  assert.match(bundle, /url: "https:\/\/savflux\.com"/);
  assert.doesNotMatch(bundle, /savflux-staging\.primeshieldhub-a74\.workers\.dev/i);
});

test('selected project pages are generated', async () => {
  for (const slug of [
    'primeshieldhub',
    'primeshieldhub-buildmart',
    'savflux',
    'cancer-biomarker-discovery',
  ]) {
    const html = await readFile(new URL(`work/${slug}/index.html`, dist), 'utf8');
    assert.match(html, /<h1\b/i, `${slug} is missing a heading`);
  }
});

test('social cards are real 1200 by 630 PNGs', async () => {
  for (const path of ['og/index.png', 'og/about.png', 'og/work/primeshieldhub.png']) {
    const file = await readFile(new URL(path, dist));
    assert.equal(file.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `${path} must be PNG`);
    assert.equal(file.readUInt32BE(16), 1200, `${path} width`);
    assert.equal(file.readUInt32BE(20), 630, `${path} height`);
  }
});

test('project hero and portrait WebP assets are present', async () => {
  for (const path of [
    'images/about/freedom-portrait.webp',
    'images/projects/primeshieldhub/hero.webp',
    'images/projects/buildmart/hero.webp',
    'images/projects/cancer-biomarker/hero.webp',
    'images/projects/savflux/hero.webp',
  ]) {
    const file = await readFile(new URL(path, dist));
    assert.ok(file.length > 1_000, `${path} is unexpectedly small`);
  }
});

test('all local project markdown image references resolve', async () => {
  for (const slug of [
    'primeshieldhub',
    'primeshieldhub-buildmart',
    'savflux',
    'cancer-biomarker-discovery',
  ]) {
    const text = await readFile(new URL(`${slug}.md`, source), 'utf8');
    for (const match of text.matchAll(/\/images\/[^\s"']+/g)) {
      await access(join(process.cwd(), 'public', match[0].replace(/^\/+/, '')));
    }
  }
});

test('article category breadcrumbs are labels rather than nonexistent tag links', async () => {
  for (const [slug, category] of [
    ['journey-microbiology-to-technology', 'Story'],
    ['what-it-takes-to-build-technology-driven-commerce', 'Business Technology'],
  ]) {
    const html = await readFile(new URL(`writing/${slug}/index.html`, dist), 'utf8');
    const breadcrumb = html.match(/<nav class="breadcrumbs[^>]*>[\s\S]*?<\/nav>/)?.[0];
    assert.ok(breadcrumb, `${slug} is missing breadcrumb navigation`);
    assert.doesNotMatch(breadcrumb, /href="\/writing\/tag\//);
    assert.ok(breadcrumb.includes(`>${category}</span>`), `${category} should appear as a label`);
    assert.doesNotMatch(
      breadcrumb,
      new RegExp(`<span[^>]*aria-current="page"[^>]*>${category}<\\/span>`),
      'Only the current page should be marked as the current breadcrumb',
    );
  }
});
