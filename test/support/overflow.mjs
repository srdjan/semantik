// Text out of an ancestor box, and the sideways scroll of the page.
export const findOverflow = (page) =>
  page.evaluate(() => {
    const name = (el) =>
      `${el.localName}${el.id ? `#${el.id}` : ''}${[...el.classList]
        .slice(0, 2)
        .map((c) => `.${c}`)
        .join('')}`;
    const path = (el) => {
      const parts = [];
      for (let e = el; e && e !== document.body && parts.length < 3; e = e.parentElement) parts.unshift(name(e));
      return parts.join(' > ');
    };
    const clips = (s) => s.overflowX !== 'visible' || s.clipPath !== 'none' || s.clip !== 'auto';
    const maxOver = (list, b) => Math.max(0, ...list.map((r) => Math.max(b.left - r.left, r.right - b.right)));
    const overflows = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode()); ) {
      if (!node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0);
      if (!rects.length || getComputedStyle(node.parentElement).visibility === 'hidden') continue;
      let inkRects = null;
      for (let e = node.parentElement; e && e !== document.body; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (clips(s)) break;
        if (s.display !== 'inline' && s.display !== 'contents') {
          const b = e.getBoundingClientRect();
          if (b.width > 1 && b.height > 1 && maxOver(rects, b) > 1) {
            // Under white-space: pre-wrap, a trailing space at a wrap point hangs
            // past the line box per CSS Text 3 without moving any glyph outside.
            if (!inkRects) {
              inkRects = [];
              for (const m of node.textContent.matchAll(/\S+/g)) {
                range.setStart(node, m.index);
                range.setEnd(node, m.index + m[0].length);
                for (const r of range.getClientRects()) if (r.width > 0) inkRects.push(r);
              }
            }
            if (maxOver(inkRects, b) > 1) {
              overflows.push(`"${node.textContent.trim().slice(0, 24)}" out of ${path(e)}`);
              break;
            }
          }
        }
        if (s.position === 'absolute' || s.position === 'fixed') break;
      }
    }
    const se = document.scrollingElement;
    return { overflows, sideways: se.scrollWidth - se.clientWidth };
  });

const address = 'maximiliane.oberhauser@architekturbuero.example';
export const stackedRow = (cells) => `<div role="region" aria-label="Contacts" tabindex="0"><table role="table" data-stack>
  <tbody role="rowgroup"><tr role="row">${cells}</tr></tbody></table></div>`;
// Text that is longer than a phone screen, in each part that can hold it.
export const longTexts = {
  'a box in a cluster': `<div class="cluster"><div>${address}</div><p>Beside</p></div>`,
  'a link in a cluster': `<div class="cluster"><a href="#">${address}</a><p>Beside</p></div>`,
  'a callout': `<div class="callout" data-tone="info">${address}</div>`,
  'a link in a callout': `<div class="callout" data-tone="info"><a href="#">${address}</a> <button type="button">Copy</button></div>`,
  'the top line of a stacked row': stackedRow(`<td role="cell">${address}</td><td role="cell" data-label="Role">Owner</td>`),
  'a labelled cell of a stacked row': stackedRow(`<td role="cell">Ada</td><td role="cell" data-label="Address">${address}</td>`),
  'an amount with a long label': stackedRow('<td role="cell" data-label="Amount of the last reminder"><data value="1980">$1,980.00</data></td>'),
};
