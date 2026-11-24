const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [n, o] of [['desk', { viewport: { width: 1440, height: 900 } }], ['phone', devices['iPhone 13']]]) {
    const c = await b.newContext(o); const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8123/about.html?lang=en', { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    const stats = p.locator('section', { has: p.locator('text=15+ years of science') }); await stats.scrollIntoViewIfNeeded();
    await stats.screenshot({ path: `/home/claude/work/shots/a-stats-${n}.png` });
    const team = p.locator('section', { has: p.locator('text=WHO WE ARE') }).first();
    await team.screenshot({ path: `/home/claude/work/shots/a-team-${n}.png` });
    await p.goto('http://localhost:8123/research.html?lang=en', { waitUntil: 'networkidle' });
    const f = p.locator('figure').last(); await f.scrollIntoViewIfNeeded(); await f.screenshot({ path: `/home/claude/work/shots/r-fig-${n}.png` });
    console.log(n, await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).length), await p.evaluate(() => document.documentElement.scrollWidth));
    await c.close();
  }
  console.log(errs); await b.close();
})();
