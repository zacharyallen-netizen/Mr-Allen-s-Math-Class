/* nitro-garage.js (Dec 23, 2026): two more garages for Nitro Numbers (Zach: "a car selection based on classic muscle cars and sports cars and
   another on classic trucks and monster trucks. The game stays the same, just more variety for the player").
   LOOKS ONLY. NITRO_GARAGE.rides are added to SKINS; drawShip() hands any ride with a `g` to NITRO_GARAGE.draw(). All ten are original designs in a
   classic style: no real makes, models, badges or monster-truck names. Seen from behind. Units: 1 = ship size; the road is at y = 0.42. */
(function () {
  'use strict';
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), ROAD = 0.42;
  var RIDES = [
    { id: 'bigblock', name: 'Big Block', need: 0, a: '#ff4b3e', b: '#d3201f', g: 'cars', m: 'coupe' },
    { id: 'finfever', name: 'Fin Fever', need: 3, a: '#5ff0e0', b: '#1fb5a8', g: 'cars', m: 'fins' },
    { id: 'topdown', name: 'Top Down', need: 6, a: '#7fb2ff', b: '#1f57c9', g: 'cars', m: 'roadster' },
    { id: 'midnight', name: 'Midnight', need: 10, a: '#ffc94d', b: '#23242e', g: 'cars', m: 'fastback' },
    { id: 'apex', name: 'Apex', need: 15, a: '#ffe14d', b: '#f2b400', g: 'cars', m: 'wedgecar' },
    { id: 'farmhand', name: 'Farmhand', need: 0, a: '#9fe8c8', b: '#5fae93', g: 'trucks', m: 'farm' },
    { id: 'dustdevil', name: 'Dust Devil', need: 3, a: '#ffb066', b: '#c9551c', g: 'trucks', m: 'square' },
    { id: 'longhaul', name: 'Long Haul', need: 6, a: '#8fc7ff', b: '#1d3f9e', g: 'trucks', m: 'rig' },
    { id: 'mudboss', name: 'Mud Boss', need: 10, a: '#ff9a3c', b: '#1b1c26', g: 'trucks', m: 'monster' },
    { id: 'gatortater', name: 'Gator Tater', need: 15, a: '#8dff6a', b: '#3f9b3a', g: 'trucks', m: 'gator' }
  ];
  var JETS = { coupe: [[-0.4, 0.3], [0.4, 0.3]], fins: [[-0.34, 0.29], [0.34, 0.29]], roadster: [[-0.3, 0.29], [0.3, 0.29]], fastback: [[-0.44, 0.3], [-0.34, 0.3], [0.34, 0.3], [0.44, 0.3]], wedgecar: [[-0.07, 0.24], [0.07, 0.24]], farm: [[0.42, 0.31]], square: [[-0.4, 0.27], [0.4, 0.27]], rig: [[-0.24, 0.27], [0.24, 0.27]], monster: [[-0.2, -0.06], [0.2, -0.06]], gator: [[-0.2, -0.06], [0.2, -0.06]] };
  function sh(h, k) { var n = parseInt(h.slice(1), 16), f = function (v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); }; return 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'; }
  function draw(c, cx, cy, s, sk, tilt, t, flame) {
    var m = sk.m, big = m === 'monster' || m === 'gator', bump = RM ? 0 : Math.sin(t * (big ? 11 : 17)) * (big ? 0.012 : 0.005), CH = '#e6ebf2';
    c.save(); c.translate(cx, cy); if (big) c.scale(0.9, 0.9), c.translate(0, s * 0.05); c.rotate(tilt * 0.07); c.lineJoin = 'round'; c.lineCap = 'round';
    function P(p) { c.beginPath(); p.forEach(function (q, i) { if (!i) c.moveTo(q[0] * s, q[1] * s); else if (q.length === 2) c.lineTo(q[0] * s, q[1] * s); else c.quadraticCurveTo(q[0] * s, q[1] * s, q[2] * s, q[3] * s); }); c.closePath(); }
    function R(x, y, w, h, r) { r = Math.min(r || 0, w / 2, h / 2); P([[x + r, y], [x + w - r, y], [x + w, y, x + w, y + r], [x + w, y + h - r], [x + w, y + h, x + w - r, y + h], [x + r, y + h], [x, y + h, x, y + h - r], [x, y + r], [x, y, x + r, y]]); }
    function sym(half) { var o = half.slice(); for (var i = half.length - 1; i >= 0; i--) { var q = half[i], nx = half[i + 1]; if (nx && nx.length === 4) o.push([-nx[0], nx[1], -(q.length === 4 ? q[2] : q[0]), q.length === 4 ? q[3] : q[1]]); else o.push([-(q.length === 4 ? q[2] : q[0]), q.length === 4 ? q[3] : q[1]]); } return o; }   // right half → whole shape
    function fill(col, y0, y1, edge) { var g = c.createLinearGradient(0, y0 * s, 0, y1 * s); g.addColorStop(0, sh(col, 0.45)); g.addColorStop(0.35, col); g.addColorStop(1, sh(col, -0.5)); c.fillStyle = g; c.fill(); if (edge !== 0) { c.strokeStyle = edge || sh(col, -0.65); c.lineWidth = Math.max(1, s * 0.018); c.stroke(); } }
    function flat(col) { c.fillStyle = col; c.fill(); }
    function chrome(y0, y1) { var g = c.createLinearGradient(0, y0 * s, 0, y1 * s); g.addColorStop(0, '#fff'); g.addColorStop(0.45, '#aeb8c6'); g.addColorStop(0.55, '#5d6878'); g.addColorStop(1, '#dfe6ef'); c.fillStyle = g; c.fill(); }
    function glass(y0, y1) { var g = c.createLinearGradient(0, y0 * s, 0, y1 * s); g.addColorStop(0, '#cdefff'); g.addColorStop(0.5, '#4b87c4'); g.addColorStop(1, '#152a52'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = Math.max(1, s * 0.012); c.stroke(); }
    function lamp(col) { c.shadowColor = col; c.shadowBlur = 9; flat(col); c.shadowBlur = 0; }
    function dot(x, y, r, col, glow) { c.beginPath(); c.arc(x * s, y * s, r * s, 0, 7); if (glow) lamp(col); else flat(col); }
    function ln(x1, y1, x2, y2, col, w) { c.strokeStyle = col; c.lineWidth = Math.max(1, w * s); c.beginPath(); c.moveTo(x1 * s, y1 * s); c.lineTo(x2 * s, y2 * s); c.stroke(); }
    function tire(x, w, h, lug) { R(x - w / 2, ROAD - h, w, h, w * 0.28); var g = c.createLinearGradient((x - w / 2) * s, 0, (x + w / 2) * s, 0); g.addColorStop(0, '#08080c'); g.addColorStop(0.5, '#3b3c48'); g.addColorStop(1, '#08080c'); c.fillStyle = g; c.fill(); c.save(); c.clip(); var n = lug ? 6 : 7, off = RM ? 0 : (t * 2.4) % 1; for (var i = -1; i <= n; i++) { var y = ROAD - h + (i + off) * h / n; if (lug) { ln(x - w / 2, y + 0.03, x - w * 0.06, y, '#77798a', 0.026); ln(x + w / 2, y + 0.03, x + w * 0.06, y, '#77798a', 0.026); } else ln(x - w / 2, y, x + w / 2, y, '#5b5d6c', 0.01); } c.restore(); }
    function plate(y, txt) { R(-0.12, y, 0.24, 0.085, 0.015); flat('#fff8e1'); c.fillStyle = '#1E2D4F'; c.font = '800 ' + Math.max(5, s * 0.07) + 'px "JetBrains Mono",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, 0, (y + 0.046) * s, 0.21 * s); }
    function pipe(x, y, r) { c.beginPath(); c.ellipse(x * s, y * s, r * s, r * s * 0.75, 0, 0, 7); chrome(y - r, y + r); c.beginPath(); c.ellipse(x * s, y * s, r * 0.62 * s, r * 0.46 * s, 0, 0, 7); flat('#08060c'); }
    // shadow and a neon glow on the road, so these rides belong to the same night track
    var hg = c.createRadialGradient(0, ROAD * s, 2, 0, ROAD * s, s * 0.95); hg.addColorStop(0, 'rgba(0,0,0,.75)'); hg.addColorStop(0.55, 'rgba(0,0,0,.35)'); hg.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = hg; c.beginPath(); c.ellipse(0, (ROAD + 0.01) * s, s * 0.95, s * 0.12, 0, 0, 7); c.fill();
    c.shadowColor = sk.a; c.shadowBlur = 14; ln(-0.5, ROAD - 0.02, 0.5, ROAD - 0.02, sk.a, 0.02); c.shadowBlur = 0;
    var col = sk.b, i;
    if (big) {
      tire(-0.62, 0.36, 0.72, true); tire(0.62, 0.36, 0.72, true);
      ln(-0.46, 0.08, 0.46, 0.08, '#8b93a3', 0.06); dot(0, 0.08, 0.1, '#5c6474'); dot(0, 0.08, 0.055, CH);
      [-1, 1].forEach(function (d) { ln(d * 0.4, 0.05, d * 0.26, -0.24 + bump, sk.a, 0.05); for (var k = 0; k < 4; k++) ln(d * (0.4 - k * 0.032) - 0.045, 0.0 - k * 0.065, d * (0.4 - k * 0.032) + 0.045, -0.02 - k * 0.065, '#fff', 0.014); });
    } else if (m === 'rig') { tire(-0.54, 0.26, 0.34); tire(0.54, 0.26, 0.34); }
    else { var tw = m === 'wedgecar' ? 0.26 : m === 'farm' ? 0.17 : 0.22, th = m === 'square' ? 0.34 : 0.28, tx = m === 'fins' ? 0.52 : 0.56; tire(-tx, tw, th); tire(tx, tw, th); }
    c.save(); c.translate(0, bump * s);
    if (m === 'coupe' || m === 'fastback') {
      var fb = m === 'fastback';
      P(sym([[0, -0.42], [0.27, -0.42], [0.36, -0.4, 0.5, -0.1]])); fill(col, -0.45, 0);
      P(sym([[0, -0.36], [0.24, -0.36], [0.3, -0.35, 0.38, -0.13]])); glass(-0.36, -0.13);
      if (fb) for (i = 0; i < 4; i++) ln(-0.27 - i * 0.03, -0.31 + i * 0.05, 0.27 + i * 0.03, -0.31 + i * 0.05, '#101118', 0.022);          // louvers
      P(sym([[0, -0.14], [0.52, -0.14], [0.7, -0.12, 0.74, 0.02], [0.74, 0.2], [0.72, 0.26, 0.64, 0.26]])); fill(col, -0.16, 0.28);
      var st = fb ? '#ffc94d' : '#fff'; [-0.13, 0.04].forEach(function (z) { R(z, -0.42, 0.09, 0.07, 0); flat(st); R(z, -0.14, 0.09, 0.15, 0); flat(st); });
      P(sym([[0, -0.2], [0.6, -0.2], [0.68, -0.2, 0.7, -0.11]])); fill(fb ? '#23242e' : sh2(col), -0.21, -0.1);                              // tail lip
      R(-0.64, 0.0, 1.28, 0.12, 0.03); flat('#120b10');
      if (fb) [-1, 1].forEach(function (d) { R(d > 0 ? 0.2 : -0.6, 0.022, 0.4, 0.03, 0.01); lamp('#ff3348'); R(d > 0 ? 0.2 : -0.6, 0.068, 0.4, 0.03, 0.01); lamp('#ff3348'); });
      else [-1, 1].forEach(function (d) { R(d > 0 ? 0.24 : -0.6, 0.02, 0.36, 0.08, 0.02); lamp('#ff3348'); R(d > 0 ? 0.36 : -0.48, 0.035, 0.12, 0.05, 0.01); flat('#fff1c9'); });
      R(-0.74, 0.15, 1.48, 0.08, 0.035); chrome(0.15, 0.23); plate(0.145, fb ? 'E = mc²' : 'V8 x 3');
      (fb ? [-0.44, -0.34, 0.34, 0.44] : [-0.4, 0.4]).forEach(function (x) { pipe(x, 0.285, fb ? 0.045 : 0.06); });
    } else if (m === 'fins') {
      P(sym([[0, -0.44], [0.24, -0.44], [0.36, -0.43, 0.43, -0.14]])); fill('#f6f3ea', -0.45, 0);
      P(sym([[0, -0.38], [0.22, -0.38], [0.31, -0.37, 0.36, -0.15]])); glass(-0.38, -0.15);
      P(sym([[0, -0.15], [0.44, -0.15], [0.56, -0.18, 0.66, -0.5], [0.76, -0.3, 0.78, 0.04], [0.78, 0.2], [0.76, 0.26, 0.66, 0.26]])); fill(col, -0.5, 0.28);
      P(sym([[0, 0.02], [0.46, 0.02], [0.6, 0.06, 0.76, 0.03], [0.76, 0.12], [0, 0.12]])); flat('#f6f3ea');
      [-1, 1].forEach(function (d) { ln(d * 0.66, -0.48, d * 0.765, 0.0, '#fff', 0.02); P([[d * 0.66, -0.26], [d * 0.6, -0.2, d * 0.62, -0.1], [d * 0.7, -0.1], [d * 0.72, -0.2, d * 0.66, -0.26]]); lamp('#ff3348'); dot(d * 0.66, -0.04, 0.035, '#ff3348', true); });
      ln(0, -0.14, 0, 0.02, '#fff', 0.016); R(-0.8, 0.15, 1.6, 0.09, 0.045); chrome(0.15, 0.24); [-0.56, 0.56].forEach(function (x) { c.beginPath(); c.ellipse(x * s, 0.195 * s, 0.1 * s, 0.065 * s, 0, 0, 7); chrome(0.13, 0.26); }); plate(0.02, 'π 3.14'); pipe(-0.34, 0.285, 0.045); pipe(0.34, 0.285, 0.045);
    } else if (m === 'roadster') {
      P(sym([[0, -0.36], [0.28, -0.36], [0.36, -0.35, 0.4, -0.12]])); c.strokeStyle = CH; c.lineWidth = s * 0.03; c.stroke(); c.fillStyle = 'rgba(150,215,255,.28)'; c.fill();                                   // windshield
      dot(-0.17, -0.26, 0.085, '#f0c39a'); P([[-0.27, -0.27], [-0.27, -0.4, -0.17, -0.4], [-0.07, -0.4, -0.07, -0.27]]); flat(sk.a); R(-0.28, -0.29, 0.22, 0.03, 0.01); flat('#1c2333');                          // driver in a cap
      [-0.17, 0.17].forEach(function (x) { P([[x - 0.13, -0.08], [x - 0.12, -0.24, x, -0.24], [x + 0.12, -0.24, x + 0.13, -0.08]]); fill(col, -0.25, -0.05); });
      P(sym([[0, -0.12], [0.44, -0.12], [0.68, -0.14, 0.76, 0.06], [0.76, 0.22, 0.64, 0.25]])); fill(col, -0.14, 0.27); ln(-0.04, -0.12, -0.04, 0.02, '#fff', 0.03); ln(0.04, -0.12, 0.04, 0.02, '#fff', 0.03);
      [-1, 1].forEach(function (d) { c.beginPath(); c.ellipse(d * 0.54 * s, 0.05 * s, 0.13 * s, 0.055 * s, d * 0.15, 0, 7); chrome(0, 0.1); c.beginPath(); c.ellipse(d * 0.54 * s, 0.05 * s, 0.1 * s, 0.038 * s, d * 0.15, 0, 7); lamp('#ff3348'); });
      R(-0.72, 0.15, 0.4, 0.055, 0.025); chrome(0.15, 0.21); R(0.32, 0.15, 0.4, 0.055, 0.025); chrome(0.15, 0.21); plate(0.09, 'y=mx+b'); pipe(-0.3, 0.27, 0.05); pipe(0.3, 0.27, 0.05);
    } else if (m === 'wedgecar') {
      [-0.42, 0.42].forEach(function (x) { ln(x, -0.1, x * 1.05, -0.36, '#14151c', 0.045); }); R(-0.76, -0.41, 1.52, 0.065, 0.02); fill('#23242e', -0.41, -0.34); R(-0.8, -0.44, 0.05, 0.15, 0.015); fill(col, -0.44, -0.29); R(0.75, -0.44, 0.05, 0.15, 0.015); fill(col, -0.44, -0.29);
      P(sym([[0, -0.3], [0.2, -0.3], [0.32, -0.28, 0.44, -0.08]])); fill(col, -0.3, -0.05); P(sym([[0, -0.25], [0.17, -0.25], [0.26, -0.24, 0.32, -0.09]])); glass(-0.25, -0.09);
      P(sym([[0, -0.1], [0.4, -0.1], [0.62, -0.18, 0.78, 0.0], [0.8, 0.14], [0.7, 0.22]])); fill(col, -0.15, 0.24);
      R(-0.6, 0.0, 1.2, 0.09, 0.03); flat('#14151c'); for (i = -5; i <= 5; i++) ln(i * 0.1, 0.01, i * 0.1, 0.08, '#3a3c48', 0.012); [-1, 1].forEach(function (d) { P([[d * 0.4, 0.02], [d * 0.7, -0.03], [d * 0.72, 0.02], [d * 0.42, 0.06]]); lamp('#ff3348'); });
      P(sym([[0, 0.16], [0.6, 0.16], [0.5, 0.34]])); flat('#14151c'); for (i = -4; i <= 4; i++) ln(i * 0.11, 0.24, i * 0.1, 0.33, '#474a59', 0.016); pipe(-0.07, 0.2, 0.058); pipe(0.07, 0.2, 0.058);
    } else if (m === 'farm') {
      P(sym([[0, -0.56], [0.2, -0.56], [0.36, -0.55, 0.38, -0.2]])); fill(col, -0.57, -0.1); R(-0.22, -0.46, 0.44, 0.19, 0.06); glass(-0.46, -0.27);
      [-1, 1].forEach(function (d) { P([[d * 0.42, 0.24], [d * 0.42, -0.06], [d * 0.5, -0.14, d * 0.6, -0.12], [d * 0.76, -0.08, d * 0.75, 0.24]]); fill(col, -0.14, 0.26); });
      R(-0.46, -0.24, 0.92, 0.46, 0.02); fill(col, -0.24, 0.24); for (i = 0; i < 3; i++) { R(-0.46, -0.32 + i * 0.001, 0.92, 0.07, 0.01); fill('#a56a35', -0.32, -0.25); }                                       // wood rail
      R(-0.38, -0.17, 0.76, 0.28, 0.03); c.strokeStyle = sh(col, -0.35); c.lineWidth = s * 0.02; c.stroke();
      for (i = -2; i <= 2; i++) { dot(i * 0.14, -0.36 + (i % 2 ? 0.015 : 0), 0.085, i % 2 ? '#f0902f' : '#ff7a26'); ln(i * 0.14, -0.44, i * 0.14 + 0.02, -0.48, '#5a7a32', 0.022); }                                 // pumpkins
      dot(-0.6, 0.06, 0.05, CH); dot(-0.6, 0.06, 0.036, '#ff3348', true); dot(0.6, 0.06, 0.05, CH); dot(0.6, 0.06, 0.036, '#ff3348', true); R(-0.62, 0.2, 1.24, 0.07, 0.03); chrome(0.2, 0.27); plate(-0.02, '6 x 7'); pipe(0.42, 0.31, 0.04);
    } else if (m === 'square') {
      P(sym([[0, -0.62], [0.34, -0.62], [0.42, -0.6, 0.46, -0.2]])); fill('#f3e6cf', -0.63, -0.1); R(-0.33, -0.54, 0.66, 0.22, 0.04); glass(-0.54, -0.32);
      ln(-0.5, -0.2, -0.5, -0.66, '#23242e', 0.05); ln(0.5, -0.2, 0.5, -0.66, '#23242e', 0.05); ln(-0.5, -0.66, 0.5, -0.66, '#23242e', 0.05); [-0.33, -0.11, 0.11, 0.33].forEach(function (x) { dot(x, -0.71, 0.06, '#23242e'); dot(x, -0.71, 0.042, '#ffe08a', true); });
      R(-0.68, -0.24, 1.36, 0.46, 0.035); fill(col, -0.24, 0.24); R(-0.68, -0.05, 1.36, 0.11, 0); flat('#f3e6cf'); ln(-0.68, -0.05, 0.68, -0.05, CH, 0.014); ln(-0.68, 0.06, 0.68, 0.06, CH, 0.014);
      R(-0.13, -0.19, 0.26, 0.05, 0.015); flat('#1c1d26'); [-1, 1].forEach(function (d) { R(d > 0 ? 0.56 : -0.66, -0.18, 0.1, 0.3, 0.02); lamp('#ff3348'); R(d > 0 ? 0.575 : -0.645, 0.03, 0.07, 0.06, 0.01); flat('#fff1c9'); });
      R(-0.7, 0.17, 1.4, 0.08, 0.02); chrome(0.17, 0.25); plate(0.165, 'a²+b²'); pipe(-0.4, 0.29, 0.05); pipe(0.4, 0.29, 0.05); R(-0.68, 0.24, 0.1, 0.12, 0.01); flat('#15161d'); R(0.58, 0.24, 0.1, 0.12, 0.01); flat('#15161d');
    } else if (m === 'rig') {
      [-1, 1].forEach(function (d) { R(d * 0.56 - 0.045, -0.86, 0.09, 0.9, 0.03); var g = c.createLinearGradient((d * 0.56 - 0.045) * s, 0, (d * 0.56 + 0.045) * s, 0); g.addColorStop(0, '#6d7788'); g.addColorStop(0.45, '#fff'); g.addColorStop(1, '#5d6878'); c.fillStyle = g; c.fill(); if (!RM) for (var k = 0; k < 3; k++) { var q = (t * 1.3 + k / 3 + (d > 0 ? 0.15 : 0)) % 1; c.globalAlpha = 0.35 * (1 - q); dot(d * (0.56 + q * 0.08), -0.9 - q * 0.22, 0.04 + q * 0.07, '#cfd6e6'); } c.globalAlpha = 1; });
      P(sym([[0, -0.78], [0.3, -0.78], [0.46, -0.76, 0.48, -0.6], [0.48, 0.14]])); fill(col, -0.78, 0.16); R(-0.3, -0.66, 0.6, 0.18, 0.04); glass(-0.66, -0.48); [-0.3, -0.15, 0, 0.15, 0.3].forEach(function (x) { dot(x, -0.75, 0.024, '#ffb02e', true); });
      P(sym([[0, -0.36], [0.44, -0.36], [0.44, -0.3], [0, -0.22]])); flat('#fff'); P(sym([[0, -0.28], [0.44, -0.24], [0.44, -0.2], [0, -0.14]])); flat(sk.a);
      R(-0.5, 0.02, 1.0, 0.13, 0.03); chrome(0.02, 0.15); c.beginPath(); c.ellipse(0, 0.06 * s, 0.17 * s, 0.05 * s, 0, 0, 7); flat('#23242e'); [-0.4, -0.29, 0.29, 0.4].forEach(function (x) { dot(x, 0.085, 0.036, '#ff3348', true); });
      R(-0.7, 0.13, 0.32, 0.23, 0.02); flat('#14151c'); R(0.38, 0.13, 0.32, 0.23, 0.02); flat('#14151c'); [-0.54, 0.54].forEach(function (x) { c.fillStyle = CH; c.font = '900 ' + s * 0.13 + 'px Orbitron,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Σ', x * s, 0.25 * s); }); plate(0.17, '3 x 6');
    } else {   // monster trucks: a pickup body high above giant tires
      var gt = m === 'gator'; P(sym([[0, -0.8], [0.28, -0.8], [0.36, -0.78, 0.4, -0.5]])); fill(gt ? col : '#2b2d3b', -0.8, -0.45); R(-0.27, -0.73, 0.54, 0.17, 0.04); glass(-0.73, -0.56);
      if (gt) { for (i = -3; i <= 3; i++) P([[i * 0.1 - 0.045, -0.79], [i * 0.1, -0.93 + Math.abs(i) * 0.02], [i * 0.1 + 0.045, -0.79]]), fill('#2f7a2c', -0.93, -0.78); }
      else { ln(-0.42, -0.5, -0.42, -0.84, sk.a, 0.04); ln(0.42, -0.5, 0.42, -0.84, sk.a, 0.04); ln(-0.42, -0.84, 0.42, -0.84, sk.a, 0.04); [-0.24, 0, 0.24].forEach(function (x) { dot(x, -0.88, 0.055, '#15161d'); dot(x, -0.88, 0.038, '#fff3b0', true); }); }
      R(-0.6, -0.52, 1.2, 0.36, 0.05); fill(gt ? col : '#23242e', -0.52, -0.14);
      if (gt) {
        for (i = 0; i < 9; i++) dot(-0.5 + i * 0.125, -0.46 + (i % 2) * 0.05, 0.03, '#2f7a2c'); [-1, 1].forEach(function (d) { dot(d * 0.45, -0.52, 0.1, sh(col, 0.15)); dot(d * 0.45, -0.53, 0.07, '#fff7c2', true); R(d * 0.45 - 0.013, -0.59, 0.026, 0.12, 0.012); flat('#14210f'); });
        R(-0.5, -0.38, 1.0, 0.18, 0.06); flat('#6b1626'); for (i = 0; i < 8; i++) { P([[-0.5 + i * 0.125, -0.38], [-0.375 + i * 0.125, -0.38], [-0.4375 + i * 0.125, -0.29]]); flat('#fff'); P([[-0.5 + i * 0.125, -0.2], [-0.375 + i * 0.125, -0.2], [-0.4375 + i * 0.125, -0.28]]); flat('#fff'); }
      } else {
        for (i = 0; i < 6; i++) { var fx = -0.6 + i * 0.2; P([[fx, -0.17], [fx + 0.01, -0.3, fx + 0.06, -0.44 + (i % 2) * 0.05], [fx + 0.1, -0.33, fx + 0.13, -0.38 + (i % 2) * 0.04], [fx + 0.19, -0.28, fx + 0.2, -0.17]]); fill('#ff7a1a', -0.46, -0.16, 0); P([[fx + 0.04, -0.17], [fx + 0.06, -0.25, fx + 0.08, -0.32], [fx + 0.13, -0.24, fx + 0.15, -0.17]]); flat('#ffe14d'); }
        [-1, 1].forEach(function (d) { R(d > 0 ? 0.48 : -0.57, -0.48, 0.09, 0.14, 0.02); lamp('#ff3348'); }); c.fillStyle = '#fff'; c.font = '900 ' + s * 0.13 + 'px Orbitron,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MUD', 0, -0.44 * s);
      }
      R(-0.56, -0.17, 1.12, 0.06, 0.02); chrome(-0.17, -0.11); pipe(-0.2, -0.07, 0.05); pipe(0.2, -0.07, 0.05);
    }
    c.restore();
    var fl = s * (flame > 0.6 ? 0.75 : flame * 0.7) * (RM ? 1 : 0.8 + Math.random() * 0.4), w = s * (flame > 0.6 ? 0.07 : 0.04);   // exhaust; boost = big flames
    JETS[m].forEach(function (j) { var x = j[0] * s, y = (j[1] + bump) * s, g = c.createLinearGradient(0, y, 0, y + fl); g.addColorStop(0, '#fff'); g.addColorStop(0.25, '#7fd8ff'); g.addColorStop(0.55, sk.a); g.addColorStop(1, 'rgba(255,90,40,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x - w * 1.2, y + fl * 0.4, x, y + fl); c.quadraticCurveTo(x + w * 1.2, y + fl * 0.4, x + w, y); c.closePath(); c.fill(); });
    c.restore();
    function sh2(h) { return h; }
  }
  window.NITRO_GARAGE = { rides: RIDES, draw: draw, tabs: [['hover', 'Hover Cars'], ['cars', 'Muscle & Sports Cars'], ['trucks', 'Trucks & Monster Trucks']] };
})();
