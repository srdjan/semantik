import { chromium, firefox, webkit } from '@playwright/test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const variant = ['unpatched', 'noautofocus'].includes(process.argv[2]) ? process.argv[2] : 'patched';
const files = { patched: 'index.html', unpatched: 'index-unpatched.html', noautofocus: 'index-noautofocus.html' };
const protoUrl = pathToFileURL(path.join(here, files[variant])).href;
const origUrl = pathToFileURL(path.join(here, '../../example.html')).href;
const engines = { chromium, firefox, webkit };

const box = (el) => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const f = (n) => Math.round(n * 100) / 100;
  return { x: f(r.x), y: f(r.y), w: f(r.width), h: f(r.height) };
};

// Runs in the page. Returns the state of the search element and the focus.
const state = () => {
  const s = document.querySelector('search');
  const a = document.activeElement;
  const r = (el) => {
    if (!el) return null;
    const b = el.getBoundingClientRect();
    const f = (n) => Math.round(n * 100) / 100;
    return { x: f(b.x), y: f(b.y), w: f(b.width), h: f(b.height) };
  };
  let open = null;
  try { open = s.matches(':popover-open'); } catch { open = 'unsupported'; }
  return {
    open,
    active: a ? a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + (a.getAttribute('name') ? '[name=' + a.getAttribute('name') + ']' : '') + (a.getAttribute('aria-label') ? '[aria-label=' + a.getAttribute('aria-label') + ']' : '') : null,
    searchBox: r(s),
  };
};

const ready = async (page) => {
  await page.goto(page.__url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const icons = await page.evaluate(() => document.fonts.check('20px "Material Icons"'));
  page.__icons = icons;
};

async function mobile(browser, name) {
  const opts = { viewport: { width: 375, height: 812 }, hasTouch: true };
  if (name !== 'firefox') opts.isMobile = true;
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  page.__url = protoUrl;
  await ready(page);
  const out = { materialIconsLoaded: page.__icons };
  out.onLoad = await page.evaluate(state);

  // Tab through the header.
  const trail = [];
  let everOpen = false;
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(state);
    trail.push(s.active);
    if (s.open === true) everOpen = true;
  }
  out.tabTrail = trail;
  out.tabEverOpensSearch = everOpen;

  if (name === 'webkit') {
    // Playwright WebKit skips buttons on plain Tab (macOS Safari default). Alt+Tab reaches them.
    await ready(page);
    const t2 = [];
    let open2 = false;
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Alt+Tab');
      const s = await page.evaluate(state);
      t2.push(s.active);
      if (s.open === true) open2 = true;
    }
    out.altTabTrail = t2;
    out.altTabEverOpensSearch = open2;
  }

  // Fresh load for the click flow.
  await ready(page);
  const opener = page.locator('header button[popovertarget="search-pop"][aria-label="Search"]');
  out.openerVisible = await opener.isVisible();
  out.openerBox = await opener.evaluate(box);
  await opener.click();
  await page.waitForTimeout(150);
  out.afterOpen = await page.evaluate(state);
  out.recentVisibleAfterOpen = await page.evaluate(() => {
    const d = document.querySelector('[data-page-recent]');
    const b = d.getBoundingClientRect();
    return { display: getComputedStyle(d).display, w: b.width, h: b.height };
  });
  await page.screenshot({ path: path.join(here, `${variant}-shot-375-${name}.png`) });

  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  out.afterEscape = await page.evaluate(state);

  // Reopen, then a click at the padding area (no area outside a full-screen popover).
  await opener.click();
  await page.waitForTimeout(150);
  out.reopened = await page.evaluate(state);
  await page.mouse.click(368, 700);
  await page.waitForTimeout(150);
  out.afterClickOutsideAttempt = await page.evaluate(state);
  // Close button.
  if (out.afterClickOutsideAttempt.open === true) {
    await page.locator('search button[aria-label="Close search"]').click();
    await page.waitForTimeout(150);
    out.afterCloseButton = await page.evaluate(state);
  }
  // Header layout while closed.
  out.headerClosed = await page.evaluate(() => {
    const h = document.querySelector('.shell > header');
    return {
      header: box_(h),
      children: [...h.children].map((c) => ({ tag: c.tagName.toLowerCase(), label: c.getAttribute('aria-label'), box: box_(c), display: getComputedStyle(c).display })),
    };
    function box_(el) { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) }; }
  });
  await ctx.close();
  return out;
}

async function desktop(browser, name, url, tag) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  page.__url = url;
  await ready(page);
  const out = { materialIconsLoaded: page.__icons };
  out.onLoadRecentDisplay = await page.evaluate(() => getComputedStyle(document.querySelector('[data-page-recent]')).display);
  out.onLoadActive = await page.evaluate(() => {
    const a = document.activeElement;
    return a ? a.tagName.toLowerCase() : null;
  });
  const m = await page.evaluate(() => {
    const f = (n) => Math.round(n * 100) / 100;
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: f(b.x), y: f(b.y), w: f(b.width), h: f(b.height) }; };
    const s = document.querySelector('search');
    const cs = getComputedStyle(s);
    const btns = [...document.querySelectorAll('.shell > header button, search button')].map((b) => ({
      label: b.getAttribute('aria-label'), visible: getComputedStyle(b).display !== 'none' && b.getBoundingClientRect().width > 0,
    }));
    return {
      header: r(document.querySelector('.shell > header')),
      search: r(s),
      input: r(s.querySelector('input')),
      searchDisplay: cs.display,
      searchPosition: cs.position,
      recentDisplay: getComputedStyle(document.querySelector('[data-page-recent]')).display,
      buttons: btns,
    };
  });
  Object.assign(out, m);
  // Tab into the input.
  let reached = false;
  const trail = [];
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    const a = await page.evaluate(() => { const e = document.activeElement; return e.tagName.toLowerCase() + (e.getAttribute('name') ? '[name=' + e.getAttribute('name') + ']' : '') + (e.getAttribute('aria-label') ? '[' + e.getAttribute('aria-label') + ']' : ''); });
    trail.push(a);
    if (a === 'input[name=q][Search invoices and clients]') { reached = true; break; }
  }
  out.tabTrail = trail;
  out.tabReachedInput = reached;
  out.afterTab = await page.evaluate(() => {
    const f = (n) => Math.round(n * 100) / 100;
    const d = document.querySelector('[data-page-recent]');
    const b = d.getBoundingClientRect();
    const s = document.querySelector('search').getBoundingClientRect();
    return {
      recentDisplay: getComputedStyle(d).display,
      recentBox: { x: f(b.x), y: f(b.y), w: f(b.width), h: f(b.height) },
      searchBox: { x: f(s.x), y: f(s.y), w: f(s.width), h: f(s.height) },
      links: [...d.querySelectorAll('a')].map((a) => a.textContent.trim()),
    };
  });
  if (tag === 'proto' && name === 'chromium') await page.screenshot({ path: path.join(here, `${variant}-shot-1280-chromium.png`) });
  await ctx.close();
  return out;
}

const results = {};
for (const [name, type] of Object.entries(engines)) {
  const browser = await type.launch();
  try {
    results[name] = {
      mobile: await mobile(browser, name),
      desktopProto: await desktop(browser, name, protoUrl, 'proto'),
      desktopOrig: await desktop(browser, name, origUrl, 'orig'),
    };
    results[name].desktopSearchBoxEqual =
      JSON.stringify(results[name].desktopProto.search) === JSON.stringify(results[name].desktopOrig.search) &&
      JSON.stringify(results[name].desktopProto.input) === JSON.stringify(results[name].desktopOrig.input);
    results[name].desktopRecentBoxEqual =
      JSON.stringify(results[name].desktopProto.afterTab) === JSON.stringify(results[name].desktopOrig.afterTab);
  } catch (e) {
    results[name] = { error: String(e) };
  } finally {
    await browser.close();
  }
}
writeFileSync(path.join(here, `results-${variant}.json`), JSON.stringify(results, null, 2));
console.log('done');
