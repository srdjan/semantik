// dist/contract.css marks illegal markup in a live page. It must agree with the checker: a
// faulty sample gives one rule in the page and one message from checkHtml, and a legal sample
// gives nothing in both. Every evaluate is synchronous, because a promise evaluate never
// settles in Firefox with JavaScript off.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { checkHtml } from '../../bin/check.mjs';
import { blockRemote, dist, exampleUrl, injectStyle, openPage, pageOptions } from '../support/styles.mjs';

test.use(pageOptions);

const region = (content) => `<div role="region" aria-label="Orders" tabindex="0">${content}</div>`;
const stack = (content) => region(`<table role="table" data-stack>${content}</table>`);
const head = (content) => stack(`<thead><tr><th>Order ${content}</th></tr></thead>`);
const cell = (content, attributes = '') => stack(`<tbody><tr><td${attributes}>${content}</td></tr></tbody>`);
const fold = (content = 'Notes') => `<details data-fold><summary>More</summary>${content}</details>`;
const steps = (items, attributes = ' role="list"') => `<ol class="steps"${attributes}>${items}</ol>`;
const step = (details = ' name="order"') => `<li><details${details}><summary>Address</summary>Street</details></li>`;
const complete = (body) => `<!doctype html><html lang="en"><body>${body}</body></html>`;
const radio = (value) => `<label><input type="radio" name="view" value="${value}">${value}</label>`;
const revisions = (content, values = ['revised', 'original']) =>
  `<article class="revisions"><fieldset><legend>View</legend>${values.map(radio).join('')}</fieldset>${content}</article>`;

// [rule, message of checkHtml, faulty sample, legal sample]
const rows = [
  ['tooltip-label', '<button> has data-tooltip but no aria-label',
    '<button type="button" data-tooltip="Save">S</button>',
    '<button type="button" data-tooltip="Save" aria-label="Save">S</button>'],
  ['tooltip-blank', '<button> has data-tooltip but aria-label is blank',
    '<button type="button" data-tooltip="Save" aria-label="">S</button>',
    '<button type="button" data-tooltip="Save" aria-label="Save">S</button>'],
  ['menu-child', '<a> in menu[popover] is not li',
    '<menu id="more" popover><a href="/copy">Copy</a></menu>',
    '<menu id="more" popover><li><a href="/copy">Copy</a></li></menu>'],
  ['stack-role', 'table[data-stack] has no role="table"',
    region('<table data-stack><tbody><tr><td>1</td></tr></tbody></table>'),
    cell('1')],
  ['stack-region', 'table[data-stack] is not directly inside role="region" with tabindex, so it never stacks',
    '<div><table role="table" data-stack><tbody><tr><td>1</td></tr></tbody></table></div>',
    cell('1')],
  ['stack-thead', 'thead hides a control when the table stacks',
    head('<button type="button">Sort</button>'),
    head('<button type="button" disabled>Sort</button><a href="/help" hidden>Help</a><input type="hidden" name="sort">')],
  ['fold-outside', 'td with details[data-fold] hides a control outside the fold in wide tables',
    cell(`<a href="/orders/1">1</a>${fold()}`),
    cell(`1${fold('<a href="/orders/1">Open</a>')}`)],
  ['fold-label', 'details[data-fold] is in a cell with data-label, so the closed row hides it',
    cell(fold(), ' data-label="Notes"'),
    cell(fold())],
  ['fold-stacked', 'details[data-fold] is in td[data-hide="stacked"], so it never shows',
    cell(fold(), ' data-hide="stacked"'),
    cell(fold())],
  ['stacked-control', 'td[data-hide="stacked"] hides a control when the table stacks',
    cell('<button type="button">Open</button>', ' data-hide="stacked"'),
    cell('Note<input type="hidden" name="id">', ' data-hide="stacked"')],
  ['skeleton-inert', 'aria-busy="true" region has data-skeleton but no inert',
    '<section aria-busy="true"><p data-skeleton="whole">Loading</p></section>',
    '<section aria-busy="true" inert><p data-skeleton="whole">Loading</p></section>'],
  ['target-empty', '<button> has an empty popovertarget attribute',
    '<button type="button" popovertarget="">Open</button>',
    '<button type="button" popovertarget="more">Open</button>'],
  ['invoker-type', '<button> invokes a control inside a form: add type="button"',
    '<form><button popovertarget="help">Help</button></form>',
    '<form><button type="button" popovertarget="help">Help</button><button>Send</button></form>'],
  ['show-focus', 'data-show="focus" is not inside search',
    complete('<p data-show="focus">Press Enter</p>'),
    complete('<search><p data-show="focus">Press Enter</p></search>')],
  ['form-state', 'data-show="changed" is not inside a form or fieldset',
    complete('<p data-show="changed">Not saved</p>'),
    complete('<form><p data-show="changed">Not saved</p></form><form data-show="incomplete"></form><fieldset data-show="complete"></fieldset>')],
  ['float-label', 'label in .float-label must directly follow its input, select or textarea',
    '<div class="float-label"><label for="name">Name</label><input id="name"></div>',
    '<div class="float-label"><input id="name" placeholder=" "><label for="name">Name</label></div>'],
  ['toggle-nested', '.toggle cannot be nested inside .toggle',
    '<div class="toggle"><div class="toggle">Notes</div></div>',
    '<div class="toggle"><div>Notes</div></div>'],
  ['revisions-control', '<input> in <ins> in .revisions still submits when the view hides it',
    revisions('<p><ins><input name="days"></ins></p>'),
    revisions('<p><ins>45</ins> <input name="days"></p>')],
  ['revisions-radio', '.revisions has no radio with value="original" in a fieldset child',
    complete(revisions('<p>Text</p>', ['revised'])),
    complete(revisions('<p>Text</p>'))],
  ['steps-role', 'ol.steps has no role="list"',
    complete(steps('<li>Address</li>', '')),
    complete(`${steps('<li>Address</li>')}<nav>${steps('<li>Address</li>', '')}</nav>`)],
  ['steps-current', 'li with details in ol.steps cannot have aria-current="step"',
    steps('<li aria-current="step"><details name="order"><summary>Address</summary>Street</details></li>'),
    steps(`${step()}<li aria-current="step">Payment</li>`)],
  ['steps-name', 'details in ol.steps must share a nonempty name',
    steps(step('')),
    steps(step())],
  ['steps-one', 'ol.steps has more than one aria-current="step"',
    complete(steps('<li aria-current="step">Address</li><li aria-current="step">Payment</li>')),
    complete(steps('<li aria-current="step">Address</li><li>Payment</li>'))],
];

// Cases that a shorter selector gets wrong: [title, sample, ...rules]. The checker gives the
// same number of messages as the page gives rules.
const disabled = (content) => `<fieldset disabled>${content}</fieldset>`;
const edges = [
  ['a details without a summary in thead', head('<details>Help</details>'), 'stack-thead'],
  ['a details without a summary outside the fold', cell(`<details>Help</details>${fold()}`), 'fold-outside'],
  ['a link in a disabled fieldset', head(disabled('<a href="/help">Help</a>')), 'stack-thead'],
  ['a control in the first legend of a disabled fieldset',
    head(disabled('<legend><button type="button">Sort</button></legend>')), 'stack-thead'],
  ['a control that a disabled fieldset disables', head(disabled('<button type="button">Sort</button>'))],
  ['a summary in a stacked thead cell that has no other control',
    stack('<thead><tr><th data-hide="stacked"><details><summary>Sort</summary></details></th></tr></thead>'), 'stack-thead'],
  ['a button in a stacked thead cell',
    stack('<thead><tr><th data-hide="stacked"><button type="button">Sort</button></th></tr></thead>'), 'stacked-control'],
  ['a fold in a table inside a stacked table',
    cell(`<table><tbody><tr><td><a href="/orders/1">1</a>${fold()}</td></tr></tbody></table>`)],
  ['a fold cell that hides when the table stacks',
    cell(`<a href="/orders/1">1</a>${fold()}`, ' data-hide="stacked"'), 'fold-stacked', 'stacked-control'],
];

const readDist = (name) => readFileSync(`${dist}${name}`, 'utf8');

const show = async (page, sample, file = 'contract.css') => {
  await page.setContent(sample.startsWith('<!doctype') ? sample : `<!doctype html>${sample}`);
  await injectStyle(page, readDist(file));
};

// The rule names that the page shows, and the elements that have a rule but no problem text.
const marks = (page) =>
  page.evaluate(() => {
    const found = [...document.querySelectorAll('*')]
      .map((element) => ['--rule', '--problem'].map((name) => getComputedStyle(element).getPropertyValue(name).trim()))
      .filter(([rule]) => rule);
    return {
      rules: [...new Set(found.map(([rule]) => rule))].sort(),
      unexplained: found.filter(([, problem]) => !problem).length,
    };
  });

const messages = (sample) => checkHtml(sample).map((problem) => problem.message);

for (const [rule, message, faulty, legal] of rows) {
  test(`${rule}: the page and the checker find the faulty sample, and not the legal sample`, async ({ page }) => {
    await show(page, faulty);
    expect(await marks(page)).toEqual({ rules: [rule], unexplained: 0 });
    expect(messages(faulty)).toEqual([message]);
    await show(page, legal);
    expect((await marks(page)).rules).toEqual([]);
    expect(messages(legal)).toEqual([]);
  });
}

for (const [title, sample, ...rules] of edges) {
  test(`${title}: the page and the checker agree`, async ({ page }) => {
    await show(page, sample);
    expect((await marks(page)).rules).toEqual(rules);
    expect(messages(sample)).toHaveLength(rules.length);
  });
}

test('each rule of the stylesheet has a sample', () => {
  const names = [...readDist('contract.css').matchAll(/--rule:\s*([\w-]+)/g)].map(([, name]) => name);
  expect(names.sort()).toEqual(rows.map(([rule]) => rule).sort());
});

test('dist/contract.min.css marks each faulty sample as dist/contract.css does', async ({ page }) => {
  for (const [rule, , faulty] of rows) {
    await show(page, faulty, 'contract.min.css');
    expect(await marks(page)).toEqual({ rules: [rule], unexplained: 0 });
  }
});

test('example.html has no fault', async ({ page }) => {
  await blockRemote(page);
  await openPage(page, exampleUrl);
  await injectStyle(page, readDist('contract.css'));
  expect((await marks(page)).rules).toEqual([]);
});

test('content that comes after the load is marked', async ({ page }) => {
  await show(page, '<main></main>');
  expect((await marks(page)).rules).toEqual([]);
  await page.evaluate(() => {
    document.querySelector('main').insertAdjacentHTML('beforeend', '<p data-show="focus">Press Enter</p>');
  });
  expect((await marks(page)).rules).toEqual(['show-focus']);
});

test('the parts of a faulty element are not marked', async ({ page }) => {
  await show(page, '<button type="button" data-tooltip="Save"><span>S</span></button>');
  const rule = (selector) => page.locator(selector).evaluate((el) => getComputedStyle(el).getPropertyValue('--rule'));
  expect(await rule('button')).toBe('tooltip-label');
  expect(await rule('span')).toBe('');
});

test('the kit does not hide the mark of a fold fault', async ({ page }) => {
  // A wide table hides a fold cell, so fold-outside shows only when the table stacks.
  for (const [name, ...widths] of [['fold-outside', 375], ['fold-label', 375, 1280], ['fold-stacked', 375, 1280]]) {
    await show(page, rows.find(([rule]) => rule === name)[2]);
    await injectStyle(page, readDist('alloy.css'));
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      const sizes = await page.evaluate(() => [...document.querySelectorAll('*')]
        .filter((element) => getComputedStyle(element).getPropertyValue('--rule'))
        .map((element) => element.getBoundingClientRect().width));
      expect(sizes, `${name} at ${width}px`).toEqual([expect.any(Number)]);
      expect(sizes[0], `${name} at ${width}px`).toBeGreaterThan(0);
    }
  }
});

test('the mark is an outline that wins over the focus outline of the kit', async ({ page }) => {
  await show(page, '<button type="button" id="good">Save</button><button type="button" data-tooltip="Save">S</button>');
  await injectStyle(page, readDist('alloy.css'));
  const outline = (selector) => page.locator(selector).evaluate((el) => {
    const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(el);
    return `${outlineStyle} ${outlineWidth} ${outlineColor}`;
  });
  const mark = await outline('[data-tooltip]');
  expect(mark).toMatch(/^solid 3px /);
  // WebKit does not move to a button with Tab, so focus() gives the focus here.
  const focus = async (selector) => {
    await page.locator(selector).focus();
    expect(await page.locator(selector).evaluate((el) => el.matches(':focus-visible'))).toBe(true);
  };
  await focus('#good');
  expect(await outline('#good')).toMatch(/^solid /);
  expect(await outline('#good')).not.toBe(mark);
  await focus('[data-tooltip]');
  expect(await outline('[data-tooltip]')).toBe(mark);
});
