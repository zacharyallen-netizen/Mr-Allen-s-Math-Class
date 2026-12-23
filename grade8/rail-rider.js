/* Rail Rider (Dec 22, 2026, Unit 6): set slope and y-intercept so the track passes through every station (NC.8.F.4, NC.8.EE.8).
   Slope is built from rise and run on the grid (no slope formula). Wrong track = the train stops at the first station it misses,
   and the student's own track stays as a dotted line to compare. Switch Yard: find where two tracks cross. */
(function () {
  'use strict';
  var ri = GK.ri, m = GK.m, fr = GK.fr, X = 10, Y = 7, C = 30, busy = false;
  function eq(r, u, b) { var s = GK.simp(r, u), c = s[1] === 1 ? (s[0] === 1 ? '' : s[0] === -1 ? '−' : m(s[0])) : (s[0] < 0 ? '−' : '') + fr(Math.abs(s[0]), s[1]); return 'y = ' + (s[0] === 0 ? m(b) : c + 'x' + (b ? (b < 0 ? ' − ' : ' + ') + Math.abs(b) : '')); }
  function tx(r, u, b) { return 'y = ' + (u === 1 ? r : r + '/' + u) + 'x ' + (b < 0 ? '- ' : '+ ') + Math.abs(b); }
  function pts(r, u, b) { var o = []; for (var k = -10; k <= 10; k++) if (Math.abs(k * u) <= X - 1 && Math.abs(b + k * r) <= Y - 1) o.push([k * u, b + k * r]); return o; }
  var ST = [
    function () { var b = ri(1, 4), r = ri(1, 2); return ['A hot-air balloon starts ' + b + ' miles up. It rises ' + r + ' mile' + (r > 1 ? 's' : '') + ' each hour.', r, 1, b]; },
    function () { var b = ri(3, 6), r = -ri(1, 2); return ['A water tank starts ' + b + ' feet deep. It drops ' + -r + ' f' + (r < -1 ? 'ee' : 'oo') + 't each hour.', r, 1, b]; },
    function () { var b = ri(1, 3); return ['You start with $' + b + '. You earn $1 every 2 hours.', 1, 2, b]; },
    function () { var b = -ri(2, 5), r = ri(1, 3); return ['You owe $' + -b + ' at the start (that is ' + m(b) + '). You save $' + r + ' each week.', r, 1, b]; },
    function () { var b = ri(-5, -2); return ['It is ' + m(b) + '° at midnight. It warms up 3° every 2 hours.', 3, 2, b]; },
    function () { var b = ri(4, 6); return ['A candle starts ' + b + ' inches tall. It burns down 2 inches every 3 hours.', -2, 3, b]; }];
  function build(L, i, G) {
    var t = L.id, r, u, b, P = { t: t }, c = 0, key, p; G.seen = G.seen || {};
    if (t === 'cross') {
      var r1, r2, b1, b2, x, y;
      do { x = ri(-5, 5); y = ri(-5, 5); r1 = ri(-3, 3); r2 = ri(-3, 3); b1 = y - r1 * x; b2 = y - r2 * x; key = [r1, b1, r2, b2].join(); } while (r1 === r2 || !r1 || !r2 || Math.abs(b1) > 6 || Math.abs(b2) > 6 || x === 0 || G.seen[key]); G.seen[key] = 1;
      P.a = [r1, 1, b1]; P.b = [r2, 1, b2]; P.x = x; P.y = y; P.q = '<span class="m">' + eq(r1, 1, b1) + '</span> and <span class="m">' + eq(r2, 1, b2) + '</span>'; P.tag = tx(r1, 1, b1) + ' and ' + tx(r2, 1, b2);
      P.recap = 'Put x = ' + m(x) + ' in both: ' + GK.p(r1) + '(' + m(x) + ') ' + (b1 < 0 ? '− ' : '+ ') + Math.abs(b1) + ' = ' + m(y) + ' and ' + GK.p(r2) + '(' + m(x) + ') ' + (b2 < 0 ? '− ' : '+ ') + Math.abs(b2) + ' = ' + m(y) + '. They cross at (' + m(x) + ', ' + m(y) + ').'; return P;
    }
    do {
      if (t === 'story') { var s = ST[(i + (G.off = G.off || ri(0, 5))) % 6](); P.story = s[0]; r = s[1]; u = s[2]; b = s[3]; }
      else { r = t === 'down' ? GK.pick([-3, -2, -1, 1, 2, 3, -3, -1]) : ri(1, 3); u = t === 'first' ? (i < 3 ? 1 : ri(1, 2)) : ri(1, 3); b = ri(-4, 4); }
      p = pts(r, u, b); key = r + '/' + u + ',' + b;
    } while (GK.gcd(r, u) > 1 || p.length < 3 || (t === 'down' && p.filter(function (q) { return q[0]; }).length < 3) || (G.seen[key] && c++ < 60)); G.seen[key] = 1;
    P.r = r; P.u = u; P.b = b; var no0 = p.filter(function (q) { return q[0]; });
    if (t === 'down') { p = GK.shuf(no0).slice(0, 3); } else { p = [[0, b]].concat(GK.shuf(no0).slice(0, 2)); } P.st = p.sort(function (a, z) { return a[0] - z[0]; });
    P.q = P.story || 'Stations at ' + P.st.map(function (q) { return '(' + m(q[0]) + ', ' + m(q[1]) + ')'; }).join(', '); P.tag = tx(r, u, b);
    P.recap = 'The line crosses the y-axis at ' + m(b) + ', so b = ' + m(b) + '. It goes ' + (r < 0 ? 'down ' : 'up ') + Math.abs(r) + ' for every ' + u + ' to the right, so the slope is ' + (u > 1 ? (r < 0 ? '−' : '') + fr(Math.abs(r), u) : m(r)) + '. <span class="m">' + eq(r, u, b) + '</span>'; return P;
  }
  function px(x) { return (x + X + .6) * C; } function py(y) { return (Y + .6 - y) * C; }
  function line(k, col, dash, w) { var a = -X - .6, z = X + .6; return '<line x1="' + px(a) + '" y1="' + py(k[0] / k[1] * a + k[2]) + '" x2="' + px(z) + '" y2="' + py(k[0] / k[1] * z + k[2]) + '" stroke="' + col + '" stroke-width="' + (w || 4) + '" ' + (dash ? 'stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function track(k) { return line(k, '#6b3f2a', '4 10', 18) + line(k, '#d7dde3', '', 9) + line(k, '#3a4550', '', 5); }
  var TR = '<g id="trn"><rect x="-27" y="-24" width="54" height="17" rx="4" fill="#d7263d"/><rect x="-27" y="-37" width="22" height="15" rx="3" fill="#8f1527"/><rect x="-22" y="-34" width="12" height="8" fill="#ffe9a8"/><rect x="9" y="-38" width="8" height="15" fill="#2b2230"/><path d="M27 -7l9 0 -9 -10z" fill="#ffd36e"/><circle cx="-17" cy="-6" r="6" fill="#222"/><circle cx="1" cy="-6" r="6" fill="#222"/><circle cx="18" cy="-6" r="6" fill="#222"/></g>';
  function draw(P, api, o) {
    o = o || {}; var W = (2 * X + 1.2) * C, H = (2 * Y + 1.2) * C, s = '<defs><linearGradient id="g1" x2="0" y2="1"><stop offset="0" stop-color="#fff4dc"/><stop offset="1" stop-color="#ffe0b8"/></linearGradient><clipPath id="cp"><rect width="' + W + '" height="' + H + '"/></clipPath></defs><rect width="' + W + '" height="' + H + '" fill="url(#g1)"/>', i;
    [[-7.5, 5.5], [6.5, -5.5], [-4.5, -5.5], [8.5, 3.5]].forEach(function (c) { s += '<path d="M' + (px(c[0]) - 11) + ' ' + (py(c[1]) + 11) + 'l11 -22 11 22z" fill="#cfe0b0"/>'; });
    for (i = -X; i <= X; i++) s += '<line x1="' + px(i) + '" x2="' + px(i) + '" y2="' + H + '" stroke="#c9a98d" stroke-width="1"/>'; for (i = -Y; i <= Y; i++) s += '<line y1="' + py(i) + '" y2="' + py(i) + '" x2="' + W + '" stroke="#c9a98d" stroke-width="1"/>';
    s += '<line x1="' + px(0) + '" x2="' + px(0) + '" y2="' + H + '" stroke="#4a2440" stroke-width="3"/><line y1="' + py(0) + '" y2="' + py(0) + '" x2="' + W + '" stroke="#4a2440" stroke-width="3"/>';
    s += '<g clip-path="url(#cp)">' + (o.ghosts || []).map(function (k) { return line(k, '#b0506e', '3 9', 3); }).join('') + (o.live ? line(o.live, '#8a5a3c', '12 7', 5) : '') + (o.tracks || []).map(track).join('') + '</g>';
    for (i = -X; i <= X; i++) if (i && i % 2 === 0) s += '<text x="' + px(i) + '" y="' + (py(0) + 17) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#4a2440" stroke="#fff0d8" stroke-width="3" paint-order="stroke">' + m(i) + '</text>'; for (i = -Y; i <= Y; i++) if (i && i % 2 === 0) s += '<text x="' + (px(0) - 7) + '" y="' + (py(i) + 5) + '" text-anchor="end" font-size="13" font-weight="700" fill="#4a2440" stroke="#fff0d8" stroke-width="3" paint-order="stroke">' + m(i) + '</text>';
    if (!P.story || o.show) (P.st || []).forEach(function (q) { s += '<circle cx="' + px(q[0]) + '" cy="' + py(q[1]) + '" r="10" fill="#1f6f8b" stroke="#fff" stroke-width="3"/><circle cx="' + px(q[0]) + '" cy="' + py(q[1]) + '" r="3.4" fill="#fff"/>'; });
    if (o.mark) s += '<g><circle cx="' + px(o.mark[0]) + '" cy="' + py(o.mark[1]) + '" r="11" fill="none" stroke="#d7263d" stroke-width="4"/><circle cx="' + px(o.mark[0]) + '" cy="' + py(o.mark[1]) + '" r="3" fill="#d7263d"/></g>';
    if (o.train) s += '<g clip-path="url(#cp)">' + TR + '</g>';
    api.stage.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Coordinate grid. ' + String(P.tag && !P.story && P.st ? P.q : '').replace(/<[^>]+>/g, '') + '">' + s + '</svg>'; return api.stage.firstChild;
  }
  function ride(svg, k, x1, done, from0) {
    var g = svg.querySelector('#trn'), sl = k[0] / k[1], a = -Math.atan(sl) * 180 / Math.PI, x0 = Math.max(-X, sl > 0 ? (-Y - k[2]) / sl : (Y - k[2]) / sl); if (!isFinite(x0)) x0 = -X; if (from0) x0 = Math.max(0, x0); x1 = Math.max(x0, x1); GK.sfx('whoosh'); busy = true;
    GK.tween(1500, function (t) { var x = x0 + (x1 - x0) * t; g.setAttribute('transform', 'translate(' + px(x) + ',' + (py(sl * x + k[2]) - 3) + ') rotate(' + a + ')'); }, function () { busy = false; if (done) done(); });
  }
  function play(P, api) {
    if (P.t === 'cross') return cross(P, api);
    var gh = [], live = P.t === 'first'; draw(P, api);
    var b = api.ask(P.story ? P.story : 'Lay track through every station.', P.story ? 'Across is time. Up is the amount. Build the line that matches the story.' : live ? 'The dashed line shows your plan as you build it.' : P.t === 'down' ? 'No station is on the y-axis. Follow the pattern back to x = 0 to find b.' : 'Think first. The track only shows after you lay it.',
      P.story ? 'The starting amount is b. The amount it changes is the rise. The time it takes is the run. Going down makes the rise negative.' : 'b is where the line crosses the y-axis. For the slope, start at one station. Count up or down to the next (rise), then right (run).');
    var q = document.createElement('div'); q.className = 'eqn notranslate'; b.appendChild(q); var r1 = document.createElement('div'), r2 = document.createElement('div'); r1.className = r2.className = 'gk-row'; b.appendChild(r1); b.appendChild(r2);
    var up = function () { q.innerHTML = eq(R.v, U.v, B.v); if (live) draw(P, api, { ghosts: gh, live: [R.v, U.v, B.v] }); };
    var R = api.stepper(r1, { label: 'Rise', min: -8, max: 8, v: 1, name: 'rise', on: function () { up(); } }), U = api.stepper(r1, { label: 'Run', min: 1, max: 9, v: 1, name: 'run', on: function () { up(); } }), B = api.stepper(r2, { label: 'b (y-intercept)', min: -8, max: 8, v: 0, name: 'y-intercept', on: function () { up(); } }); up();
    var go = api.btn(r2, 'Lay track', function () {
      if (busy) return; var k = [R.v, U.v, B.v], okM = R.v * P.u === P.r * U.v, okB = B.v === P.b;
      if (okM && okB) { api.good(); go.disabled = true; [R, U, B].forEach(function (z) { z.off(); }); var sv = draw(P, api, { ghosts: gh, tracks: [k], train: true, show: true }); ride(sv, k, X, function () { if (api.G) api.done((P.story ? 'Right on schedule. ' : 'All aboard! Every station reached. ') + P.recap); }, !!P.story); return; }
      var miss = P.st.filter(function (z) { return Math.abs(k[0] / k[1] * z[0] + k[2] - z[1]) > 1e-9; })[0], w;
      if (okM) w = 'The slope is right. Now check b. ' + (P.story ? 'What is the amount at the very start?' : 'Where does the line cross the y-axis?');
      else { w = R.v * P.u === -P.r * U.v ? 'The steepness is right, but the direction is not. ' + (P.r < 0 ? 'This line goes down as you move right.' : 'This line goes up as you move right.') : P.u !== Math.abs(P.r) && Math.abs(R.v) * Math.abs(P.r) === U.v * P.u ? 'Rise and run are switched. Rise is up or down. Run is across.' : okB ? 'b is right. Now count the slope again: ' + (P.story ? 'how much does it change, and in how much time?' : 'go from one station to the next.') : 'Start with b. ' + (P.story ? 'It is the starting amount.' : 'It is the height at x = 0.') + ' Then count rise and run.'; }
      var sv2 = draw(P, api, { ghosts: gh, tracks: [k], train: true }); gh.push(k); var n = api.miss((P.story ? '' : 'The train missed the station at (' + m(miss[0]) + ', ' + m(miss[1]) + '). ') + w); ride(sv2, k, P.story ? Math.max(3, miss[0]) : miss[0], null, !!P.story);
      if (n >= 3) { live = true; R.set(P.r); U.set(P.u); B.set(P.b); [R, U, B].forEach(function (z) { z.node.classList.add('glow'); }); api.note(P.recap + ' It is set for you. Press Lay track.', 'bad'); }
    });
    api.G.right = function () { R.set(P.r); U.set(P.u); B.set(P.b); busy = false; setTimeout(function () { go.click(); }, 720); }; api.G.wrong = function () { busy = false; R.set(P.r); U.set(P.u); B.set(P.b === 8 ? 7 : P.b + 1); go.click(); };
  }
  function cross(P, api) {
    var tr = [], mk = [0, 0]; draw(P, api, { mark: mk });
    var b = api.ask('Where do the two tracks cross?', 'Put the switch at that point.', 'Graph each line in your head or on paper. Start at b on the y-axis, then use the slope. The crossing point is on <b>both</b> lines.');
    b.insertAdjacentHTML('beforeend', '<div class="eqn notranslate">' + eq.apply(null, P.a) + '<br>' + eq.apply(null, P.b) + '</div>'); var r1 = document.createElement('div'), r2 = document.createElement('div'); r1.className = r2.className = 'gk-row'; b.appendChild(r1); b.appendChild(r2);
    var up = function () { draw(P, api, { tracks: tr, mark: [A.v, B.v] }); }, A = api.stepper(r1, { label: 'x', min: -8, max: 8, v: 0, name: 'x', on: function () { up(); } }), B = api.stepper(r1, { label: 'y', min: -7, max: 7, v: 0, name: 'y', on: function () { up(); } });
    var go = api.btn(r2, 'Set the switch', function () {
      if (busy) return; if (A.v === P.x && B.v === P.y) { api.good(); go.disabled = true; A.off(); B.off(); var sv = draw(P, api, { tracks: [P.a, P.b], mark: [P.x, P.y], train: true }); ride(sv, P.a, X, function () { if (api.G) api.done(P.recap); }); return; }
      var on = function (k) { return k[0] * A.v + k[2] === B.v; }, w = A.v === P.y && B.v === P.x ? 'You switched x and y. x goes across first.' : on(P.a) || on(P.b) ? 'That point is on one track, but not on the other.' : 'That point is not on either track.', n = api.miss(w + (tr.length ? '' : ' The first track is drawn now.')); tr = n === 1 ? [P.a] : [P.a, P.b]; up();
      if (n === 2) api.note(w + ' Both tracks are drawn now. Look for the crossing.', 'bad');
      if (n >= 3) { A.set(P.x); B.set(P.y); A.node.classList.add('glow'); B.node.classList.add('glow'); api.note(P.recap + ' It is set for you. Press Set the switch.', 'bad'); }
    });
    api.G.right = function () { A.set(P.x); B.set(P.y); busy = false; setTimeout(function () { go.click(); }, 720); }; api.G.wrong = function () { A.set(P.x === 8 ? 7 : P.x + 1); B.set(P.y); go.click(); };
  }
  GK.run({
    name: 'Rail Rider', key: 'rr', side: true, build: build, play: play,
    intro: '<p>Your train needs track. Every track is a line: <span class="m">y = mx + b</span>.</p><ol><li><b>b</b> is where the track crosses the y-axis.</li><li><b>Slope</b> is rise over run: how far up or down for each step to the right.</li><li>Lay the track. If it misses a station, the train stops there.</li></ol>',
    levels: [{ id: 'first', name: '1. First Track', desc: 'Lines going up. You see your plan as you build.', n: 7 }, { id: 'check', name: '2. Checkpoints', desc: 'Three stations, and you plan the line yourself', n: 7 }, { id: 'down', name: '3. Mountain Line', desc: 'Lines going down, and finding b yourself', n: 7 }, { id: 'story', name: '4. Story Line', desc: 'Turn a story into a line', n: 6 }, { id: 'cross', name: '5. Switch Yard', desc: 'Find where two tracks cross (systems)', n: 6 }]
  });
})();
