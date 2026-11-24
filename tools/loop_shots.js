const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const page = process.argv[2] || 'index.html';
  const sizes = [[390, 844], [600, 900], [900, 700], [1024, 768], [1366, 768]];
  for (const [w, h] of sizes) {
    const c = await b.newContext({ viewport: { width: w, height: h } }); const p = await c.newPage();
    await p.goto('http://localhost:' + (process.env.PORT || 8123) + '/' + page + '?lang=en', { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '*{animation:none!important;transition:none!important}' });
    const el = p.locator('.ploop'); await el.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelectorAll('.ploop [style*="opacity"]').forEach((e) => { e.style.opacity = 1; e.style.transform = 'none'; }));
    const ov = await p.evaluate(() => { const n = [...document.querySelectorAll('.ploop-n')].map((e) => e.getBoundingClientRect()); let o = 0; for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) { const a = n[i], q = n[j]; if (a.left < q.right && q.left < a.right && a.top < q.bottom && q.top < a.bottom) o++; } const inner = [...document.querySelectorAll('.ploop-n')].map((e) => { const d = e.querySelector('div > div'); return d.scrollHeight > d.clientHeight + 2 || d.scrollWidth > d.clientWidth + 2; }).filter(Boolean).length; return { overlaps: o, overflowing: inner, w: Math.round(document.querySelector('.ploop').getBoundingClientRect().width) }; });
    console.log(w + 'x' + h, JSON.stringify(ov));
    await el.screenshot({ path: `/home/claude/work/shots/loop-${w}.png` });
    await c.close();
  }
  await b.close();
})();
