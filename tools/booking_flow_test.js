// usage: node booking_flow_test.js http://localhost:8123 -> launch-event booking flow: Yes button, details, clinic choice, pay (demo mode)
const { chromium } = require('playwright');
(async () => {
  const base = process.argv[2]; const b = await chromium.launch(); const errs = [];
  for (const [choice, w, h] of [['High Performer', 1440, 900], ['Decide at the launch event', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => errs.push(e.message));
    let sent = null;
    await p.route('**/script.google.com/**', (r) => { try { sent = JSON.parse(r.request().postData() || '{}'); } catch (e) { sent = r.request().postData(); } r.fulfill({ status: 200, body: '{"ok":true}' }); });
    await p.goto(base + '/index.html', { waitUntil: 'networkidle' });
    const formBefore = await p.locator('form').count();
    await p.click('text=Yes, reserve my place'); await p.waitForTimeout(600);
    const formAfter = await p.locator('form').count();
    await p.click('button[type=submit]'); await p.waitForTimeout(300);
    const err = await p.locator('[role=alert]').first().textContent().catch(() => '');
    await p.fill('input[autocomplete=name]', 'Test Person'); await p.fill('input[type=email]', 'test@example.com');
    const sels = p.locator('form select'); await sels.nth(0).selectOption('1985'); await sels.nth(1).selectOption('woman');
    await p.fill('input[placeholder^="A match"]', 'Club final');
    await p.locator('form input[type=checkbox]').nth(0).check();
    await p.click('button:has-text("No")');
    await p.click('button[role=radio]:has-text("' + choice + '")');
    const summary = await p.locator('aside[aria-label="Booking summary"]').innerText();
    for (const i of [1, 2]) await p.locator('form input[type=checkbox]').nth(i).check();
    await p.click('button[type=submit]'); await p.waitForTimeout(2500);
    const done = await p.locator('[role=status]').innerText().catch(() => 'no confirmation');
    console.log('\n== ' + choice + ' @' + w, '| form hidden before Yes:', formBefore === 0, '| shown after:', formAfter > 0);
    console.log('empty submit says:', (err || '').trim());
    console.log('summary:', summary.replace(/\n+/g, ' | '));
    console.log('confirmation:', done.replace(/\n+/g, ' | ').slice(0, 420));
    console.log('overflow:', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth));
    await p.close();
  }
  console.log('errors', errs); await b.close();
})();
