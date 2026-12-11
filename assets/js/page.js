/*
 * BRAVR pilot page logic (Option B, Deep Focus). Ported from the design canvas.
 * renderVals() returns every {{hole}} used in the template in index.html.
 * Text shown to visitors goes through T() so it can be shown in Dutch (see i18n.js).
 */
(function () {
'use strict';
const T = (s) => window.I18N.t(s);
const NLX = window.I18N.lang === 'nl';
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
componentDidMount() {
const back = window.BRAVR_BOOKING && window.BRAVR_BOOKING.restore();
{ const q = new URLSearchParams(location.search); const mc = (q.get('code') || '').trim(), cc = (q.get('ccode') || q.get('promo') || '').trim(); if (mc || cc) this.setState({ f: Object.assign({}, this.state.f || {}, { code: mc || cc }) }); }
if (back) { this.setState(back); setTimeout(() => { const el = document.getElementById('book'); if (el) el.scrollIntoView(); }, 60); }
// the pinned CTA steps aside while the visitor is in the booking steps (from #book to the end of #checkout)
this._bookHide = (top, vh) => { const b = document.getElementById('book'), k = document.getElementById('checkout'); if (!b || !k) return false; const sy = window.scrollY || 0; const y0 = b.getBoundingClientRect().top + sy, y1 = k.getBoundingClientRect().bottom + sy; return top + vh * 0.5 >= y0 && top < y1 - vh * 0.3; };
this._onPin = () => { if (this._canvasMode) return; const y = window.scrollY || 0; const on = y > 140; const hide = on && this._bookHide(y, window.innerHeight || 800); const c = this.state || {}; if (on !== !!c.pinCta || hide !== !!c.ctaHide) this.setState({ pinCta: on, ctaHide: hide }); };
window.addEventListener('scroll', this._onPin, { passive: true });
this._pgVis = [];
this._pio = new IntersectionObserver((entries) => {
for (const en of entries) { const i = (this._pgs || []).indexOf(en.target); if (i >= 0) this._pgVis[i] = en.isIntersecting; }
const canvas = (window.innerHeight || 0) > 1600;
this._canvasMode = true;
let first = -1; for (let i = 0; i < 300; i++) { if (this._pgVis[i]) { first = i; break; } }
if (first < 0) return;
const top = Math.round(first * (document.documentElement.scrollHeight / 300));
const on = first > 0 && top > 140; const c = this.state || {};
if (!canvas) { const y = window.scrollY || 0; const hide = y > 140 && this._bookHide(y, window.innerHeight || 800); if (on !== !!c.pinCta || c.canvasTop != null || hide !== !!c.ctaHide) this.setState({ pinCta: on, canvasTop: null, ctaHide: hide }); return; }
const hdr = document.querySelector('header'); const adj = top - (hdr ? hdr.offsetTop : 0);
const hide = on && this._bookHide(top, 900);
if (on !== !!c.pinCta || (on && adj !== c.canvasTop) || hide !== !!c.ctaHide) this.setState({ pinCta: on, canvasTop: on ? adj : null, ctaHide: hide });
}, { threshold: [0] });
(this._pgs || []).forEach((el) => { if (el) this._pio.observe(el); });
this._qEl = 0;
this._qTimer = setInterval(() => {
const c = this.state || {};
if (!c.quotesOn || document.hidden || (this.props.quotePreview ?? 0) > 0) return;
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
this._qEl += 500;
if (this._qEl >= 7000) { this._qEl = 0; const i = c.qIdx || 0; this.setState({ qIdx: (i + 1) % 5, qLast: i }); }
}, 500);
this._hgEl = 0;
this._hgTimer = setInterval(() => {
if (this._hgHover && Date.now() - (this._hgHoverAt || 0) > 4000) { this._hgHover = false; if (this.state && this.state.heroPause) this.setState({ heroPause: false }); }
if (this._hgHover || document.hidden) return;
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
this._hgEl += 200;
if (this._hgEl >= 6000) { this._hgEl = 0; const c = this.state || {}; this.setState({ heroIdx: ((c.heroIdx || 0) + 1) % 6, heroN: (c.heroN || 0) + 1 }); this._hgTabInView(); }
}, 200);
if (typeof IntersectionObserver !== 'undefined') {
this._io = new IntersectionObserver((entries) => {
let cards = null;
for (const en of entries) {
const gi = (this._rvEls || []).indexOf(en.target);
if (gi >= 0) {
// the bridge lines (group 9) reveal the moment they touch the screen, or at once if a fast scroll skipped past them
if (gi === 9 || gi === 10) { const rt = en.target.getBoundingClientRect(); if (rt.bottom < 0) this._revealBridge(gi, true); else if (rt.top < (window.innerHeight || 800) && rt.bottom > 0) this._revealBridge(gi, false); continue; }
if (en.isIntersecting && en.intersectionRatio >= 0.15 && !(this.state && this.state.rv && this.state.rv[gi])) this.setState({ rv: Object.assign({}, (this.state && this.state.rv) || {}, { [gi]: true }) });
continue;
}
if (en.target === this.quotesEl) {
if (en.isIntersecting && en.intersectionRatio >= 0.15 && !this._quotesDone) { this._quotesDone = true; this.setState({ quotesOn: true }); }
continue;
}
if (en.target === this.hiwEl) {
if (en.isIntersecting && en.intersectionRatio >= 0.15 && !this._hiwDone) { this._hiwDone = true; this.setState({ hiwOn: true }); }
continue;
}
const i = [this.card0, this.card1, this.card2].indexOf(en.target);
if (i >= 0) {
if (!cards) cards = ((this.state && this.state.cardsIn) || [false, false, false]).slice();
cards[i] = en.isIntersecting && en.intersectionRatio >= 0.2;
}
}
if (cards) this.setState({ cardsIn: cards });
}, { threshold: [0, 0.15, 0.2, 0.4] });
[this.hiwEl, this.quotesEl, this.card0, this.card1, this.card2].concat(this._rvEls || []).forEach((el) => { if (el) this._io.observe(el); });
// bridge lines: fast scrollers get them already shown (no fade to miss); slower scrollers see the fade as the lines enter
this._revealBridge = (g, instant) => { const c = this.state || {}; const fast = !!instant || (this._bV || 0) > 900; const bi = c.bInst || {}; if (c.rv && c.rv[g] && (bi[g] || !fast)) return; this.setState({ rv: Object.assign({}, c.rv || {}, { [g]: true }), bInst: Object.assign({}, bi, { [g]: fast }) }); };
this._onBridgeScroll = () => {
const t = performance.now(), y = window.scrollY || 0;
if (this._bT != null && t > this._bT) this._bV = 0.5 * (this._bV || 0) + 0.5 * Math.abs(y - this._bY) / (t - this._bT) * 1000;
this._bY = y; this._bT = t;
const vh = window.innerHeight || 800;
for (const g of [9, 10]) {
const el = this._rvEls && this._rvEls[g]; if (!el || (this.state && this.state.bInst && this.state.bInst[g])) continue;
const top = el.getBoundingClientRect().top;
if (top < 0 || ((this._bV || 0) > 900 && top < vh * 1.75)) this._revealBridge(g, true); else if (top < vh) this._revealBridge(g, false);
}
};
window.addEventListener('scroll', this._onBridgeScroll, { passive: true });
this._qsentVis = this._qsentVis || [];
this._qio = new IntersectionObserver((entries) => {
for (const en of entries) { const i = (this._qsent || []).indexOf(en.target); if (i >= 0) this._qsentVis[i] = en.isIntersecting; }
this.tickQuotes();
}, { threshold: [0] });
(this._qsent || []).forEach((el) => { if (el) this._qio.observe(el); });
}
this._onGraphScroll = () => this.tickGraph();
window.addEventListener('scroll', this._onGraphScroll, { passive: true, capture: true });
window.addEventListener('resize', this._onGraphScroll);
this.tickGraph();
}
_openVideo() {
let box = null;
if ((window.innerHeight || 0) > 1600) {
// design canvas: the board itself does not scroll, so place the player over the part of the board on screen
let a = -1, b = -1; for (let i = 0; i < 300; i++) { if (this._pgVis[i]) { if (a < 0) a = i; b = i; } }
const holder = this._pgs && this._pgs[0] && this._pgs[0].parentNode;
if (a >= 0 && holder) { const H = holder.offsetHeight; box = { top: Math.round(a * H / 300), height: Math.max(360, Math.round((b - a + 1) * H / 300)) }; }
} else { this._bodyOv = document.body.style.overflow; document.body.style.overflow = 'hidden'; }
this._onEsc = (e) => { if (e.key === 'Escape') this._closeVideo(); };
document.addEventListener('keydown', this._onEsc);
this.setState({ videoOpen: true, videoBox: box });
}
_closeVideo() {
if (this.video) { try { this.video.pause(); } catch (e) {} }
if (this._bodyOv !== undefined) { document.body.style.overflow = this._bodyOv; this._bodyOv = undefined; }
if (this._onEsc) { document.removeEventListener('keydown', this._onEsc); this._onEsc = null; }
this.setState({ videoOpen: false });
}
componentWillUnmount() {
this._closeVideo && this._onEsc && document.removeEventListener('keydown', this._onEsc);
window.removeEventListener('scroll', this._onPin);
if (this._pio) this._pio.disconnect();
clearInterval(this._qTimer);
clearInterval(this._hgTimer);
if (this._io) this._io.disconnect(); if (this._onBridgeScroll) window.removeEventListener('scroll', this._onBridgeScroll);
if (this._qio) this._qio.disconnect();
window.removeEventListener('scroll', this._onGraphScroll, { capture: true });
window.removeEventListener('resize', this._onGraphScroll);
if (this._graphRaf) cancelAnimationFrame(this._graphRaf);
(this._gTimers || []).forEach(clearTimeout);
}
// phones: the moment tabs sit in one sideways-scrolling row; slide the active one into view (sideways only)
_hgTabInView() {
setTimeout(() => {
const strip = this.hgTabsEl; if (!strip || strip.scrollWidth <= strip.clientWidth) return;
const b = strip.querySelector('[aria-selected="true"]'); if (!b) return;
strip.scrollTo({ left: b.offsetLeft - strip.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' });
}, 60);
}
tickSteps() {
if (this._io || this._hiwDone || !this.hiwEl) return;
const r = this.hiwEl.getBoundingClientRect();
const vh = window.innerHeight || 800;
if (r.top < vh * 0.72 && r.bottom > 0) { this._hiwDone = true; this.setState({ hiwOn: true }); }
}
pinState(wrap, stick, vis, n, key, top) {
let r = wrap.getBoundingClientRect();
const vh = window.innerHeight || 800;
const span = Math.max(1, r.height - stick.offsetHeight);
let shift = 0;
if (vh > 1600 && vis) {
let first = -1;
for (let i = 0; i < n; i++) { if (vis[i]) { first = i; break; } }
const step = r.height / n;
let T;
if (first > 0) { T = -first * step; this[key] = T; }
else if (first === 0) { T = 100; this[key] = T; }
else { T = (this[key] || 2000) < -span / 2 ? -r.height : 2000; }
const fr = stick.getBoundingClientRect();
const cur = this[key + 'Shift'] || 0;
const natural = (fr.top - r.top) - cur;
shift = Math.max(0, Math.round(Math.min(span, Math.max(0, top - T)) - natural));
r = { top: T, bottom: T + r.height, height: r.height };
}
return { p: Math.min(1, Math.max(0, (top - r.top) / span)), shift: shift };
}
qGo(i) {
this._qEl = 0;
const c = this.state || {};
if (i === (c.qIdx || 0)) return;
this.setState({ qIdx: i, qLast: c.qIdx || 0 });
}
tickQuotes() {
if (!this.qWrap || !this.qStick) return;
const st = this.pinState(this.qWrap, this.qStick, this._qsentVis, 60, '_qT', 48);
const idx = Math.min(4, Math.floor(st.p * 5));
const cur = this.state || {};
if (idx !== (cur.qIdx || 0) || st.shift !== (this._qTShift || 0)) { this._qTShift = st.shift; this.setState({ qIdx: idx, qShift: st.shift }); }
}
tickCards() {
this.tickSteps();
if (this._io) return;
const vh = window.innerHeight || 800;
const cur = (this.state && this.state.cardsIn) || [false, false, false];
const next = [0, 1, 2].map((i) => {
const el = this['card' + i];
if (!el) return cur[i];
const r = el.getBoundingClientRect();
return r.top < vh * 0.8 && r.bottom > vh * 0.15;
});
if (next.some((v, i) => v !== cur[i])) this.setState({ cardsIn: next });
}
tickGraph() {
this.tickCards();
this.tickQuotes();
const box = this.graphBox;
if (!box) return;
const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
if (this.props.graphFinal || reduce) { if (!this._counted) { this._counted = true; this.setState({ gStep: 5 }); this.animScore(this.props.scoreTarget ?? 65, 0); } return; }
const vh = window.innerHeight || 800;
// design canvas: the whole page is in view at once, so just play it
if (vh > 1600) { if (!this._gPlaying) this.playGraph(); return; }
const r = box.getBoundingClientRect();
const inView = r.top < vh * 0.65 && r.bottom > vh * 0.3;
const gone = r.bottom < vh * 0.12 || r.top > vh * 0.92;
if (inView && !this._gPlaying) this.playGraph();
else if (gone && this._gPlaying) this.resetGraph();
}
// the chart's timeline, about 4 s from the moment it scrolls into view
playGraph() {
this._gPlaying = true;
(this._gTimers || []).forEach(clearTimeout);
const at = (ms, fn) => this._gTimers.push(setTimeout(fn, ms));
this._gTimers = [];
this.setState({ gStep: 0 });
at(250, () => { this.setState({ gStep: 1 }); this.animScore(this.props.scoreTarget ?? 65, 1200, true); }); // grades narrow to Ready, bar rises, number counts up
at(1500, () => this.setState({ gStep: 2 })); // callout slides up
at(2300, () => this.setState({ gStep: 3 })); // red line fades out
at(3000, () => this.setState({ gStep: 4 })); // blue line fades out, black line remains
at(3600, () => this.setState({ gStep: 5 })); // recovering / faltering marks (done by ~4.1 s)
}
resetGraph() {
this._gPlaying = false;
(this._gTimers || []).forEach(clearTimeout); this._gTimers = [];
this.setState({ gStep: 0 });
this.animScore(1, 600, false);
}
animScore(target, dur, followBar) {
if (this._graphRaf) cancelAnimationFrame(this._graphRaf);
if (!dur) { this.setState({ graphScore: target }); return; }
const from = (this.state && this.state.graphScore) || 1;
const t0 = performance.now();
const bz = (a, b, t) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
const ease = (x) => { let lo = 0, hi = 1, t = x; for (let i = 0; i < 20; i++) { t = (lo + hi) / 2; if (bz(0.2, 0.2, t) < x) lo = t; else hi = t; } return bz(0.8, 1, t); };
const step = (now) => {
const k = Math.min(1, (now - t0) / dur);
// rising: follow the Ready bar's actual width as the other four grades shrink to 0
const e = followBar ? (1 / (1 + 4 * (1 - ease(k))) - 0.2) / 0.8 : ease(k);
this.setState({ graphScore: Math.max(1, Math.round(from + (target - from) * e)) });
if (k < 1) this._graphRaf = requestAnimationFrame(step);
};
this._graphRaf = requestAnimationFrame(step);
}
renderVals() {
const S = this.state || {};
const playing = !!S.playing;
const len = S.len || ''; // '', 'single', 'double' or 'later' (decide at the launch event)
const pattern = S.pattern || 'same';
const startIx = S.start || 0;
const week = S.week || 1;
const preview = this.props.previewCheckout ?? true;
const same = S.same || (preview && (S.pattern || 'same') === 'same' ? 'Wed 18:15' : null);
const picks = S.picks || {};
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayLong = { Mon: T('Mondays'), Tue: T('Tuesdays'), Wed: T('Wednesdays'), Thu: T('Thursdays'), Fri: T('Fridays'), Sat: T('Saturdays') };
const DS = (d) => T(d);
const times = ['07:30', '08:15', '12:30', '13:15', '17:30', '18:15', '19:00'];
const months = [T('Jan'), T('Feb'), T('Mar')];
const starts = [{ label: 'Week of 18 Jan', y: 2027, m: 0, d: 18 }];
const baseFull = {};
const extraFull = {};
const st = starts[startIx];
const dateFor = (w, i) => new Date(st.y, st.m, st.d + (w - 1) * 7 + i);
const fmt = (dt) => dt.getDate() + ' ' + months[dt.getMonth()];
const isClosed = (day, t) => day === 'Sat' && t >= '17:30';
const takenMap = S.taken || {}; const mineMap = {}; (S.mine || []).forEach((k) => { mineMap[k] = 1; });
const fullIn = (key, w) => !!baseFull[key] || extraFull[w] === key || (!!takenMap[w + ':' + key] && !mineMap[w + ':' + key]);
const isSame = pattern === 'same';
const isDouble = len === 'double';
const blocks = [['07:30', '08:15'], ['12:30', '13:15'], ['17:30', '18:15', '19:00']];
const blockOf = (t) => blocks.find((b) => b.includes(t)) || [t];
const wksFor = (w) => (isSame ? [1, 2, 3, 4] : [w]);
const slotOk = (d, t, wks) => !isClosed(d, t) && !wks.some((w) => fullIn(d + ' ' + t, w));
// a double takes two neighbouring slots in the same block: the clicked slot and the next one, or the one before when there is no next
const pairFor = (d, t, wks) => {
const b = blockOf(t); const i = b.indexOf(t);
const cands = [];
if (i < b.length - 1) cands.push([t, b[i + 1]]);
if (i > 0) cands.push([b[i - 1], t]);
return cands.find((c) => c.every((x) => slotOk(d, x, wks))) || null;
};
const normSel = (key, w) => {
if (!key) return null;
const [d, t] = key.split(' ');
if (!isDouble) return slotOk(d, t, wksFor(w)) ? { d, ts: [t] } : null;
const pr = pairFor(d, t, wksFor(w));
return pr ? { d, ts: pr } : null;
};
const selFor = (w) => normSel(isSame ? same : picks[w], w);
const tLabel = (sl) => sl.ts.join(' & ');
const pill = (on) => 'flex: 1 1 auto; text-align: center; border: 0; border-radius: 999px; padding: 10px 18px; min-height: 40px; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; ' + (on ? 'background: #04C1E2; color: #03111E;' : 'background: transparent; color: #F6FBFF;');
const set = (o) => this.setState(o);

const PRICE = { single: 200, double: 350 };
const money = (n) => (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
const DEPOSIT = 10;
const depFor = () => DEPOSIT; // fixed deposit, whichever workout
const EARLY = 0.5; // early-bird discount for a programme chosen when reserving
const workoutOpts = [['single', T('High Flyer'), T('4 weeks · 4 workouts, 30 min sessions'), T('One focused workout per session.'), PRICE.single, 4], ['double', T('High Performer'), T('4 weeks · 8 workouts, 60 min sessions'), T('Two workouts per session, plus a data review with your trainer.'), PRICE.double, 8], ['later', T('Decide at the launch event'), T('Try it first'), T('Choose your programme on the night. The early-bird price only applies to a programme picked now.'), 0, 0]].map(([v, t, pl, d, pr, n]) => { const on = len === v; return {
title: t, plan: pl, desc: d, price: pr, eb: money(pr * EARLY), per: n ? money(pr * EARLY / n) : '', early: v !== 'later',
pressed: on ? 'true' : 'false', pick: () => set({ len: v }),
style: 'width: 100%; height: 100%; display: flex; gap: 14px; align-items: flex-start; text-align: left; font: inherit; color: inherit; cursor: pointer; box-sizing: border-box; padding: 20px 18px 20px 16px; border-radius: 16px; ' + (on ? 'background: rgba(4, 193, 226, 0.08); border: 1px solid #04C1E2; box-shadow: 0 0 0 1px #04C1E2 inset;' : 'background: #03111E; border: 1px solid #23415E;'),
dot: 'flex: none; width: 22px; height: 22px; margin-top: 4px; border-radius: 999px; box-sizing: border-box; transition: background 200ms ease, border-color 200ms ease; ' + (on ? 'border: 2px solid #04C1E2; background: #04C1E2; box-shadow: inset 0 0 0 4px #0A1C2C;' : 'border: 2px solid rgba(246, 251, 255, 0.35); background: transparent;')
}; });
const stepDot = (done) => 'flex: none; width: 38px; height: 38px; border-radius: 999px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 16px; transition: background 400ms ease, color 400ms ease; ' + (done ? 'background: #04C1E2; color: #03111E; border: 1px solid #04C1E2; box-shadow: 0 0 0 4px rgba(4,193,226,0.12);' : 'background: transparent; color: #04C1E2; border: 1px solid rgba(4,193,226,.45);');
const lengthOpts = [['single', T('High Flyer · 30 min')], ['double', T('High Performer · 60 min')]].map(([v, l]) => ({ label: l, pressed: len === v, style: pill(len === v), pick: () => set({ len: v }) }));
const patternOpts = [['same', T('Same slot each week')], ['each', T('Pick each week')]].map(([v, l]) => ({ label: l, pressed: pattern === v, style: pill(pattern === v), pick: () => set({ pattern: v, week: 1 }) }));

const weekTabs = [1, 2, 3, 4].map((w) => {
const on = week === w;
return {
label: T('Week') + ' ' + w, short: T('Wk') + ' ' + w, pressed: on, pick: () => set({ week: w }),
style: 'display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 8px 14px; border-radius: 10px; font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; background: transparent; ' + (on ? 'border: 1px solid #F6FBFF; color: #F6FBFF;' : 'border: 1px solid #23415E; color: #C9D6E2;'),
dot: 'width: 6px; height: 6px; border-radius: 999px; background: ' + (selFor(w) ? '#04C1E2' : 'transparent')
};
});

const headers = isSame ? days.map(DS) : days.map((d, i) => DS(d) + ' ' + dateFor(week, i).getDate());
const cellBase = 'width: 100%; min-width: 0; min-height: 44px; padding: 4px 6px; border-radius: 10px; font: inherit; font-size: 15px; font-weight: 600; line-height: 1.2; box-sizing: border-box; overflow: hidden; text-overflow: ellipsis; overflow-wrap: normal; ';
const curSel = selFor(week);
const rows = times.map((t) => ({
time: t, divider: t === '12:30' || t === '17:30',
cells: days.map((d) => {
const key = d + ' ' + t;
const closed = isClosed(d, t);
const full = !closed && (isSame ? [1, 2, 3, 4].some((w) => fullIn(key, w)) : fullIn(key, week));
const noPair = !closed && !full && isDouble && !pairFor(d, t, wksFor(week));
const selected = !closed && !full && !!curSel && curSel.d === d && curSel.ts.includes(t);
let style = cellBase;
if (closed) style += 'background: transparent; border: 1px dashed #23415E; color: #6B7C8C; cursor: default;';
else if (full) style += 'background: transparent; border: 1px dashed #23415E; color: #6B7C8C; text-decoration: line-through; cursor: not-allowed;';
else if (noPair) style += 'background: transparent; border: 1px dashed #23415E; color: #6B7C8C; cursor: not-allowed;';
else if (selected) style += 'background: #04C1E2; border: 1px solid #04C1E2; color: #03111E; cursor: pointer;';
else style += 'background: #0F2638; border: 1px solid #23415E; color: #F6FBFF; cursor: pointer;';
const label = closed ? '—' : full ? T('Full') : noPair ? T('High Flyer only') : selected ? T('Selected') : T('Open');
return {
label, style, selected, disabled: closed || full || noPair,
aria: (isSame ? dayLong[d] : DS(d) + ' ' + fmt(dateFor(week, days.indexOf(d)))) + ' ' + t + ', ' + (closed ? T('not available') : full ? T('full') : noPair ? T('no free slot next to it for a High Performer') : selected ? T('selected') + (isDouble && curSel ? T(', together with ') + curSel.ts.filter((x) => x !== t)[0] : '') : T('open') + (isDouble ? T(', books two slots') : '')),
pick: () => {
if (closed || full || noPair) return;
if (isSame) { set({ same: key, clashErr: false }); return; }
const np = Object.assign({}, picks); np[week] = key;
let next = week;
for (let k = 1; k <= 4; k++) { const w = ((week - 1 + k) % 4) + 1; if (!np[w]) { next = w; break; } }
set({ picks: np, week: next, clashErr: false });
}
};
})
}));

const chosen = [1, 2, 3, 4].filter((w) => selFor(w)).length;
const sameSel = isSame ? selFor(1) : null;
const complete = isSame ? !!sameSel : chosen === 4;
let slotText = T('No slot chosen yet.');
if (sameSel) { slotText = dayLong[sameSel.d] + T(' at ') + tLabel(sameSel) + ', ' + fmt(dateFor(1, days.indexOf(sameSel.d))) + T(' to ') + fmt(dateFor(4, days.indexOf(sameSel.d))); }
const picksList = [1, 2, 3, 4].map((w) => {
const k = selFor(w);
if (!k) return { week: T('Week') + ' ' + w, value: T('Not chosen'), style: 'color: #6B7C8C' };
return { week: T('Week') + ' ' + w, value: DS(k.d) + ' ' + fmt(dateFor(w, days.indexOf(k.d))) + ' · ' + tLabel(k), style: 'color: #F6FBFF; font-weight: 600' };
});
const left = 4 - chosen;
const ctaHint = isSame ? T('Choose a slot first') : (NLX ? 'Kies nog ' + left + ' ' + (left === 1 ? 'week' : 'weken') : 'Choose ' + left + ' more ' + (left === 1 ? 'week' : 'weeks'));

const F = S.f || {};
const setF = (k, v) => this.setState({ f: Object.assign({}, (this.state && this.state.f) || {}, { [k]: v }) });
const field = (k) => (e) => setF(k, e.target.value);
const hasClinic = len === 'single' || len === 'double';
const basePrice = isDouble ? PRICE.double : PRICE.single;
const deposit = depFor(basePrice);
const price = hasClinic ? Math.round(basePrice * EARLY * 100) / 100 : 0;
const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(F.email || '');
const missing = [];
if (!(F.name || '').trim()) missing.push(T('your name'));
if (!emailOk) missing.push(T('a valid email'));
if (!F.year) missing.push(T('your year of birth'));
if (!F.gender) missing.push(T('a gender option'));
if (!F.health) missing.push(T('the health check'));
if (!len) missing.push(T('a clinic choice'));
if (!F.meds) missing.push(T('the medication question'));
if (!F.terms) missing.push(T('the terms & conditions'));
if (!F.consent) missing.push(T('your consent'));
const pay = F.pay || 'ideal';
const payOpts = [['ideal', 'iDEAL'], ['card', T('Card')]].map(([v, l]) => ({ label: l, pressed: pay === v, style: pill(pay === v), pick: () => setF('pay', v) }));
const medOpts = [['no', T('No')], ['yes', T('Yes')], ['skip', T("I'd rather not say")]].map(([v, l]) => ({ label: l, pressed: F.meds === v, style: pill(F.meds === v), pick: () => setF('meds', v) }));
const confirmed = !!S.confirmed;
const clinicName = len === 'single' ? T('High Flyer') : len === 'double' ? T('High Performer') : len === 'later' ? T('Decide at the launch event') : T('Not chosen yet');
const bookingLines = [{ label: T('Launch event'), value: T('Thu 21 Jan 2027, 17:30–20:30') }, { label: T('Clinic'), value: clinicName + (hasClinic ? T(' · early bird') : '') }, { label: T('Clinic dates'), value: T('25 Jan to 20 Feb 2027') }];
const firstText = T('Thursday 21 January 2027, 17:30–20:30');
const nextClinic = hasClinic ? T('Clinic: ') + clinicName + T(', Monday 25 January to Saturday 20 February 2027. We\'ll book your session times with you. €') + money(price - deposit) + T(' is due by your first session.') : T('Clinic: Monday 25 January to Saturday 20 February 2027. Choose your programme at the launch event.');
const submitBooking = (e) => {
if (e && e.preventDefault) e.preventDefault();
if (this._sending) return;
if (missing.length) { this.setState({ tried: true, sendErr: false }); return; }
const B = window.BRAVR_BOOKING;
const ref = B.newRef();
const payload = {
signupId: ref, name: (F.name || '').trim(), email: (F.email || '').trim(), phone: (F.phone || '').trim(), train: (F.train || '').trim(),
health: F.health ? 'none apply' : '', meds: F.meds || '', consent: F.consent ? 'yes' : '', termsAccepted: F.terms ? 'yes' : '', termsVersion: '0.5', payMethod: pay,
launchEvent: 'Thu 21 Jan 2027', highFlyer: len === 'single' ? 'yes' : '', highPerformer: len === 'double' ? 'yes' : '', decideAtEvent: len === 'later' ? 'yes' : '',
listPrice: hasClinic ? '€' + basePrice : '', price: hasClinic ? '€' + money(price) : '', deposit: '€' + deposit, dueAtFirstSession: hasClinic ? '€' + money(price - deposit) : '',
yearBorn: F.year || '', gender: F.gender || '', heardFrom: (F.heard || '').trim(), comingUp: (F.coming || '').trim(), website: F.website || ''
};
const ui = { len, going: true, f: Object.assign({}, F, { website: '' }), ref, confirmed: true, lines: bookingLines.map((b) => ({ label: b.label, value: b.value })), firstText, due: hasClinic ? money(price - deposit) : 0, deposit, savedAt: Date.now() };
this._sending = true;
this.setState({ sending: true, sendErr: false, tried: false });
B.submit(payload, ui).then((res) => {
if (!res) return;
if (res.redirect) { window.location.href = res.redirect; return; }
this._sending = false;
this.setState({ sending: false, confirmed: true, ref });
}).catch(() => { this._sending = false; this.setState({ sending: false, sendErr: true }); });
};
const gReduce = !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const gFinal = !!this.props.graphFinal || gReduce;
const gStep = gFinal ? 5 : (S.gStep || 0);
const gPinned = gStep >= 1;
const gDur = gStep >= 1 ? 1200 : 600;
const gradeT = 'transition: flex-grow ' + gDur + 'ms cubic-bezier(.2,.8,.2,1), padding ' + gDur + 'ms cubic-bezier(.2,.8,.2,1), opacity ' + Math.round(gDur * 0.6) + 'ms ease; min-width: 0; overflow: hidden; display: flex; flex-direction: column; gap: 10px; flex-shrink: 1; flex-basis: 0;';
const gradeStyle = (i) => {
const ready = i === 3, last = i === 4;
if (gPinned) return gradeT + (ready ? ' flex-grow: 1; opacity: 1; padding-right: 0;' : ' flex-grow: 0; opacity: 0; padding-right: 0;');
return gradeT + ' flex-grow: 1; opacity: 1; padding-right: ' + (last ? '0' : '6px') + ';';
};
const hiwReduce = !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const hiwOn = !!this.props.stepsRevealed || hiwReduce || !!S.hiwOn;
const hiwInstant = !!this.props.stepsRevealed || hiwReduce;
const easeOut = 'cubic-bezier(.2,.8,.2,1)';
const rise = (delay, dy) => hiwInstant ? 'opacity: 1; transform: none;' :
'transition: opacity 600ms ' + easeOut + ' ' + delay + 'ms, transform 750ms ' + easeOut + ' ' + delay + 'ms; ' + (hiwOn ? 'opacity: 1; transform: none;' : 'opacity: 0; transform: translateY(' + (dy || 24) + 'px);');
const qPrev = this.props.quotePreview ?? 0;
const qOn = qPrev > 0 || hiwReduce || !!S.quotesOn;
const qActive = qPrev > 0 ? qPrev - 1 : (S.qIdx || 0);
const quoteAnim = (i) => {
const t = (qPrev > 0 || hiwReduce) ? '' : 'transition: opacity 650ms cubic-bezier(.2,.8,.2,1), transform 750ms cubic-bezier(.2,.8,.2,1); ';
let pos;
if (qOn && i === qActive) pos = 'opacity: 1; transform: none;';
else if (qOn && i === S.qLast) pos = 'opacity: 0; transform: translateX(-60px); pointer-events: none; visibility: hidden; transition-property: opacity, transform, visibility;';
else pos = 'opacity: 0; transform: translateX(60px); pointer-events: none; visibility: hidden;';
return 'grid-area: 1 / 1; ' + t + pos;
};
const qBeat = (i) => "color: #F6FBFF; margin: 0; transform-origin: 50% 60%; " + (rvAll ? 'opacity: 0.55;' : 'transition: opacity 1200ms ease ' + (i * 600) + 'ms, transform 1500ms cubic-bezier(0.16, 1, 0.3, 1) ' + (i * 600) + 'ms; ' + (rvSet[3] ? 'opacity: 0.55; transform: none;' : 'opacity: 0; transform: translateY(48px) scale(1.4);'));
const qPhotoPos = [[1.06, 0, 0], [1.06, 0, 1], [1.14, -4, 2], [1.06, 0, 1], [1.1, 3, -2]];
const qPhotoOf = [0, 2, 1, 3, 4];
const qp = qPhotoPos[qOn ? qActive : 0];
const qStatic = qPrev > 0 || hiwReduce;
const qdot = (i) => 'width: ' + (i === qActive && qOn ? '28px' : '8px') + '; height: 8px; border-radius: 999px; transition: width 400ms ease, background 400ms ease; background: ' + (i === qActive && qOn ? '#04C1E2' : 'rgba(246, 251, 255, 0.25)');
const rvAll = !!this.props.textRevealed || hiwReduce;
const rvSet = S.rv || {};
const rv = (g, i, base) => (base || '') + (rvAll ? '' : 'transition: opacity 700ms cubic-bezier(0.16, 1, 0.3, 1) ' + (i * 100) + 'ms, transform 700ms cubic-bezier(0.16, 1, 0.3, 1) ' + (i * 100) + 'ms; ' + (rvSet[g] ? 'opacity: ' + (/opacity: 0\.45/.test(base || '') ? '0.45' : '1') + '; transform: none;' : 'opacity: 0; transform: translateY(40px);'));
// quick reveal for the bridge lines: short fade and a small lift, so fast scrollers still read them before the next section
const rvFast = (g, delay, base, op) => (base || '') + (rvAll ? 'opacity: ' + (op || 1) + ';' : (S.bInst && S.bInst[g]) ? 'transition: none; ' + (rvSet[g] ? 'opacity: ' + (op || 1) + '; transform: none;' : 'opacity: 0;') : 'transition: opacity 450ms cubic-bezier(0.16, 1, 0.3, 1) ' + delay + 'ms, transform 450ms cubic-bezier(0.16, 1, 0.3, 1) ' + delay + 'ms; ' + (rvSet[g] ? 'opacity: ' + (op || 1) + '; transform: none;' : 'opacity: 0; transform: translateY(12px);'));
const cardsAll = !!this.props.cardsRevealed;
const cardsIn = S.cardsIn || [false, false, false];
const cardAnim = (i, delay) => {
const on = cardsAll || !!cardsIn[i];
return 'transition: opacity 650ms cubic-bezier(.2,.8,.2,1) ' + delay + 'ms, transform 650ms cubic-bezier(.2,.8,.2,1) ' + delay + 'ms; ' + (on ? 'opacity: 1; transform: translateY(0);' : 'opacity: 0; transform: translateY(28px);');
};
const gCall = gStep >= 2;
const gStage = gStep >= 4 ? 2 : gStep >= 3 ? 1 : 0;
const gReveal = gStep >= 5;
const ease = 'transition: opacity 600ms cubic-bezier(.2,.8,.2,1), transform 600ms cubic-bezier(.2,.8,.2,1);';
const tagBase = 'position: absolute; padding: 0.5cqw 1.1cqw; border-radius: 0.5cqw; font-family: \'Space Grotesk\', sans-serif; font-size: max(11px, 1.7cqw); line-height: 1.2; white-space: nowrap; ' + ease;
const shown = (dy) => gReveal ? 'opacity: 1; transform: translateY(0);' : 'opacity: 0; transform: translateY(' + dy + ');';
const boxBase = 'position: absolute; box-sizing: border-box; ' + ease + (gReveal ? ' opacity: 1;' : ' opacity: 0;');
const hsEase = 'cubic-bezier(0.16, 1, 0.3, 1)';
const hsV = {};
[0, 1, 2].forEach((i) => {
hsV['rvSt' + i] = rv(1, 3 + i);
const d = 500 + i * 450;
hsV['hsNum' + i] = 'position: relative; z-index: 1; width: 40px; height: 40px; border-radius: 999px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; font-weight: 600; ' + (hiwReduce ? '' : 'transition: background 400ms ease ' + d + 'ms, color 400ms ease ' + d + 'ms, border-color 400ms ease ' + d + 'ms, box-shadow 400ms ease ' + d + 'ms; ') + (hiwOn ? 'background: #04C1E2; color: #03111E; border: 1px solid #04C1E2; box-shadow: 0 0 0 6px rgba(4,193,226,.12);' : 'background: transparent; color: #04C1E2; border: 1px solid rgba(4,193,226,.45);');
hsV['hsSeg' + i] = 'position: absolute; inset: 0; background: #04C1E2; transform-origin: top; ' + (hiwReduce ? '' : 'transition: transform 600ms ' + hsEase + ' ' + (d + 250) + 'ms; ') + 'transform: scaleY(' + (hiwOn ? 1 : 0) + ');';
});
hsV.rvStage = rv(1, 4, 'flex: 1 1 480px; min-width: 0; display: flex; flex-direction: column; justify-content: center; ');
const hgN = S.heroN || 0, hgI = S.heroIdx || 0, hgPause = !!S.heroPause;
const hgReduce = hiwReduce;
const hgV = {};
[0, 1, 2, 3, 4, 5].forEach((i) => {
const on = i === hgI;
hgV['hgPick' + i] = () => { this._hgEl = 0; if (i !== ((this.state && this.state.heroIdx) || 0)) { this.setState({ heroIdx: i, heroN: ((this.state && this.state.heroN) || 0) + 1 }); this._hgTabInView(); } };
hgV['hgSel' + i] = on ? 'true' : 'false';
hgV['hgHid' + i] = on ? 'false' : 'true';
hgV['hgImg' + i] = 'position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: ' + ['27% center', '0% 50%', '50% 30%', '90% 40%', '27% center', '50% 30%'][i] + '; ' + (i === 3 ? 'height: 76%; -webkit-mask-image: linear-gradient(to bottom, #000 78%, transparent); mask-image: linear-gradient(to bottom, #000 78%, transparent); ' : '') + 'transition: opacity 2400ms cubic-bezier(.45,0,.55,1), transform ' + (on ? '8000ms cubic-bezier(.2,.6,.3,1)' : '2400ms cubic-bezier(.45,0,.55,1)') + '; ' + (on ? 'opacity: 1; transform: scale(1);' : 'opacity: 0; transform: scale(1.06);');
hgV['hgTxt' + i] = 'position: absolute; left: 0; right: 0; bottom: 0; display: flex; flex-direction: column; gap: 10px; transition: opacity 600ms cubic-bezier(0.16, 1, 0.3, 1) ' + (on ? '450ms' : '0ms') + ', transform 700ms cubic-bezier(0.16, 1, 0.3, 1) ' + (on ? '450ms' : '0ms') + '; ' + (on ? 'opacity: 1; transform: none;' : 'opacity: 0; transform: translateY(18px); pointer-events: none;');
hgV['hgTab' + i] = 'position: relative; overflow: hidden; flex: 1 1 auto; min-height: 44px; padding: 10px 14px; border-radius: 10px; cursor: pointer; font-family: \'Open Sans\', sans-serif; font-weight: 600; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; white-space: nowrap; -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px); transition: background 300ms ease, color 300ms ease, border-color 300ms ease; ' + (on ? 'background: rgba(246,251,255,0.14); color: #F6FBFF; border: 1px solid rgba(4,193,226,0.55);' : 'background: rgba(0,0,0,0.38); color: #A9BCCD; border: 1px solid rgba(246,251,255,0.12);');
hgV['hgProg' + i] = 'position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: #04C1E2; transform-origin: left center; ' + (on && !hgReduce ? 'animation: ' + (hgN % 2 ? 'hgProgB' : 'hgProgA') + ' ' + 6000 + 'ms linear both; animation-play-state: ' + (hgPause ? 'paused' : 'running') + ';' : 'transform: scaleX(' + (on ? 1 : 0) + ');');
});
hgV.hgVig = 'position: absolute; inset: 0; pointer-events: none; z-index: 1; background: radial-gradient(ellipse 70% 65% at 50% 45%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 40%, rgba(0,0,0,0.9) 78%, #000 100%); opacity: 0; transform-origin: 50% 45%; ' + (hgN > 0 && !hgReduce ? 'animation: ' + (hgN % 2 ? 'hgVigB' : 'hgVigA') + ' 2800ms cubic-bezier(.45,0,.55,1) both;' : '');
hgV.hgMove = () => { this._hgHoverAt = Date.now(); if (!this._hgHover) { this._hgHover = true; if (!(this.state && this.state.heroPause)) this.setState({ heroPause: true }); } };
hgV.hgEnter = () => { this._hgHover = true; this._hgHoverAt = Date.now(); if (!(this.state && this.state.heroPause)) this.setState({ heroPause: true }); };
hgV.hgLeave = () => { this._hgHover = false; if (this.state && this.state.heroPause) this.setState({ heroPause: false }); };
hgV.rvGal = rv(0, 3, 'flex: 1 1 440px; min-width: 0; ');
hgV.setHgTabs = (el) => { this.hgTabsEl = el; };
const faqOpen = S.faqOpen || {};
const faqV = {};
for (let i = 0; i < 10; i++) {
const on = !!faqOpen[i];
faqV['faqExp' + i] = on ? 'true' : 'false';
faqV['faqToggle' + i] = () => { const cur = (this.state && this.state.faqOpen) || {}; this.setState({ faqOpen: Object.assign({}, cur, { [i]: !cur[i] }) }); };
faqV['faqIcon' + i] = 'flex: none; width: 32px; height: 32px; border-radius: 999px; display: flex; align-items: center; justify-content: center; transition: transform 400ms cubic-bezier(0.16, 1, 0.3, 1), background 300ms ease, color 300ms ease, border-color 300ms ease; ' + (on ? 'transform: rotate(45deg); background: #04C1E2; color: #03111E; border: 1px solid #04C1E2;' : 'transform: none; background: transparent; color: #04C1E2; border: 1px solid rgba(4,193,226,0.45);');
faqV['faqBody' + i] = 'display: grid; grid-template-rows: ' + (on ? '1fr' : '0fr') + '; opacity: ' + (on ? 1 : 0) + '; transition: grid-template-rows 450ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease ' + (on ? '100ms' : '0ms') + ';';
}
return {
...faqV,
...hgV,
...hsV,
graphScore: S.graphScore ?? (gFinal ? (this.props.scoreTarget ?? 65) : 1),
scoreLineStyle: 'position: absolute; left: 0; width: 100%; height: 0; top: ' + ((806 - (S.graphScore ?? (gFinal ? (this.props.scoreTarget ?? 65) : 1)) * 7.43) / 8.4).toFixed(3) + '%; transition: top 600ms cubic-bezier(.2,.8,.2,1)',
calloutStyle: 'position: relative; display: flex; align-items: center; gap: 14px; margin-top: 6px; padding: 16px 22px; border-radius: 14px; background: #04C1E2; box-shadow: 0 10px 30px rgba(4, 193, 226, 0.28); transition: opacity 700ms cubic-bezier(.2,.8,.2,1), transform 700ms cubic-bezier(.2,.8,.2,1); ' + (gCall ? 'opacity: 1; transform: translateY(0);' : 'opacity: 0; transform: translateY(32px);'),
gradeStyle0: gradeStyle(0), gradeStyle1: gradeStyle(1), gradeStyle2: gradeStyle(2), gradeStyle3: gradeStyle(3), gradeStyle4: gradeStyle(4),
gImg0: 'position: absolute; inset: 0; width: 100%; height: 100%; display: block; transition: opacity 600ms ease; opacity: ' + (gStage === 0 ? 1 : 0), gImg1: 'position: absolute; inset: 0; width: 100%; height: 100%; display: block; transition: opacity 600ms ease; opacity: ' + (gStage === 1 ? 1 : 0), gImg2: 'position: absolute; inset: 0; width: 100%; height: 100%; display: block; transition: opacity 600ms ease; opacity: ' + (gStage === 2 ? 1 : 0),
setHiw: (el) => { this.hiwEl = el; },
hiw1: rise(0), hiwImgA: rise(180, 28), hiwImgB: rise(300, 28),
hiw2: rise(800), hiwVid: 'flex: 1 1 480px; min-width: 0; display: flex; flex-direction: column; justify-content: flex-end; ' + rise(960, 28),
hiw3Num: rise(1600, 20),
hiw3Head: 'transform-origin: left center; ' + (hiwInstant ? 'opacity: 1; transform: none;' : 'transition: opacity 350ms ease 1600ms, transform 850ms ' + easeOut + ' 2450ms; ' + (hiwOn ? 'opacity: 1; transform: scale(1);' : 'opacity: 0; transform: scale(2);')),
hiw3Body: rise(3050, 22),
setQWrap: (el) => { this.qWrap = el; }, setQStick: (el) => { this.qStick = el; },
qStickStyle: 'position: sticky; top: 48px; display: flex; flex-direction: column; gap: min(var(--s-intro), 5vh); transition: transform 250ms ease-out; transform: translateY(' + (S.qShift || 0) + 'px)',
qsentinels: Array.from({ length: 60 }, (_, i) => ({ ref: (el) => { this._qsent = this._qsent || []; this._qsent[i] = el; }, style: 'position: absolute; left: 0; width: 1px; height: 1px; top: ' + (i * 100 / 60) + '%' })),
qPhotoWrap: 'flex: 1 1 420px; min-width: 0; margin: 0; ' + (qStatic ? 'opacity: 1;' : 'transition: opacity 900ms cubic-bezier(.2,.8,.2,1), transform 900ms cubic-bezier(.2,.8,.2,1); ' + (qOn ? 'opacity: 1; transform: none;' : 'opacity: 0; transform: translateX(40px);')),
...(() => { const out = {}; const act = qPhotoOf[qOn ? qActive : 0]; [0, 1, 2, 3, 4].forEach((i) => { const on = i === act; const q = on ? qp : [1.04, 0, 0]; out['qPhoto' + i] = 'position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; display: block; transform-origin: 55% 45%; ' + (qStatic ? '' : 'transition: opacity 900ms ease, transform 1400ms cubic-bezier(.2,.8,.2,1); ') + 'opacity: ' + (on ? 1 : 0) + '; transform: scale(' + q[0] + ') translate(' + q[1] + '%, ' + q[2] + '%);'; }); const labOn = (act === 2 || act === 3) ? 1 : 0; [0, 1].forEach((k) => { out['qLab' + k] = "position: absolute; left: 18px; bottom: 16px; font-family: 'Open Sans', sans-serif; font-weight: 600; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #F6FBFF; " + (qStatic ? '' : 'transition: opacity 900ms ease; ') + 'opacity: ' + (k === labOn ? 1 : 0) + ';'; }); return out; })(),
qdot0: qdot(0), qdot1: qdot(1), qdot2: qdot(2), qdot3: qdot(3), qdot4: qdot(4),
setQuotes: (el) => { this.quotesEl = el; }, quote0: quoteAnim(0), quote1: quoteAnim(1), quote2: quoteAnim(2), quote3: quoteAnim(3), quote4: quoteAnim(4),
rvRef7: (el) => { this._rvEls = this._rvEls || []; this._rvEls[7] = el; }, rv7h: rv(7, 1, ''), rv7e: rv(7, 0),
rv7s: rv(7, 2, 'flex: 1 1 480px; min-width: 0; display: flex; flex-direction: column; gap: 20px; '),
rvRef8: (el) => { this._rvEls = this._rvEls || []; this._rvEls[8] = el; }, pf0: rv(8, 0, ''), pf1: rv(8, 2, ''), pf2: rv(8, 4, ''), pf3: rv(8, 6, ''), pfC: rv(8, 8, ''),
pfLine: rv(8, 9, 'margin: clamp(40px, 4vw, 56px) auto 0; max-width: 820px; text-align: center; font-size: clamp(20px, 2.2vw, 26px); line-height: 1.4; font-weight: 500; color: #F6FBFF; text-wrap: balance; '),
...(() => { const I = window.I18N; const lang = I ? I.lang : (S.lang || 'en'); const pick = (l) => () => { if (I) { if (l !== I.lang) I.setLang(l); } else this.setState({ lang: l }); }; return { langEn: lang === 'en' ? 'true' : 'false', langNl: lang === 'nl' ? 'true' : 'false', pickEn: pick('en'), pickNl: pick('nl') }; })(),
noticeOn: this.props.showNotice !== false && !S.noticeClosed,
closeNotice: () => this.setState({ noticeClosed: true }),
pgsent: Array.from({ length: 300 }, (_, i) => ({ ref: (el) => { this._pgs = this._pgs || []; this._pgs[i] = el; }, style: 'position: absolute; left: 0; width: 1px; height: 1px; top: ' + (i / 3) + '%' })),
ctaStyle: (() => { const base = 'background: #04C1E2; color: #03111E; text-decoration: none; font-weight: 600; font-size: 16px; padding: 12px 22px; border-radius: 999px; min-height: 44px; box-sizing: border-box; display: inline-flex; align-items: center; z-index: 45; '; const right = 'right: max(24px, calc((100% - 1248px) / 2 + 24px)); box-shadow: 0 10px 30px -8px rgba(0,0,0,0.6), 0 0 0 1px rgba(3,17,30,0.2); animation: ctaIn 400ms cubic-bezier(0.16, 1, 0.3, 1) both;'; if (!S.pinCta) return base; const gone = 'opacity: 0; visibility: hidden; pointer-events: none; transform: translateY(-8px); transition: opacity 250ms ease, transform 250ms ease, visibility 0s linear 250ms; '; if (S.ctaHide) return base + (S.canvasTop != null ? 'position: absolute; top: ' + (S.canvasTop + 16) + 'px; right: 24px; ' : 'position: fixed; top: 16px; right: max(24px, calc((100% - 1248px) / 2 + 24px)); ') + gone; if (S.canvasTop != null) return base + 'position: absolute; top: ' + (S.canvasTop + 16) + 'px; ' + right.replace('max(24px, calc((100% - 1248px) / 2 + 24px))', '24px'); return base + 'position: fixed; top: 16px; ' + right; })(),
chipExp: S.chipOpen ? 'true' : 'false',
chipToggle: () => this.setState({ chipOpen: !(this.state && this.state.chipOpen) }),
chipIcon: 'flex: none; width: 22px; height: 22px; border-radius: 999px; border: 1.5px solid currentColor; box-sizing: border-box; display: flex; align-items: center; justify-content: center; transition: transform 400ms cubic-bezier(0.16, 1, 0.3, 1); transform: rotate(' + (S.chipOpen ? 45 : 0) + 'deg);',
chipBody: 'display: grid; grid-template-rows: ' + (S.chipOpen ? '1fr' : '0fr') + '; opacity: ' + (S.chipOpen ? 1 : 0) + '; transition: grid-template-rows 450ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease;',
chip2Exp: S.chip2Open ? 'true' : 'false',
chip2Toggle: () => this.setState({ chip2Open: !(this.state && this.state.chip2Open) }),
chip2Icon: 'flex: none; width: 22px; height: 22px; border-radius: 999px; border: 1.5px solid currentColor; box-sizing: border-box; display: flex; align-items: center; justify-content: center; transition: transform 400ms cubic-bezier(0.16, 1, 0.3, 1); transform: rotate(' + (S.chip2Open ? 45 : 0) + 'deg);',
chip2Body: 'display: grid; grid-template-rows: ' + (S.chip2Open ? '1fr' : '0fr') + '; opacity: ' + (S.chip2Open ? 1 : 0) + '; transition: grid-template-rows 450ms cubic-bezier(0.16, 1, 0.3, 1), opacity 300ms ease;',
fCcode: F.ccode || '', onCcode: field('ccode'),
codeOff: !!(F.ccode || '').trim(), ccodeOff: !!(F.code || '').trim(),
codeLab: 'display: flex; flex-direction: column; gap: 6px; font-size: 14px; color: #A9BCCD; transition: opacity 250ms ease; opacity: ' + ((F.ccode || '').trim() ? 0.4 : 1) + ';',
ccodeLab: 'display: flex; flex-direction: column; gap: 6px; font-size: 14px; color: #A9BCCD; transition: opacity 250ms ease; opacity: ' + ((F.code || '').trim() ? 0.4 : 1) + ';',
fReqCode: !!F.reqCode, toggleReqCode: () => setF('reqCode', !F.reqCode),
rvRef6: (el) => { this._rvEls = this._rvEls || []; this._rvEls[6] = el; }, rv6h: rv(6, 1, 'flex: 1 1 240px; '),
rv5s: rv(5, 2),
rvRef5: (el) => { this._rvEls = this._rvEls || []; this._rvEls[5] = el; }, rv5h: rv(5, 1, ''),
rv5e: rv(5, 0),
rv4s: rv(4, 2),
rvRef4: (el) => { this._rvEls = this._rvEls || []; this._rvEls[4] = el; }, rv4h: rv(4, 1, ''),
rv4e: rv(4, 0),
qb0: qBeat(0), qb1: qBeat(1), qq: rv(3, 6, ''),
rvRef9: (el) => { this._rvEls = this._rvEls || []; this._rvEls[9] = el; },
rvRef10: (el) => { this._rvEls = this._rvEls || []; this._rvEls[10] = el; },
tn0: rvFast(10, 0, 'line-height: 2; margin: 0; ', 0.45),
tn1: rvFast(10, 180, "font-family: 'Space Grotesk', system-ui, sans-serif; font-weight: 700; font-size: clamp(22px, 5.2vw, 38px); line-height: 1.3; letter-spacing: 0.12em; color: #F6FBFF; text-wrap: balance; margin: 0.5em 0 0; "),
br0: rvFast(9, 0, 'line-height: 2; margin: 0; ', 0.45),
br1: rvFast(9, 180, "font-family: 'Space Grotesk', system-ui, sans-serif; font-weight: 700; font-size: clamp(22px, 5.2vw, 38px); line-height: 1.3; letter-spacing: 0.12em; color: #F86C73; text-wrap: balance; margin: 0.5em 0 0; "),
rv3s: rv(3, 10, 'display: flex; flex-wrap: wrap; gap: 32px clamp(32px, 5vw, 64px); align-items: center; '),
qSel0: qActive === 0 ? 'true' : 'false', qSel1: qActive === 1 ? 'true' : 'false', qSel2: qActive === 2 ? 'true' : 'false', qSel3: qActive === 3 ? 'true' : 'false', qSel4: qActive === 4 ? 'true' : 'false',
qPick0: () => this.qGo(0), qPick1: () => this.qGo(1), qPick2: () => this.qGo(2), qPick3: () => this.qGo(3), qPick4: () => this.qGo(4),
rvRef3: (el) => { this._rvEls = this._rvEls || []; this._rvEls[3] = el; }, rv3h: rv(3, 1, ''),
rv3e: rv(3, 0),
rv2s: rv(2, 2),
rvRef2: (el) => { this._rvEls = this._rvEls || []; this._rvEls[2] = el; }, rv2h: rv(2, 1, ''),
rv2e: rv(2, 0),
rvRef1: (el) => { this._rvEls = this._rvEls || []; this._rvEls[1] = el; }, rv1h: rv(1, 1, ''),
rv1e: rv(1, 0),
rv0s: rv(0, 2),
rvRef0: (el) => { this._rvEls = this._rvEls || []; this._rvEls[0] = el; }, rv0h: rv(0, 1, ''),
rv0e: rv(0, 0),
setCard0: (el) => { this.card0 = el; }, setCard1: (el) => { this.card1 = el; }, setCard2: (el) => { this.card2 = el; },
cardH0: cardAnim(0, 0), cardP0: cardAnim(0, 140), cardH1: cardAnim(1, 0), cardP1: cardAnim(1, 140), cardH2: cardAnim(2, 0), cardP2: cardAnim(2, 140),
graphFigStyle: 'margin: 0; display: flex; flex-direction: column; gap: min(40px, 3.5vh)',
setGraphWrap: (el) => { this.graphWrap = el; }, setGraphStick: (el) => { this.graphStick = el; }, setGraphBox: (el) => { this.graphBox = el; }, 
recBoxStyle: boxBase + ' left: 35.3%; top: 8.9%; width: 9.8%; height: 57.1%; background: rgba(120, 132, 200, 0.18); border: 2px dotted #3B4A8A;',
falBoxStyle: boxBase + ' left: 52.4%; top: 32.1%; width: 9.5%; height: 37.5%; background: rgba(20, 20, 20, 0.14); border: 2px dotted #222222;',
recTagStyle: tagBase + ' left: 31.5%; top: 2.2%; background: #04C1E2; color: #03111E; ' + shown('-1.2cqw'),
falTagStyle: tagBase + ' left: 51%; top: 70.6%; background: #F86C73; color: #03111E; ' + shown('1.2cqw'),
videoOpen: !!S.videoOpen,
openVideo: () => this._openVideo(),
videoWrap: (S.videoBox ? 'position: absolute; left: 0; right: 0; top: ' + S.videoBox.top + 'px; height: ' + S.videoBox.height + 'px; ' : 'position: fixed; inset: 0; ') + 'z-index: 1000; background: rgba(1, 8, 15, 0.88); display: flex; align-items: center; justify-content: center; padding: 24px; box-sizing: border-box',
closeVideo: () => this._closeVideo(),
stopClick: (e) => { if (e && e.stopPropagation) e.stopPropagation(); },
setVideo: (el) => { this.video = el; },
lengthOpts, workoutOpts, patternOpts, weekTabs, headers, rows,
stepDot1: stepDot(true), stepDot2: stepDot(complete), stepDot3: stepDot(!!S.confirmed),
isSame, isEach: !isSame, isDouble,
title: isDouble ? T('High Performer') : T('High Flyer'),
subtitle: isDouble ? T('60 minutes a week, four weeks') : T('30 minutes a week, four weeks'),
detail: isDouble ? T('Two workouts per session, plus a data review with your trainer.') : T('One focused workout per session.'),
slotText, slotColor: sameSel ? '#F6FBFF' : '#A9BCCD', picksList,
price: money(price), basePrice, deposit, hasClinic, due: money(price - deposit), nextClinic, payNote: hasClinic ? T('You\'ll be sent to a secure payment page. The remaining €') + money(price - deposit) + T(' is due by your first session.') : T('You\'ll be sent to a secure payment page. Your €') + deposit + T(' comes off your clinic price if you sign up.'), complete, incomplete: !complete, ctaHint,
yearOpts: [{ value: '', label: T('Choose a year'), sel: !F.year }].concat(Array.from({ length: 2008 - 1940 + 1 }, (_, i) => { const y = String(2008 - i); return { value: y, label: y, sel: F.year === y }; }), [{ value: 'before 1940', label: T('Before 1940'), sel: F.year === 'before 1940' }]),
genderOpts: [['', 'Choose one'], ['man', 'Man'], ['woman', 'Woman'], ['non-binary', 'Non-binary'], ['not listed', 'Not listed'], ['prefer not to say', 'Prefer not to say']].map(([v, l]) => ({ value: v, label: T(l), sel: (F.gender || '') === v })),
onYear: field('year'), onGender: field('gender'), fHeard: F.heard || '', onHeard: field('heard'), fComing: F.coming || '', onComing: field('coming'),
fName: F.name || '', fEmail: F.email || '', fPhone: F.phone || '', fTrain: F.train || '', fArea: F.area || '', fCode: F.code || '',
onName: field('name'), onEmail: field('email'), onPhone: field('phone'), onTrain: field('train'), onArea: field('area'), onCode: field('code'),
fHealth: !!F.health, fConsent: !!F.consent, fTerms: !!F.terms,
toggleHealth: () => setF('health', !F.health), toggleConsent: () => setF('consent', !F.consent), toggleTerms: () => setF('terms', !F.terms),
payOpts, medOpts, payLabel: pay === 'ideal' ? 'iDEAL' : T('card'),
bookingLines, firstText, confirmed, icsHref: icsFor(S.ref), hasIcs: !!icsFor(S.ref),
goYes: () => this.setState({ going: true }), showCheckout: (!!S.going || preview) && !confirmed,
showErr: (!!S.tried && missing.length > 0) || !!S.sendErr, errText: S.sendErr ? T('Something went wrong sending your booking. Try again, or email build@bravr.io.') : T('Still needed: ') + missing.join(', ') + '.',
fWebsite: F.website || '', onWebsite: field('website'),
sending: !!S.sending,
submitBooking, bookingRef: S.ref || '', editBooking: () => this.setState({ confirmed: false })
};
}
}

const PROPS = {"showNotice": true, "textRevealed": false, "quotePreview": 0, "stepsRevealed": false, "cardsRevealed": false, "graphFinal": false, "scoreTarget": 65, "previewCheckout": false};
function start() {
  const tpl = document.getElementById('page-tpl');
  const app = document.getElementById('app');
  window.BRAVR_PAGE = window.DCLite.mount(tpl, Component, PROPS, app, window.I18N.translateTree);
  const ns = document.querySelector('.noscript'); if (ns) ns.remove();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
