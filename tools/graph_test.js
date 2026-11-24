// Records the chart timeline: what the visitor sees at each moment after the chart scrolls into view.
const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [name, o] of [['desk', { viewport: { width: 1440, height: 900 } }], ['phone', devices['iPhone 13']]]) {
    const c = await b.newContext(o); const p = await c.newPage();
    p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(name + ' console: ' + m.text()); });
    await p.goto('http://localhost:8123/index.html?lang=en', { waitUntil: 'networkidle' });
    const y = await p.evaluate(() => { const box = document.querySelector('[class="float"][style*="background: #FFFFFF"]'); const r = box.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, sec: box.closest('section').getBoundingClientRect().height }; });
    console.log(name, 'chart box top', Math.round(y.top), 'height', Math.round(y.h), 'section height', Math.round(y.sec), 'viewport', p.viewportSize().height);
    await p.evaluate((t) => window.scrollTo(0, t), y.top - p.viewportSize().height * 0.25);
    const t0 = Date.now(); const log = [];
    for (const t of [300, 1300, 2000, 2700, 3300, 4300]) {
      await p.waitForTimeout(Math.max(0, t - (Date.now() - t0)));
      const st = await p.evaluate(() => { const P = window.BRAVR_PAGE; const S = (P && (P.state || (P.comp && P.comp.state))) || {}; return { step: S.gStep, score: S.graphScore }; });
      log.push(t + 'ms ' + JSON.stringify(st));
      if (name === 'desk') await p.screenshot({ path: `/home/claude/work/shots/g-${t}.png`, clip: { x: 0, y: 0, width: 1440, height: 900 } });
    }
    console.log(log.join('\n'));
    // scroll out and back: reset
    await p.evaluate(() => window.scrollBy(0, 2000)); await p.waitForTimeout(900);
    const out = await p.evaluate(() => { const P = window.BRAVR_PAGE; const S = (P && (P.state || (P.comp && P.comp.state))) || {}; return { step: S.gStep, score: S.graphScore }; });
    console.log('after scroll out', JSON.stringify(out));
    await c.close();
  }
  console.log('errors', errs); await b.close();
})();
