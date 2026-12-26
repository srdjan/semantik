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
    const overflows = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node; (node = walker.nextNode()); ) {
      if (!node.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0);
      if (!rects.length || getComputedStyle(node.parentElement).visibility === 'hidden') continue;
      for (let e = node.parentElement; e && e !== document.body; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (clips(s)) break;
        if (s.display !== 'inline' && s.display !== 'contents') {
          const b = e.getBoundingClientRect();
          const x = Math.max(0, ...rects.map((r) => Math.max(b.left - r.left, r.right - b.right)));
          if (b.width > 1 && b.height > 1 && x > 1) {
            overflows.push(`"${node.textContent.trim().slice(0, 24)}" out of ${path(e)}`);
            break;
          }
        }
        if (s.position === 'absolute' || s.position === 'fixed') break;
      }
    }
    const se = document.scrollingElement;
    return { overflows, sideways: se.scrollWidth - se.clientWidth };
  });
