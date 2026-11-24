const { chromium, devices } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [name, o] of [['desk', { viewport: { width: 1440, height: 900 } }], ['phone', devices['iPhone 13']]]) {
    const c = await b.newContext(o); const p = await c.newPage();
    let posted = null;
    await p.route('**/script.google.com/**', (r) => { if (r.request().method() === 'POST') { posted = r.request().postData(); return r.fulfill({ status: 200, body: 'ok' }); } return r.fulfill({ status: 200, contentType: 'application/json', body: '{"taken":[]}' }); });
    p.on('pageerror', e => errs.push(name + ': ' + e.message));
    await p.goto('http://localhost:8123/index.html?lang=en', { waitUntil: 'networkidle' });
    const cards = await p.$$eval('[role=radiogroup][aria-label="Session length"] button', bs => bs.map(x => x.innerText.replace(/\s+/g, ' ')));
    console.log(name, 'cards:', cards);
    await p.click('[role=radiogroup][aria-label="Session length"] button >> nth=1');
    const cell = p.locator('button:has-text("Open")').first(); await cell.scrollIntoViewIfNeeded(); await cell.click();
    await p.waitForTimeout(300);
    const form = p.locator('form'); await form.scrollIntoViewIfNeeded();
    await p.fill('input[autocomplete=name]', 'Test Person'); await p.fill('input[type=email]', 'test@example.com');
    const sel = p.locator('form select'); console.log('selects', await sel.count(), 'year options', await sel.nth(0).locator('option').count());
    await sel.nth(0).selectOption('1985'); await sel.nth(1).selectOption('non-binary');
    await p.fill('input[placeholder^="A friend"]', 'Instagram');
    const summary = async () => (await p.locator('aside[aria-label="Booking summary"]').innerText()).replace(/\s+/g, ' ').replace(/.*Pilot price/, 'Pilot price').replace(/Change.*/, '');
    console.log('no code :', await summary());
    await p.locator('form input[type=text]').filter({ has: p.locator('xpath=.') }).nth(0);
    const member = p.locator('label:has-text("Discount code") input'); await member.fill('TEAMBRAVR'); await member.blur(); await p.waitForTimeout(200);
    console.log('code    :', await summary());
    console.log('note    :', await p.locator('form p[aria-live=polite]').innerText());
    console.log('button  :', await p.locator('form button[type=submit]').innerText());
    console.log('years kept:', await sel.nth(0).inputValue(), await sel.nth(1).inputValue());
    // health + meds + consent then submit
    const boxes = p.locator('form input[type=checkbox]'); for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check();
    await p.click('form button:has-text("No")');
    if (name === 'desk') await form.screenshot({ path: '/home/claude/work/shots/form.png' });
    await p.click('form button[type=submit]'); await p.waitForTimeout(1200);
    const P = posted ? JSON.parse(posted) : null;
    console.log('sent    :', P && JSON.stringify({ length: P.length, listPrice: P.listPrice, price: P.price, codeApplied: P.codeApplied, deposit: P.deposit, due: P.dueAtFirstSession, yearBorn: P.yearBorn, gender: P.gender, heardFrom: P.heardFrom }));
    console.log('confirm :', (await p.locator('[role=status]').first().innerText().catch(() => '')).split('\n').slice(0, 2).join(' | '));
    await c.close();
  }
  console.log('errors', errs); await b.close();
})();
