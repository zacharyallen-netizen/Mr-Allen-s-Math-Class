/* Math 1 — student supports (Dec 13, 2026, site review items 3 + 5; Mr. Allen chose tap answers).
   Loaded on every Math 1 notes/practice page AFTER the page's own engine. It never changes a question, an answer
   or the page's own checker; it only changes how the student answers and what help is on the screen:
     1. Tap answers: a typed expression / inequality / point / solution-set / word answer becomes tap choices
        (the right answer + the page's own list of common mistakes, each with its note). The tap puts the typed form
        in the hidden box and presses the page's own Check, so the page's checker still grades it and names the
        mistake. A wrong choice is crossed out. Numbers stay typed (a number is allowed).
     2. A Hint button on every problem (the problem's own hint; a plain one when it has none).
     3. "Show full solution" waits until the 3rd miss (same as 8th grade).
     4. Exponents and fractions are drawn properly in choices (x^8 → x⁸, (y−b)/m stacked).
     5. The shared 8th grade pieces: one problem at a time (practice), one section at a time (notes), the Read /
        sound / streak look (student-fx), Save my work and Send my work (score-send) with first-try + final per problem.
   Four page engines exist in Math 1; `adapt()` finds which one the page uses.
   Off with ?paper=1 / ?key=1 (printing). `?debug` exposes window.__M1S. */
(function () {
  'use strict';
  if (/[?&](paper|key)=1\b/.test(location.search)) return;
  var ROOT = (function () { var s = document.querySelector('script[src*="m1-student.js"]'); return s ? s.src.replace(/math1\/m1-student\.js.*$/, '') : '../'; })();
  var V = '20261213a';
  var PAGE = location.pathname.replace(/.*\//, '');
  var UNIT = (PAGE.match(/unit(\d)/) || [])[1] || '';
  var STD = { 1: 'NC.M1.A-SSE.1', 2: 'NC.M1.F-IF.1', 3: 'NC.M1.A-REI.6', 4: 'NC.M1.F-BF.2', 5: 'NC.M1.S-ID.1', 6: 'NC.M1.A-APR.1', 7: 'NC.M1.F-IF.4', 8: 'NC.M1.G-GPE.4' };
  var IS_NOTES = /notes/.test(PAGE);
  var TAPK = { expr: 1, ineq: 1, text: 1, pt: 1, point: 1, poly: 1, factor: 1, set: 1, range: 1 };   // typed kinds that become taps

  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function load(src, cb) { var s = document.createElement('script'); s.src = src; s.onload = cb || null; document.head.appendChild(s); return s; }

  /* ---------- which engine is this page? ---------- */
  function adapt() {
    if (window.M1 && M1.S && M1.S.items) return { name: 'm34', spec: function (id) { return M1.S.items[id]; }, kind: function (sp) { return sp.kind; },
      wrongs: function (sp) { return (sp.miss || []).map(function (m) { return { v: m.v !== undefined ? m.v : { op: m.op, n: m.n }, m: m.m }; }); }, check: function (id) { M1.check(id); } };
    var SPc = window.SPEC || window.SP;
    if (SPc && typeof window.check === 'function' && typeof window.judge === 'function') return { name: 'm56', spec: function (id) { return SPc[id]; }, kind: function (sp) { return sp.type; },
      wrongs: function (sp) { return (sp.fb || []).map(function (f) { return { v: f[0], m: f[1] }; }); }, check: function (id) { window.check(id); } };
    if (window.Q && typeof window.check === 'function') return { name: 'm12', spec: function (id) { return Q[id]; }, kind: function (sp) { return sp.kind; },
      wrongs: function (sp) { return (sp.wrong || []).map(function (f) { return { v: f[0], m: f[1] }; }); }, check: function (id) { window.check(id); } };
    if (window.K78) return { name: 'm78', spec: function (id) { var c = document.getElementById(id), q = c && c.getAttribute('data-q'); if (!q) return null; try { var sp = JSON.parse(q); sp.hint = sp.hint || sp.h; return sp; } catch (e) { return null; } },
      kind: function (sp) { return sp.t; }, wrongs: function (sp) { return (sp.traps || []).map(function (t) { return { v: t.v, m: t.m }; }); }, check: function (id) { K78.check(id); } };
    return null;
  }

  /* ---------- draw a typed answer the way it should look ---------- */
  function supHtml(e) { e = String(e).replace(/^\((.*)\)$/, '$1').replace(/^\{(.*)\}$/, '$1'); return '<sup>' + esc(e.replace(/-/g, '−')) + '</sup>'; }
  function exprHtml(s) {
    s = String(s).trim();
    // a fraction (A)/(B), (A)/B or A/(B) → stacked
    var fr = s.match(/^\(?([^()]+)\)?\s*\/\s*\(?([^()]+)\)?$/);
    if (fr && /[a-z]/.test(s)) return '<span class="ta-fr"><span>' + exprHtml(fr[1]) + '</span><span>' + exprHtml(fr[2]) + '</span></span>';
    var out = '', i = 0, m;
    while (i < s.length) {
      var rest = s.slice(i);
      if ((m = rest.match(/^\^(\{[^}]*\}|\([^)]*\)|-?[\w.]+)/))) { out += supHtml(m[1]); i += m[0].length; continue; }
      if ((m = rest.match(/^(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)(?=\^)/))) { out += esc(m[1]) + '(' + esc(m[2]) + ')'; i += m[0].length; continue; }   // 200*2^t → 200(2)^t
      if ((m = rest.match(/^(\d+(?:\.\d+)?)\*(\d+(?:\.\d+)?)(?=[a-z])/))) { out += esc(m[1]) + '(' + esc(m[2]) + ')'; i += m[0].length; continue; }   // 20000*0.85t → 20000(0.85)t
      if (rest.charAt(0) === '*') { var nx = rest.charAt(1), pv = s.charAt(i - 1); out += (/[a-z)]/.test(nx) || /[a-z)]/.test(pv)) ? '' : ' · '; i++; continue; }
      if ((m = rest.match(/^\s*([+\-−])\s*/)) && i > 0 && !/[(^*/]$/.test(s.slice(0, i).trim())) { out += ' ' + (m[1] === '+' ? '+' : '−') + ' '; i += m[0].length; continue; }
      if (rest.charAt(0) === '-') { out += '−'; i++; continue; }
      if (rest.charAt(0) === '_') { m = rest.match(/^_(\{[^}]*\}|[\w]+)/); out += '<sub>' + esc(m[1].replace(/[{}]/g, '')) + '</sub>'; i += m[0].length; continue; }
      out += esc(rest.charAt(0)); i++;
    }
    return out.replace(/<=/g, '≤').replace(/>=/g, '≥').replace(/\s+/g, ' ');
  }
  function numTxt(n) { return String(n).replace('-', '−'); }
  function disp(kind, v, sp) {
    if (kind === 'pt' || kind === 'point') return '(' + numTxt(v[0]) + ', ' + numTxt(v[1]) + ')';
    if (kind === 'set') return (Array.isArray(v) ? v : [v]).map(numTxt).join(' and ');
    if (kind === 'ineq') return esc(sp.v || 'y') + ' ' + ({ '>': '>', '<': '<', '>=': '≥', '<=': '≤' }[v.op] || v.op) + ' ' + numTxt(v.n);
    if (kind === 'range') return numTxt(v.lo) + ' ' + (v.il ? '≤' : '<') + ' ' + (v.vr || 'x') + ' ' + (v.ih ? '≤' : '<') + ' ' + numTxt(v.hi);
    if (kind === 'text') return esc(String(v).split('|')[0].replace(/\\/g, ''));
    return exprHtml(v);
  }
  function typed(kind, v, sp) {   // what the page's own checker expects in the box
    if (kind === 'pt' || kind === 'point') return '(' + v[0] + ', ' + v[1] + ')';
    if (kind === 'set') return (Array.isArray(v) ? v : [v]).join(', ');
    if (kind === 'ineq') return (sp.v || 'y') + ' ' + v.op + ' ' + v.n;
    if (kind === 'range') return v.lo + ' ' + (v.il ? '<=' : '<') + ' ' + (v.vr || 'x') + ' ' + (v.ih ? '<=' : '<') + ' ' + v.hi;
    if (kind === 'text') return String(v).split('|')[0].replace(/\\/g, '');
    return String(v);
  }
  function rightOf(kind, sp) {   // the right answer in typed form
    if (kind === 'ineq') return { op: sp.op, n: sp.n };
    if (kind === 'range') return { lo: sp.lo, hi: sp.hi, il: sp.il, ih: sp.ih, vr: sp.vr };
    if (kind === 'text') { if (sp.show) return sp.show.replace(/<[^>]+>/g, ''); var a = Array.isArray(sp.ans) ? sp.ans[0] : sp.ans; return String(a).replace(/[\\()?|^$]/g, ''); }
    return typeof sp.ans === 'function' ? sp.ans() : sp.ans;
  }
  function sameV(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  /* ---------- per-card wiring ---------- */
  /* extra wrong choices where a page lists fewer than two common mistakes (so a tap set has 3+ choices) */
  var EXTRA_ALL = {
    'unit4-practice.html': { c3: [{ v: 'neither', m: 'One of them grows faster for large x. Look at the table: which one is bigger when x = 10?' }] }
  };
  var AD = null, EXTRA = EXTRA_ALL[PAGE] || {}, STATE = { tap: {}, misses: {}, first: {} };
  function cards() { return [].slice.call(document.querySelectorAll('.chk[id]')); }
  function fbOf(card) { return card.querySelector('.chk-fb'); }
  function isFormatMsg(t) { return /^(Type|Tap|Hmm|I can|I could|Pick|Fill|Choose)/.test(t.replace(/^Not yet\.\s*/, '')); }

  function mountTaps(card, sp) {
    var id = card.id, kind = AD.kind(sp), inp = document.getElementById(id + '-in') || card.querySelector('input');
    if (!inp || !TAPK[kind] || inp.dataset.taMounted) return false;
    var wr = AD.wrongs(sp).concat(EXTRA[id] || []), right = rightOf(kind, sp);
    if (right == null) return false;
    wr = wr.concat(autoWrongs(kind, right, wr));
    // drop wrong choices that equal the answer or each other
    var seen = {}, list = [{ v: right, ok: true }];
    seen[typed(kind, right, sp)] = 1;
    wr.forEach(function (w, i) { var t = typed(kind, w.v, sp); if (seen[t]) return; seen[t] = 1; list.push({ v: w.v, m: w.m, extra: i >= AD.wrongs(sp).length }); });
    if (list.length < 3) return false;   // not enough choices: stays typed (listed by __M1S.typed)
    // shuffle, stable per page load
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t2 = list[i]; list[i] = list[j]; list[j] = t2; }
    var row = document.createElement('div'); row.className = 'ta-row' + (list.some(function (c) { return typed(kind, c.v, sp).length > 16; }) ? ' col' : ''); row.setAttribute('role', 'group');
    var btns = [];
    list.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ta-btn'; b.innerHTML = disp(kind, c.v, sp); b.setAttribute('data-t', typed(kind, c.v, sp)); if (c.extra) b.dataset.m1sWhy = c.m;
      b.addEventListener('click', function (e) { e.preventDefault(); if (b.disabled) return; btns.forEach(function (x) { x.classList.toggle('sel', x === b); });
        inp.value = typed(kind, c.v, sp); STATE.tap[id] = b; AD.check(id); });
      row.appendChild(b); btns.push(b); });
    inp.dataset.taMounted = '1'; inp.classList.add('ta-hid'); inp.tabIndex = -1; inp.setAttribute('aria-hidden', 'true');
    var host = inp.closest('.val-chk') || inp.parentNode; host.parentNode.insertBefore(row, host.nextSibling);
    // the page's own Check button is not needed for a tap
    var cb = host.querySelector('button'); if (cb && /check/i.test(cb.textContent)) cb.style.display = 'none';
    var lbl = card.querySelector('.chk-q, .q, .q-text, .prompt');
    if (lbl) { stripTips(lbl); if (!/tap one/i.test(lbl.textContent)) { var t = document.createElement('span'); t.className = 'm1s-tap'; t.textContent = ' Tap one.'; lbl.appendChild(t); } }
    return true;
  }

  /* typing tips make no sense once the answer is a tap: "(Use ^ for a power, like 5(2)^x.)", "Type it like (2, 3).", "Type a point." */
  var TIP = /\s*\((Use|Type) [^.]*\.\)|\s*(Type|Write) (it|a point|your answer|the answer)[^.]*\.|\s*Use \^[^.]*\./g;
  function stripTips(el) { var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, list = []; while ((n = w.nextNode())) list.push(n); list.forEach(function (tn) { if (TIP.test(tn.nodeValue)) { TIP.lastIndex = 0; tn.nodeValue = tn.nodeValue.replace(TIP, ''); } TIP.lastIndex = 0; }); }
  /* a^b in a note or hint → superscript (notes and hints are the page's own words) */
  function supText(html) { return String(html).replace(/([\w)\]])\^(\{[^}]*\}|\([^)]*\)|-?\w+)/g, function (m, a, e) { return a + supHtml(e); }); }
  /* common-mistake choices the overlay can build itself when a page lists fewer than two (same rules as 8th grade tap-answers) */
  function autoWrongs(kind, right, have) {
    var out = [], n = (have || []).length;
    if (n >= 3) return out;
    if (kind === 'pt' || kind === 'point') {
      var x = right[0], y = right[1];
      var cands = [[[y, x], 'You switched x and y. The x-value (across) comes first, then y (up or down).'],
        [[-x, y], 'Check the sign of x. Left of the y-axis is negative; right is positive.'],
        [[x, -y], 'Check the sign of y. Below the x-axis is negative; above is positive.'],
        [[x, y + 1], 'The x is right. Read the y-value again: go straight across to the y-axis.'],
        [[x + 1, y], 'The y is right. Read the x-value again: go straight down (or up) to the x-axis.']];
      cands.forEach(function (c) { if (out.length + n >= 3) return; if (c[0][0] === x && c[0][1] === y) return; if ((have || []).some(function (h) { return h.v && h.v[0] === c[0][0] && h.v[1] === c[0][1]; })) return; out.push({ v: c[0], m: c[1] }); });
    }
    return out;
  }
  function hintOf(sp, card) {
    var h = sp && (sp.hint || sp.h);
    if (h) return h;
    if (sp && sp.eg) return 'The answer has the form ' + exprHtml(sp.eg) + '. Read the numbers in the problem and put them in that form.';
    if (card.classList.contains('mc') || (sp && /^(mc|pick|fix)$/.test(AD.kind(sp) || ''))) return 'Rule out the choices you know are wrong first. Then compare the ones left with the picture or the numbers in the question.';
    return 'Read the question again and find the numbers it gives you. Then do one step at a time.';
  }
  function addHint(card, sp) {
    if (card.querySelector('.ta-hintbtn')) return;
    var h = hintOf(sp, card), fb = fbOf(card);
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ta-hintbtn'; b.textContent = '💡 Hint';
    b.addEventListener('click', function () { var n = card.querySelector('.ta-why.hint'); if (n) { n.remove(); return; } n = document.createElement('div'); n.className = 'ta-why hint'; n.setAttribute('role', 'status'); n.innerHTML = '<b>Hint: </b>' + supText(h); (fb || card).parentNode.insertBefore(n, fb ? fb.nextSibling : null); });
    var where = card.querySelector('.ta-row') || card.querySelector('.val-chk') || card.querySelector('.chk-opts') || fb;
    if (where) where.parentNode.insertBefore(b, where.nextSibling); else card.appendChild(b);
  }

  function gateSolution(card) {
    var btns = [].filter.call(card.querySelectorAll('button'), function (b) { return /show (full )?(solution|answer)|show me/i.test(b.textContent); });
    btns.forEach(function (b) { b.classList.add('m1s-gated'); b.dataset.m1sGate = '1'; });
    return btns;
  }
  function onFeedback(card) {
    var fb = fbOf(card); if (!fb) return;
    var id = card.id, txt = fb.textContent.trim(), ok = /^✓/.test(txt) || /\bc\b/.test(fb.className) && !/\bx\b/.test(fb.className);
    if (!txt) return;
    var b = STATE.tap[id];
    if (!ok && !b && isFormatMsg(txt)) return;   // a typed box with a format problem is not a miss; a tap always is
    if (!ok && b && b.dataset.m1sWhy) fb.innerHTML = 'Not yet. ' + b.dataset.m1sWhy;
    if (/\^/.test(fb.innerHTML) && !fb.dataset.m1sSup) { fb.dataset.m1sSup = '1'; fb.innerHTML = supText(fb.innerHTML); setTimeout(function () { delete fb.dataset.m1sSup; }, 50); }
    if (b) { b.classList.remove('sel'); b.classList.add(ok ? 'ok' : 'no'); if (!ok) b.disabled = true; STATE.tap[id] = null; }
    if (ok) { card.querySelectorAll('.ta-btn').forEach(function (x) { x.disabled = true; }); card.querySelectorAll('[data-m1s-gate]').forEach(function (x) { x.classList.remove('m1s-gated'); }); }
    else { STATE.misses[id] = (STATE.misses[id] || 0) + 1; if (STATE.misses[id] >= 3) card.querySelectorAll('[data-m1s-gate]').forEach(function (x) { x.classList.remove('m1s-gated'); }); }
    if (STATE.first[id] === undefined) STATE.first[id] = ok;
    if (window.ScoreSend && !card.dataset.m1sDone) { try { ScoreSend.record(id, ok, { std: STD[UNIT], band: 4, label: (card.querySelector('.chk-q, .q') || {}).textContent }); } catch (e) {} }
    if (ok) card.dataset.m1sDone = '1';
    if (window.FX && FX.mark) try { FX.mark(ok ? 'ok' : 'no'); } catch (e) {}
  }

  function css() {
    var s = document.createElement('style'); s.id = 'm1s-css';
    s.textContent = '.m1s-gated{display:none!important}.m1s-tap{font-weight:500;color:#5B6576}' +
      '.ta-row{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 2px}.ta-row.col{flex-direction:column}' +
      '.ta-btn{font:600 16px/1.35 Inter,system-ui,sans-serif;background:#fff;color:#1E2D4F;border:1.5px solid #B9C0D0;border-radius:9px;padding:9px 16px;min-height:46px;min-width:56px;cursor:pointer;text-align:left}' +
      '.ta-btn:hover{border-color:#1E2D4F}.ta-btn.sel{border-color:#1E2D4F;box-shadow:inset 0 0 0 1.5px #1E2D4F}.ta-btn.ok{border-color:#15803D;background:#F0FAF3;color:#14532D}.ta-btn.no{border-color:#E4A8A1;background:#FEF3F2;color:#8A2A1F;text-decoration:line-through;opacity:.8}' +
      '.ta-btn:disabled{cursor:default}.ta-fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;font-size:.9em;margin:0 .15em}.ta-fr>span:first-child{border-bottom:1.5px solid currentColor;padding:0 .18em .06em}.ta-fr>span:last-child{padding:.06em .18em 0}' +
      '.ta-hid{position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important}' +
      '.ta-hintbtn{font:600 14px Inter,system-ui,sans-serif;background:#fff;color:#1E2D4F;border:1.5px solid #1E2D4F;border-radius:8px;padding:7px 12px;min-height:38px;cursor:pointer;margin:8px 8px 0 0}' +
      '.ta-why{font:15px/1.5 Inter,system-ui,sans-serif;background:#FFF6D6;border:1px solid #F3D77A;border-radius:8px;padding:8px 12px;margin:8px 0;color:#1E2D4F}.ta-why b{color:#7A5A00}';
    document.head.appendChild(s);
  }

  function setup() {
    AD = adapt(); if (!AD) return;
    css();
    var typedLeft = [];
    cards().forEach(function (card) {
      var sp = AD.spec(card.id);
      if (sp) { var tapped = mountTaps(card, sp); var inp = document.getElementById(card.id + '-in') || card.querySelector('input'); if (!tapped && inp && TAPK[AD.kind(sp)]) typedLeft.push(card.id); }
      addHint(card, sp); gateSolution(card);
      var fb = fbOf(card); if (fb) new MutationObserver(function () { onFeedback(card); }).observe(fb, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    });
    // shared pieces
    if (!document.querySelector('script[src*="student-fx.js"]')) load(ROOT + 'student-fx.js?v=' + V);
    if (!window.ScoreSend && !document.querySelector('script[src*="score-send.js"]')) {
      var mount = document.getElementById('ss-mount'); if (!mount) { mount = document.createElement('div'); mount.id = 'ss-mount'; var last = cards().slice(-1)[0]; (last ? last.parentNode : document.body).appendChild(mount); }
      var after = function () { load(ROOT + 'score-send.js?v=' + V, function () { try { ScoreSend.setup({ kind: 'practice', unit: 'M1 U' + UNIT, page: 'Math 1 Unit ' + UNIT + (IS_NOTES ? ' Notes' : ' Practice'), mount: '#ss-mount', std: STD[UNIT], band: 4 }); } catch (e) {} }); };
      if (window.TRACKER_CONFIG) after(); else load(ROOT + 'tracker-config.js', after);
    }
    if (IS_NOTES) { if (!window.NF) window.NF = { sections: 'section.topic' }; load(ROOT + 'notes-flow.js?v=' + V); }
    else load(ROOT + 'grade8/one-at-a-time.js?v=' + V);
    // one Read button per card (student-fx matches both .chk and an inner div.q on some notes pages)
    setTimeout(function () { cards().forEach(function (c) { var r = c.querySelectorAll('.fx-read'); for (var i = 1; i < r.length; i++) r[i].remove(); }); }, 1500);
    window.__M1S = { adapter: AD.name, typed: typedLeft, state: STATE, disp: disp, exprHtml: exprHtml };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
