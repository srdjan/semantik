// The baseline and platform specs record measurements in tracked JSON files.
// Without ALLOY_WRITE_BASELINE=1 a spec only compares its text with the file,
// so a normal run changes no tracked file (bfb1435:docs/plan.md section 11.1).
import { expect } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

export function recordJson(path, value) {
  const text = `${JSON.stringify(value, null, 2)}\n`;
  if (process.env.ALLOY_WRITE_BASELINE === '1') {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  } else {
    expect(text).toBe(readFileSync(path, 'utf8'));
  }
}
