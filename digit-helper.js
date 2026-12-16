/* ───────────────────────────────────────────────────────────────
   digit-helper.js — the opt-in Digit helper (Dec 15, 2026, Zach: "a toggle to activate Digit"; the Dec 12 plan:
   "Stuck? Ask Digit" on practice and homework, off by default, a student's own choice).
   Loaded by site-settings.js only when the Settings switch "Digit helper" is on. Digit (the same original gold robot
   as the Skill Builders videos; the drawing is copied from grade8/skills/sbvideo.js — keep both the same) waits in
   the bottom-right corner of any page that shows problems. Tap Digit:
     1st tap on a problem: reads the problem out loud, presses the page's own Hint button and reads the hint.
     2nd tap: opens the page's own Step by step (if the problem has one), else points to Review the notes.
     3rd tap: says to ask Mr. Allen or a classmate.
   It only presses buttons the page already has; it never answers, never changes checking, scoring or sending.
   After a wrong answer Digit shows "Stuck? Tap me." (no sound). Spanish words when the page is in Español.
   ─────────────────────────────────────────────────────────────── */
(function () {
  if (window.DigitHelper) return;
  if (/[?&](paper|key|mini)=1/.test(location.search)) return;
  // Dec 16, 2026 (Zach): Digit only on notes, practice, Targeted Practice, pre-tests, EOG sets, tutorials, reviews and Skill Builders
  // lessons. Never on games, music, the Reset Room, hub pages or the benchmark reviews (test practice: no hints).
  var PATH = location.pathname.split('/').pop() || 'index.html';
  var ALLOW = /(notes|practice|pretest|eog|homework_turn_in|skill-builders-unit|tutorial|review|^volume|screener)/i, DENY = /(benchmark_review|eog_hub|arcade)/i;
  function allowed() { return ((ALLOW.test(PATH) && !DENY.test(PATH)) || /\/targets\/[^/]+$/.test(location.pathname) && PATH !== 'index.html'); }
  if (!allowed()) { window.DigitHelper = { on: function () {}, off: function () {}, ask: function () {}, box: function () { return null; }, here: false }; return; }
  var SS = window.SiteSettings;
  var BOX = '.pr-card,.q-card,div.qc,div.q,section.q,#cards > .card,div.np-q,div.chk,div.tw,.prob,.sb-q,.scr-q,.eogq,.q-wrap,.question,.vq,.fi-q,.sb-check';
  var HSEL = '[class*="hint"],[class*="why"],.ta-why,.note,.pr-hintbox,.sw-coach';
  var L = {
    en: { aria: 'Ask Digit for help', hi: 'Hi! Tap me when you are stuck.', read: "Let's read it together.", hint: 'Here is a hint.', nohint: 'This one has no hint. Read it once more, slowly. Tap me again and I will open the step-by-step helper.',
      tryit: 'Now you try. Tap me again if you still need help.', steps: 'Here is the step-by-step helper. Pick your first move.', notes: 'Look at the notes for this one. The link is under the problem.',
      ask: 'I showed you everything I have. Ask Mr. Allen or a classmate.', none: 'I do not see a problem on this screen.', stuck: 'Stuck? Tap me.', hide: 'Hide Digit for now' },
    es: { aria: 'Pídele ayuda a Digit', hi: '¡Hola! Tócame cuando te atasques.', read: 'Vamos a leerlo juntos.', hint: 'Aquí tienes una pista.', nohint: 'Este no tiene pista. Léelo otra vez, despacio. Tócame otra vez y abro el ayudante paso a paso.',
      tryit: 'Ahora inténtalo. Tócame otra vez si todavía necesitas ayuda.', steps: 'Aquí está el ayudante paso a paso. Elige tu primer paso.', notes: 'Mira los apuntes de este tema. El enlace está debajo del problema.',
      ask: 'Ya te mostré todo lo que tengo. Pregúntale al Sr. Allen o a un compañero.', none: 'No veo un problema en esta pantalla.', stuck: '¿Atascado? Tócame.', hide: 'Ocultar a Digit por ahora' }
  };
  function W() { return L[(SS && SS.lang() || 'en').slice(0, 2) === 'es' ? 'es' : 'en']; }
  var DIGIT = '<svg viewBox="0 0 200 300" aria-hidden="true"><ellipse cx="100" cy="288" rx="62" ry="9" fill="rgba(0,0,0,.3)"/><g class="dg-leg dg-leg-l"><rect x="70" y="232" width="20" height="46" rx="9" fill="#1E2D4F"/><rect class="dg-foot dg-foot-l" x="58" y="270" width="36" height="14" rx="7" fill="#E0A800"/></g><g class="dg-leg dg-leg-r"><rect x="110" y="232" width="20" height="46" rx="9" fill="#1E2D4F"/><rect class="dg-foot dg-foot-r" x="106" y="270" width="36" height="14" rx="7" fill="#E0A800"/></g><g class="dg-body"><g class="dg-arm dg-l"><rect x="10" y="160" width="46" height="16" rx="8" fill="#E0A800"/><circle cx="8" cy="168" r="11" fill="#FFC107" stroke="#E0A800" stroke-width="3"/></g><g class="dg-arm dg-r"><rect x="146" y="160" width="46" height="16" rx="8" fill="#E0A800"/><circle cx="194" cy="168" r="11" fill="#FFC107" stroke="#E0A800" stroke-width="3"/><rect class="dg-thumb" x="190" y="146" width="9" height="20" rx="4" fill="#FFC107" stroke="#E0A800" stroke-width="3"/></g><rect x="40" y="56" width="120" height="186" rx="34" fill="#FFC107" stroke="#E0A800" stroke-width="4"/><g class="dg-head"><g class="dg-ant"><line x1="100" y1="58" x2="100" y2="22" stroke="#1E2D4F" stroke-width="5"/><circle cx="100" cy="18" r="10" fill="#ff4d6a"/></g><rect x="54" y="74" width="92" height="74" rx="18" fill="#1E2D4F"/><g class="dg-eye"><ellipse cx="80" cy="104" rx="11" ry="13" fill="#fff"/><circle class="dg-pupil" cx="82" cy="106" r="5.5" fill="#1E2D4F"/></g><g class="dg-eye"><ellipse cx="120" cy="104" rx="11" ry="13" fill="#fff"/><circle class="dg-pupil" cx="122" cy="106" r="5.5" fill="#1E2D4F"/></g><ellipse class="dg-mouth" cx="100" cy="130" rx="13" ry="6" fill="#9ef7ff"/><circle cx="64" cy="128" r="6" fill="#ff8fa3" opacity=".7"/><circle cx="136" cy="128" r="6" fill="#ff8fa3" opacity=".7"/><path class="dg-sweat" d="M150 70 q6 10 0 16 q-6-6 0-16z" fill="#9ef7ff" stroke="#1E2D4F" stroke-width="2"/></g><rect x="66" y="166" width="68" height="44" rx="10" fill="#fff6d6" stroke="#E0A800" stroke-width="3"/><text x="100" y="197" text-anchor="middle" font-family="JetBrains Mono,monospace" font-size="24" font-weight="800" fill="#1E2D4F">+−×÷</text></g><g class="dg-bulb"><path d="M40 10 a16 16 0 1 1 20 15 v6 h-20 v-6 a16 16 0 0 1 0-15z" fill="#FFF3C4" stroke="#E0A800" stroke-width="3"/><rect x="40" y="33" width="20" height="6" rx="2" fill="#1E2D4F"/><line x1="20" y1="4" x2="27" y2="10" stroke="#FFC107" stroke-width="3"/><line x1="80" y1="4" x2="73" y2="10" stroke="#FFC107" stroke-width="3"/><line x1="50" y1="-8" x2="50" y2="0" stroke="#FFC107" stroke-width="3"/></g><g class="dg-sign"><rect x="128" y="20" width="62" height="62" rx="12" fill="#B42318"/><text x="159" y="68" text-anchor="middle" font-size="48" font-weight="900" fill="#fff" font-family="Inter">!</text></g><g class="dg-q"><text x="160" y="50" font-size="40" font-weight="900" fill="#FFC107" font-family="Inter">?</text><text x="182" y="22" font-size="26" font-weight="900" fill="#9ef7ff" font-family="Inter">?</text></g></svg>';
  var css = document.createElement('style'); css.id = 'dh-css';
  css.textContent =
    '#digit-helper{position:fixed;right:10px;bottom:8px;z-index:2147482900;display:flex;flex-direction:column;align-items:flex-end;gap:6px;font:500 14px/1.4 Inter,system-ui,sans-serif;pointer-events:none}' +
    '#digit-helper.off{display:none}html.dh-on body{padding-bottom:150px!important}@media (max-width:600px){html.dh-on body{padding-bottom:110px!important}}' +
    '#digit-helper .dh-bub{pointer-events:auto;max-width:min(300px,70vw);background:#fff;color:#1E2D4F;border:2px solid #E0A800;border-radius:14px 14px 4px 14px;padding:9px 12px;box-shadow:0 6px 18px rgba(30,45,79,.2);position:relative;margin-right:8px}' +
    '#digit-helper .dh-bub[hidden]{display:none}#digit-helper .dh-bub.quiet{background:#FFF6D6}' +
    '#digit-helper .dh-row{display:flex;align-items:flex-end;gap:2px;pointer-events:auto}' +
    '#digit-helper .dh-digit{background:none;border:0;padding:0;cursor:pointer;width:84px;height:126px;border-radius:14px}' +
    '#digit-helper .dh-digit:hover,#digit-helper .dh-digit:focus-visible{background:rgba(255,193,7,.18);outline:3px solid #FFC107;outline-offset:2px}' +
    '#digit-helper .dh-host{width:100%;height:100%;transition:transform .5s cubic-bezier(.3,.8,.3,1)}#digit-helper .dh-host svg{width:100%;height:100%;overflow:visible}' +
    '#digit-helper .dh-x{background:#1E2D4F;color:#fff;border:0;border-radius:50%;width:24px;height:24px;font:700 13px Inter,sans-serif;cursor:pointer;opacity:.7;align-self:flex-start}#digit-helper .dh-x:hover{opacity:1}' +
    '@media (max-width:600px){#digit-helper .dh-digit{width:64px;height:96px}}' +
    '@media print{#digit-helper{display:none!important}}' +
    /* Digit's parts and gestures (same as the Skill Builders videos) */
    '.dh-host .dg-arm{transform-box:fill-box;transform-origin:10% 50%;transition:transform .5s}.dh-host .dg-l{transform-origin:90% 50%;transform:rotate(30deg)}' +
    '.dh-host .dg-body{transform-box:fill-box;transform-origin:50% 100%;animation:dhbreathe 3.4s ease-in-out infinite}@keyframes dhbreathe{50%{transform:scaleY(1.014)}}' +
    '.dh-host .dg-head{transform-box:fill-box;transform-origin:50% 100%;transition:transform .4s}' +
    '.dh-host .dg-pupil{transform-box:fill-box;transform-origin:center;transition:transform .35s;animation:dhglance 9s infinite}@keyframes dhglance{0%,55%,70%,100%{transform:none}60%,65%{transform:translateX(3px)}}' +
    '.dh-host .dg-leg{transform-box:fill-box;transform-origin:50% 0}.dh-host .dg-foot{transform-box:fill-box;transform-origin:15% 50%}' +
    '.dh-host .dg-bulb,.dh-host .dg-sweat,.dh-host .dg-sign,.dh-host .dg-q,.dh-host .dg-thumb{opacity:0;transition:opacity .35s}' +
    '.dh-host .dg-mouth{transform-box:fill-box;transform-origin:center}.dh-host.talk .dg-mouth{animation:dhtalk .18s ease-in-out infinite alternate}@keyframes dhtalk{from{transform:scaleY(.3)}to{transform:scaleY(1.2)}}' +
    '.dh-host.talk .dg-head{animation:dhtalkhead 1.1s ease-in-out infinite alternate}@keyframes dhtalkhead{to{transform:translateY(2%) rotate(-1.5deg)}}' +
    '.dh-host .dg-eye{transform-box:fill-box;transform-origin:center;transition:transform .3s;animation:dhblink 4s infinite}@keyframes dhblink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}' +
    '.dh-host .dg-ant{transform-box:fill-box;transform-origin:50% 100%;animation:dhant 2s ease-in-out infinite alternate}@keyframes dhant{from{transform:rotate(-10deg)}to{transform:rotate(10deg)}}' +
    '.dh-host.wave .dg-r{animation:dhwave .7s ease-in-out infinite alternate}@keyframes dhwave{from{transform:rotate(-70deg)}to{transform:rotate(-120deg)}}' +
    '.dh-host.idea .dg-l{transform:rotate(150deg)}.dh-host.idea .dg-bulb{opacity:1}.dh-host.idea .dg-ant circle{fill:#FFC107}' +
    '.dh-host.point .dg-r{transform:rotate(-140deg)}.dh-host.point{transform:rotate(-4deg)}' +
    '.dh-host.think .dg-r{transform:rotate(-140deg)}.dh-host.think .dg-q{opacity:1}' +
    '.dh-host.thumbs .dg-r{transform:rotate(-75deg)}.dh-host.thumbs .dg-thumb{opacity:1}.dh-host.thumbs{animation:dhhop .5s ease-out 1}@keyframes dhhop{40%{transform:translateY(-6%)}}' +
    '.dh-host.hop{animation:dhhop .5s ease-out 2}' +
    '@media (prefers-reduced-motion:reduce){.dh-host,.dh-host *{animation:none!important}}';
  document.head.appendChild(css);

  var host = document.createElement('div'); host.id = 'digit-helper'; host.className = 'notranslate'; host.setAttribute('translate', 'no');
  host.innerHTML = '<div class="dh-bub" hidden role="status" aria-live="polite"></div><div class="dh-row"><button type="button" class="dh-digit"><div class="dh-host">' + DIGIT + '</div></button><button type="button" class="dh-x" aria-label="">✕</button></div>';
  var bub = host.querySelector('.dh-bub'), fig = host.querySelector('.dh-host'), btn = host.querySelector('.dh-digit'), xb = host.querySelector('.dh-x');
  function mount() { if (!host.isConnected) document.documentElement.appendChild(host); /* on <html>, not <body>: one-at-a-time.js hides body children that are not the current problem */ btn.setAttribute('aria-label', W().aria); xb.setAttribute('aria-label', W().hide); xb.title = W().hide; }

  function pose(p) { fig.className = 'dh-host ' + (p || ''); }
  var bubT = null;
  function bubble(t, quiet, keep) { clearTimeout(bubT); bub.textContent = t; bub.hidden = false; bub.classList.toggle('quiet', !!quiet); if (!keep) bubT = setTimeout(function () { bub.hidden = true; }, 7000); }
  var busy = false;
  function say(text, p, cb) {
    bubble(text, false, true); pose((p || '') + ' talk');
    var done = function () { pose(p || ''); if (cb) cb(); };
    if (!(SS && SS.speak(text, done))) setTimeout(done, Math.min(5000, 900 + text.length * 45));
  }
  function visible(el) { return !!(el && el.getClientRects().length) && getComputedStyle(el).visibility !== 'hidden'; }
  function findBox() {
    var all = [].filter.call(document.querySelectorAll(BOX), function (b) { return visible(b) && !b.closest('#digit-helper') && (b.textContent || '').trim().length > 8; });
    // the smallest visible box that is not inside another visible box's answer area: prefer boxes with an answer control
    var withAns = all.filter(function (b) { return b.querySelector('input,button,select,.ta-btn,.mcbtn'); });
    var list = withAns.length ? withAns : all; if (!list.length) return null;
    // inner-most first
    list = list.filter(function (b) { return !list.some(function (o) { return o !== b && b.contains(o); }); });
    var mid = window.innerHeight / 2, best = null, bd = 1e9;
    list.forEach(function (b) { var r = b.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - mid); if (r.bottom > 0 && r.top < window.innerHeight && d < bd) { bd = d; best = b; } });
    return best || list[0];
  }
  function textOf(el) { var t = (window.FX && FX.text) ? FX.text(el) : (SS ? SS.speakText(el.innerText || el.textContent) : (el.innerText || '')); return String(t).replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}]/gu, ' ').replace(/\s+/g, ' ').trim(); }
  function button(box, re) { return [].filter.call(box.querySelectorAll('button,a'), function (b) { return visible(b) && !b.disabled && re.test((b.textContent || '').trim()); })[0] || null; }
  function dataHint(box) {
    try {
      var hw = (location.search.match(/[?&]hw=([^&#]+)/) || [])[1], m = (box.querySelector('.pgnum') || {}).textContent || '';
      var n = (m.match(/Problem\s+(\d+)/) || [])[1];
      if (hw && n && window.HWCheck && HWCheck.hint) { var h = HWCheck.hint(hw, +n) || (HWCheck.whyTap ? HWCheck.whyTap(hw, +n, '') : '');   /* no hint = the skill's common mistakes */ return h ? (SS ? SS.speakText(h) : h) : ''; }
    } catch (e) { } return '';
  }
  function hintEls(box) { return [].filter.call(box.querySelectorAll(HSEL), function (e) { return visible(e) && !e.matches('button') && (e.textContent || '').trim().length > 2; }); }

  function ask() {
    if (busy) return; var box = findBox(), Wd = W();
    if (!box) { say(Wd.none, 'think'); return; }
    var step = +(box.dataset.dhStep || 0);
    busy = true;
    var end = function () { busy = false; };
    if (step === 0) {
      box.dataset.dhStep = '1';
      say(Wd.read, 'point', function () {
        var t = textOf(box); if (!t) t = '…';
        say(t, 'think', function () {
          var hb = button(box, /^(💡\s*)?(hint|pista)\b/i);
          if (!hb) {
            var ht0 = dataHint(box);   // Targeted Practice number boxes keep their hint in HWCheck (no button until the 2nd miss)
            if (ht0) say(Wd.hint + ' ' + ht0, 'idea', function () { say(Wd.tryit, 'thumbs', end); });
            else say(Wd.nohint, 'idea', function () { say(Wd.tryit, 'thumbs', end); });
            return;
          }
          var before = hintEls(box); hb.click(); try { hb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { }
          setTimeout(function () {
            var now = hintEls(box).filter(function (e) { return before.indexOf(e) < 0; });
            now = now.filter(function (e) { return !now.some(function (o) { return o !== e && o.contains(e); }); });   // outer-most new boxes only
            var ht = now.map(function (e) { return textOf(e); }).join(' ').trim();
            if (!ht) { var all = hintEls(box); ht = all.map(function (e) { return textOf(e); }).join(' ').trim(); }
            say(Wd.hint + (ht ? ' ' + ht : ''), 'idea', function () { say(Wd.tryit, 'thumbs', end); });
          }, 700);
        });
      });
      return;
    }
    if (step === 1) {
      box.dataset.dhStep = '2';
      var sb = button(box, /step by step|paso a paso/i);
      if (sb) { sb.click(); try { sb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { } say(Wd.steps, 'point', end); return; }
      var nl = button(box, /review the notes|notes|apuntes/i);
      if (nl) { say(Wd.notes, 'point', end); return; }
      say(Wd.ask, 'wave', end); return;
    }
    say(Wd.ask, 'wave', end);
  }
  btn.addEventListener('click', ask);
  xb.addEventListener('click', function () { host.classList.add('off'); document.documentElement.classList.remove('dh-on'); try { sessionStorage.setItem('dh-hide', '1'); } catch (e) { } if (SS) SS.stop(); });

  // after a wrong answer (student-fx flashes red): a quiet "Stuck? Tap me." once per problem
  function hookFX() {
    if (!window.FX || FX.__dh) { if (!window.FX) setTimeout(hookFX, 1500); return; }
    FX.__dh = 1; var f = FX.flash;
    FX.flash = function (el, kind, quiet) { try { if (kind === 'no' && !host.classList.contains('off')) { var b = el && el.closest ? el.closest(BOX) : null; if (!b || !b.dataset.dhNudged) { if (b) b.dataset.dhNudged = '1'; bubble(W().stuck, true); pose('hop'); setTimeout(function () { pose(''); }, 1200); } } } catch (e) { } return f.apply(this, arguments); };
  }
  function on() { mount(); host.classList.remove('off'); document.documentElement.classList.add('dh-on'); try { sessionStorage.removeItem('dh-hide'); } catch (e) { } bubble(W().hi, true); pose('wave'); setTimeout(function () { pose(''); }, 2500); }
  function off() { host.classList.add('off'); document.documentElement.classList.remove('dh-on'); if (SS) SS.stop(); }
  window.DigitHelper = { on: on, off: off, ask: ask, box: findBox, here: true };
  function start() {
    mount(); hookFX();
    var hidden = false; try { hidden = sessionStorage.getItem('dh-hide') === '1'; } catch (e) { }
    if (hidden) host.classList.add('off'); else { document.documentElement.classList.add('dh-on'); pose('wave'); setTimeout(function () { pose(''); }, 2500); }
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
