const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [name, ctxOpt] of [['desk', { viewport: { width: 1440, height: 900 } }], ['phone', devices['iPhone 13']]]) {
    const c = await b.newContext(ctxOpt); const p = await c.newPage();
    p.on('pageerror', (e) => errs.push(name + ': ' + e.message));
    await p.goto('http://localhost:8123/about.html?lang=en', { waitUntil: 'networkidle' });
    for (const [sel, f] of [['text=What we stand for', 'values'], ['text=WHO WE ARE', 'people']]) {
      const sec = p.locator('section', { has: p.locator(sel) }).first();
      await sec.scrollIntoViewIfNeeded(); await p.waitForTimeout(400);
      await sec.screenshot({ path: `/home/claude/work/${name}-${f}.png` });
    }
    const info = await p.evaluate(() => ({ faq: document.querySelectorAll('[id^=faq-q]').length, sw: document.documentElement.scrollWidth, w: innerWidth, broken: [...document.images].filter(i => i.complete && !i.naturalWidth).map(i => i.src) }));
    await p.goto('http://localhost:8123/index.html?lang=nl', { waitUntil: 'networkidle' });
    const q = p.locator('#questions'); await q.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
    await p.click('#faq-q1'); await p.waitForTimeout(600);
    await q.screenshot({ path: `/home/claude/work/${name}-faq-nl.png` });
    const info2 = await p.evaluate(() => ({ faq: document.querySelectorAll('[id^=faq-q]').length, open: document.getElementById('faq-q1').getAttribute('aria-expanded'), sw: document.documentElement.scrollWidth }));
    console.log(name, JSON.stringify(info), JSON.stringify(info2));
    await c.close();
  }
  console.log('errors', errs); await b.close();
})();
