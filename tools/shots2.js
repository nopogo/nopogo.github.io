const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [name, o] of [['desk', { viewport: { width: 1440, height: 900 } }], ['phone', devices['iPhone 13']]]) {
    const c = await b.newContext(o); const p = await c.newPage();
    await p.goto('http://localhost:8123/index.html?lang=en', { waitUntil: 'networkidle' });
    await p.click('button[role=tab]:has-text("The Disagreement")'); await p.waitForTimeout(2800);
    await p.locator('[aria-label="Moments that matter"]').screenshot({ path: `/home/claude/work/shots/hero-${name}.png` });
    const nav = p.locator('nav[aria-label="More about BRAVR"]'); await nav.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    await nav.screenshot({ path: `/home/claude/work/shots/links-${name}.png` });
    console.log(name, await p.locator('button[role=tab]').count(), 'tabs', await p.evaluate(() => document.documentElement.scrollWidth));
    await c.close();
  }
  await b.close();
})();
