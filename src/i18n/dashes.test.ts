import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DASH_USED_AS_PAUSE = / – |—/;

function findDashedLines(path: string): string[] {
  return readFileSync(path, 'utf8')
    .split('\n')
    .map((line, index) => ({ line, number: index + 1 }))
    .filter(({ line }) => !line.trim().startsWith('//') && DASH_USED_AS_PAUSE.test(line))
    .map(({ number }) => `${path}:${number}`);
}

test('it should not use dashes as pauses in the interface texts', () => {
  const uiStrings = new URL('./ui.ts', import.meta.url).pathname;

  assert.deepEqual(findDashedLines(uiStrings), []);
});

test('it should not use dashes as pauses in the blog articles', () => {
  const blogDirectory = new URL('../content/blog', import.meta.url).pathname;
  const articles = readdirSync(blogDirectory).flatMap((slug) =>
    ['en.md', 'de.md'].map((file) => join(blogDirectory, slug, file)),
  );

  assert.deepEqual(articles.flatMap(findDashedLines), []);
});
