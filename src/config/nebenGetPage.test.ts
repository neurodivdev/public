import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const readSource = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const readPage = () => readSource('../pages/neben/get/index.astro');

test('it should link both stores without a fixed language or country', () => {
  const page = readPage();

  assert.match(page, /'https:\/\/play\.google\.com\/store\/apps\/details\?id=dev\.neurodiv\.neben'/);
  assert.match(page, /'https:\/\/apps\.apple\.com\/app\/id6834490734'/);
});

test('it should never send visitors to a store or another page on its own', () => {
  assert.doesNotMatch(readPage(), /location\.(replace|assign|href\s*=)|http-equiv="refresh"/);
});

test('it should stay out of search results and the sitemap', () => {
  assert.match(readPage(), /name="robots" content="noindex"/);
  assert.match(readSource('../../astro.config.mjs'), /!page\.includes\('\/neben\/get\/'\)/);
});
