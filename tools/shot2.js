const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [name, o] of [['desk', { viewport: { width: 1440, height: 900 } }], ['phone', devices['iPhone 13']]]) {
    const c = await b.newContext(o); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8123/about.html?lang=en', { waitUntil: 'networkidle' });
    const f = p.locator('figure.st-wide'); await f.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
    await f.screenshot({ path: `/home/claude/work/${name}-story.png` });
    console.log(name, await p.evaluate(() => [[...document.images].filter(i => !i.naturalWidth).length, document.documentElement.scrollWidth]));
  }
  console.log(errs); await b.close();
})();
