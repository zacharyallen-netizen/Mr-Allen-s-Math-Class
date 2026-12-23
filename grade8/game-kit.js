/* game-kit.js (Dec 22, 2026): the shared engine for Deep Dive, Potion Lab, Land Grab, Call the Bluff, Rail Rider and Mini Golf.
   A page calls GK.run({ name, key, side, intro, levels:[{id,name,desc,n}], build(level,i,G), play(P,api), extra?, onEnd? }).
   build() returns a problem P = { q (title for the recap), recap (worked steps) }. play() draws it and asks steps with:
     api.tap(list, {wide, then})        list = [{h, ok, why}]; exactly one ok. Wrong = crossed out + its own note.
     api.miss(note)                     a wrong move on a custom step; returns how many misses on this step
     api.step()                         start a new step (3 fresh tries)
     api.done(note)                     problem finished
   Rules built in: Hint on every step, 3 tries (after the 3rd miss the right answer glows and the student enters it),
   points by misses (100 / 60 / 30 / 10), up to 3 missed problems come back at the end as a Second chance,
   under 50% right on the first try = score 0 is sent (no button mashing onto the High Scores).
   Nothing here sends names; logging goes through arcade-send.js. ?debug exposes window.__GK for tests. */
(function () {
  'use strict';
  var GK = window.GK = {}, C, G, root, el = {}, lockT = 0;
  var RM = GK.RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  GK.ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  GK.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  GK.shuf = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = GK.ri(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  GK.gcd = function (a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; };
  GK.lcm = function (a, b) { return a * b / GK.gcd(a, b); };
  GK.m = function (n) { return String(n).replace(/-/g, '−'); };                       // true minus sign
  GK.p = function (n) { return n < 0 ? '(' + GK.m(n) + ')' : String(n); };            // negatives in parentheses
  GK.fr = function (n, d) { return '<span class="fr" role="img" aria-label="' + GK.m(n) + ' over ' + GK.m(d) + '"><span>' + GK.m(n) + '</span><span>' + GK.m(d) + '</span></span>'; };
  GK.simp = function (n, d) { var g = GK.gcd(n, d); if (d < 0) g = -g; return [n / g, d / g]; };
  GK.mixed = function (n, d) {                                                         // simplest form, mixed number when over 1
    var s = GK.simp(n, d), a = Math.abs(s[0]), w = Math.floor(a / s[1]), r = a % s[1], sg = s[0] < 0 ? '−' : '';
    return !r ? sg + w : (w ? sg + w + GK.fr(r, s[1]) : (sg ? '−' : '') + GK.fr(r, s[1]));
  };
  GK.val = function (n, d) { var a = GK.fr(n, d), g = GK.gcd(n, d); return g > 1 || Math.abs(n) >= d ? a + ' = ' + GK.mixed(n, d) : a; };
  GK.sfx = function (n, a) { try { if (window.AFX && !AFX.muted && AFX.sfx[n]) AFX.sfx[n](a); } catch (e) {} };
  GK.fx = function (n, node, o, x, y) { try { if (!window.AFX) return; var p = node ? AFX.at(node) : [x, y]; AFX[n](p[0], p[1], o); } catch (e) {} };
  GK.tween = function (ms, f, end) {
    if (RM || ms <= 0) { f(1); if (end) end(); return; }
    var t0 = performance.now(), dead = false;
    (function s(n) { if (dead) return; var t = Math.min(1, (n - t0) / ms); f(t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); if (t < 1) requestAnimationFrame(s); else if (end) end(); })(t0);
    return function () { dead = true; };
  };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  GK.get = get; GK.put = put;
  function send(f, a) { try { if (window.ArcadeSend && !(G && G.quiet)) ArcadeSend[f](a); } catch (e) {} }

  GK.run = function (cfg) {
    C = cfg; root = document.getElementById('gk'); root.className = 'gk'; home();
    if (/[?&]debug/.test(location.search)) window.__GK = { get G() { return G; }, start: start, C: C, home: home };
  };
  function sndBtn() { return '<button class="gk-sm" data-snd type="button"></button>'; }
  function wireSnd() {
    var b = root.querySelector('[data-snd]'); if (!b) return;
    function l() { b.textContent = 'Sound: ' + (window.AFX && AFX.muted ? 'off' : 'on'); }
    b.onclick = function () { if (window.AFX) { AFX.muted = !AFX.muted; put('afx-muted', AFX.muted ? '1' : '0'); } l(); }; l();
  }
  function home() {
    stop();
    root.innerHTML = '<div class="gk-card"><h1>' + C.name + '</h1>' + C.intro + (C.extra ? '<div id="gkX"></div>' : '') + '<h2>' + (C.pickLabel || 'Pick a level') + '</h2><div class="gk-lv"></div>' +
      '<div class="gk-row" style="justify-content:flex-start;margin-top:16px">' + sndBtn() + '<a href="arcade.html">← Back to the Arcade</a></div></div>';
    var box = root.querySelector('.gk-lv');
    C.levels.forEach(function (L, i) {
      var b = document.createElement('button'), best = get('gk-' + C.key + '-' + L.id); b.type = 'button';
      b.innerHTML = '<b>' + L.name + '</b><span>' + L.desc + '</span><span class="best">' + (best ? 'Your best: ' + best : 'Not played yet') + '</span>';
      b.onclick = function () { GK.sfx('coin'); start(i); }; box.appendChild(b);
    });
    if (C.extra) C.extra(document.getElementById('gkX'));
    wireSnd(); scrollTo(0, 0);
  }
  function stop() { if (G && G.stop) { try { G.stop(); } catch (e) {} } G = null; }
  function start(li) {
    stop(); var L = C.levels[li];
    G = { li: li, L: L, i: -1, n: L.n, score: 0, streak: 0, best: 0, marks: [], first: 0, steps: 0, log: [], again: [], tries: 0, misses: 0 };
    root.innerHTML = '<div class="gk-hud"><span class="nm">' + C.name + '</span><span class="gk-dots" aria-hidden="true"></span><span class="sp"></span>' +
      '<span class="st">Score <b id="gkS">0</b></span><span class="st">In a row <b id="gkR">0</b></span>' + sndBtn() + '<button class="gk-sm" id="gkQuit" type="button">Levels</button></div>' +
      '<div class="gk-play' + (C.side ? ' side' : '') + '"><div class="gk-stage" id="gkStage"></div><div class="gk-pad" id="gkPad"></div></div>';
    el.stage = document.getElementById('gkStage'); el.pad = document.getElementById('gkPad');
    document.getElementById('gkQuit').onclick = home; wireSnd();
    if (C.onStart) C.onStart(G, el);
    next(); scrollTo(0, 0);
  }
  function hud() {
    var s = '', tot = G.n + (G.over ? G.again.length : 0);
    for (var i = 0; i < tot; i++) s += '<i class="' + (G.marks[i] || (i === G.i ? 'now' : '')) + '"></i>';
    root.querySelector('.gk-dots').innerHTML = s; document.getElementById('gkS').textContent = G.score; document.getElementById('gkR').textContent = G.streak;
  }
  function next() {
    G.i++; var P;
    if (G.i < G.n) P = C.build(G.L, G.i, G);
    else { if (!G.over) { G.over = true; if (C.second === false) G.again = []; } P = G.again[G.i - G.n]; if (!P) return end(); P = Object.assign({}, P, { second: true }); }
    G.P = P; G.tries = 0; G.misses = 0; G.quiet = !!P.quiet; G.right = null; hud(); C.play(P, api);
  }
  var api = {
    get stage() { return el.stage; }, get pad() { return el.pad; }, get G() { return G; },
    /* the pad: question, one line under it, a body, a note and the Hint button */
    ask: function (q, sub, hint) {
      G.tries = 0; G.right = G.wrong = null;
      el.pad.innerHTML = '<p class="gk-q">' + (G.P.second ? '<span style="color:var(--hi2)">Second chance. </span>' : '') + q + '</p>' + (sub ? '<p class="gk-sub">' + sub + '</p>' : '') +
        '<div class="gk-body"></div><div class="gk-note" role="status" aria-live="polite"></div><div class="gk-tools">' + (hint ? '<button class="gk-sm" type="button" data-hint>Hint</button>' : '') + '</div>';
      var h = el.pad.querySelector('[data-hint]'); if (h) h.onclick = function () { G.hints = (G.hints || 0) + 1; api.note(typeof hint === 'function' ? hint() : hint, 'tip'); };
      return el.pad.querySelector('.gk-body');
    },
    note: function (t, c) { var n = el.pad.querySelector('.gk-note'); if (n) { n.className = 'gk-note ' + (c || ''); n.innerHTML = t; } },
    tap: function (list, o) {
      o = o || {}; var body = el.pad.querySelector('.gk-body'), box = document.createElement('div'); box.className = 'gk-ch' + (o.wide ? ' wide' : '');
      list = o.keep ? list : GK.shuf(list); var done = false, okB;
      list.forEach(function (c) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'gk-c notranslate'; b.innerHTML = c.h; if (c.ok) okB = b;
        b.onclick = function () {
          if (done || b.classList.contains('x') || Date.now() < lockT) return;
          if (c.ok) { done = true; b.classList.add('glow'); [].forEach.call(box.children, function (k) { k.disabled = true; }); api.good(); o.then(c); }
          else { b.classList.add('x'); if (o.onMiss) o.onMiss(c); if (api.miss(c.why) >= 3) { okB.classList.add('glow'); api.note(c.why + ' The green one is right. Tap it to go on.', 'bad'); } }
        };
        box.appendChild(b);
      });
      body.appendChild(box); G.right = function () { lockT = 0; okB.click(); }; G.wrong = function () { lockT = 0; var w = [].find.call(box.children, function (k) { return k !== okB && !k.classList.contains('x'); }); if (w) w.click(); };
      return box;
    },
    stepper: function (host, o) {   // o: {label, min, max, v, on}
      var s = document.createElement('span'); s.className = 'gk-stp';
      s.innerHTML = (o.label ? '<span class="lab">' + o.label + '</span>' : '') + '<button type="button" aria-label="' + (o.name || 'number') + ' down">−</button><output aria-live="polite"></output><button type="button" aria-label="' + (o.name || 'number') + ' up">+</button>';
      var out = s.querySelector('output'), b = s.querySelectorAll('button'), v = o.v;
      function set(n, q) { v = Math.max(o.min, Math.min(o.max, n)); if (o.skip0 && v === 0) v = n > 0 || o.min >= 0 ? 1 : -1; out.textContent = GK.m(v); if (!q && o.on) o.on(v); }
      b[0].onclick = function () { set(o.skip0 && v === 1 ? -1 : v - 1); }; b[1].onclick = function () { set(o.skip0 && v === -1 ? 1 : v + 1); }; set(v, true); host.appendChild(s);
      return { get v() { return v; }, set: set, node: s, off: function () { b[0].disabled = b[1].disabled = true; } };
    },
    btn: function (host, label, f, cls) { var b = document.createElement('button'); b.type = 'button'; b.className = cls || 'gk-go'; b.innerHTML = label; b.onclick = function () { if (Date.now() < lockT || !b.isConnected) return; f(b); }; host.appendChild(b); return b; },
    good: function () { G.steps++; if (!G.tries) G.first++; send('answer', true); GK.sfx('coin'); },
    miss: function (why) { G.tries++; G.misses++; send('answer', false); lockT = Date.now() + 700; GK.sfx('thud'); api.note(why, 'bad'); try { if (window.AFX && !RM) AFX.shake(el.pad, 5, 220); } catch (e) {} return G.tries; },
    done: function (note, o) {
      o = o || {}; var pts = o.pts != null ? o.pts : [100, 60, 30][G.misses] || 10;
      if (G.P.second) pts = Math.round(pts / 2);
      if (!G.quiet) {
        var clean = o.clean != null ? o.clean : !G.misses; G.streak = clean ? G.streak + 1 : 0; G.best = Math.max(G.best, G.streak);
        if (clean && G.streak >= 3) pts += 10 * Math.min(5, G.streak - 2);
        G.score = Math.max(0, G.score + pts); G.marks[G.i] = clean ? 'ok' : G.misses < 3 ? 'mid' : 'no';
        if (!clean) { if (!G.P.second) { G.log.push(G.P); if (G.again.length < 3) G.again.push(G.P); } }
      } else G.marks[G.i] = 'ok';
      hud(); G.right = null; api.note(note, 'ok');
      var t = el.pad.querySelector('.gk-tools'); t.innerHTML = '';
      var b = api.btn(t, o.label || 'Next', function () { b.disabled = true; next(); }); G.right = function () { b.click(); }; try { b.focus({ preventScroll: true }); } catch (e) {}
      GK.sfx('power');
    }
  };
  function end() {
    var pct = G.steps ? Math.round(100 * G.first / G.steps) : 0, L = G.L, sc = G.score, k = 'gk-' + C.key + '-' + L.id;
    G.quiet = false; send('round', { level: L.name, score: pct < 50 ? 0 : sc, details: pct + '% right on the first try · hints ' + (G.hints || 0) + (G.log.length ? ' · missed: ' + G.log.map(function (p) { return String(p.tag || p.q).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); }).slice(0, 6).join('; ') : '') });
    var old = +(get(k) || 0); if (pct >= 50 && sc > old) put(k, sc);
    var msg = pct >= 90 ? 'Outstanding work.' : pct >= 70 ? 'Strong round.' : pct >= 50 ? 'Getting there. Look at the ones below, then play again.' : 'This one is still new. Slow down, use Hint, and try it again.';
    var g = G, extra = C.onEnd ? C.onEnd(G) || '' : '';
    root.innerHTML = '<div class="gk-card"><h1>' + L.name + ' complete</h1>' + extra + '<div class="gk-big">' + sc + '</div><p><b>' + pct + '%</b> right on the first try · best run: ' + G.best + ' in a row' + (pct >= 50 && sc > old && old ? ' · new best score!' : '') + '</p><p>' + msg + '</p>' +
      (pct < 50 ? '<p>Rounds under 50% on the first try do not go on the High Scores.</p>' : '') +
      (G.log.length ? '<h2>Look at these again</h2><ul class="gk-log">' + G.log.map(function (p) { return '<li><b>' + p.q + '</b><br>' + p.recap + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="gk-row" style="margin-top:16px" id="gkE"></div></div>';
    var e = document.getElementById('gkE'); api.btn(e, 'Play again', function () { start(g.li); });
    if (C.levels[g.li + 1]) api.btn(e, 'Next: ' + C.levels[g.li + 1].name, function () { start(g.li + 1); }, 'gk-sm');
    api.btn(e, 'All levels', home, 'gk-sm');
    if (pct >= 70) { GK.sfx('win'); GK.fx('confetti', null, { count: 90 }, innerWidth / 2, innerHeight / 3); }
    G = null; scrollTo(0, 0);
  }
  addEventListener('keydown', function (e) {
    if (!G || /INPUT|TEXTAREA/.test((e.target || {}).tagName)) return;
    if (/^[1-4]$/.test(e.key)) { var b = el.pad.querySelectorAll('.gk-ch .gk-c')[+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  });
})();
