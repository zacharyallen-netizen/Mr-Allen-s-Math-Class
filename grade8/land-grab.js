/* Land Grab (Dec 22, 2026): multiply and divide fractions as AREA. One player vs. Rusty (the computer) or two players on one screen.
   Each turn: pick one of 3 offers (the biggest product is the most land), cut the field, then name the piece.
   Dividing level: "how many 1/8-acre lots fit in 3/4 acre?" Only Player 1's answers are logged. */
(function () {
  'use strict';
  var ri = GK.ri, fr = GK.fr, val = GK.val, simp = GK.simp, two = false, COLS = 24, ROWS = 8, M, FULL = 120;
  function pf(ds) { var d = GK.pick(ds), n; do n = ri(1, d - 1); while (GK.gcd(n, d) > 1); return [n, d]; }
  function offer(t) {
    var x, y, N, q;
    if (t === 'div') {
      do { y = pf([2, 3, 4, 5, 6, 8]); x = pf([2, 3, 4, 5, 6, 8]); if (Math.random() < .6) x[0] = 1; N = GK.lcm(x[1], y[1]); q = simp(y[0] * x[1], y[1] * x[0]); } while (N > 24 || x[0] / x[1] >= y[0] / y[1] || q[1] > 2 || q[0] / q[1] > 12 || GK.gcd(x[0], x[1]) > 1);
      return { x: x, y: y, N: N, p: q, v: q[0] / q[1], div: true, h: fr(y[0], y[1]) + ' ÷ ' + fr(x[0], x[1]), t: y.join('/') + ' ÷ ' + x.join('/') };
    }
    do { if (t === 'unit') { x = [1, ri(2, 5)]; y = [1, ri(2, 6)]; } else if (t === 'home') { x = pf([2, 3, 4, 5]); y = pf([2, 3, 4, 5, 6]); } else { x = pf([3, 4, 5, 6, 8]); y = pf([4, 5, 6, 8, 10]); } } while (FULL * x[0] * y[0] % (x[1] * y[1]));
    return { x: x, y: y, N: x[1] * y[1], p: [x[0] * y[0], x[1] * y[1]], v: x[0] * y[0] / (x[1] * y[1]), h: fr(x[0], x[1]) + ' of ' + fr(y[0], y[1]), t: x.join('/') + ' × ' + y.join('/') };
  }
  function cells(o) { return Math.max(1, Math.round(o.div ? o.v * 1.4 : o.v * 20)); }
  function build(L, i, G) {
    G.seen = G.seen || {};
    var who = two ? i % 2 : 0, o = [], k = {}, c = 0;
    while (o.length < 3 && c++ < 500) { var f = offer(L.id), key = f.v.toFixed(5); if (!k[key] && (!G.seen[f.t] || c > 200)) { k[key] = 1; o.push(f); } }
    o.forEach(function (f) { G.seen[f.t] = 1; });
    return { offers: o, who: who, quiet: who === 1, q: '', recap: '', t: L.id };
  }
  function onStart(G) { M = []; for (var r = 0; r < ROWS; r++) M.push(new Array(COLS).fill(0)); G.land = [0, 0]; }
  function claim(w, n) {   // spreads out from that player's home corner
    var hx = w ? COLS - 1 : 0, hy = w ? ROWS - 1 : 0, l = []; for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) if (!M[r][c]) l.push([Math.hypot((c - hx) * .8, r - hy) + ((c * 7 + r * 13) % 5) * .12, r, c]);
    l.sort(function (a, b) { return a[0] - b[0]; }); l.slice(0, n).forEach(function (q) { M[q[1]][q[2]] = w + 1; }); return Math.min(n, l.length);
  }
  function name(w) { return two ? 'Player ' + (w + 1) : w ? 'Rusty' : 'You'; }
  var field = '';
  function draw(P, api, f) {
    if (f != null) field = f; var s = '', S = 20, G = api.G;
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++) { var v = M[r][c], h = (r * 31 + c * 17) % 7; s += '<rect x="' + c * S + '" y="' + r * S + '" width="' + (S + .3) + '" height="' + (S + .3) + '" fill="' + (v === 1 ? ['#d9622b', '#cf5a26'][h % 2] : v === 2 ? ['#2f6db5', '#2a64a8'][h % 2] : ['#a9c27a', '#b3ca85', '#9fba70'][h % 3]) + '"/>' + (!v && h === 3 ? '<path d="M' + (c * S + 10) + ' ' + (r * S + 3) + 'l6 11h-12z" fill="#4f7a3d"/>' : '') + (v && h === 5 ? '<path d="M' + (c * S + 4) + ' ' + (r * S + 16) + 'v-7l6 -5 6 5v7z" fill="#fff3da"/>' : ''); }
    s += '<path d="M' + (COLS * S * .36) + ' 0 q40 50 -6 84 t20 76" fill="none" stroke="#7cc3dd" stroke-width="7" opacity=".75"/>';
    api.stage.innerHTML = '<div class="lg-top"><span class="a">' + name(0) + ': ' + G.land[0] + ' plots</span><span class="b">' + name(1) + ': ' + G.land[1] + ' plots</span></div><div class="lg-two"><svg viewBox="0 0 ' + COLS * S + ' ' + ROWS * S + '" style="border-radius:8px" role="img" aria-label="Map of claimed land">' + s + '</svg><div>' + field + '</div></div>';
  }
  function area(o, cut, take, showGrid) {   // the field: across = y (gold), down = x (green)
    var W = 200, H = 150, s = '<rect width="200" height="150" fill="#f1e2b8"/>', i, yn = o.y[0], yd = o.y[1];
    s += '<rect width="' + W * yn / yd + '" height="150" fill="#f2b632"/>'; for (i = 1; i < yd; i++) s += '<line x1="' + W * i / yd + '" x2="' + W * i / yd + '" y2="150" stroke="#6b4413" stroke-width="2"/>';
    if (cut) { s += '<rect width="' + W * yn / yd + '" height="' + H * Math.min(take, cut) / cut + '" fill="#2f8f5b" opacity=".85"/>'; for (i = 1; i < cut; i++) s += '<line x2="' + (showGrid ? W : W * yn / yd) + '" y1="' + H * i / cut + '" y2="' + H * i / cut + '" stroke="#143d28" stroke-width="2" stroke-dasharray="' + (showGrid ? '0' : '5 4') + '"/>'; }
    if (showGrid) for (i = 1; i < yd; i++) s += '<line x1="' + W * i / yd + '" x2="' + W * i / yd + '" y2="150" stroke="#3b2609" stroke-width="2"/>';
    return '<svg viewBox="-3 -3 206 156" style="max-height:210px" role="img" aria-label="A field with ' + yn + ' of ' + yd + ' columns shaded">' + s + '<rect width="200" height="150" fill="none" stroke="#3b2609" stroke-width="4"/></svg>';
  }
  function strip(o, N, lots) {
    var W = 300, s = '', i, yn = o.y[0], yd = o.y[1], w = W * yn / yd, lot = W * o.x[0] / o.x[1];
    s += '<text x="0" y="14" font-size="14" font-weight="700" fill="#34210f">Your field</text><rect y="20" width="300" height="44" fill="#f1e2b8"/><rect y="20" width="' + w + '" height="44" fill="#f2b632"/>'; for (i = 1; i < (N || yd); i++) s += '<line x1="' + W * i / (N || yd) + '" x2="' + W * i / (N || yd) + '" y1="20" y2="64" stroke="#6b4413" stroke-width="1.6"/>';
    if (lots) for (i = 0; i * lot < w - .01; i++) s += '<rect x="' + (i * lot + 2) + '" y="24" width="' + (Math.min(lot, w - i * lot) - 4) + '" height="36" rx="5" fill="#2f8f5b" stroke="#143d28" stroke-width="2" opacity=".9"/>';
    s += '<rect y="20" width="300" height="44" fill="none" stroke="#3b2609" stroke-width="3"/><text x="0" y="92" font-size="14" font-weight="700" fill="#34210f">One lot</text><rect y="98" width="' + lot + '" height="36" rx="5" fill="#2f8f5b" stroke="#143d28" stroke-width="2"/>'; if (N) for (i = 1; i < N * o.x[0] / o.x[1]; i++) s += '<line x1="' + W * i / N + '" x2="' + W * i / N + '" y1="98" y2="134" stroke="#fff" stroke-width="1.6"/>';
    return '<svg viewBox="-3 0 306 140" role="img" aria-label="A field strip and one lot">' + s + '</svg>';
  }
  function play(P, api) {
    draw(P, api, '<p style="text-align:center;margin:0;font-weight:600;color:#6b4f30">Turn ' + (two ? Math.floor(api.G.i / 2) + 1 : api.G.i + 1) + '<br>' + name(P.who) + (P.who || two ? ' picks' : ' pick') + ' first</p>');
    var d = P.t === 'div', b = api.ask((two ? name(P.who) + ': w' : 'W') + 'hich offer gets you the most ' + (d ? 'lots' : 'land') + '?', d ? 'Each offer cuts a field into lots. More lots = more land.' : '“Of” means multiply. Pick one, then prove it.', d ? 'Smaller lots means more of them fit.' : 'Compare each one to a half. Is it a big part of a big piece, or a small part of a small piece?');
    var box = document.createElement('div'); box.className = 'offers notranslate'; b.appendChild(box);
    P.offers.forEach(function (o) { var e = document.createElement('button'); e.type = 'button'; e.innerHTML = o.h; e.onclick = function () { choose(P, api, o); }; box.appendChild(e); });
    api.G.right = function () { box.children[0].click(); };
  }
  function choose(P, api, o) {
    P.o = o; P.best = P.offers.slice().sort(function (a, b) { return b.v - a.v; })[0]; P.q = o.h; P.tag = o.t;
    if (o.div) { var A = o.y[0] * o.N / o.y[1], B = o.x[0] * o.N / o.x[1]; P.recap = 'Use ' + o.N + 'ths. ' + fr(A, o.N) + ' ÷ ' + fr(B, o.N) + ' = ' + A + ' ÷ ' + B + ' = ' + GK.mixed(o.p[0], o.p[1]) + '. Same as ' + fr(o.y[0], o.y[1]) + ' × ' + fr(o.x[1], o.x[0]) + '.'; divide(P, api, o); return; }
    P.recap = 'The field has ' + o.x[1] + ' × ' + o.y[1] + ' = ' + o.N + ' equal parts. You get ' + o.x[0] + ' × ' + o.y[0] + ' = ' + o.p[0] + ' of them: ' + val(o.p[0], o.p[1]) + '.';
    draw(P, api, area(o));
    var b = api.ask(o.h, 'The gold part is ' + fr(o.y[0], o.y[1]) + '. You want ' + fr(o.x[0], o.x[1]) + ' of the gold. Cut it the other way.', 'Look at ' + fr(o.x[0], o.x[1]) + '. The bottom tells how many equal rows to cut. The top tells how many rows to take.');
    var row = document.createElement('div'); row.className = 'gk-row'; b.appendChild(row), s1 = null, s2 = null;
    function up() { if (s1.v < s2.v) s2.set(s1.v, true); draw(P, api, area(o, s1.v, s2.v)); }
    var s1 = api.stepper(row, { label: 'Cut into rows:', min: 1, max: 10, v: 1, name: 'rows', on: function () { up(); } }), s2 = api.stepper(row, { label: 'Take:', min: 1, max: 10, v: 1, name: 'rows taken', on: function () { up(); } });
    var go = api.btn(row, 'Stake it', function () {
      if (s1.v === o.x[1] && s2.v === o.x[0]) { api.good(); draw(P, api, area(o, o.x[1], o.x[0], true)); product(P, api, o); return; }
      var w = s1.v === o.x[0] && s2.v === o.x[1] ? 'Those are switched. The bottom number is how many rows to cut.' : s1.v !== o.x[1] ? 'Check the number of rows. The bottom of ' + fr(o.x[0], o.x[1]) + ' tells how many equal rows.' : 'The cuts are right. Now check how many rows you take. Look at the top number.';
      if (api.miss(w) >= 3) { s1.set(o.x[1]); s2.set(o.x[0]); s1.node.classList.add('glow'); s2.node.classList.add('glow'); api.note('Cut into ' + o.x[1] + ' rows and take ' + o.x[0] + '. Press Stake it.', 'bad'); }
    });
    api.G.right = function () { s1.set(o.x[1]); s2.set(o.x[0]); setTimeout(function () { go.click(); }, 720); }; api.G.wrong = function () { s1.set(o.x[1] === 10 ? 9 : o.x[1] + 1); go.click(); };
  }
  function uniq(L) { var k = {}; return L.filter(function (c) { if (c.n < 1 || c.d < 1) return false; var v = (c.n / c.d).toFixed(6); if (k[v]) return false; return k[v] = true; }).slice(0, 4).map(function (c) { return { h: c.div ? GK.mixed(c.n, c.d) : val(c.n, c.d), ok: c.ok, why: c.why }; }); }
  function product(P, api, o) {
    var a = o.x[0], b = o.x[1], c = o.y[0], d = o.y[1];
    api.ask(o.h + ' = ?', 'Green is your land. What fraction of the <b>whole</b> field is it?', 'Count all the equal parts in the whole field. That is the bottom. Then count the green parts.');
    api.tap(uniq([{ n: a * c, d: b * d, ok: true }, { n: a * c, d: b * c, why: 'You counted only the gold parts for the bottom. Count every part of the whole field.' }, { n: a + c, d: b + d, why: 'You added tops and bottoms. “Of” means multiply.' }, { n: a * d + c * b, d: b * d, why: 'That is adding the fractions. “Of” means multiply. A part of a part gets smaller.' }, { n: a * c, d: b + d, why: 'The top is right. For the bottom, multiply rows × columns.' }, { n: a * d, d: b * c, why: 'You flipped the second fraction. That is for dividing.' }, { n: a * c + 1, d: b * d, why: 'Count the green parts again.' }, { n: a * c + 2, d: b * d, why: 'Count the green parts again.' }]), { then: function () { win(P, api, o); } });
  }
  function divide(P, api, o) {
    var N = o.N, A = o.y[0] * N / o.y[1], B = o.x[0] * N / o.x[1]; draw(P, api, strip(o));
    var b = api.ask(o.h, 'How many ' + fr(o.x[0], o.x[1]) + ' lots fit in ' + fr(o.y[0], o.y[1]) + '? First cut both into the same size pieces.', 'Find a number that ' + o.x[1] + ' and ' + o.y[1] + ' both go into.');
    var row = document.createElement('div'); row.className = 'gk-row'; b.appendChild(row);
    var st = api.stepper(row, { label: 'Pieces in a whole:', min: 2, max: 48, v: o.y[1], name: 'pieces', on: function (v) { draw(P, api, strip(o, v)); } });
    var go = api.btn(row, 'Cut', function () {
      var v = st.v, o1 = v % o.x[1] === 0, o2 = v % o.y[1] === 0; if (o1 && o2) { api.good(); draw(P, api, strip(o, v)); quot(P, api, o, v); return; }
      if (api.miss(v + ' does not work for ' + (!o1 && !o2 ? 'either fraction' : 'the ' + (o1 ? 'field' : 'lot')) + '. ' + (!o2 ? o.y[1] : o.x[1]) + ' must go into it evenly.') >= 3) { st.set(N); st.node.classList.add('glow'); api.note(N + ' works for both. Press Cut.', 'bad'); }
    });
    api.G.right = function () { st.set(N); setTimeout(function () { go.click(); }, 720); }; api.G.wrong = function () { st.set(N + 1); go.click(); };
  }
  function quot(P, api, o, N) {
    var A = o.y[0] * N / o.y[1], B = o.x[0] * N / o.x[1], p = o.p, a = o.y[0], b = o.y[1], c = o.x[0], d = o.x[1];
    api.ask(o.h + ' = ?', 'The field is ' + A + ' pieces. One lot uses ' + B + ' piece' + (B > 1 ? 's' : '') + '. How many lots fit?', 'Pieces ÷ pieces: how many groups of ' + B + ' are in ' + A + '?' + (p[1] > 1 ? ' There will be part of a lot left.' : ''));
    api.tap(uniq([{ n: p[0], d: p[1], ok: true, div: 1 }, { n: a * c, d: b * d, div: 1, why: 'You multiplied. Dividing asks how many lots fit. The lot is smaller than the field, so the answer is more than 1.' }, { n: b * c, d: a * d, div: 1, why: 'Upside down. That is how much of a lot the field is. More than 1 lot fits.' }, { n: A, d: 1, div: 1, why: 'That is the number of pieces. Each lot uses ' + B + '.' }, { n: A - B, d: 1, div: 1, why: 'You subtracted. How many groups of ' + B + ' are in ' + A + '?' }, { n: p[0] + p[1], d: p[1], div: 1, why: 'One too many. Count the lots again.' }, { n: p[0] + 2 * p[1], d: p[1], div: 1, why: 'Too many. Count the lots again.' }, { n: p[0] + 3 * p[1], d: p[1], div: 1, why: 'Too many. Count the lots again.' }]), { then: function () { draw(P, api, strip(o, N, true)); win(P, api, o); } });
  }
  function win(P, api, o) {
    var G = api.G, n = Math.max(1, Math.round(cells(o) * ([1, .7, .4][G.misses] || .25))); n = claim(P.who, n); G.land[P.who] += n;
    var t = P.recap + ' <b>+' + n + ' plots.</b> ' + (o === P.best ? 'That was the biggest offer. Smart pick.' : 'A bigger offer was ' + P.best.h + '.');
    if (!two) { var rest = P.offers.filter(function (x) { return x !== o; }).sort(function (a, b) { return b.v - a.v; })[0], k = claim(1, cells(rest)); G.land[1] += k; t += ' Rusty takes ' + rest.h + ' = ' + (rest.div ? GK.mixed(rest.p[0], rest.p[1]) + ' lots' : val(rest.p[0], rest.p[1])) + ' (+' + k + ').'; }
    draw(P, api); api.done(t);
  }
  GK.run({
    name: 'Land Grab', key: 'lg', build: build, play: play, onStart: onStart, second: false,
    intro: '<p>Claim more land than the other player. Every claim is a <b>fraction of a fraction</b> of a field.</p><ol><li>Look at three offers. Pick the one you think is the biggest.</li><li>Cut the field and take your part.</li><li>Name the fraction of the whole field. The land is yours.</li></ol>',
    extra: function (h) {
      h.innerHTML = '<h2>Who is playing?</h2><div class="gk-row" style="justify-content:flex-start"><button type="button" class="gk-c">1 player vs. Rusty</button><button type="button" class="gk-c">2 players, one screen</button></div>';
      var b = h.querySelectorAll('button'); function up() { b[0].classList.toggle('glow', !two); b[1].classList.toggle('glow', two); b[0].setAttribute('aria-pressed', !two); b[1].setAttribute('aria-pressed', two); }
      b[0].onclick = function () { two = false; up(); }; b[1].onclick = function () { two = true; up(); }; up();
    },
    levels: [{ id: 'unit', name: '1. Small Claims', desc: 'Like one half of one third', n: 6 }, { id: 'home', name: '2. Homestead', desc: 'Like two thirds of three fourths', n: 6 }, { id: 'boom', name: '3. Boom Town', desc: 'Bigger numbers and closer offers', n: 6 }, { id: 'div', name: '4. Split the Field', desc: 'Dividing: how many lots fit?', n: 6 }],
    onEnd: function (G) { var a = G.land[0], b = G.land[1]; return '<p><b>' + (a === b ? 'It is a tie' : two ? name(a > b ? 0 : 1) + ' wins the valley' : a > b ? 'You win the valley' : 'Rusty wins this time') + ':</b> ' + a + ' to ' + b + ' plots.</p>'; }
  });
})();
