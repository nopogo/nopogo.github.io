/* Keeps every big headline to its intended line count at any screen width.
   A headline written as two lines (with a <br>) stays exactly two lines; any other stays at one or two.
   If a line would wrap, the headline's font size is stepped down until it fits (never below 22px). */
(function () {
  var MIN = 22, style = document.createElement('style'); style.id = 'fit-heads'; document.head.appendChild(style);
  function lineCount(h) {
    var ys = [], fs = parseFloat(getComputedStyle(h).fontSize), tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) {
      if (!n.data.trim()) continue;
      var r = document.createRange(); r.selectNodeContents(n); var rs = r.getClientRects();
      for (var i = 0; i < rs.length; i++) { var t = rs[i].top; if (rs[i].width > 1 && !ys.some(function (y) { return Math.abs(y - t) < fs * 0.4; })) ys.push(t); }
    }
    return ys.length;
  }
  function segments(h) { return h.innerHTML.split(/<br\s*\/?>/i).filter(function (x) { return x.replace(/<[^>]+>/g, '').trim(); }).length; }
  var busy = false;
  function fit() {
    if (busy) return; busy = true;
    style.textContent = '';
    var heads = [].slice.call(document.querySelectorAll('h1, h2, h3')).filter(function (h) { return h.offsetParent !== null && parseFloat(getComputedStyle(h).fontSize) >= 28; });
    var rules = [];
    heads.forEach(function (h, i) {
      var allowed = Math.max(segments(h), 1); if (allowed === 1) allowed = 2;
      if (lineCount(h) <= allowed) { delete h.dataset.fh; return; }
      h.dataset.fh = String(i);
      var fs = parseFloat(getComputedStyle(h).fontSize);
      while (fs > MIN) { fs -= 1; h.style.setProperty('font-size', fs + 'px', 'important'); if (lineCount(h) <= allowed) break; }
      h.style.removeProperty('font-size');
      rules.push('[data-fh="' + i + '"]{font-size:' + fs + 'px!important}');
    });
    style.textContent = rules.join('\n');
    busy = false;
  }
  var t = 0; function soon() { clearTimeout(t); t = setTimeout(fit, 60); }
  window.addEventListener('resize', soon);
  window.addEventListener('load', soon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(soon);
  new MutationObserver(function (ms) { if (!busy && ms.some(function (m) { return m.type !== 'attributes'; })) soon(); }).observe(document.body, { childList: true, characterData: true, subtree: true });
  soon();
  window.BRAVR_FIT_HEADS = fit;
})();
