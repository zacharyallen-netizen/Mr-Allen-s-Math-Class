/* ───────────────────────────────────────────────────────────────
   copyright.js — the ownership notice at the bottom of every page (Dec 9, 2026, Zach: "copyright my entire website").
   Loaded by site-bar.js and brand.js (so nearly every page gets it with no edit), and by a one-line tag
   on the few pages that load neither:  <script src="../copyright.js?v=20261209a"></script>
   • writes one small line: © 2026 Zach Allen · Mr. Allen's Math Class. All rights reserved. · Terms of Use · Privacy
   • privacy.html added Dec 15, 2026 (Zach: "Privacy is ok")
   • a page that already has its own .site-footer gets the notice INSIDE that footer (no second line)
   • never on paper/PDF copies (?paper=1 / ?key=1), the music mini-player (?mini=1) or in print
   • the words live in NOTICE below; the year is the first year the site was published (2026) and grows by itself
   ─────────────────────────────────────────────────────────────── */
(function () {
  if (window.__copyrightNotice) return; window.__copyrightNotice = true;
  if (/[?&](paper|key|mini)=1/.test(location.search)) return;
  var me = document.currentScript && document.currentScript.src;
  var root = me ? me.replace(/copyright\.js(\?.*)?$/, '') : '';
  var y0 = 2026, y1 = new Date().getFullYear(), years = y1 > y0 ? y0 + '–' + y1 : String(y0);
  var NOTICE = '© ' + years + ' Zach Allen · Mr. Allen’s Math Class. All rights reserved.';

  function build() {
    if (document.getElementById('cr-notice')) return;
    var line = document.createElement('div'); line.id = 'cr-notice'; line.setAttribute('role', 'contentinfo');
    line.innerHTML = '<span>' + NOTICE + '</span> <a href="' + root + 'terms.html">Terms of Use</a> <a href="' + root + 'privacy.html">Privacy</a>';
    var old = document.querySelector('.site-footer');
    if (old && old.offsetParent !== null) {          // the hub pages already have a footer: put the notice there
      old.textContent = ''; old.appendChild(line); line.className = 'cr-in';
      setTimeout(function () { if (old.offsetParent === null) { line.remove(); build(); } }, 1500);   // a page that hides its footer (one problem at a time) gets its own line
      return;
    }
    var css = document.createElement('style');
    css.textContent = '#cr-notice{clear:both;margin:28px auto 0;padding:12px 16px 18px;text-align:center;font:400 12px/1.5 Inter,system-ui,sans-serif;color:inherit;opacity:.68}' +
      '#cr-notice a{color:inherit;text-decoration:underline;text-underline-offset:2px;margin-left:6px}' +
      '#cr-notice.cr-in{margin:0;padding:0;text-align:left;opacity:1;font-size:inherit}' +
      '@media print{#cr-notice{display:none!important}}';
    document.head.appendChild(css);
    document.body.appendChild(line);   // after everything else on the page
    setTimeout(function () {             // a full-screen game (fixed canvas, no page flow) gets a small pinned line instead
      var r = line.getBoundingClientRect(), fixedBody = /hidden/.test(getComputedStyle(document.body).overflow + getComputedStyle(document.documentElement).overflow);
      if (fixedBody || (r.top + scrollY) < document.documentElement.scrollHeight - 160) {
        line.style.cssText = 'position:fixed;right:8px;bottom:4px;max-width:60vw;margin:0;padding:2px 8px;font-size:10.5px;opacity:.55;z-index:5;pointer-events:auto;text-align:left;background:rgba(0,0,0,.25);border-radius:6px;color:#fff';
      }
    }, 600);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
