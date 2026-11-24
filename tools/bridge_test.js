// usage: node bridge_test.js http://localhost:8123 -> scrolls the landing page at several speeds and reports how visible the
// "Do you ever feel..." lines are while they are on screen, before the "Chaos is inevitable" heading reaches mid-screen
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2]; const b = await chromium.launch();
  for (const [w, h, dev] of [[1440, 900, 'desktop'], [390, 844, 'phone']]) {
    for (const pxPerSec of [1500, 4000, 8000]) {
      const p = await b.newPage({ viewport: { width: w, height: h } });
      await p.goto(base + '/index.html', { waitUntil: 'networkidle' });
      await p.waitForTimeout(400);
      const res = await p.evaluate(async (speed) => {
        const br = document.querySelector('.tx-bridge'); const l0 = br.querySelector('p'), l1 = br.querySelectorAll('p')[1];
        const prob = br.nextElementSibling; const out = { maxBoth: 0, firstFullAtY: null };
        const step = speed / 60; let y = 0; const end = prob.getBoundingClientRect().top + scrollY;
        while (y < end) {
          y += step; window.scrollTo({ top: y, behavior: 'instant' }); await new Promise((r) => requestAnimationFrame(() => r()));
          const r1 = l1.getBoundingClientRect(); const onScreen = r1.bottom > 0 && r1.top < innerHeight;
          const o = Math.min(parseFloat(getComputedStyle(l0).opacity) / 0.45, parseFloat(getComputedStyle(l1).opacity));
          if (onScreen) { out.maxBoth = Math.max(out.maxBoth, o); if (o > 0.95 && out.firstFullAtY === null) out.firstFullAtY = Math.round(r1.top / innerHeight * 100) + '% down the screen'; }
        }
        return out;
      }, pxPerSec);
      console.log(dev, pxPerSec + 'px/s', '| peak visibility while on screen:', res.maxBoth.toFixed(2), '| fully shown when line 2 was', res.firstFullAtY || 'never');
      await p.close();
    }
  }
  await b.close();
})();
