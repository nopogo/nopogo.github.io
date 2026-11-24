// usage: node terms_test.js http://localhost:8123 -> terms page renders the address, page source doesn't contain it, NL works
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2]; const b = await chromium.launch(); const p = await b.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  for (const pg of ['terms.html', 'privacy.html', 'terms.html?lang=nl']) {
    await p.goto(base + '/' + pg, { waitUntil: 'networkidle' });
    const src = await (await p.context().request.get(base + '/' + pg.split('?')[0])).text();
    const txt = await p.evaluate(() => document.body.innerText);
    const js = await (await p.context().request.get(base + '/assets/js/pages/' + pg.split('.')[0] + '.js')).text();
    console.log(pg, '| shown:', txt.includes('Burgemeester Venig Meineszlaan 40, 1063 BC Amsterdam'), '| in html:', src.includes('Meineszlaan'), '| in js:', js.includes('Meineszlaan'), '| h1:', (await p.textContent('h1')).trim());
  }
  console.log('errors', errs); await b.close();
})();
