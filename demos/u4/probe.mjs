import { chromium } from '@playwright/test';
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto('file:///Users/srdjans/Code/semantic/example.html');
const r = page.getByRole('button', { name: 'Send a reminder for INV-0147' });
console.log(await r.count(), await r.isVisible());
console.log(await r.boundingBox());
try { await r.click({ timeout: 3000 }); console.log('click1 ok'); } catch (e) { console.log(e.message.slice(0, 600)); }
try { await r.click({ timeout: 3000 }); console.log("click2 ok"); } catch (e) { console.log(e.message.slice(0, 700)); }
await b.close();
