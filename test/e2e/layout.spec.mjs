// Behaviour of the layout primitives, the shell and the visibility hooks.
// Expected values are literals from bfb1435:docs/plan.md sections 5.4, 7.9, 7.15 and 8.
import { test, expect } from '@playwright/test';
import { blockRemote, injectStyle, openPage, pageOptions, pageUrl } from '../support/styles.mjs';

test.use(pageOptions);

test.beforeEach(async ({ page }) => {
  await blockRemote(page);
  await openPage(page, pageUrl('layout'));
});

// Flow "Hidden": hidden beats an unlayered page rule, for every primitive.
const hiddenIds = ['hidden-stack', 'hidden-grid', 'hidden-cluster', 'hidden-button'];
for (const id of hiddenIds) {
  test(`#${id} with hidden is display: none, also after a page rule display: flex`, async ({ page }) => {
    await expect(page.locator(`#${id}`)).toHaveCSS('display', 'none');
    await injectStyle(page, '#hidden-stack, #hidden-grid, #hidden-cluster, #hidden-button { display: flex; }');
    await expect(page.locator(`#${id}`)).toHaveCSS('display', 'none');
  });
}

// Flow "Nested gap": the inline --gap on the stack does not reach the cluster.
test('a cluster in a stack with --gap: var(--space-7) keeps its own 12px gap', async ({ page }) => {
  await expect(page.locator('#outer-stack')).toHaveCSS('row-gap', '32px');
  await expect(page.locator('#inner-cluster')).toHaveCSS('column-gap', '12px');
  await expect(page.locator('#inner-cluster')).toHaveCSS('row-gap', '12px');
});

const gapDefaults = [
  { id: 'default-stack', gap: '16px' },
  { id: 'default-cluster', gap: '12px' },
  { id: 'default-grid', gap: '8px' },
];
for (const { id, gap } of gapDefaults) {
  test(`#${id} has the default gap ${gap}`, async ({ page }) => {
    await expect(page.locator(`#${id}`)).toHaveCSS('row-gap', gap);
    await expect(page.locator(`#${id}`)).toHaveCSS('column-gap', gap);
  });
}

test('the page heading cluster takes its 16px gap from the inline --gap', async ({ page }) => {
  await expect(page.locator('[data-page-heading]')).toHaveCSS('column-gap', '16px');
});

// data-hide: the viewport range of each value, as 1.x hidden-xs and hidden-md-greater.
const hideCases = [
  { id: 'hide-xs', width: 375, display: 'none' },
  { id: 'hide-xs', width: 576, display: 'none' },
  { id: 'hide-xs', width: 768, display: 'block' },
  { id: 'hide-md-up', width: 768, display: 'block' },
  { id: 'hide-md-up', width: 992, display: 'block' },
  { id: 'hide-md-up', width: 993, display: 'none' },
  { id: 'hide-md-up', width: 1280, display: 'none' },
];
for (const { id, width, display } of hideCases) {
  test(`#${id} is display: ${display} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator(`#${id}`)).toHaveCSS('display', display);
  });
}

test('data-hide="print" is block on screen and none in print', async ({ page }) => {
  await expect(page.locator('#hide-print')).toHaveCSS('display', 'block');
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#hide-print')).toHaveCSS('display', 'none');
});

test('data-hide="xs" still hides after a page rule display: block', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await injectStyle(page, '#hide-xs { display: block; }');
  await expect(page.locator('#hide-xs')).toHaveCSS('display', 'none');
});

// The shell header: padding of its 1.x inner row (padding-y-12, padding-x-24, padding-x-16-xs).
const headerCases = [
  { width: 375, padding: '12px 16px' },
  { width: 576, padding: '12px 16px' },
  { width: 577, padding: '12px 24px' },
  { width: 768, padding: '12px 24px' },
  { width: 1280, padding: '12px 24px' },
];
for (const { width, padding } of headerCases) {
  test(`the shell header has padding ${padding} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const header = page.locator('.shell > header');
    await expect(header).toHaveCSS('padding', padding);
    await expect(header).toHaveCSS('column-gap', '12px');
    await expect(header).toHaveCSS('row-gap', '12px');
    await expect(header).toHaveCSS('position', 'sticky');
    await expect(header).toHaveCSS('top', '0px');
    await expect(header).toHaveCSS('z-index', '2');
    await expect(header).toHaveCSS('height', '65px');
  });
}

test('the shell header stays at the top of the viewport after a scroll', async ({ page }) => {
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600);
  await expect(page.locator('.shell > header')).toHaveCSS('position', 'sticky');
  expect((await page.locator('.shell > header').boundingBox()).y).toBe(0);
});

for (const [name, title] of [
  ['compact', 'Invoices'],
  ['wrapped', 'Invoices and recurring payments for each team in the department and all of its current and former customers and their outstanding service requests'],
]) {
  test(`a keyboard jump keeps its target visible with a ${name} shell header`, async ({ page, browserName }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.evaluate((text) => {
      const header = document.querySelector('.shell > header');
      header.innerHTML = '<span></span><a href="#retry">Jump to retry</a>';
      header.firstElementChild.textContent = text;
      document.querySelector('.shell > main').innerHTML = `
        <h1>Invoices</h1>
        ${'<p>Earlier invoice</p>'.repeat(45)}
        <button type="button" id="retry">Retry</button>
        ${'<p>Later invoice</p>'.repeat(45)}`;
    }, title);

    await expect(page.locator('.shell > header')).toHaveCSS('padding', '12px 16px');
    await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
    await expect(page.getByRole('link', { name: 'Jump to retry' })).toBeFocused();
    await page.keyboard.press('Enter');

    const target = page.getByRole('button', { name: 'Retry' });
    await expect(target).toBeFocused();
    await expect.poll(() => target.evaluate((button) => {
      const box = button.getBoundingClientRect();
      return button.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
    })).toBe(true);
  });
}

// main: padding-y-32 padding-y-20-xs of the 1.x page container.
const mainCases = [
  { width: 375, padding: '20px' },
  { width: 576, padding: '20px' },
  { width: 577, padding: '32px' },
  { width: 768, padding: '32px' },
  { width: 1280, padding: '32px' },
];
for (const { width, padding } of mainCases) {
  test(`main has block padding ${padding} at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('.shell > main')).toHaveCSS('padding-top', padding);
    await expect(page.locator('.shell > main')).toHaveCSS('padding-bottom', padding);
  });
}

// A skip link: hidden until it has the focus, then above the sticky header.
// Bundled WebKit does not move the focus to a link on Tab, as Safari. Alt+Tab does.
test('a visually-hidden link shows on focus and leads to the content below the header', async ({ page, browserName }) => {
  await page.evaluate(() => {
    document.querySelector('.shell > main').id = 'content';
    document.body.insertAdjacentHTML('afterbegin', '<a class="visually-hidden" href="#content" data-variant="secondary">Skip to content</a>');
  });
  const link = page.getByRole('link', { name: 'Skip to content' });
  const header = page.locator('.shell > header');
  const start = await header.boundingBox();
  expect(await link.boundingBox()).toMatchObject({ width: 1, height: 1 });

  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  await expect(link).toBeFocused();
  const box = await link.boundingBox();
  expect(box).toMatchObject({ x: 8, y: 8, height: 40 });
  expect(box.width).toBeGreaterThan(100);
  expect(await header.boundingBox()).toEqual(start);
  expect(await link.evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect();
    return document.elementFromPoint(x + width / 2, y + height / 2) === el;
  })).toBe(true);

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#content$/);
  const { y, height } = await header.boundingBox();
  expect((await page.locator('.shell > main > *').first().boundingBox()).y).toBeGreaterThanOrEqual(y + height);
});

test('the shell is a grid with a 100vh minimum height', async ({ page }) => {
  const shell = page.locator('div.shell');
  await expect(shell).toHaveCSS('display', 'grid');
  await expect(shell).toHaveCSS('min-height', '900px');
});

test('main.center is 1320px wide at most with 24px inline padding', async ({ page }) => {
  await expect(page.locator('.shell > main')).toHaveCSS('max-width', '1320px');
  await expect(page.locator('.shell > main')).toHaveCSS('padding-left', '24px');
  await expect(page.locator('.shell > main')).toHaveCSS('padding-right', '24px');
});

test('center with data-width="narrow" is 960px wide at most', async ({ page }) => {
  await expect(page.locator('#narrow')).toHaveCSS('max-width', '960px');
});

// grid: two columns when the row has room for two 24rem columns. At 1280px the
// 1232px row has room for three, and auto-fit collapses the empty third track to 0px.
test('two panels in a grid share a top edge at 1280px', async ({ page }) => {
  await expect(page.locator('#panel-grid')).toHaveCSS('grid-template-columns', '612px 612px 0px');
  const a = await page.locator('#panel-a').boundingBox();
  const b = await page.locator('#panel-b').boundingBox();
  expect(b.y).toBe(a.y);
  expect(a.x).toBe(24);
  expect(b.x).toBe(644);
});

test('two panels in a grid are stacked at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await expect(page.locator('#panel-grid')).toHaveCSS('grid-template-columns', '327px');
  const a = await page.locator('#panel-a').boundingBox();
  const b = await page.locator('#panel-b').boundingBox();
  expect(a.x).toBe(24);
  expect(b.x).toBe(24);
});

// data-variant="aligned" on a grid: the parts of the cards in one row line up.
test.describe('aligned cards', () => {
  const foot = '<footer class="cluster"><button type="button">Choose</button></footer>';
  const card = (title, ...parts) => `<article class="card">${[`<h3>${title}</h3>`, ...parts].join('')}</article>`;
  const plans = [
    card('Solo', '<span class="badge">One</span>', '<p>One seat.</p>', '<ul role="list"><li>Invoices</li></ul>', '<p>Billed monthly</p>', foot),
    card('A team plan with a long name that wraps onto more lines', '<span class="badge">Ten</span>', '<p>Ten seats, shared clients, and a text that needs more than one line in a card.</p>', '<ul role="list"><li>Invoices</li><li>Reports</li></ul>', '<p>Billed monthly or each year</p>', foot),
    card('Firm', '<span class="badge">All</span>', '<p>Many seats.</p>', '<ul role="list"><li>Invoices</li><li>Reports</li><li>Audit log</li></ul>', '<p>Billed each year</p>', foot),
  ];
  // Put a grid of `cards` in a stack of `width`, and give the box of each card, each part and the text below.
  const layOut = (page, cards, { width = 800, attributes = 'data-variant="aligned"' } = {}) =>
    page.evaluate(({ cards, width, attributes }) => {
      document.querySelector('#probe')?.remove();
      document.querySelector('main').insertAdjacentHTML('afterbegin', `
        <div id="probe" class="stack" style="inline-size: ${width}px">
          <div class="grid" ${attributes} style="--grid-min: 14rem; --gap: 20px">${cards.join('')}</div>
          <p>Below</p>
        </div>`);
      const box = (el) => {
        const { top, bottom, width } = el.getBoundingClientRect();
        return { top, bottom, width };
      };
      const [grid, below] = document.querySelector('#probe').children;
      return { cards: [...grid.children].map((el) => ({ ...box(el), parts: [...el.children].map(box) })), below: box(below) };
    }, { cards, width, attributes });
  const spread = (values) => Math.max(...values) - Math.min(...values);
  // How far two parts of one card cover each other.
  const overlap = ({ cards }) =>
    Math.max(...cards.flatMap(({ parts }) => parts.slice(1).map((part, i) => parts[i].bottom - part.top)));

  test('each part starts at the same height in all cards of a row', async ({ page }) => {
    const { cards, below } = await layOut(page, plans);
    expect(spread(cards.map(({ top }) => top))).toBeLessThan(1);
    for (const part of [0, 1, 2, 3, 4, 5]) {
      expect(spread(cards.map(({ parts }) => parts[part].top)), `part ${part + 1}`).toBeLessThan(1);
    }
    expect(overlap({ cards })).toBeLessThan(1);
    expect(below.top - cards[0].bottom).toBeCloseTo(16, 0);
  });

  test('in one column the cards look the same as in a plain grid', async ({ page }) => {
    const mixed = [...plans, card('Trial', foot), plans[0].replace('"card"', '"card stack"')];
    const plain = await layOut(page, mixed, { width: 300, attributes: '' });
    const aligned = await layOut(page, mixed, { width: 300 });
    // Each card on its own: the space below it, its size, and each part from its top.
    const shape = ({ cards, below }) => cards.map(({ top, bottom, width, parts }, i) => ({
      space: (cards[i + 1] ?? below).top - bottom,
      sizes: [width, bottom - top, ...parts.flatMap((part) => [part.top - top, part.bottom - top, part.width])],
    }));
    const expected = shape(plain);
    shape(aligned).forEach(({ space, sizes }, i) => {
      expect(space).toBeCloseTo(expected[i].space, 1);
      // A plain card gives an inline badge a text line that is up to 1px taller.
      expect(Math.max(...sizes.map((size, j) => Math.abs(size - expected[i].sizes[j])))).toBeLessThanOrEqual(1);
    });
  });

  test('a card with fewer parts keeps its footer on the last row', async ({ page }) => {
    const { cards } = await layOut(page, [plans[1], card('Trial', '<p>Free for 14 days.</p>', foot)]);
    expect(spread(cards.map(({ parts }) => parts.at(-1).top))).toBeLessThan(1);
    expect(spread(cards.map(({ bottom }) => bottom))).toBeLessThan(1);
  });

  test('parts do not overlap when a card has more than six', async ({ page }) => {
    const seven = card('Seven', ...Array.from({ length: 5 }, (_, i) => `<p>Line ${i}</p>`), foot);
    const cards = [seven, plans[0], plans[1].replace('"card"', '"card stack"'), seven.replace('"card"', '"card grid"')];
    const aligned = await layOut(page, cards);
    expect(overlap(aligned)).toBeLessThan(1);
    expect(aligned).toEqual(await layOut(page, cards, { attributes: '' }));
  });

  test('a table cell makes room for the actions of aligned cards on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.evaluate(() => {
      document.body.innerHTML = `
        <main class="center"><section class="card"><div role="region" aria-label="Plans" tabindex="0"><table><tbody><tr><td>Seats</td><td>
          <div class="grid" data-variant="aligned" style="--grid-min: 14rem">
            <article class="card"><h3>Solo</h3><footer><a href="#solo" data-variant="primary">Choose Solo</a></footer></article>
            <article class="card"><h3>Team</h3><footer><a href="#team" data-variant="primary">Choose Team</a></footer></article>
          </div>
        </td></tr></tbody></table></div></section></main>`;
    });
    for (const name of ['Solo', 'Team']) {
      const card = await page.getByRole('article').filter({ hasText: name }).boundingBox();
      const action = await page.getByRole('link', { name }).boundingBox();
      expect(action.x + action.width).toBeLessThanOrEqual(card.x + card.width);
    }
  });

  test('an aligned grid without a visible card takes no space', async ({ page }) => {
    for (const cards of [[], ['<article class="card" hidden><h3>Solo</h3></article>']]) {
      const { below } = await layOut(page, cards);
      expect(below.top).toBe((await layOut(page, cards, { attributes: '' })).below.top);
    }
  });
});
