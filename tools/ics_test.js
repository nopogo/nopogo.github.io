// usage: node ics_test.js http://localhost:8123  -> checks the launch-event calendar button on thanks.html, with and without a configured date
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2]; const b = await chromium.launch();
  for (const withDate of [false, true]) {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    if (withDate) await p.route('**/assets/js/config.js*', async (r) => { const res = await r.fetch(); let t = await res.text(); t = t.replace('start: "",', 'start: "2027-01-09T18:00:00+01:00",'); r.fulfill({ response: res, body: t }); });
    await p.goto(base + '/index.html'); 
    const partner = await p.evaluate(() => document.body.innerText.includes('PARTNER'));
    await p.evaluate(() => localStorage.setItem('bravr-booking', JSON.stringify({ ref: 'BRV-TEST01', lines: [], firstText: 'Wed 20 Jan at 18:15', due: 340, deposit: 10, savedAt: Date.now() })));
    await p.goto(base + '/thanks.html', { waitUntil: 'networkidle' });
    const a = await p.$('a[download="bravr-launch-event.ics"]');
    const href = a ? await a.getAttribute('href') : '';
    console.log('date set:', withDate, '| partner text on index:', partner, '| button:', !!a, href ? '| ' + decodeURIComponent(href).split('\r\n').filter((l) => /DTSTART|SUMMARY|DESCRIPTION/.test(l)).join(' / ') : '');
    await ctx.close();
  }
  await b.close();
})();
