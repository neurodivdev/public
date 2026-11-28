import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const layout = readFileSync(new URL('./BaseLayout.astro', import.meta.url), 'utf8');

test('it should preload both brand fonts so the first paint already uses them', () => {
  const preloads = layout.match(/<link rel="preload"[^>]*as="font"[^>]*crossorigin/g) ?? [];

  assert.equal(preloads.length, 2);
});

test('it should never swap fonts while the page is visible', () => {
  assert.doesNotMatch(layout, /font-display:\s*swap/);
  assert.match(layout, /font-display:\s*optional/);
  assert.doesNotMatch(layout, /import '@fontsource-variable\/[^']+';/);
});
