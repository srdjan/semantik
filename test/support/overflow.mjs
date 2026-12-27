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
