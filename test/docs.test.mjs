// Checks the code in the published documents:
//   1. Each fenced block with the info string `html` passes bin/check.mjs.
//   2. Each inline span that is an HTML start tag passes bin/check.mjs.
//   3. Each inline span that is a class selector (.card) or a data attribute
//      (data-tone="danger", [data-tone="danger"]) names something that
//      dist/alloy.css or bin/vocabulary.mjs defines.
//   4. Each inline span that is a custom property (--gap), or the start of one
//      (--color-), is in a stylesheet of dist/.
// The published documents, design and plans also get a local link check.
// A 1.x sample uses the info string `html 1.x`, and a 1.x class in prose is a
// bare word, for example text-muted. The test skips both, because neither is
// an `html` block or an inline code span of the forms above.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOLEAN, FREE_TEXT, PERMITTED_LISTS } from '../bin/vocabulary.mjs';

const fromRoot = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const cli = fromRoot('bin/check.mjs');
const kitCss = readFileSync(fromRoot('dist/alloy.css'), 'utf8');
const sheets = ['contract.css', ...readdirSync(fromRoot('dist/themes')).map((name) => `themes/${name}`)];
const distCss = kitCss + sheets.map((name) => readFileSync(fromRoot(`dist/${name}`), 'utf8')).join('\n');

const CLI_OPTIONS = ['--allow', '--css', '--in'];
const DOCUMENTS = ['README.md', 'docs/book.md', 'docs/migration.md', 'docs/reference.md', 'llms.txt'];
const plans = readdirSync(fromRoot('docs/plans'))
  .filter((name) => name.endsWith('.md'))
  .map((name) => `docs/plans/${name}`);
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
  const headings = prose.flatMap((line) => {
    const heading = /^#{1,6}[ \t]+(.+?)\s*#*\s*$/.exec(line)?.[1];
    return heading ? [heading.toLowerCase().replace(/[^\p{L}\p{M}\p{N}_ -]/gu, '').replaceAll(' ', '-')] : [];
  });
  return { blocks, spans, links, headings };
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
  if (/^--[\w-]+$/.test(span) && !CLI_OPTIONS.includes(span)) return new RegExp(`${escape(span)}${span.endsWith('-') ? '' : '(?![\\w-])'}`).test(distCss);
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
  ['each inline class, data value and custom property is defined', ({ spans }) => {
    assert.deepEqual(spans.filter((span) => !isDefined(span)), []);
  }],
];

const parsed = new Map();
function documentAt(file) {
  if (!parsed.has(file)) parsed.set(file, readMarkdown(readFileSync(file, 'utf8')));
  return parsed.get(file);
}

for (const path of DOCUMENTS) {
  const document = documentAt(fromRoot(path));
  for (const [check, run] of CHECKS) test(`${path}: ${check}`, () => run(document));
}

test('llms.txt names each class, data attribute and value of the kit', () => {
  const lines = readFileSync(fromRoot('llms.txt'), 'utf8').split('\n').filter((line) => line.startsWith('- '));
  const css = kitCss.replace(/url\("[^"]*"\)|@layer[^{;]*/g, '');
  const missing = new Set();
  for (const [, name] of css.matchAll(/\.([a-z][\w-]*)/g)) {
    // The class of an icon font is for older pages.
    if (name !== 'material-icons' && !lines.some((line) => line.includes(`\`.${name}\``))) missing.add(`.${name}`);
  }
  for (const [, name, value] of css.matchAll(/\[(data-[\w-]+)(?:~?=["']?([^\]"']*)["']?)?\]/g)) {
    if (!lines.some((line) => line.startsWith(`- \`${name}\``) && (!value || line.includes(`\`${value}\``)))) missing.add(`${name}=${value}`);
  }
  assert.deepEqual([...missing], []);
});

for (const path of [...DOCUMENTS, 'DESIGN.md', ...plans]) {
  test(`${path}: each relative link resolves`, () => {
    const source = new URL(`../${path}`, import.meta.url);
    const { links } = documentAt(fileURLToPath(source));
    const broken = links.filter((link) => {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(link)) return false;
      const target = new URL(link, source);
      if (!existsSync(target)) return true;
      if (!target.hash || !target.pathname.endsWith('.md')) return false;
      const { headings } = documentAt(fileURLToPath(target));
      try {
        return !headings.includes(decodeURIComponent(target.hash.slice(1)));
      } catch (error) {
        if (error instanceof URIError) return true;
        throw error;
      }
    });
    assert.deepEqual(broken, [], `${path} has broken links: ${broken.join(', ')}`);
  });
}
