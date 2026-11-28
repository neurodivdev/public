import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('./global.css', import.meta.url), 'utf8');

const TEXT_CONTRAST = 4.5;

function readTokens(selector: string): Record<string, string> {
  const start = css.indexOf(`${selector} {`);
  assert.notEqual(start, -1, `selector ${selector} not found in global.css`);
  const block = css.slice(start, css.indexOf('}', start));
  const tokens: Record<string, string> = {};
  for (const [, name, value] of block.matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) {
    tokens[name] = value;
  }
  return tokens;
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  const [red, green, blue] = channels.map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(foreground: string, background: string): number {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

const TEXT_PAIRS: Array<[string, string]> = [
  ['text-color', 'bg-color'],
  ['text-color', 'card-bg'],
  ['text-muted', 'bg-color'],
  ['text-muted', 'card-bg'],
  ['accent-text', 'bg-color'],
  ['accent-text', 'card-bg'],
  ['accent-secondary', 'bg-color'],
  ['accent-secondary', 'card-bg'],
  ['btn-text', 'btn-bg'],
  ['btn-hover-text', 'btn-hover'],
];

for (const theme of [':root', '[data-theme="dark"]']) {
  for (const [foreground, background] of TEXT_PAIRS) {
    test(`it should keep --${foreground} on --${background} readable in ${theme}`, () => {
      const tokens = { ...readTokens(':root'), ...readTokens(theme) };
      assert.ok(tokens[foreground], `--${foreground} missing`);
      assert.ok(tokens[background], `--${background} missing`);

      const ratio = contrastRatio(tokens[foreground], tokens[background]);

      assert.ok(ratio >= TEXT_CONTRAST, `${tokens[foreground]} on ${tokens[background]} is only ${ratio.toFixed(2)}:1`);
    });
  }
}

test('it should switch off transitions and animations when the user prefers reduced motion', () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*transition-duration/);
});

test('it should show a visible focus ring for keyboard navigation', () => {
  assert.match(css, /:focus-visible\s*\{[^}]*outline:/);
});

test('it should use the self-hosted brand fonts for body text and headings', () => {
  assert.match(css, /--font-body:\s*'Atkinson Hyperlegible Next Variable'/);
  assert.match(css, /--font-heading:\s*'Nunito Variable'/);
});
