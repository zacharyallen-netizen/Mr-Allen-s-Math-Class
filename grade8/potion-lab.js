/* Potion Lab (Dec 22, 2026): add and subtract fractions. Ingredients only mix when they are cut into same-size pieces.
   Steps: (1) choose the number of pieces (any common multiple works; the lines must match both levels), (2) rename both fractions,
   (3) mix. Adding tops and bottoms (1/2 + 1/3 = 2/5) blows up the potion. */
(function () {
  'use strict';
  var ri = GK.ri, fr = GK.fr, val = GK.val, lcm = GK.lcm, S;
  var NAMES = ['Potion of Slightly Better Hair', 'Elixir of Finding Your Charger', 'Brew of Extra Recess', 'Tonic of Perfect Toast', 'Potion of Talking to Cats', 'Elixir of Never-Lost Pencils', 'Brew of Quiet Siblings', 'Potion of Endless Snacks', 'Tonic of Dry Socks', 'Elixir of Dramatic Entrances', 'Brew of Mild Invisibility', 'Potion of Early Friday'];
  var DS = [2, 3, 4, 5, 6, 8, 10, 12];
  function pr(d) { var n; do n = ri(1, d - 1); while (GK.gcd(n, d) > 1); return n; }
  function build(L, i, G) {
    var t = L.id, a, b, c, d, N, op, k, c1 = 0;
    do {
      op = '+'; b = GK.pick(DS); d = GK.pick(DS);
      if (t === 'same') { b = d = GK.pick([4, 5, 6, 8, 10, 12]); if (i % 3 === 2) op = '−'; }
      if (t === 'sub') op = '−';
      a = pr(b); c = pr(d); if (t === 'mixed') { a += b; op = i % 2 ? '−' : '+'; }
      if (t === 'same') { a = ri(1, b - 1); c = ri(1, d - 1); }
      N = lcm(b, d); k = [a, b, op, c, d].join(); c1++;
    } while (N > 24 || (t === 'same' ? false : b === d) || (t === 'easy' && N !== Math.max(b, d)) || ((t === 'new') && N === Math.max(b, d)) || (op === '−' && a / b <= c / d) || (G.seen && G.seen[k] && c1 < 200));
    (G.seen = G.seen || {})[k] = 1;
    var A = a * N / b, B = c * N / d, r = op === '+' ? A + B : A - B, sh = t === 'mixed' ? GK.mixed(a, b) : fr(a, b), q = sh + ' ' + op + ' ' + fr(c, d);
    return { a: a, b: b, c: c, d: d, N: N, op: op, r: r, sh: sh, one: b === d, q: q, tag: a + '/' + b + ' ' + op + ' ' + c + '/' + d, name: GK.pick(NAMES),
      recap: (b === d ? 'The pieces are already the same size. ' : 'Cut both into ' + N + ' equal pieces. ') + fr(A, N) + ' ' + op + ' ' + fr(B, N) + ' = ' + val(r, N) + '.' };
  }
  function play(P, api) { S = { N: P.one ? P.N : 0, st: 0, out: null }; draw(P, api); if (P.one) mix(P, api, P.N); else cut(P, api); }
  function cut(P, api) {
    var b = api.ask(P.q, 'The pieces are different sizes. How many equal pieces should <b>both</b> bottles be cut into?', 'Find a number that ' + P.b + ' and ' + P.d + ' both go into. Watch the lines: a line must touch the top of <b>both</b> liquids.');
    var row = document.createElement('div'); row.className = 'gk-row'; b.appendChild(row);
    var st = api.stepper(row, { min: 2, max: 48, v: Math.max(P.b, P.d), name: 'pieces', on: function (v) { S.N = v; draw(P, api); } }); S.N = st.v; draw(P, api);
    var go = api.btn(row, 'Cut', function () {
      var v = st.v, o1 = v % P.b === 0, o2 = v % P.d === 0;
      if (o1 && o2) { api.good(); if (v !== P.N) P.recapN = v; rename(P, api, v); return; }
      var w = v === P.b + P.d ? 'You added the bottoms. ' + P.b + ' and ' + P.d + ' do not both go into ' + v + '.' : !o1 && !o2 ? v + ' pieces does not work for ' + P.b + ' or for ' + P.d + '.' : v + ' works for ' + (o1 ? P.b : P.d) + ', but ' + (o1 ? P.d : P.b) + ' does not go into ' + v + '.';
      if (api.miss(w + ' Try counting by ' + Math.max(P.b, P.d) + '.') >= 3) { st.set(P.N); st.node.classList.add('glow'); api.note(P.N + ' works: ' + P.b + ' × ' + P.N / P.b + ' = ' + P.N + ' and ' + P.d + ' × ' + P.N / P.d + ' = ' + P.N + '. Press Cut.', 'bad'); }
    });
    api.G.right = function () { st.set(P.N); setTimeout(function () { go.click(); }, 720); }; api.G.wrong = function () { st.set(P.b + P.d); go.click(); };
  }
  function rename(P, api, N) {
    S.N = N; S.st = 1; draw(P, api); var A = P.a * N / P.b, B = P.c * N / P.d;
    var b = api.ask(P.q, 'Now both bottles have ' + N + ' pieces in each whole. Count the pieces that are full.', function () { return P.b + ' × ' + N / P.b + ' = ' + N + ', so multiply the top by ' + N / P.b + ' too. ' + P.d + ' × ' + N / P.d + ' = ' + N + ', so multiply that top by ' + N / P.d + '.'; });
    var row = document.createElement('div'); row.className = 'gk-row'; b.appendChild(row);
    var s1 = api.stepper(row, { label: P.sh + ' = ', min: 0, max: 60, v: P.a, name: 'first top number' }); row.insertAdjacentHTML('beforeend', '<span>out of ' + N + '</span>');
    var s2 = api.stepper(row, { label: fr(P.c, P.d) + ' = ', min: 0, max: 60, v: P.c, name: 'second top number' }); row.insertAdjacentHTML('beforeend', '<span>out of ' + N + '</span>');
    var go = api.btn(row, 'Check', function () {
      var o1 = s1.v === A, o2 = s2.v === B; if (o1 && o2) { api.good(); mix(P, api, N); return; }
      var bad = !o1 ? [P.a, P.b, s1.v] : [P.c, P.d, s2.v], w = bad[2] === bad[0] && N !== bad[1] ? 'You changed the bottom but not the top. The pieces are smaller now, so there are more of them.' : 'Count again for ' + fr(bad[0], bad[1]) + '. The bottom was multiplied by ' + N / bad[1] + '. Do the same to the top.';
      if (api.miss(w) >= 3) { s1.set(A); s2.set(B); s1.node.classList.add('glow'); s2.node.classList.add('glow'); api.note(fr(P.a, P.b) + ' = ' + fr(A, N) + ' and ' + fr(P.c, P.d) + ' = ' + fr(B, N) + '. Press Check.', 'bad'); }
    });
    api.G.right = function () { s1.set(A); s2.set(B); setTimeout(function () { go.click(); }, 720); }; api.G.wrong = function () { s1.set(A + 1); go.click(); };
  }
  function mix(P, api, N) {
    var A = P.a * N / P.b, B = P.c * N / P.d, plus = P.op === '+', r = plus ? A + B : A - B, seen = {}, L = [];
    S.N = N; S.st = 2; draw(P, api);
    api.ask(fr(A, N) + ' ' + P.op + ' ' + fr(B, N), plus ? 'Pour them together. What do you get?' : 'Pour some out. What is left?', 'The pieces are the same size, so ' + (plus ? 'add' : 'subtract') + ' only the tops. The size of a piece does not change.');
    function add(n, d, ok, why) { if (n < 1 || d < 1) return; var k = (n / d).toFixed(6); if (seen[k] || L.length > 3) return; seen[k] = 1; L.push({ h: val(n, d), ok: ok, why: why }); }
    add(r, N, true);
    if (plus) { add(A + B, N * 2, false, 'You added the bottoms too. Two bottles of ' + N + 'ths do not turn into ' + N * 2 + 'ths. The piece size stays the same.'); if (!P.one) add(P.a + P.c, P.b + P.d, false, 'You added tops and bottoms from the start. ' + fr(P.a + P.c, P.b + P.d) + ' is too small to be right. Use the same-size pieces.'); if (!P.one) add(P.a + P.c, N, false, 'You used the old tops. Use ' + A + ' and ' + B + '.'); }
    else { add(A + B, N, false, 'You added. The minus sign means pour some out.'); if (!P.one) add(Math.abs(P.a - P.c), Math.abs(P.b - P.d), false, 'You subtracted the tops and the bottoms from the start. Use the same-size pieces.'); add(r, N * 2, false, 'You changed the bottom. The piece size stays ' + N + 'ths.'); if (!P.one) add(Math.abs(P.a - P.c), N, false, 'You used the old tops. Use ' + A + ' and ' + B + '.'); }
    add(r + 1, N, false, 'Close. ' + (plus ? 'Add' : 'Subtract') + ' the tops again.'); if (r > 1) add(r - 1, N, false, 'Close. ' + (plus ? 'Add' : 'Subtract') + ' the tops again.'); add(r + 2, N, false, 'Check the tops again: ' + A + ' ' + P.op + ' ' + B + '.');
    api.tap(L, { onMiss: function () { var r2 = api.stage.getBoundingClientRect(); GK.sfx('boom', .6); GK.fx('boom', null, { color: '#b8f25c', size: 0.9, count: 30 }, r2.left + r2.width * .8, r2.top + r2.height * .5); },
      then: function () { S.out = r; draw(P, api); GK.sfx('power'); api.done((P.recapN ? P.recap.replace(/Cut both.*pieces\. .*/, '') + fr(A, N) + ' ' + P.op + ' ' + fr(B, N) + ' = ' + val(r, N) + '. (' + P.N + ' pieces works too, and it is smaller.)' : P.recap) + ' You brewed the <b>' + P.name + '</b>.'); } });
  }
  /* ---- picture: bottles with true levels and piece lines ---- */
  function bottle(x, n, d, col, N, w) {   // n/d of a whole; draws one bottle per whole
    var wh = Math.max(1, Math.ceil(n / d)), s = '', h = 190, y0 = 60, i, j, W = w || 64;
    for (i = 0; i < wh; i++) {
      var f = Math.max(0, Math.min(1, n / d - i)), X = x + i * (W + 12), top = y0 + h * (1 - f);
      s += '<rect x="' + X + '" y="' + top + '" width="' + W + '" height="' + h * f + '" fill="' + col + '"/>' + (f > 0 ? '<rect x="' + X + '" y="' + top + '" width="' + W + '" height="5" fill="#fff" opacity=".45"/>' : '');
      for (j = 0; j < 3; j++) if (f > .2) s += '<circle cx="' + (X + 14 + j * 17) + '" cy="' + (y0 + h - 12 - j * 13 * f) + '" r="' + (3 + j) + '" fill="#fff" opacity=".22"/>';
      if (N) for (j = 1; j < N; j++) s += '<line x1="' + X + '" x2="' + (X + W) + '" y1="' + (y0 + h * j / N) + '" y2="' + (y0 + h * j / N) + '" stroke="#fff" stroke-width="' + (N > 16 ? 1 : 1.6) + '" opacity=".85"/>';
      s += '<path d="M' + X + ' ' + (y0 - 14) + 'v' + (h + 6) + 'q0 8 8 8h' + (W - 16) + 'q8 0 8 -8v-' + (h + 6) + '" fill="none" stroke="#e8dcf5" stroke-width="4"/><path d="M' + (X - 5) + ' ' + (y0 - 14) + 'h' + (W + 10) + '" stroke="#e8dcf5" stroke-width="5" stroke-linecap="round"/>';
    }
    return { s: s, w: wh * (W + 12) - 12 };
  }
  function T(x, y, t, c, z) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" fill="' + (c || '#fbf5ff') + '" font-family="Inter,sans-serif" font-weight="700" font-size="' + (z || 20) + '">' + t + '</text>'; }
  function draw(P, api) {
    var N = S.N, wa = Math.ceil(P.a / P.b), A = bottle(60, P.a, P.b, '#ff7eb6', N), x2 = 60 + A.w + 66, B = bottle(x2, P.c, P.d, '#62c6ff', N), x3 = x2 + B.w + 90, R = null, s, w3;
    var mx = P.op === '+' ? P.a / P.b + P.c / P.d : P.a / P.b; if (S.out != null) R = bottle(x3, S.out, N, '#b8f25c', N);
    w3 = Math.ceil(mx) * 76 - 12; var W = x3 + w3 + 60, ok = N && N % P.b === 0 && N % P.d === 0;
    s = '<defs><radialGradient id="pg" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#5a3376"/><stop offset="1" stop-color="#1d0f2b"/></radialGradient></defs><rect width="' + W + '" height="310" fill="url(#pg)"/><rect y="262" width="' + W + '" height="48" fill="#4a2d1f"/><rect y="262" width="' + W + '" height="6" fill="#7a4d33"/>';
    s += A.s + T(60 + A.w + 33, 165, P.op, '#fff', 36) + B.s + T(x2 + B.w + 45, 165, '=', '#fff', 36) + (R ? R.s : '<rect x="' + x3 + '" y="46" width="' + w3 + '" height="206" rx="10" fill="none" stroke="#cbb6dd" stroke-width="3" stroke-dasharray="7 8"/>' + T(x3 + w3 / 2, 165, '?', '#cbb6dd', 44));
    s += T(60 + A.w / 2, 292, S.st ? P.a * N / P.b + ' of ' + N : P.a + ' of ' + P.b) + T(x2 + B.w / 2, 292, S.st ? P.c * N / P.d + ' of ' + N : P.c + ' of ' + P.d) + (R ? T(x3 + R.w / 2, 292, S.out + ' of ' + N, '#b8f25c') : '');
    if (S.st === 0 && N && !P.one) s += T(W / 2, 28, 'Trying ' + N + ' pieces' , '#f7d9ff', 18);
    if (S.st === 1) { s = s.replace('>' + P.a * N / P.b + ' of ' + N + '<', '>? of ' + N + '<').replace('>' + P.c * N / P.d + ' of ' + N + '<', '>? of ' + N + '<'); }
    api.stage.innerHTML = '<svg viewBox="0 0 ' + W + ' 310" style="max-height:min(360px,46vh)" role="img" aria-label="Bottles filled to ' + P.a + ' over ' + P.b + ' and ' + P.c + ' over ' + P.d + '">' + s + '</svg>';
  }
  GK.run({
    name: 'Potion Lab', key: 'pl', build: build, play: play,
    intro: '<p>Your ingredients only mix when they are cut into <b>same-size pieces</b>. Mix them the wrong way and… boom.</p><ol><li>Choose how many pieces to cut both bottles into.</li><li>Count the pieces in each bottle.</li><li>Mix them (+) or pour some out (−).</li></ol>',
    levels: [{ id: 'same', name: '1. Same-Size Pieces', desc: 'The bottoms already match', n: 7 }, { id: 'easy', name: '2. One Cut', desc: 'Change only one fraction, like halves and fourths', n: 7 }, { id: 'new', name: '3. Two Cuts', desc: 'Change both fractions, like halves and thirds', n: 7 }, { id: 'sub', name: '4. Pour It Out', desc: 'Subtracting fractions', n: 7 }, { id: 'mixed', name: '5. Overflow', desc: 'Mixed numbers, + and −', n: 7 }]
  });
})();
