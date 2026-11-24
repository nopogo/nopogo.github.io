const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [n, o] of [['desk', { viewport: { width: 1440, height: 900 } }], ['phone', devices['iPhone 13']]]) {
    const c = await b.newContext(o); const p = await c.newPage(); p.on('pageerror', e => errs.push(n + ': ' + e.message));
    let posted = null;
    await p.route('**/script.google.com/**', (r) => { if (r.request().method() === 'POST') { posted = r.request().postData(); return r.fulfill({ status: 200, body: 'ok' }); } return r.fulfill({ status: 200, contentType: 'application/json', body: '{"taken":[]}' }); });
    await p.goto('http://localhost:8123/index.html?lang=en', { waitUntil: 'networkidle' });
    // bridge: scroll so it is centred, wait, capture
    const br = p.locator('section.tx-bridge'); await br.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(1600);
    await p.screenshot({ path: `/home/claude/work/shots/bridge-${n}.png` });
    const brH = await br.evaluate((e) => Math.round(e.getBoundingClientRect().height));
    // cards: closed then open
    const grp = p.locator('[role=radiogroup][aria-label="Session length"]'); await grp.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(800);
    const closed = await grp.innerText();
    await p.click('button[aria-controls="offer-detail"]'); await p.waitForTimeout(500);
    const open = await grp.innerText();
    const step = p.locator('.bk-step').first(); await step.screenshot({ path: `/home/claude/work/shots/cards-open-${n}.png` });
    await p.click('button[aria-controls="offer-detail"]'); await p.waitForTimeout(400);
    const closedAgain = await grp.innerText();
    console.log(n, 'bridge height', brH, '\n closed:', closed.replace(/\s+/g, ' '), '\n open:', open.replace(/\s+/g, ' '), '\n reverted:', closed === closedAgain);
    // checkout with code request
    await p.click('[role=radiogroup][aria-label="Session length"] button >> nth=0');
    await p.locator('button:has-text("Open")').first().click(); await p.waitForTimeout(300);
    await p.fill('input[autocomplete=name]', 'Test'); await p.fill('input[type=email]', 't@example.com');
    const sel = p.locator('form select'); await sel.nth(0).selectOption('1990'); await sel.nth(1).selectOption('woman');
    await p.check('label:has-text("No code? Send me one") input');
    const note1 = await p.locator('form p[aria-live=polite]').innerText();
    await p.fill('label:has-text("Discount code") input', 'abc'); await p.locator('label:has-text("Discount code") input').blur(); await p.waitForTimeout(200);
    const note2 = await p.locator('form p[aria-live=polite]').innerText();
    const sum = (await p.locator('aside[aria-label="Booking summary"]').innerText()).replace(/\s+/g, ' ');
    const boxes = p.locator('form input[type=checkbox]'); for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check();
    await p.click('form button:has-text("No")'); await p.click('form button[type=submit]'); await p.waitForTimeout(1200);
    const P = posted ? JSON.parse(posted) : {};
    console.log(' notes:', note1, '|', note2, '\n summary:', sum.slice(0, 200), '\n sent:', JSON.stringify({ discountCode: P.discountCode, requestCode: P.requestCode, codeType: P.codeType, price: P.price, deposit: P.deposit, due: P.dueAtFirstSession }));
    await c.close();
  }
  console.log('errors', errs); await b.close();
})();
