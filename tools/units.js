const { chromium, devices } = require('playwright');
const VP = [['1440×900', { viewport: { width: 1440, height: 900 } }], ['1366×768', { viewport: { width: 1366, height: 768 } }], ['iPhone 13', devices['iPhone 13']], ['360×640', { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]];
(async () => {
  const b = await chromium.launch();
  for (const [name, o] of VP) {
    const c = await b.newContext(o); const p = await c.newPage();
    await p.goto('http://localhost:' + (process.env.PORT || 8123) + '/index.html?lang=en', { waitUntil: 'networkidle' });
    await p.addStyleTag({ content: '*{transition:none!important;animation:none!important}' });
    // open checkout so step 3 has its real height
    await p.click('[role=radiogroup][aria-label="Session length"] button >> nth=1'); await p.locator('button:has-text("Open")').first().click(); await p.waitForTimeout(300);
    const r = await p.evaluate(() => {
      const vh = innerHeight; const H = (el) => el ? Math.round(el.getBoundingClientRect().height) : null;
      const span = (a, b) => (a && b) ? Math.round(b.getBoundingClientRect().bottom - a.getBoundingClientRect().top) : null;
      const secs = [...document.querySelectorAll('.pg > section')];
      const hero = secs[0], prob = secs[1], hiw = secs[2], data = secs[3], quote = secs[4], book = secs[5], chk = secs[6], faq = secs[7];
      const out = {};
      out['Hero: text + carousel'] = span(hero.querySelector('h1'), hero.querySelector('[aria-label="Moments that matter"]'));
      out['Hero: carousel'] = H(hero.querySelector('[aria-label="Moments that matter"]'));
      out['Problem: heading → loop bottom'] = span(prob.querySelector('h2'), prob.querySelector('.ploop'));
      out['Problem: loop → question'] = span(prob.querySelector('.ploop'), [...prob.querySelectorAll('p')].pop());
      out['How it works: heading → last step'] = span(hiw.querySelector('h2'), [...hiw.querySelectorAll('h3')].pop());
      out['How it works: stage'] = H(hiw.querySelector('.hiw-stage'));
      out['Data: heading → callout'] = span(data.querySelector('h2'), [...data.querySelectorAll('figure p')].pop());
      out['Quote: 3 lines'] = H(quote.querySelector('[ref], div > div'));
      const ql = quote.querySelectorAll('.qline'); out['Quote: lines → question'] = ql.length ? span(ql[0], [...quote.querySelectorAll('p')].find((x) => /Which do you/.test(x.innerText))) : null;
      out['Quote: photo + quotes block'] = span(quote.querySelector('figure'), quote.querySelector('[aria-label="Quotes"]'));
      const steps = book.querySelectorAll('.bk-step');
      out['Booking: heading → intro'] = span(book.querySelector('h2'), book.querySelector('.bk-head p:last-of-type'));
      steps.forEach((s, i) => { out['Booking step ' + (i + 1)] = H(s); });
      out['Checkout step (form + summary)'] = H(chk.querySelector('form') && chk.querySelector('form').parentElement);
      out['Checkout: heading → form top'] = chk.querySelector('h3') && chk.querySelector('form') ? Math.round(chk.querySelector('form').getBoundingClientRect().top - chk.querySelector('h3').getBoundingClientRect().top) : null;
      out['Page links'] = H(document.querySelector('nav[aria-label="More about BRAVR"]'));
      out['FAQ'] = H(faq);
      return { vh, out };
    });
    console.log('\n== ' + name + ' (viewport ' + r.vh + ')');
    for (const [k, v] of Object.entries(r.out)) console.log(`${k.padEnd(36)} ${String(v).padStart(5)}  ${v > r.vh ? 'TOO TALL (' + (v / r.vh).toFixed(2) + ' screens)' : ''}`);
    await c.close();
  }
  await b.close();
})();
