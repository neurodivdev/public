import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE_DIRECTORY = new URL('..', import.meta.url).pathname;
const THIRD_PARTY_FONT_HOSTS = /fonts\.googleapis\.com|fonts\.gstatic\.com|use\.typekit\.net|fonts\.bunny\.net/;

function listSourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return listSourceFiles(path);
    return /\.(astro|css|ts|mjs|md)$/.test(entry) && !entry.endsWith('.test.ts') ? [path] : [];
  });
}

test('it should never load fonts from a third-party host', () => {
  const offendingFiles = listSourceFiles(SOURCE_DIRECTORY).filter((path) =>
    THIRD_PARTY_FONT_HOSTS.test(readFileSync(path, 'utf8')),
  );

  assert.deepEqual(offendingFiles, []);
});
