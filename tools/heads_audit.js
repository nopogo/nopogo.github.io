// usage: node heads_audit.js http://localhost:8123 [lang] -> every h1/h2/h3 big headline: rendered line count at many widths.
// Rule: a headline written as two lines (with <br>) must render as exactly 2 lines; any other headline as 1 or 2.
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2], lang = process.argv[3] || 'en';
  const pages = (process.argv[5] || 'index,about,research,contact,privacy,terms,thanks,404').split(',');
  const widths = (process.argv[4] || '320,360,390,430,600,768,900,1024,1100,1280,1366,1440,1600,1920').split(',').map(Number);
  const b = await chromium.launch(); const bad = {};
  for (const w of widths) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    for (const pg of pages) {
      await p.goto(base + '/' + pg + '.html?lang=' + lang, { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts && document.fonts.ready);
      const r = await p.evaluate(() => [...document.querySelectorAll('h1,h2,h3')].filter((h) => parseFloat(getComputedStyle(h).fontSize) >= 30).map((h) => {
        const lh = parseFloat(getComputedStyle(h).lineHeight) || parseFloat(getComputedStyle(h).fontSize) * 1.1;
        const rg = document.createRange(); rg.selectNodeContents(h); const rects = [...rg.getClientRects()];
        const tops = [...new Set(rects.filter((x) => x.width > 1).map((x) => Math.round(x.top / (lh * 0.5))))];
        // count distinct line positions: walk every text node's character boxes
        const fs = parseFloat(getComputedStyle(h).fontSize); const ys = [];
        const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n;
        while ((n = tw.nextNode())) { for (let i = 0; i < n.length; i++) { if (!n.data[i].trim()) continue; const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1); const b = r.getBoundingClientRect(); if (b.width && !ys.some((y) => Math.abs(y - b.top) < fs * 0.4)) ys.push(b.top); } }
        const lines = ys.length;
        const segs = h.innerHTML.split(/<br\s*\/?>/i).filter((x) => x.replace(/<[^>]+>/g, '').trim()).length;
        return { t: h.textContent.trim().replace(/\s+/g, ' ').slice(0, 50), br: segs > 1 ? segs - 1 : 0, lines, fs: Math.round(parseFloat(getComputedStyle(h).fontSize)), vis: rg.getBoundingClientRect().height > 0 };
      }));
      for (const h of r) {
        if (!h.vis) continue;
        const want = h.br ? h.br + 1 : 2;
        const ok = h.br ? h.lines === want : h.lines <= 2;
        if (!ok) { const k = pg + ' | ' + h.t + ' (br ' + h.br + ')'; (bad[k] = bad[k] || []).push(w + 'px:' + h.lines + 'l@' + h.fs); }
      }
    }
    await p.close();
  }
  for (const [k, v] of Object.entries(bad)) console.log(k, '->', v.join(' '));
  if (!Object.keys(bad).length) console.log('all headlines within 1-2 lines');
  await b.close();
})();
