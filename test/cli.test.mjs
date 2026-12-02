// Runs bin/cli.mjs the way people do, in a fresh empty folder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/cli.mjs', import.meta.url));

function run(...args) {
  const dir = mkdtempSync(join(tmpdir(), 'semantic-cli-'));
  const result = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', cwd: dir });
  const copied = existsSync(join(dir, '.claude'));
  rmSync(dir, { recursive: true });
  const lines = (text) => text.trimEnd().split('\n');
  return { code: result.status, stdout: lines(result.stdout), stderr: lines(result.stderr), copied };
}

const USAGE = [
  'usage:',
  '  npx semantic skill [--to folder]   add the Claude skill to this project',
  '  npx semantic check [paths...]      check classes, data attributes and markup rules',
];

test('no command prints the usage to stdout and exits 0', () => {
  assert.deepEqual(run(), { code: 0, stdout: USAGE, stderr: [''], copied: false });
});

test('an unknown command prints its name and the usage to stderr and exits 2', () => {
  assert.deepEqual(run('frobnicate'), { code: 2, stdout: [''], stderr: ['Unknown command: frobnicate', ...USAGE], copied: false });
});
