import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { withStoreCampaign } from '../scripts/storeCampaign.ts';
import { appStoreProviderToken } from './apps.ts';

const PLAY_STORE_LINK = 'https://play.google.com/store/apps/details?id=dev.neurodiv.neben';
const APP_STORE_LINK = 'https://apps.apple.com/app/id6834490734';
const APP_SHARE_SEARCH = '?utm_source=neben&utm_campaign=app-share';

const readSource = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const readPage = () => readSource('../pages/[lang]/neben/get/index.astro');
const readEntryPage = () => readSource('../pages/neben/get/index.astro');

test('it should link both stores without a fixed language or country', () => {
  assert.ok(readPage().includes(`'${PLAY_STORE_LINK}'`));
  assert.ok(readPage().includes(`'${APP_STORE_LINK}'`));
});

test('it should use the normal website layout, which passes campaigns on to the stores', () => {
  assert.match(readPage(), /<BaseLayout/);
  assert.match(readSource('../layouts/BaseLayout.astro'), /withStoreCampaign\(internalHref, window\.location\.search/);
});

test('it should keep the campaign when the entry page forwards to a language', () => {
  assert.match(readEntryPage(), /'\/neben\/get\/' \+ window\.location\.search/);
});

test('it should report cards shared from the app to both stores', () => {
  const playStoreUrl = new URL(withStoreCampaign(PLAY_STORE_LINK, APP_SHARE_SEARCH, appStoreProviderToken));
  const appStoreUrl = new URL(withStoreCampaign(APP_STORE_LINK, APP_SHARE_SEARCH, appStoreProviderToken));

  assert.equal(playStoreUrl.searchParams.get('referrer'), 'utm_source=neben&utm_campaign=app-share');
  assert.equal(appStoreUrl.searchParams.get('ct'), 'app-share');
  assert.equal(appStoreUrl.searchParams.get('pt'), appStoreProviderToken);
});

test('it should stay out of search results and the sitemap', () => {
  assert.match(readPage(), /\n    noindex\n/);
  assert.match(readEntryPage(), /name="robots" content="noindex"/);
  assert.match(readSource('../../astro.config.mjs'), /!page\.includes\('\/neben\/get\/'\)/);
});
