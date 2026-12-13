// Checks the code in the published documents. For each document in
// DOCUMENTS, four checks:
//   1. Each fenced block with the info string `html` passes bin/check.mjs.
//   2. Each inline span that is an HTML start tag passes bin/check.mjs.
//   3. Each relative link names a file in the repository.
//   4. Each inline span that is a class selector (.card) or a data attribute
//      (data-tone="danger", [data-tone="danger"]) names something that
//      dist/alloy.css or bin/vocabulary.mjs defines.
// A 1.x sample uses the info string `html 1.x`, and a 1.x class in prose is a
// bare word, for example text-muted. The test skips both, because neither is
// an `html` block or an inline code span of the forms above.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOLEAN, FREE_TEXT, PERMITTED_LISTS } from '../bin/vocabulary.mjs';

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const cli = fromRoot('bin/check.mjs');
const kitCss = readFileSync(fromRoot('dist/alloy.css'), 'utf8');

const DOCUMENTS = ['README.md', 'docs/migration.md', 'docs/reference.md'];
const PASS = { code: 0, output: 'No problems found.' };

// Fenced blocks open and close with three backticks. The info string is the
// text after the opening backticks. Inline spans are single-backtick spans in
// the text outside the blocks.
function readMarkdown(text) {
  const blocks = [];
  const prose = [];
  let open = null;
  for (const line of text.split('\n')) {
    if (open) {
      if (line.trimEnd() === '```') {
        blocks.push({ info: open.info, text: open.lines.join('\n') });
        open = null;
      } else open.lines.push(line);
    } else if (line.startsWith('```')) open = { info: line.slice(3).trim(), lines: [] };
    else prose.push(line);
  }
  const spans = prose.flatMap((line) => [...line.matchAll(/`([^`]+)`/g)].map((match) => match[1]));
  const links = prose.flatMap((line) => [...line.matchAll(/\]\(([^)\s]+)\)/g)].map((match) => match[1]));
  return { blocks, spans, links };
}

function checkFiles(files) {
  const folder = mkdtempSync(join(tmpdir(), 'alloy-docs-'));
  try {
    for (const [name, text] of Object.entries(files)) writeFileSync(join(folder, name), text);
    const result = spawnSync(process.execPath, [cli, folder], { encoding: 'utf8' });
    return { code: result.status, output: result.stdout.trim().replaceAll(`${folder}/`, '') };
  } finally {
    rmSync(folder, { recursive: true });
  }
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function isDefined(span) {
  const className = /^\.([A-Za-z_-][\w-]*)$/.exec(span)?.[1];
  if (className) return new RegExp(`\\.${escape(className)}(?![\\w-])`).test(kitCss);
  const [, name, value] = /^\[?(data-[\w-]+)="([^"]*)"\]?$/.exec(span) ?? [];
  if (!name) return true;
  return FREE_TEXT.includes(name) || BOOLEAN.includes(name) || PERMITTED_LISTS[name]?.includes(value)
    || new RegExp(`\\[${name}~?=["']?${escape(value)}["']?\\]`).test(kitCss);
}

function checkSamples(samples) {
  if (!samples.length) return;
  const files = Object.fromEntries(samples.map((sample, index) => [`${index + 1}.html`, sample]));
  assert.deepEqual(checkFiles(files), PASS);
}

function checkInlineStartTags({ spans }) {
  checkSamples(spans.filter((span) => /^<[a-zA-Z]/.test(span)));
}

test('inline HTML examples do not share parents or IDs', () => {
  checkInlineStartTags(readMarkdown([
    '`<menu popover>` and `<article>`',
    '`<hr id="sent" role="status" popover="manual">`',
    '`<button popovertarget="sent">`',
  ].join('\n\n')));
});

const CHECKS = [
  ['each html block passes the checker', ({ blocks }) => {
    checkSamples(blocks.filter((block) => block.info === 'html').map((block) => block.text));
  }],
  ['each inline start tag passes the checker', checkInlineStartTags],
  ['each relative link names a file in the repository', ({ links }, path) => {
    const relative = links.filter((link) => !/^(?:[a-z]+:|#)/.test(link));
    assert.deepEqual(relative.filter((link) => !existsSync(fromRoot(join(dirname(path), link.split('#')[0])))), []);
  }],
  ['each inline class and data value is defined', ({ spans }) => {
    assert.deepEqual(spans.filter((span) => !isDefined(span)), []);
  }],
];

for (const path of DOCUMENTS) {
  const document = readMarkdown(readFileSync(fromRoot(path), 'utf8'));
  for (const [check, run] of CHECKS) test(`${path}: ${check}`, () => run(document, path));
}
