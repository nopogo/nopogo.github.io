/* BRAVR Thanks page. Generated from the design board; edit the board, not this file. */
(function () {
'use strict';
// launch event calendar file (.ics): BRAVR_CONFIG.LAUNCH_EVENT on the live site; this board shows a sample date
const launchEvent = () => {
const cfg = typeof window !== 'undefined' && window.BRAVR_CONFIG;
if (cfg) return cfg.LAUNCH_EVENT || {};
return { title: 'BRAVR launch event', start: '2027-01-21T19:00:00+01:00', end: '2027-01-21T21:30:00+01:00', location: 'Central Amsterdam (exact address by email)', description: 'Your place at the BRAVR Amsterdam pilot launch event.' };
};
const icsFor = (ref) => {
const ev = launchEvent();
const a = new Date(ev.start || ''), b = new Date(ev.end || ev.start || '');
if (isNaN(a)) return '';
const end = isNaN(b) || b <= a ? new Date(a.getTime() + 2 * 3600e3) : b;
const z = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const esc = (t) => String(t || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const tr = (x) => (window.I18N ? window.I18N.t(x) : x);
const desc = tr(ev.description || '') + (ref ? '\n' + tr('Booking reference: ') + ref : '');
const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BRAVR Technologies//Pilot//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
'UID:launch-' + z(a) + (ref ? '-' + String(ref).replace(/[^A-Za-z0-9]/g, '') : '') + '@bravr.io', 'DTSTAMP:' + z(new Date()), 'DTSTART:' + z(a), 'DTEND:' + z(end),
'SUMMARY:' + esc(tr(ev.title || 'BRAVR launch event')), 'LOCATION:' + esc(tr(ev.location || 'Central Amsterdam')), 'DESCRIPTION:' + esc(desc), 'END:VEVENT', 'END:VCALENDAR'];
return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
};
class Component extends DCLogic {

langVals() {
const S = this.state || {};
const I = window.I18N; const lang = I ? I.lang : (S.lang || 'en');
const pick = (l) => () => { if (I) { if (l !== I.lang) I.setLang(l); } else this.setState({ lang: l }); };
return { langEn: lang === 'en' ? 'true' : 'false', langNl: lang === 'nl' ? 'true' : 'false', pickEn: pick('en'), pickNl: pick('nl') };
}
faqVals(n) {
const S = this.state || {}; const open = S.faqOpen || {}; const v = {};
for (let i = 0; i < n; i++) {
const on = !!open[i];
v['faqExp' + i] = on ? 'true' : 'false';
v['faqToggle' + i] = () => { const cur = (this.state && this.state.faqOpen) || {}; this.setState({ faqOpen: Object.assign({}, cur, { [i]: !cur[i] }) }); };
v['faqIcon' + i] = 'flex: none; width: 32px; height: 32px; border-radius: 999px; display: flex; align-items: center; justify-content: center; transition: transform 400ms cubic-bezier(0.16, 1, 0.3, 1), background 300ms ease, color 300ms ease, border-color 300ms ease; ' + (on ? 'transform: rotate(45deg); background: #04C1E2; color: #03111E; border: 1px solid #04C1E2;' : 'transform: none; background: transparent; color: #04C1E2; border: 1px solid rgba(4,193,226,0.45);');
v['faqBody' + i] = 'display: grid; grid-template-rows: ' + (on ? '1fr' : '0fr') + '; opacity: ' + (on ? 1 : 0) + '; transition: grid-template-rows 450ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease ' + (on ? '100ms' : '0ms') + ';';
}
return v;
}

componentDidMount() {
let b = null;
try { b = JSON.parse(localStorage.getItem('bravr-booking') || 'null'); } catch (e) {}
if (b && b.savedAt && Date.now() - b.savedAt > 3 * 864e5) { b = null; try { localStorage.removeItem('bravr-booking'); } catch (e) {} }
if (b) this.setState({ booking: b });
}
thanksVals() {
const S = this.state || {};
const sample = !window.I18N;
const b = S.booking || (sample ? { ref: 'BRV-7KQ2MX', lines: [{ label: 'Launch event', value: 'Thu 21 Jan 2027, 17:30–20:30' }, { label: 'Clinic', value: 'High Performer · early bird' }, { label: 'Clinic dates', value: '25 Jan to 20 Feb 2027' }], firstText: 'Thursday 21 January 2027, 17:30–20:30', due: 165, deposit: 10 } : null);
return {
tHas: !!b, tNone: !b,
tRef: b ? b.ref : '', tLines: b ? (b.lines || []) : [], tFirst: b ? (b.firstText || '') : '', tDue: b ? b.due : '', tHasDue: !!(b && Number(b.due) > 0), tDep: b ? (b.deposit != null ? b.deposit : 10) : '',
tIcsHref: b ? icsFor(b.ref) : '', tIcs: !!(b && icsFor(b.ref))
};
}

renderVals() {
return { ...this.langVals(), ...this.thanksVals() };
}
}
function start() { window.DCLite.mount(document.getElementById('page-tpl'), Component, {}, document.getElementById('app'), window.I18N.translateTree); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
