// Looks for cut text, sideways scroll and thin text columns in pages that the checker accepts.
// It measures only the width, and most texts are short, so it does not prove that each legal
// page works.
// Puts each HTML sample of docs/reference.md, and some long texts, in the other
// parts of the kit, one and two levels deep, and keeps the pages without a
// checker report. Each page opens at three widths. It must not cut text, scroll
// sideways or squeeze text into a thin column.
//
//   node test/compose.mjs [--engines chromium,firefox,webkit]
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { chromium, firefox, webkit } from '@playwright/test';
import { checkHtml } from '../bin/check.mjs';
import { findOverflow, longTexts } from './support/overflow.mjs';

const USAGE = 'Usage: node test/compose.mjs [--engines chromium,firefox,webkit]';
const ENGINES = { chromium, firefox, webkit };
// Firefox needs more processes for the same time.
const PROCESSES = { chromium: 1, firefox: 3, webkit: 1 };
const PAGES = 2;
const WIDTHS = [320, 768, 1280];
const SHEET = 'http://kit.test/alloy.css';

// Failures that the owner accepts. A failure that is gone must also go from this list.
const KNOWN = [];

const MAINS = { '': '<main class="center">', 'a narrow page > ': '<main class="center" data-width="narrow">' };
const PARTS = {
  card: (html) => `<section class="card stack" aria-label="Card">${html}</section>`,
  grid: (html) => `<div class="grid"><div>${html}</div><p>Second</p><p>Third</p></div>`,
  'cards in a grid': (html) => `<div class="grid"><section class="card stack" aria-label="First">${html}</section><section class="card">Second</section><section class="card">Third</section></div>`,
  cluster: (html) => `<div class="cluster"><div>${html}</div><p>Beside</p></div>`,
  details: (html) => `<details open><summary>More</summary>${html}</details>`,
  list: (html) => `<ul><li>${html}</li></ul>`,
  'table cell': (html) => `<div role="region" aria-label="Table" tabindex="0"><table><tbody><tr><td>Row</td><td>${html}</td></tr></tbody></table></div>`,
  dialog: (html) => `<dialog open aria-label="Dialog"><section>${html}</section></dialog>`,
  popover: (html) => `<div popover="manual" id="part">${html}</div>`,
};

const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Sample</title>
<link rel="stylesheet" href="${SHEET}"></head><body>${body}</body></html>`;

function samples() {
  const reference = readFileSync(new URL('../docs/reference.md', import.meta.url), 'utf8');
  const long = Object.entries(longTexts).map(([name, html]) => ({ html, name, source: 'test/support/overflow.mjs' }));
  return [...reference.matchAll(/```html\n([^]*?)```/g)]
    .map(({ 1: html, index }) => ({
      html,
      source: `docs/reference.md:${reference.slice(0, index).split('\n').length + 1}`,
      // The first text of a sample is its name.
      name: html.replace(/<style>[^]*?<\/style>/, '').match(/>\s*([^<>\s][^<>]*?)\s*</)?.[1],
    }))
    // The other samples are complete pages or their head.
    .filter(({ html }) => !/<html|<link|<body|<!doctype/i.test(html))
    .concat(long);
}

function legalPages() {
  const pages = [];
  const add = (sample, main, path, html) => {
    const body = `${MAINS[main]}${html}</main>`;
    if (!checkHtml(page(body)).length) pages.push({ name: `${main}${path}"${sample.name}"`, source: sample.source, body });
  };
  for (const sample of samples()) {
    for (const main of Object.keys(MAINS)) {
      add(sample, main, '', sample.html);
      for (const [part, wrap] of Object.entries(PARTS)) add(sample, main, `${part} > `, wrap(sample.html));
    }
    for (const [outer, wrapOuter] of Object.entries(PARTS)) {
      for (const [inner, wrapInner] of Object.entries(PARTS)) {
        // A popover is in the top layer, so the part around it has no effect. A dialog has no place in it.
        if (inner === outer || inner === 'popover' || (outer === 'popover' && inner === 'dialog')) continue;
        add(sample, '', `${outer} > ${inner} > `, wrapOuter(wrapInner(sample.html)));
      }
    }
  }
  return pages;
}

// Text in a box that is only a letter wide. Content with data-show can be hidden on purpose.
const findThinText = (view) => view.evaluate(() => [...document.querySelectorAll('body *')].filter((element) => {
  if (![...element.childNodes].some((node) => node.nodeType === 3 && node.data.trim().length > 2)) return false;
  if (!element.checkVisibility() || element.closest('[data-show], .visually-hidden, .material-icons, style, option')) return false;
  const { display, clipPath } = getComputedStyle(element);
  if (display === 'inline' || display === 'contents' || clipPath !== 'none') return false;
  const { width, height } = element.getBoundingClientRect();
  return width < 14 && height > 40;
}).map((element) => `"${element.textContent.trim().slice(0, 24)}" in a thin column`));

async function failuresOf(engine, pages) {
  const css = readFileSync(new URL('../dist/alloy.css', import.meta.url), 'utf8');
  const queue = pages.values();
  const failures = [];
  await Promise.all(Array.from({ length: PROCESSES[engine] }, async () => {
    const browser = await ENGINES[engine].launch();
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    await context.route(/^https?:/, (route) =>
      route.request().url() === SHEET ? route.fulfill({ contentType: 'text/css', body: css }) : route.abort());
    await Promise.all(Array.from({ length: PAGES }, async () => {
      const view = await context.newPage();
      // One page keeps the kit loaded, and only its body changes. This is faster.
      await view.setContent(page(''));
      for (const { name, source, body } of queue) {
        // Without this control, a page without the kit can pass.
        const styled = await view.evaluate((html) => {
          document.body.innerHTML = html;
          document.querySelector('#part')?.showPopover();
          return getComputedStyle(document.querySelector('main')).maxInlineSize !== 'none';
        }, body);
        if (!styled) throw new Error(`${engine}: the kit did not load for ${name}`);
        for (const width of WIDTHS) {
          await view.setViewportSize({ width, height: 900 });
          const { overflows, sideways } = await findOverflow(view);
          const faults = [...overflows, ...await findThinText(view)];
          if (sideways > 0) faults.push(`the page scrolls sideways by ${sideways}px`);
          for (const fault of new Set(faults)) failures.push({ source, text: `${engine}  ${name} at ${width}px: ${fault}` });
        }
      }
    }));
    await browser.close();
  }));
  return failures;
}

const { values } = parseArgs({ options: { engines: { type: 'string', default: Object.keys(ENGINES).join(',') } } });
const engines = values.engines.split(',');
if (engines.some((engine) => !Object.hasOwn(ENGINES, engine))) {
  console.error(USAGE);
  process.exit(2);
}

const pages = legalPages();
const failures = (await Promise.all(engines.map((engine) => failuresOf(engine, pages)))).flat();
const known = KNOWN.filter((text) => engines.includes(text.split(' ')[0]));
const unexpected = failures.filter(({ text }) => !known.includes(text));
const gone = known.filter((text) => !failures.some((failure) => failure.text === text));
for (const { text, source } of unexpected) console.log(`${text}  (${source})`);
for (const text of gone) console.log(`${text}  is gone. Remove it from KNOWN.`);
console.log(`${pages.length} legal pages in ${engines.join(', ')}: ${unexpected.length} failures, ${known.length - gone.length} known.`);
process.exitCode = unexpected.length || gone.length ? 1 : 0;
