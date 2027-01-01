/* ───────────────────────────────────────────────────────────────
   MATH FACTS LINE (Jan 1, 2027, Zach: the Fun Math Facts & History page "is a little buried ... a scroll, that can be
   minimized, that shares this information at the top of each page without taking up much space"; he chose the main pages only).
   A thin scrolling line: today in math history (or the next date that has an entry), then 6 fun facts. The facts change every
   day. Tap one to open it on math-facts.html. "Hide" folds the line into a small button; the choice is remembered on this device.
   Data: math-line-data.js, built from math-facts.html by  node _build/math_line/make.js.   Loaded by site-bar.js.
   Pauses on hover and focus. Reduced motion: no scrolling, one item at a time with a Next button.   ?mathline=1 shows it anywhere.
   ─────────────────────────────────────────────────────────────── */
(function () {
  if (window.__mathLine || /[?&](paper|key|mini)=1/.test(location.search)) return; window.__mathLine = true;
  var me = document.currentScript, root = me ? me.src.replace(/math-line\.js(\?.*)?$/, '') : '', V = (me && /\?v=\w+/.exec(me.src) || [''])[0];
  var p = new URL(location.href).pathname, base = new URL(root || './', location.href).pathname, rel = p.indexOf(base) === 0 ? p.slice(base.length) : p; if (!rel || /\/$/.test(rel)) rel += 'index.html';
  var SHOW = /^(index|class-information)\.html$|^grade8\/(index|unit[1-9]|units3-4|arcade|grading|durable-skills|skill-builders|8th_grade_eog_hub|benchmarks|anchor_charts|formulas|vocabulary|tools|materials_index)\.html$|^grade8\/(math-science|math-finlit|Fluency-Lab-Package\/fluency-lab)\/index\.html$|^math1\/(index|unit[1-8]|arcade|class-information)\.html$/;
  if (!SHOW.test(rel) && !/[?&]mathline=1/.test(location.search)) return;
  var KEY = 'math-line', RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function items() {
    var D = window.MATH_LINE, now = new Date(), base = new Date(now.getFullYear(), now.getMonth(), now.getDate()), out = [], k, d, ev;
    for (k = 0; k < 366; k++) { d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + k); ev = D.hist.filter(function (h) { return h[0] === d.getMonth() + 1 && h[1] === d.getDate(); }); if (ev.length) break; }
    ev.forEach(function (h) { out.push({ lab: k ? 'Coming up ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }) : 'Today in math history', t: h[3].replace(/\.$/, '') + (h[2] ? ' (' + h[2] + ')' : ''), x: '', h: 'math-facts.html' }); });
    var day = Math.floor((base - new Date(2026, 0, 1)) / 864e5), n = D.facts.length;
    for (k = 0; k < 6; k++) { var f = D.facts[(((day * 6 + k) * 7) % n + n) % n]; out.push({ lab: 'Fun fact', t: f[1], x: f[2], h: 'math-facts.html#fact-' + (f[0] + 1) }); }   // 7 and the number of facts share no factor, so every fact gets its turn
    return out;
  }
  function one(i, hide) { return '<a class="ml-i" href="' + root + i.h + '"' + (hide ? ' tabindex="-1"' : '') + '><em>' + i.lab + '</em><b>' + i.t + '</b>' + (i.x ? ' <span>' + i.x + '</span>' : '') + '</a>'; }

  function draw() {
    var L = items(), st = document.createElement('style'); st.textContent =
      '#math-line{position:relative;z-index:49;font:500 14px/1.2 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1E2D4F}' +
      '#math-line .ml-bar{display:flex;align-items:center;height:32px;background:#FFF6D6;border-bottom:1px solid #EBCB6B;overflow:hidden}' +
      '#math-line .ml-h{flex:none;display:flex;align-items:center;height:100%;padding:0 12px;background:#FFE08A;color:#1E2D4F;font:700 13px "Source Serif 4",Georgia,serif;text-decoration:none}#math-line .ml-h:hover{background:#FFC107}' +
      '#math-line .ml-win{flex:1;min-width:0;overflow:hidden;white-space:nowrap}' +
      '#math-line .ml-run{display:inline-block;white-space:nowrap;animation:ml-move var(--ml-dur,120s) linear infinite}#math-line:hover .ml-run,#math-line:focus-within .ml-run{animation-play-state:paused}' +
      '#math-line .ml-i{color:#1E2D4F;text-decoration:none;padding:7px 26px 7px 18px;display:inline-block}#math-line .ml-i:hover b,#math-line .ml-i:focus-visible b{text-decoration:underline}#math-line .ml-i:focus-visible{outline:2px solid #1E2D4F;outline-offset:-3px}' +
      '#math-line em{font-style:normal;font-weight:700;color:#7A5300;margin-right:8px}#math-line b{font-weight:700}#math-line .ml-i span{color:#46506A;margin-left:4px}#math-line sup{font-size:.72em;line-height:0}' +
      '#math-line button{flex:none;height:32px;min-width:44px;border:0;background:none;color:#1E2D4F;font:600 13px Inter,system-ui,sans-serif;padding:0 12px;cursor:pointer}#math-line button:hover{background:#FFE08A}#math-line button:focus-visible{outline:2px solid #1E2D4F;outline-offset:-3px}' +
      '#math-line .ml-tab{display:none;position:absolute;right:14px;top:0;height:26px;border:1px solid #EBCB6B;border-top:0;border-radius:0 0 9px 9px;background:#FFF6D6;font-size:12.5px}' +
      '#math-line.min{height:0}#math-line.min .ml-bar{display:none}#math-line.min .ml-tab{display:block}' +
      '#math-line.still .ml-run{animation:none;display:block}#math-line.still .ml-i{display:none;overflow:hidden;text-overflow:ellipsis}#math-line.still .ml-i.on{display:block}#math-line:not(.still) .ml-next{display:none}' +
      '@keyframes ml-move{from{transform:translateX(0)}to{transform:translateX(-50%)}}@media (max-width:640px){#math-line .ml-h{font-size:0;padding:0 9px}#math-line .ml-h::after{content:"\\2728";font-size:14px}#math-line button{padding:0 9px}}@media print{#math-line{display:none}}';
    document.head.appendChild(st);
    var bar = document.createElement('div'); bar.id = 'math-line'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', 'Math facts and math history');
    bar.innerHTML = '<div class="ml-bar"><a class="ml-h" href="' + root + 'math-facts.html" title="Open Fun Math Facts &amp; Today in Math History" aria-label="Math facts page">Math Facts</a><div class="ml-win"><div class="ml-run"><span>' + L.map(function (i) { return one(i); }).join('') + '</span>' + (RM ? '' : '<span aria-hidden="true">' + L.map(function (i) { return one(i, 1); }).join('') + '</span>') + '</div></div><button type="button" class="ml-next">Next</button><button type="button" class="ml-x" aria-label="Hide the math facts line">Hide</button></div><button type="button" class="ml-tab" aria-label="Show the math facts line">Math facts \u25BE</button>';
    var run = bar.querySelector('.ml-run');
    function speed() { if (run.scrollWidth) run.style.setProperty('--ml-dur', Math.max(40, Math.round(run.scrollWidth / 2 / 45)) + 's'); }
    function min(v, focus) { bar.classList.toggle('min', v); if (!v) speed(); if (focus) bar.querySelector(v ? '.ml-tab' : '.ml-x').focus({ preventScroll: true }); }
    bar.querySelector('.ml-x').onclick = function () { set('min'); min(true, 1); }; bar.querySelector('.ml-tab').onclick = function () { set('open'); min(false, 1); };
    if (RM) { bar.classList.add('still'); var all = bar.querySelectorAll('.ml-i'), at = 0; all[0].classList.add('on'); bar.querySelector('.ml-next').onclick = function () { all[at].classList.remove('on'); at = (at + 1) % all.length; all[at].classList.add('on'); }; }
    var tk = document.getElementById('top-ticker'); if (tk) tk.parentNode.insertBefore(bar, tk.nextSibling); else document.body.insertBefore(bar, document.body.firstChild);   // Top Students stays on top
    var cs = getComputedStyle(document.body); bar.style.margin = '-' + cs.paddingTop + ' -' + cs.paddingRight + ' ' + cs.paddingTop + ' -' + cs.paddingLeft;   // edge to edge on pages with a padded body
    min(get() === 'min'); if (document.fonts && document.fonts.ready) document.fonts.ready.then(speed);
  }
  function go() { if (document.body) draw(); else document.addEventListener('DOMContentLoaded', draw); }
  if (window.MATH_LINE) go(); else { var s = document.createElement('script'); s.src = root + 'math-line-data.js' + V; s.onload = go; document.head.appendChild(s); }
})();
