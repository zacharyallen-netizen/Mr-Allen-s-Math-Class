/* Transformation Mini Golf (Dec 22, 2026, Unit 8; NC.8.G.2-4). Clubs: slide, flip over the x- or y-axis, turn about the origin, resize from the origin.
   Before every shot the student predicts where point A will land. Par is exact: the fewest flips/turns/resizes (search) + 1 if a slide is needed.
   A wrong prediction names the mistake (swapped, sign, added instead of multiplied). */
(function () {
  'use strict';
  var ri = GK.ri, m = GK.m, C = 24, R = 9, S;
  var OPS = {
    fx: { n: 'Flip over the x-axis', f: function (p) { return [p[0], -p[1]]; }, rule: '(x, y) → (x, −y)', tip: 'Flipping over the x-axis keeps x. The y changes sign.' },
    fy: { n: 'Flip over the y-axis', f: function (p) { return [-p[0], p[1]]; }, rule: '(x, y) → (−x, y)', tip: 'Flipping over the y-axis keeps y. The x changes sign.' },
    r1: { n: 'Turn 90° counterclockwise', f: function (p) { return [-p[1], p[0]]; }, rule: '(x, y) → (−y, x)', tip: 'For 90° counterclockwise, switch x and y. Then change the sign of the new x.' },
    r3: { n: 'Turn 90° clockwise', f: function (p) { return [p[1], -p[0]]; }, rule: '(x, y) → (y, −x)', tip: 'For 90° clockwise, switch x and y. Then change the sign of the new y.' },
    r2: { n: 'Turn 180°', f: function (p) { return [-p[0], -p[1]]; }, rule: '(x, y) → (−x, −y)', tip: 'A 180° turn changes both signs.' },
    d2: { n: 'Resize × 2', f: function (p) { return [p[0] * 2, p[1] * 2]; }, rule: '(x, y) → (2x, 2y)', tip: 'Resizing from the origin multiplies both numbers by 2.', k: 2 },
    d3: { n: 'Resize × 3', f: function (p) { return [p[0] * 3, p[1] * 3]; }, rule: '(x, y) → (3x, 3y)', tip: 'Resizing from the origin multiplies both numbers by 3.', k: 3 },
    dh: { n: 'Resize × ½', f: function (p) { return [p[0] / 2, p[1] / 2]; }, rule: '(x, y) → (½x, ½y)', tip: 'Resizing by one half cuts both numbers in half.', k: .5 }
  };
  Object.keys(OPS).forEach(function (k) { var f = OPS[k].f; OPS[k].f = function (p) { return f(p).map(function (v) { return v || 0; }); }; });
  function mat(ids) { return ids.reduce(function (M, k) { return M.map(OPS[k].f); }, [[1, 0], [0, 1]]); }
  var BEST = {}; (function () { var q = [[]]; BEST[JSON.stringify(mat([]))] = []; for (var d = 0; d < 3; d++) { var n = []; q.forEach(function (s) { Object.keys(OPS).forEach(function (k) { var t = s.concat(k), j = JSON.stringify(mat(t)); if (!(j in BEST)) { BEST[j] = t; n.push(t); } }); }); q = n; } })();
  var SH = [[[0, 0], [3, 0], [0, 2]], [[0, 0], [2, 0], [0, 3]], [[0, 0], [3, 1], [1, 3]], [[0, 0], [2, 0], [3, 2], [0, 2]], [[0, 0], [3, 0], [3, 1], [1, 1], [1, 3], [0, 3]]];
  var NAMES = ['Windmill Bend', 'Gopher Gulch', 'The Loop', 'Lighthouse', 'Dino Dip', 'Pirate Cove', 'Volcano', 'Haunted Shed', 'Banana Split', 'Moon Base', 'Taco Stand', 'Sock Drawer'];
  function inb(s) { return s.every(function (p) { return Math.abs(p[0]) <= R && Math.abs(p[1]) <= R && p[0] % 1 === 0 && p[1] % 1 === 0; }); }
  function mv(s, t) { return s.map(function (p) { return [p[0] + t[0], p[1] + t[1]]; }); }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function build(L, i, G) {
    var W = L.set[i % L.set.length], s, e, t, sh, ops, c = 0, key;
    do {
      ops = W.map(function (k) { return k === 'f' ? GK.pick(['fx', 'fy']) : k === 'q' ? GK.pick(['r1', 'r3']) : k === 'd' ? GK.pick(['d2', 'd2', 'd3', 'dh']) : k; }).filter(function (k) { return k !== 't'; });
      sh = GK.pick(SH); if (ops.indexOf('dh') >= 0) sh = sh.map(function (p) { return [p[0] * 2, p[1] * 2]; });
      s = mv(sh, [ri(-8, 6), ri(-8, 6)]); e = ops.reduce(function (a, k) { return a && inb(a) ? a.map(OPS[k].f) : null; }, s);
      t = W.indexOf('t') >= 0 ? [ri(-7, 7), ri(-7, 7)] : [0, 0]; if (W.indexOf('t') >= 0 && !t[0] && !t[1]) e = null; if (e && !inb(e)) e = null; if (e) e = mv(e, t); key = JSON.stringify([ops, t]); c++;
    } while (!e || !inb(s) || !inb(e) || overlap(s, e) || (G.last === key && c < 50) || !BEST[JSON.stringify(mat(ops))] || BEST[JSON.stringify(mat(ops))].length !== ops.length);
    G.last = key; var par = ops.length + (t[0] || t[1] ? 1 : 0), sol = ops.map(function (k) { return OPS[k].n; }); if (t[0] || t[1]) sol.push('Slide ' + mvt(t));
    var nm = NAMES[(i + L.ix * 5) % NAMES.length];
    return { s: s, e: e, par: par, ops: ops, t: t, nm: nm, q: nm + ', par ' + par, tag: sol.join(' then '), recap: 'One way: ' + sol.map(function (x, k) { return k ? x.charAt(0).toLowerCase() + x.slice(1) : x; }).join(', then ') + '.' };
  }
  function overlap(a, b) { var x = function (s, i) { return s.map(function (p) { return p[i]; }); }, o = function (i) { return Math.min.apply(0, x(a, i)) < Math.max.apply(0, x(b, i)) && Math.min.apply(0, x(b, i)) < Math.max.apply(0, x(a, i)); }; return o(0) && o(1); }
  function mvt(t) { var a = []; if (t[0]) a.push(Math.abs(t[0]) + (t[0] > 0 ? ' right' : ' left')); if (t[1]) a.push(Math.abs(t[1]) + (t[1] > 0 ? ' up' : ' down')); return a.join(' and '); }
  function pt(p) { return '(' + m(p[0]) + ', ' + m(p[1]) + ')'; }
  function X(v) { return (v + R + .7) * C; } function Y(v) { return (R + .7 - v) * C; }
  function poly(s, a) { return '<polygon points="' + s.map(function (p) { return X(p[0]) + ',' + Y(p[1]); }).join(' ') + '" ' + a + '/>'; }
  function labels(s, col, pr) { var cx = 0, cy = 0; s.forEach(function (p) { cx += p[0] / s.length; cy += p[1] / s.length; }); return s.map(function (p, i) { if (i > 2) return ''; var d = Math.hypot(p[0] - cx, p[1] - cy) || 1, L = X(p[0]) + (p[0] - cx) / d * 13, T = Y(p[1]) - (p[1] - cy) / d * 13 + 5; return '<text x="' + L + '" y="' + T + '" text-anchor="middle" font-size="15" font-weight="700" fill="' + col + '" stroke="#e9f7dc" stroke-width="3.5" paint-order="stroke">' + 'ABC'[i] + (pr || '') + '</text>'; }).join(''); }
  function draw(P, api) {
    var W = (2 * R + 1.4) * C, s = '<rect width="' + W + '" height="' + W + '" rx="10" fill="#8a5a33"/><rect x="7" y="7" width="' + (W - 14) + '" height="' + (W - 14) + '" rx="7" fill="#a7d98a"/>', i;
    for (i = 0; i < 5; i++) s += '<rect x="' + (7 + i * (W - 14) / 5) + '" y="7" width="' + (W - 14) / 10 + '" height="' + (W - 14) + '" fill="#9bd07e"/>';
    for (i = -R; i <= R; i++) s += '<path d="M' + X(i) + ' ' + Y(R) + 'V' + Y(-R) + 'M' + X(-R) + ' ' + Y(i) + 'H' + X(R) + '" stroke="' + (i ? '#6faa58' : '#1d4a2c') + '" stroke-width="' + (i ? 1 : 3) + '"/>';
    for (i = -8; i <= 8; i += 2) if (i) s += '<text x="' + X(i) + '" y="' + (Y(0) + 15) + '" text-anchor="middle" font-size="12" font-weight="600" fill="#1d4a2c">' + m(i) + '</text><text x="' + (X(0) - 5) + '" y="' + (Y(i) + 4) + '" text-anchor="end" font-size="12" font-weight="600" fill="#1d4a2c">' + m(i) + '</text>';
    s += poly(P.e, 'fill="#17301f" fill-opacity=".42" stroke="#17301f" stroke-width="3" stroke-dasharray="7 5"') + labels(P.e, '#17301f', '′');
    var f = P.e[0]; s += '<path d="M' + X(f[0]) + ' ' + Y(f[1]) + 'v-44" stroke="#fff" stroke-width="3.5"/><path d="M' + (X(f[0]) + 1) + ' ' + (Y(f[1]) - 44) + 'l22 8 -22 8z" fill="#e23b5a"/>';
    s += '<g id="ball">' + poly(S.s, 'fill="#ffffff" fill-opacity=".9" stroke="#8a2a5b" stroke-width="3.5"') + labels(S.s, '#8a2a5b') + '<circle cx="' + X(S.s[0][0]) + '" cy="' + Y(S.s[0][1]) + '" r="5.5" fill="#8a2a5b"/></g>';
    if (S.pick) s += '<circle cx="' + X(S.pick[0]) + '" cy="' + Y(S.pick[1]) + '" r="9" fill="none" stroke="#e23b5a" stroke-width="4"/>';
    api.stage.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + W + '" style="max-height:min(620px,78vh);' + (S.aim ? 'cursor:crosshair' : '') + '" role="img" aria-label="Golf green. The shape has A at ' + pt(S.s[0]) + '. The hole has A prime at ' + pt(P.e[0]) + '.">' + s + '</svg>';
    var g = api.stage.firstChild; g.onclick = function (ev) { if (!S.aim) return; var r = g.createSVGPoint(); r.x = ev.clientX; r.y = ev.clientY; r = r.matrixTransform(g.getScreenCTM().inverse()); var a = Math.round(r.x / C - R - .7), b = Math.round(R + .7 - r.y / C); if (Math.abs(a) <= R && Math.abs(b) <= R) { S.aim.x.set(a); S.aim.y.set(b); } };
  }
  function play(P, api) { S = { s: P.s, n: 0, pick: null, aim: null, path: [] }; club(P, api); }
  function head(P) { return P.nm + ' <span style="font-weight:600;font-size:.8em">Par ' + P.par + ' · Shots ' + S.n + '</span>'; }
  function club(P, api) {
    S.pick = S.aim = null; draw(P, api);
    var b = api.ask(head(P), 'Get the white shape into the hole so A lands on A′, B on B′, and C on C′. Pick a club.', function () { return 'Compare the shape and the hole. ' + (size(S.s) !== size(P.e) ? 'They are different sizes, so you need a resize. ' : 'Same size, so no resize. ') + 'Look at the order of A, B, C. ' + (turn(S.s) === turn(P.e) ? 'It goes around the same way.' : 'It goes around the other way, so you need a flip.') + ' Save the slide for last.'; });
    var box = document.createElement('div'); box.className = 'clubs'; b.appendChild(box);
    Object.keys(OPS).concat('t').forEach(function (k) {
      if (OPS[k] && OPS[k].k && !api.G.L.d) return; var e = document.createElement('button'); e.type = 'button'; e.className = 'gk-c'; e.textContent = k === 't' ? 'Slide' : OPS[k].n;
      if (k !== 't' && !inb(S.s.map(OPS[k].f))) { e.disabled = true; e.style.opacity = .45; e.title = 'That shot leaves the green or misses the grid points'; }
      e.onclick = function () { k === 't' ? slide(P, api) : aim(P, api, OPS[k].n, OPS[k].f, k); }; box.appendChild(e);
    });
    if (S.n) { var t = api.pad.querySelector('.gk-tools'); api.btn(t, 'Start this hole over', function () { S.s = P.s; S.n = 0; S.path = []; club(P, api); }, 'gk-sm'); }
    if (S.n >= P.par + 2) api.note(P.recap + ' Start the hole over to try it.', 'tip');
    api.G.right = function () { var k = P.ops[S.path.length]; if (k) aim(P, api, OPS[k].n, OPS[k].f, k); else aim(P, api, 'Slide', function (p) { return [p[0] + P.t[0], p[1] + P.t[1]]; }, 't', P.t); };
  }
  function size(s) { return Math.round(100 * Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1])); }
  function turn(s) { return Math.sign((s[1][0] - s[0][0]) * (s[2][1] - s[0][1]) - (s[1][1] - s[0][1]) * (s[2][0] - s[0][0])); }
  function slide(P, api) {
    var b = api.ask(head(P), 'How far should it slide?', 'Pick one matching pair, like A and A′. Count how far right or left, then how far up or down.'); var row = document.createElement('div'); row.className = 'gk-row'; b.appendChild(row);
    var x = api.stepper(row, { label: 'Right (+) or left (−)', min: -16, max: 16, v: 0, name: 'right or left' }), y = api.stepper(row, { label: 'Up (+) or down (−)', min: -16, max: 16, v: 0, name: 'up or down' }), r2 = document.createElement('div'); r2.className = 'gk-row'; r2.style.marginTop = '10px'; b.appendChild(r2);
    api.btn(r2, 'Line it up', function () { var t = [x.v, y.v]; if (!t[0] && !t[1]) return api.note('Choose how far to slide first.', 'tip'); if (!inb(mv(S.s, t))) return api.note('That slide goes off the green. Try a shorter one.', 'tip'); aim(P, api, 'Slide ' + mvt(t), function (p) { return [p[0] + t[0], p[1] + t[1]]; }, 't', t); });
    api.btn(r2, 'Back', function () { club(P, api); }, 'gk-sm');
  }
  function aim(P, api, nm, f, k, t) {
    var A = S.s[0], T = f(A), used = {};
    var b = api.ask(nm, 'A is at ' + pt(A) + '. Where will A land? Tap the green or use the buttons.', k === 't' ? 'Add the slide to each number: x first, then y.' : OPS[k].tip); var row = document.createElement('div'); row.className = 'gk-row'; b.appendChild(row);
    var up = function () { S.pick = [x.v, y.v]; draw(P, api); }, x = api.stepper(row, { label: 'x', min: -R, max: R, v: A[0], name: 'x', on: function () { up(); } }), y = api.stepper(row, { label: 'y', min: -R, max: R, v: A[1], name: 'y', on: function () { up(); } }), r2 = document.createElement('div'); r2.className = 'gk-row'; r2.style.marginTop = '10px'; b.appendChild(r2); S.aim = { x: x, y: y }; up();
    var go = api.btn(r2, 'Swing', function () {
      var g = [x.v, y.v]; if (g[0] === T[0] && g[1] === T[1]) { api.good(); go.disabled = true; bk.disabled = true; swing(P, api, f, k, t); return; }
      var w, key = g.join(), tip = k === 't' ? 'Start at A and count the slide: x first, then y.' : OPS[k].tip;
      if (used[key]) w = tip; else if (g[0] === A[0] && g[1] === A[1]) w = 'That is where A is now. ' + (k === 't' ? 'Slide it.' : 'Move it.'); else if (g[0] === T[1] && g[1] === T[0]) w = 'Right numbers, wrong order. x goes across first.';
      else if (Math.abs(g[0]) === Math.abs(T[0]) && Math.abs(g[1]) === Math.abs(T[1])) w = 'Right distances. Check the signs. Which corner of the grid should it be in?'; else if (k !== 't' && OPS[k].k && g[0] === A[0] + OPS[k].k && g[1] === A[1] + OPS[k].k) w = 'You added. Resizing multiplies.';
      else if ((k === 'r1' || k === 'r3') && Math.abs(g[0]) === Math.abs(A[0]) && Math.abs(g[1]) === Math.abs(A[1])) w = 'A 90° turn switches x and y.'; else if (g[0] === T[0] || g[1] === T[1]) w = 'The ' + (g[0] === T[0] ? 'x' : 'y') + ' is right. Check the ' + (g[0] === T[0] ? 'y' : 'x') + '.'; else w = tip;
      used[key] = 1; if (api.miss(w) >= 3) { x.set(T[0]); y.set(T[1]); x.node.classList.add('glow'); y.node.classList.add('glow'); api.note(tip + ' So A goes from ' + pt(A) + ' to ' + pt(T) + '. Press Swing.', 'bad'); }
    });
    var bk = api.btn(r2, 'Different club', function () { club(P, api); }, 'gk-sm');
    api.G.right = function () { x.set(T[0]); y.set(T[1]); setTimeout(function () { go.click(); }, 720); }; api.G.wrong = function () { x.set(T[0] === R ? T[0] - 1 : T[0] + 1); y.set(T[1]); go.click(); };
  }
  function swing(P, api, f, k, t) {
    var from = S.s, to = from.map(f), g0 = api.G; S.aim = null; S.pick = null; S.n++; S.path.push(k); GK.sfx('whoosh');
    var ang = k === 'r1' ? Math.PI / 2 : k === 'r3' ? -Math.PI / 2 : k === 'r2' ? Math.PI : 0;
    GK.tween(850, function (u) { S.s = from.map(function (p, i) { if (ang) { var c = Math.cos(ang * u), n = Math.sin(ang * u); return [p[0] * c - p[1] * n, p[0] * n + p[1] * c]; } return [p[0] + (to[i][0] - p[0]) * u, p[1] + (to[i][1] - p[1]) * u]; }); draw(P, api); }, function () {
      if (api.G !== g0) return; S.s = to; if (!same(to, P.e)) return club(P, api);
      draw(P, api); var d = S.n - P.par, r = api.stage.getBoundingClientRect(); GK.fx('confetti', null, { count: 40 }, r.left + X(to[0][0]) / ((2 * R + 1.4) * C) * r.width, r.top + r.height / 2);
      api.G.par = (api.G.par || 0) + P.par; api.G.shots = (api.G.shots || 0) + S.n;
      api.ask(head(P), ''); api.done('In the hole in ' + S.n + '. ' + (d <= 0 ? 'That is par, the fewest shots possible.' : 'Par was ' + P.par + '. ' + P.recap), { label: 'Next hole', pts: Math.max(20, ([100, 80, 60][api.G.misses] || 40) - 20 * d) });
    });
  }
  GK.run({
    name: 'Mini Golf', key: 'mg', side: true, second: false, pickLabel: 'Pick a course', build: build, play: play,
    intro: '<p>Sink the <b>shape</b> in as few shots as you can. Your clubs are slides, flips, turns and resizes.</p><ol><li>Pick a club.</li><li>Predict where point A will land.</li><li>Swing. Reach the hole in <b>par</b> or better.</li></ol><p>The hole has labels too. A must land on A′, B on B′, and C on C′.</p>',
    levels: [{ id: 'c1', ix: 0, name: '1. The Front Yard', desc: 'Slides and flips', n: 6, set: [['t'], ['f'], ['t'], ['f'], ['f', 't'], ['f', 't']] }, { id: 'c2', ix: 1, name: '2. Dizzy Links', desc: 'Turns around the origin', n: 6, set: [['r2'], ['q'], ['q'], ['q', 't'], ['r2', 't'], ['q', 't']] }, { id: 'c3', ix: 2, d: 1, name: '3. Shrink and Grow', desc: 'Resizing, so the shapes are similar', n: 6, set: [['d'], ['dh'], ['d2', 't'], ['dh', 't'], ['f', 'd2'], ['q', 'dh']] }, { id: 'c4', ix: 3, d: 1, name: '4. Championship', desc: 'Every club, two or three shots', n: 6, set: [['q', 't'], ['f', 'd'], ['q', 'f'], ['r2', 'd2'], ['f', 'dh', 't'], ['q', 'd2', 't']] }],
    onEnd: function (G) { return G.shots ? '<p>Your card: <b>' + G.shots + '</b> shots on a par ' + G.par + ' course.</p>' : ''; }
  });
})();
