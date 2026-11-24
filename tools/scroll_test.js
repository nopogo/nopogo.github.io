// Scrolls through the chart section the way different visitors do and records how far the chart animation gets.
const { chromium, devices } = require('playwright');
const profiles = [
  { name: 'Skimmer (flicks, ~1500 px/s)', speed: 1500 },
  { name: 'Scanner (steady, ~600 px/s)', speed: 600 },
  { name: 'Reader (one screen, 3 s pause)', pageStep: 0.8, pause: 3000, speed: 1200 },
  { name: 'Engaged (one screen, 6 s pause)', pageStep: 0.8, pause: 6000, speed: 1200 },
];
(async () => {
  const b = await chromium.launch();
  for (const [dev, o] of [['Desktop 1440×900', { viewport: { width: 1440, height: 900 } }], ['iPhone 13', devices['iPhone 13']]]) {
    console.log('\n== ' + dev);
    for (const pr of profiles) {
      const c = await b.newContext(o); const p = await c.newPage();
      await p.goto('http://localhost:8123/index.html?lang=en', { waitUntil: 'networkidle' });
      await p.addStyleTag({ content: 'html{scroll-behavior:auto!important}' });
      const info = await p.evaluate(() => { const box = document.querySelector('[class="float"][style*="background: #FFFFFF"]'); const sec = box.closest('section'); const r = sec.getBoundingClientRect(); return { secTop: r.top + scrollY, secH: r.height }; });
      const vh = p.viewportSize().height;
      // start one screen above the section, end when the section has left the screen
      let y = info.secTop - vh; await p.evaluate((t) => window.scrollTo(0, t), y);
      await p.waitForTimeout(300);
      const end = info.secTop + info.secH + 50;
      await p.evaluate(() => { window.__g = { maxStep: 0, t0: null, tFull: null, tOut: null }; const P = window.BRAVR_PAGE; window.__poll = setInterval(() => { const S = (P && P.state) || {}; const g = window.__g; const st = S.gStep || 0; if (st > 0 && g.t0 == null) g.t0 = performance.now(); if (st > g.maxStep) g.maxStep = st; if (st === 5 && g.tFull == null) g.tFull = performance.now(); if (g.t0 != null && st === 0 && g.tOut == null) g.tOut = performance.now(); }, 50); });
      const tick = 50; const t0 = Date.now();
      while (y < end) {
        if (pr.pageStep) {
          const target = Math.min(end, y + vh * pr.pageStep);
          while (y < target) { y = Math.min(target, y + pr.speed * tick / 1000); await p.evaluate((t) => window.scrollTo(0, t), y); await p.waitForTimeout(tick); }
          await p.waitForTimeout(pr.pause);
        } else { y += pr.speed * tick / 1000; await p.evaluate((t) => window.scrollTo(0, t), y); await p.waitForTimeout(tick); }
      }
      await p.waitForTimeout(400);
      const g = await p.evaluate(() => window.__g);
      const watched = g.t0 != null ? ((g.tOut || performance.now()) - g.t0) / 1000 : 0;
      const labels = ['not started', 'bar rising / count to 65%', 'callout in', 'red line gone', 'only black line', 'marks in (complete)'];
      console.log(`${pr.name.padEnd(34)} section ${ (info.secH / vh).toFixed(1)} screens | chart on screen ${watched.toFixed(1)} s | reached: ${labels[g.maxStep]}`);
      await c.close();
    }
  }
  await b.close();
})();
