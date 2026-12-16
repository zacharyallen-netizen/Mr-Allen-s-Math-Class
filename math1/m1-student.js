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
  var TAPK = { expr: 1, ineq: 1, text: 1, pt: 1, point: 1, poly: 1, factor: 1, set: 1, range: 1, line: 1 };   // typed kinds that become taps

  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function load(src, cb) { var s = document.createElement('script'); s.src = src; s.onload = cb || null; document.head.appendChild(s); return s; }

  /* ---------- which engine is this page? ---------- */
  function adapt() {
    if (window.M1 && M1.S && M1.S.items) return { name: 'm34', spec: function (id) { return M1.S.items[id]; }, kind: function (sp) { return sp.kind; },
      wrongs: function (sp) { return (sp.miss || []).map(function (m) { return { v: m.v !== undefined ? m.v : { op: m.op, n: m.n }, m: m.m }; }); }, check: function (id) { M1.check(id); } };
    var SPc = (window.M && M.SPEC) || window.SPEC || window.SP, Mchk = (window.M && M.check) || window.check;
    if (SPc && typeof Mchk === 'function') return { name: 'm56', spec: function (id) { return SPc[id]; }, kind: function (sp) { return sp.type; },
      wrongs: function (sp) { var fb = sp.fb; if (!fb) return []; if (Array.isArray(fb)) return fb.map(function (f) { return { v: f[0], m: f[1] }; }); return Object.keys(fb).map(function (k) { return { v: k, m: fb[k] }; }); }, check: function (id) { Mchk(id); } };
    var Qo = (window.M1 && M1.Q) || window.Q, Qchk = (window.M1 && M1.Q && M1.check) || window.check;
    if (Qo && typeof Qchk === 'function') return { name: 'm12', spec: function (id) { return Qo[id]; }, kind: function (sp) { return sp.kind; }, ivar: function () { return 'x'; },
      wrongs: function (sp) { return (sp.wrong || []).map(function (f) { return sp.kind === 'ineq' ? { v: { op: f[1], n: f[0] }, m: f[2] } : sp.kind === 'range' ? { v: { lo: f[0], hi: f[1], il: sp.il, ih: sp.ih, vr: sp.vr }, m: f[2] } : { v: f[0], m: f[1] }; }); }, check: function (id) { Qchk(id); } };
    if (window.K78) return { name: 'm78', spec: function (id) { var c = document.getElementById(id), q = c && c.getAttribute('data-q'); if (!q) return null; try { var sp = JSON.parse(q); sp.hint = sp.hint || sp.h; return sp; } catch (e) { return null; } },
      kind: function (sp) { return sp.t; }, ivar: function () { return 'y'; },
      wrongs: function (sp) { return (sp.traps || []).map(function (t) { return { v: sp.t === 'ineq' && t.v && t.v.op ? { op: t.v.op, n: t.v.v } : t.v, m: t.m }; }); }, check: function (id) { K78.check(id); } };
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
  function polyStr(a, b, c) { var t = a ? ((a === 1 ? '' : a === -1 ? '-' : a) + 'x²') : ''; if (b) t += (t ? (b < 0 ? ' − ' : ' + ') : (b < 0 ? '-' : '')) + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x'; if (c) t += (t ? (c < 0 ? ' − ' : ' + ') : (c < 0 ? '-' : '')) + Math.abs(c); return t || '0'; }
  function slopeTxt(m) { var f = fr(m); return (f === 1 ? '' : f === -1 ? '-' : (typeof f === 'string' ? '(' + f + ')' : f)) + 'x'; }
  function lineStr(L) { if (L.vert) return 'x = ' + L.x; var t = 'y = ' + (L.m === 0 ? '' : slopeTxt(L.m)), b = fr(Math.abs(L.b || 0)); if (L.b || L.m === 0) t += (L.m === 0 ? (L.b < 0 ? '-' : '') : (L.b < 0 ? ' - ' : ' + ')) + (typeof b === 'string' ? '(' + b + ')' : b); return t; }
  function lineHtml(L) {   // stacked fractions for a fractional slope or intercept
    var st = function (f) { var m = /^(-?)(\d+)\/(\d+)$/.exec(String(f)); return m ? (m[1] ? '−' : '') + '<span class="ta-fr"><span>' + m[2] + '</span><span>' + m[3] + '</span></span>' : numTxt(f); };
    if (L.vert) return 'x = ' + numTxt(L.x);
    var m = fr(L.m), b = fr(L.b || 0), t = 'y = ';
    if (m !== 0) t += (m === 1 ? '' : m === -1 ? '−' : st(m)) + 'x';
    if (b || m === 0) t += (m === 0 ? '' : (b < 0 || /^-/.test(String(b)) ? ' − ' : ' + ')) + (m === 0 ? st(b) : st(String(b).replace(/^-/, '')));
    return t;
  }
  function frHtml(n) { var f = fr(n), m = /^(-?)(\d+)\/(\d+)$/.exec(String(f)); return m ? (m[1] ? '−' : '') + '<span class="ta-fr"><span>' + m[2] + '</span><span>' + m[3] + '</span></span>' : numTxt(f); }
  function ivar(sp) { return (AD && AD.ivar) ? AD.ivar(sp) : (typeof sp.v === 'string' ? sp.v : 'y'); }
  function fr(n) {   // 8/3 → "8/3" (a non-terminating decimal shown as a fraction)
    if (typeof n !== 'number' || Number.isInteger(n) || Math.abs(n * 100 - Math.round(n * 100)) < 1e-9) return n;
    for (var d = 2; d <= 24; d++) if (Math.abs(n * d - Math.round(n * d)) < 1e-9) return Math.round(n * d) + '/' + d;
    return Math.round(n * 100) / 100;
  }
  function disp(kind, v, sp) {
    if (kind === 'pt' || kind === 'point') return '(' + numTxt(v[0]) + ', ' + numTxt(v[1]) + ')';
    if (kind === 'set') return (Array.isArray(v) ? v : [v]).map(numTxt).join(' and ');
    if (kind === 'ineq') return esc(ivar(sp)) + ' ' + ({ '>': '>', '<': '<', '>=': '≥', '<=': '≤' }[v.op] || v.op) + ' ' + frHtml(v.n);
    if (kind === 'range') return numTxt(v.lo) + ' ' + (v.il ? '≤' : '<') + ' ' + (v.vr || 'x') + ' ' + (v.ih ? '≤' : '<') + ' ' + numTxt(v.hi);
    if (kind === 'text') return esc(String(v).split('|')[0].replace(/\\/g, '').replace(/^(\d+)-(\d+)$/, '$1–$2'));
    if (kind === 'line') return lineHtml(v);
    return exprHtml(v);
  }
  function typed(kind, v, sp) {   // what the page's own checker expects in the box
    if (kind === 'pt' || kind === 'point') return '(' + v[0] + ', ' + v[1] + ')';
    if (kind === 'set') return (Array.isArray(v) ? v : [v]).join(', ');
    if (kind === 'ineq') return ivar(sp) + ' ' + v.op + ' ' + fr(v.n);
    if (kind === 'range') return v.lo + ' ' + (v.il ? '<=' : '<') + ' ' + (v.vr || 'x') + ' ' + (v.ih ? '<=' : '<') + ' ' + v.hi;
    if (kind === 'text') return String(v).split('|')[0].replace(/\\/g, '');
    if (kind === 'line') return lineStr(v);
    return String(v);
  }
  /* integer factoring of ax² + bx + c (Math 1 Unit 6 'factor' items): "(x + 3)(x + 4)", "3x(x + 4)", "(x + 3)(x − 3)" */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function coefs(str) { var t = String(str).replace(/\s+/g, '').replace(/−/g, '-').replace(/²/g, '^2').replace(/\*/g, '').replace(/\((-?[\d.]+)\)/g, '$1'), a = 0, b = 0, c = 0, re = /([+-]?)(\d*\.?\d*)(x(?:\^(\d))?)?/g, m; while ((m = re.exec(t)) && m[0]) { var sg = m[1] === '-' ? -1 : 1, n = m[2] === '' ? 1 : +m[2], k = m[3] ? (m[4] ? +m[4] : 1) : 0; if (!m[3] && m[2] === '') continue; if (k === 2) a += sg * n; else if (k === 1) b += sg * n; else c += sg * n; } return [a, b, c]; }
  function lin(p, q) { var t = (p === 1 ? '' : p === -1 ? '-' : p) + 'x'; return '(' + t + (q < 0 ? ' - ' + (-q) : q > 0 ? ' + ' + q : '') + ')'; }
  function factorStr(str) {
    var k = coefs(str), a = k[0], b = k[1], c = k[2]; if (!a) return null;
    var g = gcd(gcd(a, b), c) || 1; if (a < 0) g = -g; a /= g; b /= g; c /= g; var pre = g === 1 ? '' : g === -1 ? '-' : String(g);
    if (c === 0) { var h = gcd(a, b); return pre + (h * 1 === 1 ? '' : h) + 'x' + lin(a / h, b / h).replace(/^\(/, '(').replace(/\)$/, ')').replace(/^\((\d*)x/, '($1x'); }
    function divs(n) { var d = []; n = Math.abs(n); for (var i = 1; i <= n; i++) if (n % i === 0) d.push(i, -i); return d; }
    var da = divs(a), dc = divs(c);
    for (var i = 0; i < da.length; i++) for (var j = 0; j < dc.length; j++) { var p = da[i], r = a / p, q = dc[j], sN = c / q; if (p <= 0 && r <= 0) continue; if (p * sN + q * r === b) { if (p < 0) { p = -p; q = -q; r = -r; sN = -sN; } return pre + lin(p, q) + lin(r, sN); } }
    return null;
  }
  function rightOf(kind, sp) {   // the right answer in typed form
    if (AD && AD.name === 'm78') { if (kind === 'ineq') return { op: sp.a.op, n: sp.a.v }; if (kind === 'line') return sp.a; if (kind === 'expr') { var kk = coefs(sp.a); return /x/.test(sp.a) && (kk[0] || kk[1]) && !/[^-+*^().\dx ]/.test(String(sp.a).replace(/\s/g, '')) ? polyStr(kk[0], kk[1], kk[2]) : sp.a; } return sp.a; }
    if (kind === 'ineq') return { op: sp.op, n: (AD && AD.name === 'm12') ? sp.v : sp.n };   // Unit 1/2 specs use n for the question number
    if (kind === 'poly' && sp.ans && typeof sp.ans === 'object') return (window.M && M.pstr) ? M.pstr(sp.ans) : null;
    if (kind === 'factor' && sp.ans && typeof sp.ans === 'object') { var ps = (window.M && M.pstr) ? M.pstr(sp.ans) : null; return ps ? factorStr(ps) : null; }
    if (kind === 'text' && sp.accept) return sp.accept[0];
    if (kind === 'range') return { lo: sp.lo, hi: sp.hi, il: sp.il, ih: sp.ih, vr: sp.vr };
    if (kind === 'text') { if (sp.show) return sp.show.replace(/<[^>]+>/g, ''); var a = Array.isArray(sp.ans) ? sp.ans[0] : sp.ans; return String(a).replace(/[\\()?|^$]/g, ''); }
    return typeof sp.ans === 'function' ? sp.ans() : sp.ans;
  }
  function sameV(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  /* ---------- per-card wiring ---------- */
  /* extra wrong choices where a page lists fewer than two common mistakes (so a tap set has 3+ choices) */
  var EXTRA_ALL = {
    'unit4-practice.html': { c3: [{ v: 'neither', m: 'One of them grows faster for large x. Look at the table: which one is bigger when x = 10?' }] },
    'unit8-practice.html': { b4: { force: true, right: { v: 'sqrt(45)', d: '√45' }, wrongs: [{ v: '9', d: '9', m: 'You added 3 + 6. Square first: 9 + 36 = 45. Then take √.' }, { v: '45', d: '45', m: 'Almost: 9 + 36 = 45 is the SQUARE of the distance. Take the square root.' }, { v: 'sqrt(13)', d: '√13', m: 'Check Δy: 4 − (−2) = 6, not 2. Then 3² + 6² = 45.' }] } }
  };
  var AD = null, EXTRA = EXTRA_ALL[PAGE] || {}, STATE = { tap: {}, misses: {}, first: {} };
  function cards() { return [].slice.call(document.querySelectorAll('.chk[id]')); }
  function fbOf(card) { return card.querySelector('.chk-fb'); }
  function isFormatMsg(t) { return /^(Type|Tap|Hmm|I can|I could|Pick|Fill|Choose)/.test(t.replace(/^Not yet\.\s*/, '')); }

  function mountTaps(card, sp) {
    var id = card.id, kind = AD.kind(sp), inp = document.getElementById(id + '-in') || card.querySelector('input'), X = EXTRA[id];
    if (!inp || inp.dataset.taMounted) return false;
    if (X && X.force) {   // a page-specific tap set (display text given per choice)
      var lst = [{ v: X.right.v, d: X.right.d, ok: true }].concat(X.wrongs.map(function (w) { return { v: w.v, d: w.d, m: w.m, extra: true }; }));
      return mountList(card, inp, lst, function (c) { return esc(c.d); }, function (c) { return c.v; });
    }
    if (!TAPK[kind]) return false;
    var wr = AD.wrongs(sp).concat(X || []), right = rightOf(kind, sp);
    if (right == null) return false;
    wr = wr.concat(autoWrongs(kind, right, wr));
    // drop wrong choices that equal the answer or each other
    var seen = {}, list = [{ v: right, ok: true }];
    seen[typed(kind, right, sp)] = 1;
    wr.forEach(function (w, i) { var t = typed(kind, w.v, sp); if (seen[t]) return; seen[t] = 1; list.push({ v: w.v, m: w.m, extra: i >= AD.wrongs(sp).length }); });
    if (list.length < 3) return false;   // not enough choices: stays typed (listed by __M1S.typed)
    return mountList(card, inp, list, function (c) { return disp(kind, c.v, sp); }, function (c) { return typed(kind, c.v, sp); });
  }
  function mountList(card, inp, list, dispFn, typedFn) {
    var id = card.id;
    // shuffle, stable per page load
    for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t2 = list[i]; list[i] = list[j]; list[j] = t2; }
    var row = document.createElement('div'); row.className = 'ta-row' + (list.some(function (c) { return typedFn(c).length > 16; }) ? ' col' : ''); row.setAttribute('role', 'group');
    var btns = [];
    list.forEach(function (c) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ta-btn'; b.innerHTML = dispFn(c); b.setAttribute('data-t', typedFn(c)); if (c.m) b.dataset.m1sWhy = c.m; if (c.extra) b.dataset.m1sExtra = '1';
      b.addEventListener('click', function (e) { e.preventDefault(); if (b.disabled) return; btns.forEach(function (x) { x.classList.toggle('sel', x === b); });
        inp.value = typedFn(c); STATE.tap[id] = b; AD.check(id); });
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
  function stripTips(el) {
    var h = el.innerHTML, h2 = h.replace(/\s*Give the exact answer, like sqrt\([^)]*\), or round to 2 decimals\./g, '').replace(/\s*\((Use|Type) [^()]*?(<[^>]+>[^<]*<\/[^>]+>[^()]*?)*\.\)/g, '').replace(/\s*(Type|Write) (it|a point|your answer|the answer) like\s*(<span[^>]*>[^<]*<\/span>|[^.<]+)\.?/g, '').replace(/\s*Use \^[^.<]*\./g, '');
    if (h2 !== h) el.innerHTML = h2;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, list = []; while ((n = w.nextNode())) list.push(n); list.forEach(function (tn) { if (TIP.test(tn.nodeValue)) { TIP.lastIndex = 0; tn.nodeValue = tn.nodeValue.replace(TIP, ''); } TIP.lastIndex = 0; });
  }
  function stackTips(el) {   // "like 1/4" inside a question → a stacked fraction (the student still types 1/4)
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, list = []; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (tn) { if (!/(^|[^\w/.])\d+\/\d+(?![\w/])/.test(tn.nodeValue)) return; var sp = document.createElement('span'); sp.innerHTML = esc(tn.nodeValue).replace(/(^|[^\w/.])(\d+)\/(\d+)(?![\w/])/g, function (m, pre, a, b) { return pre + '<span class="ta-fr"><span>' + a + '</span><span>' + b + '</span></span>'; }); tn.parentNode.replaceChild(sp, tn); });
  }
  /* a^b in a note or hint → superscript (notes and hints are the page's own words) */
  function supText(html) { return String(html).replace(/([\w)\]])\^(\{[^}]*\}|\([^)]*\)|-?\w+)/g, function (m, a, e) { return a + supHtml(e); }); }
  /* common-mistake choices the overlay can build itself when a page lists fewer than two (same rules as 8th grade tap-answers) */
  function autoWrongs(kind, right, have) {
    var out = [], n = (have || []).length;
    if (n >= 3) return out;
    if (kind === 'line' && right && right.m !== undefined) {
      var ml = right.m, bl = right.b || 0, sm = function (a, b2) { return Math.abs(a.m - b2.m) < 1e-9 && Math.abs((a.b || 0) - (b2.b || 0)) < 1e-9; };
      [[Number.isInteger(ml) && Number.isInteger(bl) ? { m: bl, b: ml } : { m: ml, b: bl }, 'You switched the slope and the y-intercept. The slope goes with x.'], [{ m: -ml, b: bl }, 'Check the sign of the slope: does the line go up or down from left to right?'],
       [{ m: (ml !== 0 && Math.abs(ml) !== 1) ? 1 / ml : ml + 1, b: bl }, (ml !== 0 && Math.abs(ml) !== 1) ? 'The slope is rise over run, not run over rise.' : 'Count the rise and the run again between two clear points.'], [{ m: ml, b: -bl }, 'Check the y-intercept: where does the line cross the y-axis?']]
        .forEach(function (c) { if (out.length + n >= 3) return; if (sm(c[0], right)) return; if ((have || []).some(function (h) { return h.v && h.v.m !== undefined && sm(h.v, c[0]); })) return; out.push({ v: c[0], m: c[1] }); });
    }
    if (kind === 'ineq' && right && right.op) {
      var FLIP = { '>': '<', '<': '>', '>=': '<=', '<=': '>=' }, STRICT = { '>': '>=', '<': '<=', '>=': '>', '<=': '<' };
      [[{ op: FLIP[right.op], n: right.n }, 'The sign is flipped the wrong way. The sign flips ONLY when you multiply or divide both sides by a negative number.'],
       [{ op: STRICT[right.op], n: right.n }, 'Check the sign: ' + (/=/.test(right.op) ? 'the original has "or equal to" (≥ or ≤), so keep the line under it.' : 'the original is strict (> or <), so no "or equal to".')],
       [{ op: right.op, n: -right.n }, 'Check the sign of the number. Undo each step carefully.']].forEach(function (c) { if (out.length + n >= 3) return; if ((have || []).some(function (h) { return h.v && h.v.op === c[0].op && h.v.n === c[0].n; })) return; out.push({ v: c[0], m: c[1] }); });
    }
    if (kind === 'range' && right && right.lo !== undefined) {
      var R = right, ov = R.vr === 'y' ? 'x' : 'y', same = function (a, b) { return a.lo === b.lo && a.hi === b.hi && !!a.il === !!b.il && !!a.ih === !!b.ih && (a.vr || 'x') === (b.vr || 'x'); };
      var cs2 = [[{ lo: R.lo, hi: R.hi, il: !R.il, ih: !R.ih, vr: R.vr }, 'Look at the dots again: a solid dot (●) is included (≤), an open dot (○) is not (<).'],
        [{ lo: R.lo, hi: R.hi, il: true, ih: true, vr: R.vr }, 'One end is an open dot, so that end is NOT included: use < there.'],
        [{ lo: R.lo, hi: R.hi, il: R.il, ih: R.ih, vr: ov }, (R.vr === 'y' ? 'Range' : 'Domain') + ' uses ' + (R.vr || 'x') + '. Domain = the x-values (left to right); range = the y-values (bottom to top).'],
        [{ lo: R.lo - 1, hi: R.hi, il: R.il, ih: R.ih, vr: R.vr }, 'Read the left end again: where does the graph start?']];
      cs2.forEach(function (c) { if (out.length + n >= 3) return; if (same(c[0], R)) return; if ((have || []).some(function (h) { return h.v && same(h.v, c[0]); })) return; out.push({ v: c[0], m: c[1] }); });
    }
    if (kind === 'set' && Array.isArray(right) && right.length === 2) {
      var a = right[0], bq = right[1], cs = [[[-a, -bq], 'You kept the numbers from the factors. x − 2 = 0 gives x = +2: each solution is the OPPOSITE of the number in its factor.'], [[a], 'There are two solutions. Set EACH factor equal to 0.'], [[a, -bq], 'One sign is off. Set each factor to 0 and solve it on its own.']];
      cs.forEach(function (c) { if (out.length + n >= 3) return; if (JSON.stringify(c[0].slice().sort()) === JSON.stringify(right.slice().sort())) return; out.push({ v: c[0], m: c[1] }); });
    }
    if (kind === 'poly' && typeof right === 'string') {
      var k = coefs(right), A = k[0], B = k[1], Cc = k[2];
      var ps = function (a, b, c) { var t = (a === 1 ? '' : a === -1 ? '-' : a) + 'x²'; if (b) t += (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x'; if (c) t += (c < 0 ? ' − ' : ' + ') + Math.abs(c); return t; };
      [[ps(A, 0, Cc), 'You forgot the two middle boxes. Multiply the outer and inner terms too, then add them.'], [ps(A, -B, Cc), 'Check the signs of the x-terms. A negative times a positive is negative.'], [ps(A, B, B), 'The last box is the two numbers MULTIPLIED, not added.']].forEach(function (c) { if (out.length + n >= 3) return; if (c[0] === right) return; if ((have || []).some(function (h) { return String(h.v).replace(/\s|\^/g, '') === c[0].replace(/\s/g, '').replace(/²/g, '2'); })) return; out.push({ v: c[0], m: c[1] }); });
    }
    if (kind === 'factor' && typeof right === 'string') {
      var fm = right.match(/^\((\d*)x ([+-]) (\d+)\)\((\d*)x ([+-]) (\d+)\)$/);
      if (fm) { var P1 = fm[1] === '' ? 1 : +fm[1], p1 = (fm[2] === '-' ? -1 : 1) * +fm[3], R1 = fm[4] === '' ? 1 : +fm[4], q1 = (fm[5] === '-' ? -1 : 1) * +fm[6];
        var nm = function (v) { return v < 0 ? '(−' + (-v) + ')' : String(v); }, nrm = function (t) { return String(t).replace(/\s/g, '').replace(/−/g, '-').split(')(').sort().join(')('); };
        var cc = p1 * q1, bb = P1 * q1 + p1 * R1, mid = function (pp, qq, rr, ss) { return pp * ss + qq * rr; }, cands = [];
        if (P1 === 1 && R1 === 1) { for (var d = 1; d <= Math.abs(cc); d++) if (cc % d === 0) { var e = cc / d; if (d + e !== bb && d <= Math.abs(e) && d !== Math.abs(p1) && d !== Math.abs(q1)) { cands.push([lin(1, d) + lin(1, e), nm(d) + ' · ' + nm(e) + ' = ' + nm(cc) + ', but ' + nm(d) + ' + ' + nm(e) + ' = ' + nm(d + e) + '. You need a sum of ' + nm(bb) + '.']); break; } } }
        else cands.push([lin(R1, p1) + lin(P1, q1), 'That multiplies to ' + (P1 * R1) + 'x² ' + (mid(R1, p1, P1, q1) < 0 ? '− ' : '+ ') + Math.abs(mid(R1, p1, P1, q1)) + 'x ' + (cc < 0 ? '− ' : '+ ') + Math.abs(cc) + '. Check the middle term: you need ' + nm(bb) + 'x.']);
        cands.push([lin(P1, -p1) + lin(R1, -q1), 'The signs are flipped. Multiply it back out: the middle term comes out as ' + nm(-bb) + 'x, not ' + nm(bb) + 'x.']);
        cands.push([lin(P1, p1) + lin(R1, -q1), 'One sign is off. Multiply it back out and check the middle term and the last term.']);
        cands.forEach(function (c) { if (out.length + n >= 3) return; if (nrm(c[0]) === nrm(right)) return; if ((have || []).some(function (h) { return nrm(h.v) === nrm(c[0]); })) return; out.push({ v: c[0], m: c[1] }); });
      }
    }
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
    if (!ok && b && b.dataset.m1sWhy && (b.dataset.m1sExtra || isFormatMsg(txt))) fb.innerHTML = 'Not yet. ' + b.dataset.m1sWhy;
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
      var ql = card.querySelector('.chk-q, .q, .q-text, .prompt'); if (ql) stackTips(ql);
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
    /* Dec 16, 2026 (Zach): no extra lock on the 'now you fix it' follow-ups (Unit 3 notes); notes-flow already paces the page */
  try { [].forEach.call(document.querySelectorAll('[id$="-next"].hide'), function (e) { e.classList.remove('hide'); }); } catch (e) {}
  window.__M1S = { adapter: AD.name, typed: typedLeft, state: STATE, disp: disp, exprHtml: exprHtml };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setup); else setup();
})();
