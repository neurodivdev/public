import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBlogEntryId, selectVisiblePosts, findMissingTranslations } from './blogPosts.ts';

function post(id: string, pubDate: string, draft = false) {
  return { id, data: { pubDate: new Date(pubDate), draft } };
}

const BUILD_DATE = new Date('2026-12-31T12:00:00Z');
const PUBLISHED_ONLY = { includeUnpublished: false, now: BUILD_DATE };
const WITH_UNPUBLISHED = { includeUnpublished: true, now: BUILD_DATE };

test('it should split the entry id into slug and language', () => {
  assert.deepEqual(parseBlogEntryId('first-article/de'), { slug: 'first-article', lang: 'de' });
});

test('it should fail when the entry id has no language part', () => {
  assert.throws(() => parseBlogEntryId('first-article'), /first-article/);
});

test('it should select only posts of the requested language', () => {
  const posts = [post('a/en', '2026-01-01'), post('a/de', '2026-01-01')];

  assert.deepEqual(selectVisiblePosts(posts, 'de', PUBLISHED_ONLY).map((entry) => entry.id), ['a/de']);
});

test('it should sort posts from newest to oldest', () => {
  const posts = [post('old/en', '2025-03-01'), post('new/en', '2026-05-01'), post('middle/en', '2025-12-24')];

  assert.deepEqual(
    selectVisiblePosts(posts, 'en', PUBLISHED_ONLY).map((entry) => entry.id),
    ['new/en', 'middle/en', 'old/en'],
  );
});

test('it should hide drafts when drafts are not included', () => {
  const posts = [post('ready/en', '2026-01-01'), post('wip/en', '2026-02-01', true)];

  assert.deepEqual(selectVisiblePosts(posts, 'en', PUBLISHED_ONLY).map((entry) => entry.id), ['ready/en']);
});

test('it should show drafts when drafts are included', () => {
  const posts = [post('ready/en', '2026-01-01'), post('wip/en', '2026-02-01', true)];

  assert.deepEqual(selectVisiblePosts(posts, 'en', WITH_UNPUBLISHED).map((entry) => entry.id), ['wip/en', 'ready/en']);
});

test('it should hide posts whose publish date lies after the build date', () => {
  const now = new Date('2026-11-28T04:00:00Z');
  const posts = [post('published/en', '2026-11-27'), post('scheduled/en', '2026-11-30')];

  assert.deepEqual(
    selectVisiblePosts(posts, 'en', { includeUnpublished: false, now }).map((entry) => entry.id),
    ['published/en'],
  );
});

test('it should publish a scheduled post on its publish date', () => {
  const now = new Date('2026-11-30T04:00:00Z');
  const posts = [post('scheduled/en', '2026-11-30')];

  assert.deepEqual(selectVisiblePosts(posts, 'en', { includeUnpublished: false, now }).map((entry) => entry.id), ['scheduled/en']);
});

test('it should show scheduled posts when unpublished posts are included', () => {
  const now = new Date('2026-11-28T04:00:00Z');
  const posts = [post('scheduled/en', '2026-12-04')];

  assert.deepEqual(selectVisiblePosts(posts, 'en', { includeUnpublished: true, now }).map((entry) => entry.id), ['scheduled/en']);
});

test('it should not change the order of the given posts', () => {
  const posts = [post('old/en', '2025-03-01'), post('new/en', '2026-05-01')];

  selectVisiblePosts(posts, 'en', PUBLISHED_ONLY);

  assert.deepEqual(posts.map((entry) => entry.id), ['old/en', 'new/en']);
});

test('it should report articles that miss a language', () => {
  const posts = [post('complete/en', '2026-01-01'), post('complete/de', '2026-01-01'), post('half/en', '2026-01-01')];

  assert.deepEqual(findMissingTranslations(posts, ['en', 'de']), ['half/de']);
});

test('it should report nothing when every article exists in every language', () => {
  const posts = [post('complete/en', '2026-01-01'), post('complete/de', '2026-01-01')];

  assert.deepEqual(findMissingTranslations(posts, ['en', 'de']), []);
});
