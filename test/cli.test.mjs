// Runs bin/cli.mjs the way people do, in a fresh empty folder.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../bin/cli.mjs', import.meta.url));

// copied: SKILL.md is in the default folder, .claude/skills/alloy-css.
function runIn(dir, args) {
  const result = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', cwd: dir });
  const copied = existsSync(join(dir, '.claude', 'skills', 'alloy-css', 'SKILL.md'));
  const lines = (text) => text.trimEnd().split('\n');
  return { code: result.status, stdout: lines(result.stdout), stderr: lines(result.stderr), copied };
}

function run(...args) {
  const dir = mkdtempSync(join(tmpdir(), 'semantik-cli-'));
  const result = runIn(dir, args);
  rmSync(dir, { recursive: true });
  return result;
}

// Runs the CLI twice in one folder and returns the second result.
function runTwice(...args) {
  const dir = mkdtempSync(join(tmpdir(), 'semantik-cli-'));
  runIn(dir, args);
  const result = runIn(dir, args);
  rmSync(dir, { recursive: true });
  return result;
}

// Runs the CLI from the repository root, so that a path such as example.html resolves.
function runAtRoot(...args) {
  const result = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', cwd: fileURLToPath(new URL('..', import.meta.url)) });
  const lines = (text) => text.trimEnd().split('\n');
  return { code: result.status, stdout: lines(result.stdout), stderr: lines(result.stderr) };
}

// The SKILL.md text around the command that it tells the agent to run.
const reminder = (command) =>
  `---\nname: alloy-css\ndescription: Check pages that use alloy.css.\n---\n\nAfter you change a page that uses alloy.css, run \`${command}\`.\nFix each problem that it reports.\n`;

// Runs the command of a SKILL.md as an agent does: in the project folder.
function runReminder(dir, folder) {
  const text = readFileSync(join(dir, folder, 'SKILL.md'), 'utf8');
  const command = /run `([^`]+)`/.exec(text)[1];
  assert.equal(text, reminder(command));
  writeFileSync(join(dir, 'page.html'), '<p class="oops">One</p>');
  const result = spawnSync(command, { shell: true, encoding: 'utf8', cwd: dir });
  return { code: result.status, finding: result.stdout.split('\n')[0] };
}

const FOUND = { code: 1, finding: 'page.html:1  .oops' };

const USAGE = [
  'usage:',
  '  semantik skill [--to folder]   add the Claude skill to this project',
  '  semantik check [paths...]      check classes, data attributes and markup rules',
];

test('no command prints the usage to stdout and exits 0', () => {
  assert.deepEqual(run(), { code: 0, stdout: USAGE, stderr: [''], copied: false });
});

test('an unknown command prints its name and the usage to stderr and exits 2', () => {
  assert.deepEqual(run('frobnicate'), { code: 2, stdout: [''], stderr: ['Unknown command: frobnicate', ...USAGE], copied: false });
});

test('skill --to without a folder prints a usage error to stderr, exits 2 and copies nothing', () => {
  assert.deepEqual(run('skill', '--to'), { code: 2, stdout: [''], stderr: ['semantik skill: --to needs a folder', ...USAGE], copied: false });
});

test('skill --to followed by an option prints a usage error and copies nothing', () => {
  assert.deepEqual(run('skill', '--to', '--force'), { code: 2, stdout: [''], stderr: ['semantik skill: --to needs a folder', ...USAGE], copied: false });
});

test('skill with an unknown option prints a usage error and copies nothing', () => {
  assert.deepEqual(run('skill', '--too', 'my-skills'), { code: 2, stdout: [''], stderr: ['semantik skill: unknown argument --too', ...USAGE], copied: false });
});

test('skill with an extra argument after the folder prints a usage error', () => {
  assert.deepEqual(run('skill', '--to', 'my-skills', 'extra'), { code: 2, stdout: [''], stderr: ['semantik skill: unknown argument extra', ...USAGE], copied: false });
});

test('skill writes the Claude skill to .claude/skills/alloy-css', () => {
  assert.deepEqual(run('skill'), {
    code: 0,
    stdout: [
      'Added the semantik skill in .claude/skills/alloy-css/',
      'Claude Code uses it from your next session.',
      'Other AI tools: point your AGENTS.md or rules file at .claude/skills/alloy-css/SKILL.md.',
    ],
    stderr: [''],
    copied: true,
  });
});

test('skill --to a folder writes the skill there', () => {
  assert.deepEqual(run('skill', '--to', 'my-skills'), {
    code: 0,
    stdout: [
      'Added the semantik skill in my-skills/',
      'Claude Code uses it from your next session.',
      'Other AI tools: point your AGENTS.md or rules file at my-skills/SKILL.md.',
    ],
    stderr: [''],
    copied: false,
  });
});

for (const [folder, args] of [
  ['.claude/skills/alloy-css', ['skill']],
  ['my-skills', ['skill', '--to', 'my-skills']],
  ['.', ['skill', '--to', '.']],
]) {
  test(`the command of the skill in ${folder} checks the project`, () => {
    const dir = mkdtempSync(join(tmpdir(), 'semantik-cli-'));
    try {
      assert.equal(runIn(dir, args).code, 0);
      assert.deepEqual(runReminder(dir, folder), FOUND);
    } finally {
      rmSync(dir, { recursive: true });
    }
  });
}

for (const [folder, command] of [
  ['node_modules/@srdjan/semantik/bin', 'npx @srdjan/semantik check'],
  ['bin', 'node bin/cli.mjs check'],
  ['my clone/bin', 'node "my clone/bin/cli.mjs" check'],
]) {
  test(`skill writes the check command for ${folder}`, () => {
    const dir = mkdtempSync(join(tmpdir(), 'semantik-cli-'));
    try {
      const installed = join(dir, folder);
      cpSync(dirname(cli), installed, { recursive: true });
      assert.equal(spawnSync(process.execPath, [join(installed, 'cli.mjs'), 'skill'], { cwd: dir }).status, 0);
      assert.equal(readFileSync(join(dir, '.claude', 'skills', 'alloy-css', 'SKILL.md'), 'utf8'), reminder(command));
    } finally {
      rmSync(dir, { recursive: true });
    }
  });
}

test('skill replaces the reminder that an earlier run wrote', () => {
  const dir = mkdtempSync(join(tmpdir(), 'semantik-cli-'));
  try {
    for (const command of [
      'npx @srdjan/semantic check',
      'npx @srdjan/semantik check',
      'node ../old-clone/bin/cli.mjs check',
      'node bin/cli.mjs check',
      'node "bin/cli.mjs" check',
      'node "../old clone/bin/cli.mjs" check',
    ]) {
      writeFileSync(join(dir, 'SKILL.md'), reminder(command));
      assert.equal(runIn(dir, ['skill', '--to', '.']).stdout[0], 'Updated the semantik skill in ./');
      assert.deepEqual(runReminder(dir, '.'), FOUND);
    }
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('installing over a custom skill leaves the skill and its reference intact', () => {
  const dir = mkdtempSync(join(tmpdir(), 'semantik-cli-'));
  try {
    writeFileSync(join(dir, 'SKILL.md'), 'See docs/reference.md.\n');
    writeFileSync(join(dir, 'reference.md'), 'My own notes.\n');
    const result = runIn(dir, ['skill', '--to', '.']);
    assert.equal(result.code, 1);
    assert.deepEqual(result.stderr, ['semantik skill: refusing to replace an unfamiliar SKILL.md']);
    assert.equal(readFileSync(join(dir, 'SKILL.md'), 'utf8'), 'See docs/reference.md.\n');
    assert.equal(readFileSync(join(dir, 'reference.md'), 'utf8'), 'My own notes.\n');
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('skill refuses a reminder-shaped file with a foreign command or edited prose', () => {
  const dir = mkdtempSync(join(tmpdir(), 'semantik-cli-'));
  try {
    for (const command of [
      'make check',
      'env npx @srdjan/semantik check',
      'npx @srdjan/semantik check templates/',
      'node ../foreign/notbin/cli.mjs check',
      'node --eval foo bin/cli.mjs check',
      'node "unclosed/bin/cli.mjs check',
    ]) {
      const text = reminder(command);
      writeFileSync(join(dir, 'SKILL.md'), text);
      const result = runIn(dir, ['skill', '--to', '.']);
      assert.equal(result.code, 1, `expected refusal for ${command}`);
      assert.deepEqual(result.stderr, ['semantik skill: refusing to replace an unfamiliar SKILL.md']);
      assert.equal(readFileSync(join(dir, 'SKILL.md'), 'utf8'), text);
    }
    const edited = reminder('npx @srdjan/semantik check') + 'Keep this custom note.\n';
    writeFileSync(join(dir, 'SKILL.md'), edited);
    const result = runIn(dir, ['skill', '--to', '.']);
    assert.equal(result.code, 1);
    assert.deepEqual(result.stderr, ['semantik skill: refusing to replace an unfamiliar SKILL.md']);
    assert.equal(readFileSync(join(dir, 'SKILL.md'), 'utf8'), edited);
  } finally {
    rmSync(dir, { recursive: true });
  }
});

test('skill --to the current folder says ./ and Added, because the skill was not there', () => {
  assert.deepEqual(run('skill', '--to', '.'), {
    code: 0,
    stdout: [
      'Added the semantik skill in ./',
      'Claude Code uses it from your next session.',
      'Other AI tools: point your AGENTS.md or rules file at ./SKILL.md.',
    ],
    stderr: [''],
    copied: false,
  });
});

test('a second skill run says that the skill is up to date', () => {
  assert.deepEqual(runTwice('skill'), {
    code: 0,
    stdout: [
      'The semantik skill in .claude/skills/alloy-css/ is up to date.',
      'Claude Code uses it from your next session.',
      'Other AI tools: point your AGENTS.md or rules file at .claude/skills/alloy-css/SKILL.md.',
    ],
    stderr: [''],
    copied: true,
  });
});

test('check finds no problem in example.html', () => {
  assert.deepEqual(runAtRoot('check', 'example.html'), { code: 0, stdout: ['No problems found.'], stderr: [''] });
});

test('check in an empty current folder prints only the diagnostic and exits 2', () => {
  assert.deepEqual(run('check'), {
    code: 2,
    stdout: [''],
    stderr: ['semantik check: no markup files found. Name a file or a folder with markup.'],
    copied: false,
  });
});

for (const [name, html, finding] of [
  ['an unknown class', '<p class="oops">One</p>', 'page.html:1  .oops'],
  ['a missing tooltip label', '<button data-tooltip="Save">S</button>', 'page.html:1  <button> has data-tooltip but no aria-label'],
]) {
  test(`check prints the file, line and summary for ${name}`, () => {
    const dir = mkdtempSync(join(tmpdir(), 'semantik-cli-'));
    try {
      writeFileSync(join(dir, 'page.html'), html);
      const result = runIn(dir, ['check', 'page.html']);
      assert.equal(result.code, 1);
      assert.deepEqual(result.stdout, [finding, '', '1 problem.']);
      assert.deepEqual(result.stderr, ['']);
    } finally {
      rmSync(dir, { recursive: true });
    }
  });
}

test('a missing checker option value goes to stderr with exit code 2', () => {
  assert.deepEqual(runAtRoot('check', '--css'), {
    code: 2,
    stdout: [''],
    stderr: ['semantik check: --css needs a file', 'usage: semantik check [paths... | - | --options file:line] [--in page.html#id] [--css your.css ...] [--allow name,name]'],
  });
});

test('check - validates rendered HTML from stdin across pass, fail, and empty inputs', () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const pipe = (input) => spawnSync(process.execPath, [cli, 'check', '-'], { encoding: 'utf8', cwd: root, input });

  const pass = pipe(readFileSync(join(root, 'example.html'), 'utf8'));
  assert.equal(pass.status, 0);
  assert.equal(pass.stdout.trim(), 'No problems found.');
  assert.equal(pass.stderr, '');

  const fail = pipe('<p class="oops">One</p>');
  assert.equal(fail.status, 1);
  assert.equal(fail.stdout, '-:1  .oops\n\n1 problem.\n');
  assert.equal(fail.stderr, '');

  const empty = pipe('   ');
  assert.equal(empty.status, 2);
  assert.equal(empty.stdout, '');
  assert.equal(empty.stderr.trim(), 'semantik check: stdin is empty.');
});
