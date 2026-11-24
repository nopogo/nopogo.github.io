const { chromium, devices } = require('playwright');
const VP = [['1440×900', { viewport: { width: 1440, height: 900 } }], ['1366×768', { viewport: { width: 1366, height: 768 } }], ['iPhone 13 (390×664)', devices['iPhone 13']], ['Small Android (360×640)', { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]];
(async () => {
  const b = await chromium.launch();
  for (const [name, o] of VP) {
    const c = await b.newContext(o); const p = await c.newPage();
    await p.goto('http://localhost:8123/index.html?lang=en', { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '*{transition:none!important;animation:none!important} [style*="opacity: 0"]{opacity:1!important}' });
    await p.waitForTimeout(300);
    const rows = await p.evaluate(() => {
      const vh = innerHeight;
      return [...document.querySelectorAll('.pg > section, .pg > header, .pg > footer')].map((s) => {
        const r = s.getBoundingClientRect(); const cs = getComputedStyle(s);
        const h = s.querySelector('h1,h2'); const title = (h ? h.innerText : s.className).replace(/\s+/g, ' ').slice(0, 38);
        // content box: from first to last visible child element
        const kids = [...s.querySelectorAll('*')].filter((e) => { const rr = e.getBoundingClientRect(); return rr.height > 0 && rr.width > 0 && getComputedStyle(e).visibility !== 'hidden'; });
        let top = Infinity, bot = -Infinity; kids.forEach((e) => { const rr = e.getBoundingClientRect(); if (rr.bottom - rr.top > 2000) return; top = Math.min(top, rr.top); bot = Math.max(bot, rr.bottom); });
        return { title, h: Math.round(r.height), content: Math.round(bot - top), pt: cs.paddingTop, pb: cs.paddingBottom, ratio: (r.height / vh).toFixed(2), cratio: ((bot - top) / vh).toFixed(2) };
      });
    });
    console.log('\n== ' + name + ' (viewport ' + p.viewportSize().height + ')');
    rows.forEach((r) => console.log(`${r.title.padEnd(40)} section ${String(r.h).padStart(5)} (${r.ratio} vh)  content ${String(r.content).padStart(5)} (${r.cratio} vh)  pad ${r.pt}/${r.pb}`));
    await c.close();
  }
  await b.close();
})();
