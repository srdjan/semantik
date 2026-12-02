import { chromium, webkit, firefox } from '@playwright/test';
for (const [n, t] of [['chromium', chromium], ['firefox', firefox], ['webkit', webkit]]) {
  const b = await t.launch();
  for (const [w, h, touch] of [[375, 812, true], [1280, 900, false]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.route(/^https?:/, (r) => r.abort());
    await page.goto('file:///Users/srdjans/Code/semantic/example.html');
    await page.evaluate(() => document.fonts.ready.then(() => 0)).catch(() => {});
    await page.addStyleTag({ content: '*{transition:none!important}' });
    const m = await page.evaluate(() => {
      const hd = document.querySelector('body > div > header, header');
      const r = hd.getBoundingClientRect();
      const row = document.querySelectorAll('#invoices tbody tr')[6];
      return { hdTop: r.top, hdBottom: r.bottom, hdPos: getComputedStyle(hd).position, rowTop: row.getBoundingClientRect().top, scrollEl: document.scrollingElement.scrollHeight, bodyOverflow: getComputedStyle(document.body).overflowY };
    });
    console.log(n, w, JSON.stringify(m));
    await ctx.close();
  }
  await b.close();
}
