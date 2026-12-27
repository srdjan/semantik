import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrastRatio, renderedColor, round2 } from './support/contrast.mjs';

test('black on white is 21:1, in rgb() and in color(srgb)', () => {
  assert.equal(round2(contrastRatio('rgb(0, 0, 0)', 'rgb(255, 255, 255)')), 21);
  assert.equal(round2(contrastRatio('color(srgb 0 0 0)', 'color(srgb 1 1 1)')), 21);
});

test('the ratio does not depend on the order of the two colours', () => {
  assert.equal(round2(contrastRatio('rgb(255, 255, 255)', 'rgb(0, 0, 0)')), 21);
});

test('a colour with alpha is laid over its surface first', () => {
  // 50% black on white is rgb(127.5, 127.5, 127.5) on white: 3.98:1.
  assert.equal(round2(contrastRatio('rgba(0, 0, 0, 0.5)', 'rgb(255, 255, 255)')), 3.98);
  assert.equal(round2(contrastRatio('color(srgb 0 0 0 / 0.5)', 'rgb(255, 255, 255)')), 3.98);
});

test('the same colour on itself is 1:1', () => {
  assert.equal(round2(contrastRatio('rgb(10, 20, 30)', 'rgb(10, 20, 30)')), 1);
});

test('a ratio just under 3 stays below 3 before rounding', () => {
  const ratio = contrastRatio('rgb(148, 148, 160)', 'rgb(255, 255, 255)');
  assert.equal(round2(ratio), 3);
  assert.ok(ratio < 3);
});

test('each notation of a colour renders as the same 8-bit colour', () => {
  assert.equal(renderedColor('oklch(0.542 0.215 291.3)'), 'rgb(118, 73, 223)');
  assert.equal(renderedColor('color(srgb 0.462745 0.286275 0.87451)'), 'rgb(118, 73, 223)');
  assert.equal(renderedColor('oklch(1 0 0)'), 'rgb(255, 255, 255)');
  assert.equal(renderedColor('oklab(0 0 0 / 0.05)'), 'rgba(0, 0, 0, 0.05)');
});

test('an unknown colour form is an error', () => {
  assert.throws(() => contrastRatio('hsl(0 0% 0%)', 'rgb(255, 255, 255)'), /cannot parse colour/);
});
