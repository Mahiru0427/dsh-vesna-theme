import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { liquidGlassCss, gaussianGlassCss } from '../src/glass.js';

// DSH's Tooltip bubble also has a CSS-module class ending in `_bubble`.
// Styling every `_bubble` inside the action row pulls the fixed tooltip into
// flex flow, so the timestamp and copy button oscillate while hovered.
const genericBubbleHook = /\[class[$*]=["']?_bubble/;

test('message glass CSS only selects DSH-marked user bubbles', () => {
  for (const css of [liquidGlassCss(), gaussianGlassCss()]) {
    assert.match(css, /\[data-message-bubble\]/);
    assert.doesNotMatch(css, genericBubbleHook);
  }
});

test('liquid glass pointer tracking skips unmarked _bubble descendants', () => {
  const source = fs.readFileSync(new URL('../src/glass.js', import.meta.url), 'utf8');
  const selectorLine = source.split(/\r?\n/).find((line) => line.trim().startsWith('const selector='));
  assert.ok(selectorLine, 'pointer-tracking selector should exist');
  assert.match(selectorLine, /\[data-message-bubble\]/);
  assert.doesNotMatch(selectorLine, genericBubbleHook);
});

test('built client keeps the scoped user-bubble hooks', () => {
  const built = fs.readFileSync(new URL('../lib/client.js', import.meta.url), 'utf8');
  assert.ok([...built.matchAll(/\[data-message-bubble\]/g)].length >= 3);
  assert.doesNotMatch(built, genericBubbleHook);
});
