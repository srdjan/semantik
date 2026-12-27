// Manual cross-engine style-update benchmark across Chromium, Firefox and WebKit.
// Measures full theme switch, single checkbox toggle, stacked table fold open,
// and radio tab switch at a configurable row count (default 8; use --rows 1000
// for the large-table benchmark).
//
//   node test/performance.mjs [--rows 8] [--warmups 2] [--samples 5] [--engines chromium,firefox,webkit] [--json]
import { deepStrictEqual } from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium, firefox, webkit } from '@playwright/test';

const BROWSERS = { chromium, firefox, webkit };
const USAGE = 'Usage: node test/performance.mjs [--rows N] [--warmups N] [--samples N] [--engines list] [--json]';

function parseArgs(argv) {
  const opts = { rows: 8, warmups: 2, samples: 5, engines: ['chromium', 'firefox', 'webkit'], json: false };
  const positiveInt = (flag, value) => {
    if (!/^\d+$/.test(value ?? '') || Number(value) < 1) throw new Error(`${flag} expects a positive integer`);
    return Number(value);
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      console.log(USAGE);
      process.exit(0);
    } else if (arg === '--json') opts.json = true;
    else if (arg === '--rows') opts.rows = positiveInt(arg, argv[++i]);
    else if (arg === '--samples') opts.samples = positiveInt(arg, argv[++i]);
    else if (arg === '--warmups') {
      const value = argv[++i];
      if (!/^\d+$/.test(value ?? '')) throw new Error('--warmups expects a non-negative integer');
      opts.warmups = Number(value);
    } else if (arg === '--engines') {
      const list = (argv[++i] ?? '').split(',').filter(Boolean);
      if (!list.length || list.some((name) => !(name in BROWSERS))) {
        throw new Error('--engines expects a comma-separated subset of chromium,firefox,webkit');
      }
      opts.engines = list;
    } else throw new Error(`Unknown option: ${arg}`);
  }
  return opts;
}

function buildHtml(kitCss, rowCount) {
  const rows = [];
  for (let i = 1; i <= rowCount; i++) {
    const id = String(i).padStart(4, '0');
    rows.push(`<tr role="row">
      <td role="cell"><label><input type="checkbox" aria-label="Select INV-${id}"></label></td>
      <td role="cell"><a href="#inv-${id}"><b>INV-${id}</b></a></td>
      <td role="cell" data-label="Due"><time datetime="2026-11-11">Nov 11</time></td>
      <td role="cell" data-label="Status"><span class="badge" data-tone="danger">Overdue</span></td>
      <td role="cell" data-label="Amount"><data value="${i * 100}">$${i * 100}.00</data></td>
      <td role="cell"><details data-fold><summary><span class="visually-hidden">Details of INV-${id}</span></summary></details></td>
    </tr>`);
  }
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Performance benchmark (${rowCount} rows)</title>
<style>${kitCss}</style>
<style>*, *::before, *::after { transition: none !important; animation: none !important; }</style>
</head>
<body>
<main class="stack" style="--gap: var(--space-4)">
  <div class="tabs">
    <div role="radiogroup" aria-label="Invoices">
      <label><input type="radio" id="tab-all" name="bench-tabs" checked>All</label>
      <label><input type="radio" id="tab-overdue" name="bench-tabs">Overdue</label>
    </div>
    <section>
      <div role="region" aria-labelledby="bench-cap" tabindex="0">
        <table role="table" data-stack>
          <caption id="bench-cap" class="visually-hidden">Invoices</caption>
          <thead role="rowgroup"><tr role="row">
            <th role="columnheader"><span class="visually-hidden">Select</span></th>
            <th role="columnheader">Invoice</th>
            <th role="columnheader">Due</th>
            <th role="columnheader">Status</th>
            <th role="columnheader">Amount</th>
            <th role="columnheader"><span class="visually-hidden">Details</span></th>
          </tr></thead>
          <tbody role="rowgroup">${rows.join('\n')}</tbody>
        </table>
      </div>
    </section>
    <section><p>Overdue summary</p></section>
  </div>
</main>
</body>
</html>`;
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

const round2 = (n) => Math.round(n * 100) / 100;

async function measureEngine(name, html, darkCss, { warmups, samples }) {
  const browser = await BROWSERS[name].launch();
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.setContent(html, { waitUntil: 'load' });

    const measure = (fn, arg) => page.evaluate(fn, arg);

    // 1. Full theme switch (light -> dark) at 1280px.
    const themeSwitch = await measure(({ css, w, s }) => {
      const flush = () => {
        getComputedStyle(document.documentElement).colorScheme;
        document.body.getBoundingClientRect();
      };
      const times = [];
      for (let i = 0; i < w + s; i++) {
        document.querySelector('style[data-bench-theme]')?.remove();
        flush();
        const style = document.createElement('style');
        style.dataset.benchTheme = '';
        style.textContent = css;
        const t0 = performance.now();
        document.head.append(style);
        flush();
        const dt = performance.now() - t0;
        if (i >= w) times.push(dt);
      }
      return { times, colorScheme: getComputedStyle(document.documentElement).colorScheme };
    }, { css: darkCss, w: warmups, s: samples });

    // Restore light theme for subsequent measurements.
    await page.evaluate(() => document.querySelector('style[data-bench-theme]')?.remove());

    // 2. Single row checkbox toggle at 1280px.
    const checkbox = await measure(({ w, s }) => {
      const input = document.querySelector('tbody input[type="checkbox"]');
      const flush = () => {
        getComputedStyle(input, '::before').backgroundColor;
        document.body.getBoundingClientRect();
      };
      const times = [];
      for (let i = 0; i < w + s; i++) {
        input.checked = false;
        flush();
        const t0 = performance.now();
        input.checked = true;
        flush();
        const dt = performance.now() - t0;
        if (i >= w) times.push(dt);
      }
      return { times, checked: input.checked };
    }, { w: warmups, s: samples });

    // 3. Radio tab switch at 1280px.
    const tabSwitch = await measure(({ w, s }) => {
      const all = document.querySelector('#tab-all');
      const overdue = document.querySelector('#tab-overdue');
      const [panel1, panel2] = document.querySelectorAll('.tabs > section');
      const flush = () => {
        getComputedStyle(panel1).display;
        getComputedStyle(panel2).display;
        document.body.getBoundingClientRect();
      };
      const times = [];
      for (let i = 0; i < w + s; i++) {
        all.checked = true;
        flush();
        const t0 = performance.now();
        overdue.checked = true;
        flush();
        const dt = performance.now() - t0;
        if (i >= w) times.push(dt);
      }
      return {
        times,
        overdueChecked: overdue.checked,
        panel1Display: getComputedStyle(panel1).display,
        panel2Display: getComputedStyle(panel2).display,
      };
    }, { w: warmups, s: samples });

    // 4. Stacked table fold open at 375px (switch back to All tab first).
    await page.setViewportSize({ width: 375, height: 900 });
    const foldOpen = await measure(({ w, s }) => {
      document.querySelector('#tab-all').checked = true;
      const details = document.querySelector('tbody details[data-fold]');
      const labelCell = document.querySelector('tbody tr td[data-label]');
      const flush = () => {
        getComputedStyle(labelCell).display;
        document.body.getBoundingClientRect();
      };
      const times = [];
      for (let i = 0; i < w + s; i++) {
        details.open = false;
        flush();
        const t0 = performance.now();
        details.open = true;
        flush();
        const dt = performance.now() - t0;
        if (i >= w) times.push(dt);
      }
      return { times, open: details.open, labelDisplay: getComputedStyle(labelCell).display };
    }, { w: warmups, s: samples });

    const metrics = {
      themeSwitch: { medianMs: round2(median(themeSwitch.times)), samplesMs: themeSwitch.times.map(round2) },
      checkbox: { medianMs: round2(median(checkbox.times)), samplesMs: checkbox.times.map(round2) },
      foldOpen: { medianMs: round2(median(foldOpen.times)), samplesMs: foldOpen.times.map(round2) },
      tabSwitch: { medianMs: round2(median(tabSwitch.times)), samplesMs: tabSwitch.times.map(round2) },
    };
    const state = {
      themeColorScheme: themeSwitch.colorScheme,
      checkboxChecked: checkbox.checked,
      foldOpen: foldOpen.open,
      foldLabelDisplay: foldOpen.labelDisplay,
      tabOverdueChecked: tabSwitch.overdueChecked,
      tabPanel1Display: tabSwitch.panel1Display,
      tabPanel2Display: tabSwitch.panel2Display,
    };
    return { metrics, state };
  } finally {
    await browser.close();
  }
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`${err.message}\n${USAGE}`);
    process.exit(2);
  }
  const kitCss = readFileSync(new URL('../dist/alloy.css', import.meta.url), 'utf8');
  const darkCss = readFileSync(new URL('../dist/themes/dark.css', import.meta.url), 'utf8');
  const html = buildHtml(kitCss, opts.rows);

  const results = {};
  for (const engine of opts.engines) {
    results[engine] = await measureEngine(engine, html, darkCss, opts);
  }

  const expectedState = {
    themeColorScheme: 'dark',
    checkboxChecked: true,
    foldOpen: true,
    foldLabelDisplay: 'flex',
    tabOverdueChecked: true,
    tabPanel1Display: 'none',
    tabPanel2Display: 'block',
  };
  for (const engine of opts.engines) {
    deepStrictEqual(results[engine].state, expectedState, `${engine} final DOM state mismatch`);
  }

  if (opts.json) {
    console.log(JSON.stringify({ ...opts, results }, null, 2));
    return;
  }

  console.log(`Rows: ${opts.rows} | Warmups: ${opts.warmups} | Samples: ${opts.samples}`);
  for (const engine of opts.engines) {
    console.log(`\n${engine}`);
    for (const [metric, { medianMs, samplesMs }] of Object.entries(results[engine].metrics)) {
      console.log(`  ${metric.padEnd(12)} median ${medianMs.toFixed(2).padStart(6)} ms  [${samplesMs.map((v) => v.toFixed(2)).join(', ')}]`);
    }
  }
  console.log(`\nDOM state verified identical across ${opts.engines.join(', ')}.`);
}

await main();
