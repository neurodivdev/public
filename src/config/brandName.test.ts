import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const SOURCE_DIRECTORY = new URL('..', import.meta.url).pathname;
const ANY_BRAND_SPELLING = /neuro[   ]\/[   ]dev/g;
const CORRECT_BRAND_SPELLING = 'neuro / dev';

function listSourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return listSourceFiles(path);
    return /\.(astro|css|ts|md)$/.test(entry) && !entry.endsWith('.test.ts') ? [path] : [];
  });
}

function findWrongSpellings(path: string): string[] {
  const content = readFileSync(path, 'utf8');
  return [...content.matchAll(ANY_BRAND_SPELLING)]
    .filter((match) => match[0] !== CORRECT_BRAND_SPELLING)
    .map((match) => `${relative(SOURCE_DIRECTORY, path)} at offset ${match.index}`);
}

test('it should write the brand name with a no-break space and a six-per-em space', () => {
  const wrongSpellings = listSourceFiles(SOURCE_DIRECTORY).flatMap(findWrongSpellings);

  assert.deepEqual(wrongSpellings, []);
});
