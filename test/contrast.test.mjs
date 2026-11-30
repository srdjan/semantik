import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrastRatio, round2 } from './support/contrast.mjs';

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

test('an unknown colour form is an error', () => {
  assert.throws(() => contrastRatio('hsl(0 0% 0%)', 'rgb(255, 255, 255)'), /cannot parse colour/);
});
