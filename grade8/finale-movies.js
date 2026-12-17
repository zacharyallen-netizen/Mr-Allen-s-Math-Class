/* Finale movies for Integer Knockout and Root Rocket (Dec 17, 2026, Zach: "Add the final movies to Integer Knockout and
   Root Rocket as well", and for Root Rocket "a ... rocket blowing up").
   Finale.play('ik', {full, you, opp, next, score, right}, done)   Integer Knockout, after a WIN only:
       short (~9 s): the ref raises your glove, flashbulbs, the opponent sits dazed with cartoon stars, "Next up: …"
       full  (~18 s, after beating the last opponent): ring announcer, the title belt, belt raised, confetti, champion badge
   Finale.play('rr', {full, level, perfect, score}, done)            Root Rocket, after a mission:
       short (~11 s): touchdown, then on Pad 2 a test rocket counts down, wobbles and blows up (cartoon, nobody on board)
       full  (~16 s, 7+ perfect landings): adds a victory parade before the test rocket
   Everything is original art drawn with code (no real company, logo or rocket design; no boxing game characters).
   Skip button + Enter / Space / Esc (ignored for the first 0.9 s). Reduced motion = still pictures, 2.6 s each.
   Sound follows the game's mute (AFX.muted) and has its own Sound button. ?debug → window.__FM */
(function () {
  'use strict';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 1600, H = 900, TAU = Math.PI * 2;
  var css = document.createElement('style');
  css.textContent =
    '#fm{position:fixed;inset:0;z-index:2147483600;background:#04030d;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Inter,system-ui,sans-serif;color:#f3f5ff}' +
    '#fm .st{position:relative;width:min(96vw,calc(80vh*16/9));aspect-ratio:16/9;border-radius:14px;overflow:hidden;box-shadow:0 0 0 2px rgba(255,193,7,.4),0 0 60px rgba(255,193,7,.15)}' +
    '#fm canvas{position:absolute;inset:0;width:100%;height:100%;display:block}' +
    '#fm .cap{position:absolute;left:50%;bottom:5%;transform:translateX(-50%);max-width:86%;text-align:center;background:rgba(6,4,24,.82);border:1px solid rgba(255,193,7,.5);border-radius:12px;padding:10px 18px;font:700 clamp(14px,2.1vw,22px)/1.35 Inter,sans-serif;opacity:0;transition:opacity .35s}' +
    '#fm .cap.on{opacity:1}#fm .cap b{color:#FFC107}' +
    '#fm .bar{display:flex;gap:10px;margin-top:12px}' +
    '#fm button{font:800 15px Inter,sans-serif;border-radius:10px;padding:10px 18px;cursor:pointer;border:2px solid rgba(255,255,255,.35);background:transparent;color:#fff;min-height:44px}' +
    '#fm button.go{background:#FFC107;color:#1E2D4F;border-color:#FFC107}';
  document.head.appendChild(css);

  /* ---------------- sound ---------------- */
  var AC = null, out = null, muted = false;
  try { muted = localStorage.getItem('fm-mute') === '1'; } catch (e) {}
  function quiet() { return muted || (window.AFX && AFX.muted); }
  function ac() { if (AC) return AC; try { AC = new (window.AudioContext || window.webkitAudioContext)(); out = AC.createGain(); out.gain.value = .7; out.connect(AC.destination); } catch (e) { AC = null; } return AC; }
  function tone(f, d, type, v, f2, at) { if (quiet() || !ac()) return; var t = AC.currentTime + (at || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || .2, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); }
  function noise(d, v, f, type, f2, at, attack) { if (quiet() || !ac()) return; var t = AC.currentTime + (at || 0), n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), x = b.getChannelData(0); for (var i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
    var s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; fl.type = type || 'lowpass'; fl.frequency.setValueAtTime(f || 1000, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v || .2, t + (attack || .01)); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(fl).connect(g).connect(out); s.start(t); }
  var S = {
    bell: function () { [0, .45, .9].forEach(function (a) { [880, 1320, 2210].forEach(function (f, i) { tone(f, 1.1, 'triangle', .14 / (i + 1), null, a); }); }); },
    cheer: function (d) { d = d || 2.6; noise(d, .22, 1300, 'bandpass', 900, 0, .5); noise(d, .12, 3000, 'bandpass', 2000, .1, .6); for (var i = 0; i < 6; i++) tone(500 + Math.random() * 400, .4, 'sawtooth', .025, 800 + Math.random() * 500, Math.random() * d * .7); },
    flash: function () { noise(.08, .18, 4000, 'highpass'); tone(2600, .12, 'sine', .05, 1200); },
    whoosh: function () { noise(.5, .2, 400, 'bandpass', 3000); },
    fanfare: function () { [[523, 0], [659, .18], [784, .36], [1047, .6], [988, .9], [1047, 1.05], [1319, 1.3]].forEach(function (n) { tone(n[0], .5, 'square', .06, null, n[1]); tone(n[0] / 2, .5, 'triangle', .07, null, n[1]); }); },
    beep: function (hi) { tone(hi ? 1320 : 880, .18, 'square', .08); },
    rumble: function (d) { noise(d || 2, .3, 160, 'lowpass', 90, 0, .4); tone(48, d || 2, 'sawtooth', .08, 40); },
    boom: function () { noise(2.2, .7, 1800, 'lowpass', 60); tone(70, 1.6, 'sine', .55, 28); noise(.4, .4, 5000, 'highpass', 800); },
    clank: function () { tone(330, .3, 'square', .06, 200); noise(.15, .15, 2500, 'bandpass'); },
    land: function () { noise(.9, .3, 900, 'lowpass', 120); tone(90, .5, 'sine', .3, 50); },
    pop: function () { tone(700, .12, 'sine', .12, 1400); }
  };

  /* ---------------- drawing kit ---------------- */
  var c = null;
  function rnd(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }      // repeatable random
  function lerp(a, b, k) { return a + (b - a) * k; }
  function clamp(k) { return k < 0 ? 0 : k > 1 ? 1 : k; }
  function ease(k) { k = clamp(k); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function back(k) { k = clamp(k); var s = 1.7; return 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2); }
  function circle(x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  function rrect(x, y, w, h, r, f, s, lw) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw || 3; c.stroke(); } }
  function txt(t, x, y, size, col, font, stroke, align) { var mono = font && /mono/i.test(font); c.font = ((font || '900').replace(/\s*mono/i, '') || '800') + ' ' + size + 'px ' + (mono ? '"JetBrains Mono",monospace' : 'Orbitron,"Press Start 2P",Inter,sans-serif'); c.textAlign = align || 'center'; c.textBaseline = 'middle'; if (stroke) { c.lineWidth = size / 6; c.strokeStyle = stroke; c.lineJoin = 'round'; c.strokeText(t, x, y); } c.fillStyle = col; c.fillText(t, x, y); }
  function bigTitle(t, y, k, col) { var s = back(k); c.save(); c.translate(W / 2, y); c.scale(s, s); c.globalAlpha = clamp(k * 3); txt(t, 0, 0, 96, col || '#FFC107', '900', '#1a0a2e'); c.restore(); c.globalAlpha = 1; }
  // shared particle bits (confetti, sparks, smoke) that live inside a shot
  function confetti(t, n, seed) { for (var i = 0; i < n; i++) { var x = rnd(seed + i) * W, sp = 120 + rnd(seed + i + 50) * 180, y = ((t * sp + rnd(seed + i + 99) * H * 1.2) % (H * 1.2)) - 60, a = t * (3 + rnd(i) * 5);
      c.save(); c.translate(x + Math.sin(t * 2 + i) * 20, y); c.rotate(a); c.fillStyle = ['#FFC107', '#ff5ca8', '#43f7ff', '#4dff9a', '#c58bff', '#ff9a3c'][i % 6]; c.fillRect(-7, -4, 14, 8); c.restore(); } }
  function flashbulbs(t, y0, y1, seed, rate) { for (var i = 0; i < 14; i++) { var p = (t * (rate || 1.3) + rnd(seed + i)) % 1; if (p < .07) { var x = rnd(seed + i * 3) * W, y = lerp(y0, y1, rnd(seed + i * 7)), r = 26 * (1 - p / .07);
      var g = c.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - r * 2, y); c.lineTo(x + r * 2, y); c.moveTo(x, y - r * 2); c.lineTo(x, y + r * 2); c.stroke(); } } }
  function crowd(t, y, rows, seed, hue, cheer) {
    for (var r = 0; r < rows; r++) for (var i = 0; i < 34; i++) {
      var x = i * 50 + (r % 2) * 25 - 20 + rnd(seed + r * 40 + i) * 12, yy = y + r * 46, bob = cheer ? Math.abs(Math.sin(t * 6 + i * 1.7 + r)) * 10 : Math.sin(t * 2 + i) * 2, l = 14 + r * 5;
      c.fillStyle = 'hsl(' + (hue + rnd(seed + i * 9 + r) * 40) + ',30%,' + l + '%)';
      c.beginPath(); c.arc(x, yy - bob, 15, 0, TAU); c.fill(); c.fillRect(x - 20, yy + 12 - bob, 40, 40);
      if (cheer && (i + r) % 3 === 0) { c.strokeStyle = c.fillStyle; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 16, yy + 16 - bob); c.lineTo(x - 26, yy - 22 - bob - Math.sin(t * 8 + i) * 6); c.moveTo(x + 16, yy + 16 - bob); c.lineTo(x + 26, yy - 22 - bob - Math.cos(t * 8 + i) * 6); c.stroke(); }
      if (cheer && (i * 7 + r) % 11 === 0) { c.fillStyle = ['#FFC107', '#ff5ca8', '#43f7ff'][i % 3]; c.fillRect(x + 22, yy - 52 - bob, 26, 16); c.fillStyle = '#ddd'; c.fillRect(x + 20, yy - 54 - bob, 3, 48); }
    }
  }
  function spotlights(t, n, col) { c.save(); c.globalCompositeOperation = 'lighter'; for (var i = 0; i < n; i++) { var sx = W * (i + .5) / n, a = Math.sin(t * .8 + i * 2) * .25, len = H * 1.1;
      var g = c.createLinearGradient(sx, 0, sx, len); g.addColorStop(0, col || 'rgba(255,240,190,.26)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g;
      c.beginPath(); c.moveTo(sx - 10, -10); c.lineTo(sx + 10, -10); c.lineTo(sx + Math.sin(a) * len + 180, len); c.lineTo(sx + Math.sin(a) * len - 180, len); c.closePath(); c.fill(); } c.restore(); }

  /* --- boxing --- */
  function ring(t) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b0820'); g.addColorStop(1, '#1b0f36'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    crowd(t, 250, 3, 7, 250, true);
    c.fillStyle = '#2a1a4a'; c.fillRect(0, 560, W, 340);                                 // apron
    c.fillStyle = '#e9e4f4'; c.beginPath(); c.moveTo(130, 600); c.lineTo(W - 130, 600); c.lineTo(W, 760); c.lineTo(0, 760); c.closePath(); c.fill();     // canvas floor
    c.fillStyle = 'rgba(30,45,79,.14)'; c.font = '900 70px Orbitron,Inter,sans-serif'; c.textAlign = 'center'; c.fillText('± ×  ÷', W / 2, 700);
    c.fillStyle = '#1E2D4F'; c.fillRect(0, 760, W, 60); c.fillStyle = '#FFC107'; c.font = '900 30px Orbitron,Inter,sans-serif'; c.fillText('INTEGER KNOCKOUT', W / 2, 792);
    [[110, 600], [W - 110, 600]].forEach(function (p) { c.fillStyle = '#d4d4e0'; c.fillRect(p[0] - 10, 330, 20, 290); circle(p[0], 330, 16, '#ff3d5e'); });
    ['#ff3d5e', '#ffffff', '#2b9dff'].forEach(function (col, i) { c.strokeStyle = col; c.lineWidth = 9; c.beginPath(); c.moveTo(110, 380 + i * 60); c.quadraticCurveTo(W / 2, 395 + i * 60, W - 110, 380 + i * 60); c.stroke(); });
  }
  function boxer(x, y, s, o, pose, t) {           // pose: 'win' (arm up), 'stand', 'dazed' (sitting), 'belt'
    c.save(); c.translate(x, y); c.scale(s, s);
    var skin = o.skin || '#c98a5e', trunks = o.trunks || '#FFC107';
    if (pose === 'dazed') {
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 6, 120, 18, 0, 0, TAU); c.fill();
      c.fillStyle = skin; c.save(); c.rotate(-.12); c.fillRect(-90, -30, 80, 26); c.restore(); c.fillRect(10, -26, 90, 24);            // legs out
      c.fillStyle = trunks; rrect(-46, -78, 92, 56, 14, trunks);
      c.fillStyle = skin; rrect(-40, -168, 80, 96, 30, skin);
      circle(-58, -60, 24, '#e23b4a'); circle(58, -60, 24, '#e23b4a');
      var hx = Math.sin(t * 2.4) * 8; c.save(); c.translate(hx, 0);
      circle(0, -205, 44, skin); c.fillStyle = o.hair || '#222'; c.beginPath(); c.arc(0, -214, 44, Math.PI, 0); c.fill();
      c.strokeStyle = '#1a1030'; c.lineWidth = 5; [-16, 16].forEach(function (ex) { c.beginPath(); c.moveTo(ex - 8, -212); c.lineTo(ex + 8, -198); c.moveTo(ex + 8, -212); c.lineTo(ex - 8, -198); c.stroke(); });   // X eyes
      c.beginPath(); c.ellipse(0, -180, 12, 7, 0, 0, TAU); c.stroke();
      for (var i = 0; i < 4; i++) { var a = t * 3 + i * TAU / 4; txt('★', Math.cos(a) * 66, -262 + Math.sin(a) * 16, 34, '#FFC107', '900', '#1a1030'); }
      c.restore(); c.restore(); return;
    }
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 4, 90, 16, 0, 0, TAU); c.fill();
    var bounce = Math.abs(Math.sin(t * 5)) * 6;
    c.fillStyle = skin; c.fillRect(-36, -120 - bounce * 0, 26, 120); c.fillRect(10, -120, 26, 120);
    c.fillStyle = '#fff'; c.fillRect(-40, -16, 34, 16); c.fillRect(6, -16, 34, 16);
    rrect(-48, -190, 96, 80, 16, trunks); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-48, -186, 96, 8);
    rrect(-52, -330 - bounce, 104, 150, 40, skin);
    var up = pose === 'win' || pose === 'belt';
    c.strokeStyle = skin; c.lineWidth = 26; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-48, -300 - bounce); c.lineTo(up ? -92 : -80, up ? -400 - bounce : -230 - bounce); c.stroke();
    c.beginPath(); c.moveTo(48, -300 - bounce); c.lineTo(up ? 92 : 80, up ? -400 - bounce : -230 - bounce); c.stroke();
    circle(up ? -96 : -82, up ? -420 - bounce : -214 - bounce, 30, '#e23b4a'); circle(up ? 96 : 82, up ? -420 - bounce : -214 - bounce, 30, '#e23b4a');
    if (pose === 'belt') {                          // holding the belt up between the gloves
      c.save(); c.translate(0, -440 - bounce); belt(0, 0, .9, t); c.restore();
    }
    circle(0, -372 - bounce, 48, skin);
    c.fillStyle = o.hair || '#2a1a10'; c.beginPath(); c.arc(0, -384 - bounce, 48, Math.PI, 0); c.fill();
    if (o.band) { c.fillStyle = o.band; c.fillRect(-48, -392 - bounce, 96, 12); }
    circle(-17, -372 - bounce, 6, '#1a1030'); circle(17, -372 - bounce, 6, '#1a1030');
    c.strokeStyle = '#1a1030'; c.lineWidth = 5; c.beginPath(); c.arc(0, -352 - bounce, 18, .15, Math.PI - .15); c.stroke();
    c.restore();
  }
  function ref(x, y, s, armUp, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = '#222'; c.fillRect(-30, -120, 24, 120); c.fillRect(6, -120, 24, 120);
    c.save(); c.beginPath(); rrect(-46, -300, 92, 190, 26); c.clip(); for (var i = -50; i < 50; i += 22) { c.fillStyle = (i / 22 | 0) % 2 ? '#111' : '#f3f3f3'; c.fillRect(i, -300, 11, 190); c.fillStyle = '#f3f3f3'; c.fillRect(i + 11, -300, 11, 190); } c.restore();
    c.fillStyle = '#111'; c.fillRect(-46, -300, 92, 26);
    c.strokeStyle = '#e8b48f'; c.lineWidth = 22; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-40, -270); c.lineTo(-70, -170); c.stroke();
    var a = armUp ? ease(armUp) : 0; c.beginPath(); c.moveTo(40, -270); c.lineTo(lerp(80, 120, a), lerp(-180, -380, a)); c.stroke();
    circle(0, -340, 40, '#e8b48f'); c.fillStyle = '#ddd'; c.beginPath(); c.arc(0, -352, 40, Math.PI, 0); c.fill();
    circle(-14, -342, 5, '#1a1030'); circle(14, -342, 5, '#1a1030'); c.strokeStyle = '#1a1030'; c.lineWidth = 4; c.beginPath(); c.arc(0, -326, 12, .2, Math.PI - .2); c.stroke();
    c.fillStyle = '#ddd'; c.fillRect(-16, -318, 32, 8);       // mustache
    c.restore();
  }
  function belt(x, y, s, t) {
    c.save(); c.translate(x, y); c.scale(s, s);
    rrect(-230, -32, 460, 64, 30, '#7a1f2b', '#3a0a10', 4);
    for (var i = -1; i <= 1; i += 2) { rrect(i * 150 - 40, -40, 80, 80, 16, '#e0b43c', '#7a5a00', 4); txt(i < 0 ? '−' : '+', i * 150, 2, 48, '#7a1f2b'); }
    c.beginPath(); for (var k = 0; k < 8; k++) { var a = k / 8 * TAU, r = k % 2 ? 78 : 92; c.lineTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * .85); } c.closePath();
    var g = c.createRadialGradient(-20, -20, 10, 0, 0, 100); g.addColorStop(0, '#fff3b0'); g.addColorStop(.5, '#FFC107'); g.addColorStop(1, '#a87400'); c.fillStyle = g; c.fill(); c.strokeStyle = '#7a5a00'; c.lineWidth = 5; c.stroke();
    txt('INTEGER', 0, -16, 26, '#1E2D4F'); txt('CHAMPION', 0, 16, 26, '#1E2D4F');
    var sh = (t * .7) % 2; if (sh < 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(-100 + sh * 200, -80); c.lineTo(-70 + sh * 200, -80); c.lineTo(-130 + sh * 200, 80); c.lineTo(-160 + sh * 200, 80); c.fill(); c.restore(); }
    c.restore();
  }
  function badge(t, title, lines, star) {
    var g = c.createRadialGradient(W / 2, H * .4, 40, W / 2, H * .4, W * .7); g.addColorStop(0, '#2b1a6b'); g.addColorStop(1, '#05041a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 18; i++) { var a = i / 18 * TAU + t * .15; c.fillStyle = 'rgba(255,193,7,' + (i % 2 ? .05 : .09) + ')'; c.beginPath(); c.moveTo(W / 2, H * .4); c.arc(W / 2, H * .4, 1200, a, a + TAU / 36); c.closePath(); c.fill(); }
    var k = back(t / .7); c.save(); c.translate(W / 2, H * .34); c.scale(k, k);
    c.beginPath(); for (var j = 0; j < 10; j++) { var aa = j / 10 * TAU - Math.PI / 2, r = j % 2 ? 90 : 170; c.lineTo(Math.cos(aa) * r, Math.sin(aa) * r); } c.closePath();
    var gg = c.createRadialGradient(-30, -40, 10, 0, 0, 170); gg.addColorStop(0, '#fff3b0'); gg.addColorStop(.6, '#FFC107'); gg.addColorStop(1, '#a87400'); c.fillStyle = gg; c.fill(); c.strokeStyle = '#7a5a00'; c.lineWidth = 6; c.stroke();
    txt(star || '★', 0, 6, 90, '#1E2D4F'); c.restore();
    c.globalAlpha = clamp((t - .4) * 3); txt(title, W / 2, H * .66, 70, '#FFC107', '900', '#1a0a2e');
    lines.forEach(function (l, i) { txt(l, W / 2, H * .76 + i * 52, 40, i ? '#43f7ff' : '#f3f5ff', '800 mono', '#05041a'); }); c.globalAlpha = 1;
    confetti(t, 60, 31);
  }

  /* --- rockets --- */
  function sky(t, dusk) {
    var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dusk ? '#1b0f40' : '#0d1a4a'); g.addColorStop(.62, dusk ? '#ff7a59' : '#4a77c9'); g.addColorStop(.63, '#3a2f2a'); g.addColorStop(1, '#22190f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (var i = 0; i < 60; i++) { c.globalAlpha = .3 + .4 * rnd(i); c.fillStyle = '#fff'; c.fillRect(rnd(i + 3) * W, rnd(i + 9) * H * .45, 2, 2); } c.globalAlpha = 1;
    c.fillStyle = '#2b2236'; for (var m = 0; m < 6; m++) { c.beginPath(); c.moveTo(m * 320 - 100, H * .63); c.lineTo(m * 320 + 60 + rnd(m) * 40, H * .5 + rnd(m + 2) * 40); c.lineTo(m * 320 + 260, H * .63); c.fill(); }
  }
  function pad(x, y, label) { c.fillStyle = '#5a5560'; c.fillRect(x - 120, y, 240, 22); c.fillStyle = '#FFC107'; for (var i = -110; i < 110; i += 40) c.fillRect(x + i, y + 4, 20, 6); if (label) txt(label, x, y + 52, 26, '#ffd54f', '800 mono', '#1a1030'); }
  function myRocket(x, y, s, flame, t, tilt) {        // the game's own rocket, drawn bigger
    c.save(); c.translate(x, y); c.rotate(tilt || 0); c.scale(s, s);
    if (flame > 0) { var fl = 26 + flame * 40 + Math.sin(t * 40) * 6, gr = c.createLinearGradient(0, 0, 0, fl); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.35, '#FFC107'); gr.addColorStop(1, 'rgba(255,61,40,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(0, fl * 1.1, 11, 0); c.fill(); }
    c.strokeStyle = '#9aa6d6'; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -14); c.lineTo(-22, 0); c.moveTo(12, -14); c.lineTo(22, 0); c.stroke();
    c.fillStyle = '#ff4d6a'; c.beginPath(); c.moveTo(-13, -30); c.lineTo(-24, -6); c.lineTo(-13, -10); c.fill(); c.beginPath(); c.moveTo(13, -30); c.lineTo(24, -6); c.lineTo(13, -10); c.fill();
    var bg = c.createLinearGradient(-14, 0, 14, 0); bg.addColorStop(0, '#c9d2f0'); bg.addColorStop(.45, '#fff'); bg.addColorStop(1, '#aab4dc'); c.fillStyle = bg; c.strokeStyle = '#1E2D4F'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-13, -6); c.lineTo(-13, -48); c.quadraticCurveTo(0, -84, 13, -48); c.lineTo(13, -6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ff4d6a'; c.beginPath(); c.moveTo(-10, -58); c.quadraticCurveTo(0, -84, 10, -58); c.closePath(); c.fill();
    c.fillStyle = '#43f7ff'; c.beginPath(); c.arc(0, -36, 6.5, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#4a5590'; c.fillRect(-8, -7, 16, 7); txt('√', 0, -20, 11, '#1E2D4F');
    c.restore();
  }
  function testRocket(x, y, s, tilt, flame, t) {      // an ORIGINAL tall test rocket: silver tube, blue band, three red fins, "TEST 9"
    c.save(); c.translate(x, y); c.rotate(tilt || 0); c.scale(s, s);
    if (flame > 0) { var fl = 60 + flame * 120 + Math.sin(t * 50) * 12, gr = c.createLinearGradient(0, 0, 0, fl); gr.addColorStop(0, '#fff'); gr.addColorStop(.3, '#ffcf3a'); gr.addColorStop(1, 'rgba(255,80,30,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(0, fl * 1.2, 30, 0); c.fill(); }
    c.fillStyle = '#c0392b'; [[-1], [1]].forEach(function (d) { c.beginPath(); c.moveTo(d[0] * 34, -110); c.lineTo(d[0] * 70, 0); c.lineTo(d[0] * 34, -10); c.fill(); });
    var bg = c.createLinearGradient(-34, 0, 34, 0); bg.addColorStop(0, '#8d949e'); bg.addColorStop(.4, '#eef1f5'); bg.addColorStop(1, '#7d838c'); c.fillStyle = bg; c.strokeStyle = '#3b3f47'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-34, 0); c.lineTo(-34, -330); c.quadraticCurveTo(0, -420, 34, -330); c.lineTo(34, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2b6cb0'; c.fillRect(-34, -250, 68, 26);
    c.save(); c.translate(6, -150); c.rotate(-Math.PI / 2); txt('TEST 9', 0, 0, 30, '#3b3f47'); c.restore();
    c.fillStyle = '#3b3f47'; c.fillRect(-22, -8, 44, 10);
    c.restore();
  }
  function fireball(x, y, k, t) {                     // k = 0..1 through the blast
    var R = 60 + 360 * ease(k * 1.4);
    for (var i = 0; i < 14; i++) { var a = rnd(i) * TAU, d = R * .55 * rnd(i + 5), rr = R * (.35 + .3 * rnd(i + 8)) * (1 - .3 * k);
      c.globalAlpha = clamp(1.2 - k); var g = c.createRadialGradient(x + Math.cos(a) * d, y + Math.sin(a) * d * .7, 0, x + Math.cos(a) * d, y + Math.sin(a) * d * .7, rr);
      g.addColorStop(0, '#fff7c0'); g.addColorStop(.35, '#ffb020'); g.addColorStop(.7, '#ff4a1c'); g.addColorStop(1, 'rgba(120,30,10,0)'); c.fillStyle = g; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .7, rr, 0, TAU); c.fill(); }
    c.globalAlpha = clamp(k * 2) * .8;                  // smoke rises after
    for (var j = 0; j < 10; j++) { var sx = x + (rnd(j + 40) - .5) * R * 1.2, sy = y - R * .3 - k * 220 * rnd(j + 41); circle(sx, sy, 50 + 80 * k * rnd(j + 42), 'rgba(70,64,74,.55)'); }
    c.globalAlpha = 1;
  }
  function debris(x, y, k) { for (var i = 0; i < 12; i++) { var a = -Math.PI * rnd(i + 60), v = 500 + 500 * rnd(i + 61), px = x + Math.cos(a) * v * k, py = y + Math.sin(a) * v * k + 900 * k * k;
      c.save(); c.translate(px, py); c.rotate(k * 12 * (rnd(i) - .5)); c.fillStyle = i % 3 ? '#b9c0ca' : '#c0392b'; c.fillRect(-14, -6, 28, 12); c.restore(); } }

  /* ---------------- the movies ---------------- */
  function SHOTS(name, o) {
    if (name === 'ik') {
      var you = { skin: '#d9a477', hair: '#3a2416', trunks: '#FFC107', band: '#ff3d5e' }, opp = o.opp || {};
      var win = [3.6, 'The ref raises your glove. <b>' + (opp.name || 'Your opponent') + '</b> is still counting stars.', function (t) {
        ring(t); spotlights(t, 3); flashbulbs(t, 220, 420, 3, 1.6);
        boxer(470, 740, .95, opp, 'dazed', t); ref(800, 740, 1, t / 1.2, t); boxer(1080, 740, 1, you, t > .9 ? 'win' : 'stand', t);
        bigTitle('WINNER!', 130, (t - 1) / .6);
      }, [[0, 'bell'], [1, 'cheer'], [1.2, 'flash'], [2, 'flash']]];
      if (!o.full) return [win,
        [3.2, o.next ? 'Next up: <b>' + o.next + '</b>. Stay quick on your feet.' : 'What a fight. Take a bow.', function (t) {
          ring(t); spotlights(t, 2, 'rgba(255,193,7,.22)'); boxer(W / 2, 740, 1.05, you, 'win', t); flashbulbs(t, 200, 420, 9, 2); confetti(t, 40, 3);
          if (o.next) { c.globalAlpha = clamp(t - .6); rrect(W / 2 - 360, 70, 720, 120, 20, 'rgba(6,4,24,.85)', '#43f7ff', 4); txt('NEXT UP', W / 2, 108, 30, '#43f7ff'); txt(o.next.toUpperCase(), W / 2, 152, 46, '#FFC107'); c.globalAlpha = 1; }
        }, [[0, 'pop'], [.3, 'cheer']]],
        [2.4, '', function (t) { badge(t, 'K.O.!', ['Score ' + (o.score || 0).toLocaleString(), (o.right || '') + ' right on the first try'], '★'); }, [[0, 'fanfare']]]];
      return [
        [3.6, 'Ladies and gentlemen… after three knockdowns…', function (t) {
          ring(t); spotlights(t, 4); c.fillStyle = 'rgba(0,0,0,' + (.5 - t * .1) + ')'; c.fillRect(0, 0, W, H);
          ref(W / 2, 740, 1.05, 0, t); c.fillStyle = '#333'; c.fillRect(W / 2 + 70, 380, 10, 120); circle(W / 2 + 75, 372, 18, '#555');      // microphone
          flashbulbs(t, 220, 420, 5, .8);
        }, [[0, 'bell'], [.6, 'cheer']]],
        [3.4, 'The NEW Integer Champion of the world: <b>YOU!</b>', function (t) {
          ring(t); spotlights(t, 4, 'rgba(255,215,120,.3)'); boxer(470, 740, .95, opp, 'dazed', t); ref(800, 740, 1, t / 1.2, t); boxer(1080, 740, 1, you, t > .8 ? 'win' : 'stand', t);
          flashbulbs(t, 200, 440, 11, 2.4); bigTitle('NEW CHAMPION!', 130, (t - .8) / .6);
        }, [[0, 'cheer'], [.8, 'flash'], [1.3, 'flash'], [1.8, 'flash']]],
        [3.6, 'The title belt. Every integer rule, mastered.', function (t) {
          var g = c.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, W * .7); g.addColorStop(0, '#3a2a10'); g.addColorStop(1, '#05030c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
          spotlights(t, 1, 'rgba(255,230,150,.35)'); var k = ease(t / 1.6); c.save(); c.translate(W / 2, lerp(H + 200, H * .46, k)); c.rotate(Math.sin(t * 1.5) * .04); belt(0, 0, 1.6, t); c.restore();
          flashbulbs(t, 100, 700, 15, 1.2);
        }, [[0, 'whoosh'], [1.4, 'clank'], [1.6, 'flash']]],
        [3.6, 'Belt held high. The crowd goes wild.', function (t) {
          ring(t); spotlights(t, 4, 'rgba(255,215,120,.28)'); boxer(W / 2, 760, 1.1, you, 'belt', t); flashbulbs(t, 180, 460, 21, 3); confetti(t, 90, 9);
        }, [[0, 'cheer'], [0, 'fanfare'], [1.4, 'cheer']]],
        [3, '', function (t) { badge(t, 'INTEGER CHAMPION', ['Score ' + (o.score || 0).toLocaleString(), (o.right || '') + ' right on the first try'], '🥊'); }, [[0, 'fanfare']]]
      ];
    }
    /* ---- Root Rocket ---- */
    var touch = [o.full ? 3.4 : 2.8, 'Touchdown! <b>' + (o.perfect || 0) + ' of 10</b> perfect landings on the ' + (o.level || 'mission') + ' mission.', function (t) {
      sky(t); pad(W * .4, H * .7, 'PAD 1');
      var k = ease(t / 2.2), y = lerp(-120, H * .7, k); myRocket(W * .4, y, 3, t < 2.2 ? 1 - k * .6 : 0, t);
      if (t > 2.2) { var d = t - 2.2; c.globalAlpha = clamp(1 - d); for (var i = 0; i < 8; i++) circle(W * .4 + (i - 3.5) * 40 * (1 + d * 2), H * .7 - 10 - d * 20, 30 + d * 40, 'rgba(200,180,150,.5)'); c.globalAlpha = 1; bigTitle('PERFECT LANDING!', 150, (t - 2.2) / .5, '#4dff9a'); }
    }, [[0, 'rumble'], [2.2, 'land'], [2.4, 'cheer']]];
    var parade = [3.6, 'The whole space center comes out for a victory parade.', function (t) {
      sky(t, true); crowd(t, 560, 2, 13, 200, true);
      var x = lerp(-300, W + 300, t / 3.6); c.fillStyle = '#444'; c.fillRect(x - 260, H * .78, 520, 30); [-200, -60, 80, 200].forEach(function (wx) { circle(x + wx, H * .83, 26, '#1b1b1b'); circle(x + wx, H * .83, 10, '#aaa'); });
      c.fillStyle = '#1E2D4F'; rrect(x + 170, H * .68, 110, 80, 12, '#1E2D4F'); myRocket(x - 40, H * .78, 3.2, 0, t, -Math.PI / 2 + .02);
      confetti(t, 70, 17); flashbulbs(t, 540, 640, 23, 2);
    }, [[0, 'cheer'], [.2, 'fanfare'], [1.8, 'cheer']]];
    var oops = [5.4, 'Meanwhile, on Pad 2… the test rocket forgot to estimate. (Nobody was on board.)', function (t) {
      sky(t); pad(W * .62, H * .7, 'PAD 2'); c.fillStyle = '#666'; c.fillRect(W * .62 + 120, H * .7 - 420, 24, 420); c.fillRect(W * .62 + 50, H * .7 - 300, 90, 10);   // tower
      var cnt = t < 2.2 ? 3 - Math.floor(t / .7) : 0, lift = t > 2.2 ? Math.min(140, (t - 2.2) * 120) : 0, wob = t > 2.6 ? Math.sin((t - 2.6) * 18) * Math.min(.5, (t - 2.6) * .45) : 0;
      if (t < 3.6) testRocket(W * .62, H * .7 - lift, 1.25, wob, t > 2.2 ? 1 : 0, t);
      if (t > 3.6) { var k = (t - 3.6) / 1.8; fireball(W * .62, H * .7 - 260, k, t); debris(W * .62, H * .7 - 260, k); }
      if (t < 2.2) { rrect(W * .2 - 140, 90, 280, 150, 18, 'rgba(6,4,24,.85)', '#ff5d6c', 4); txt('T−' + Math.max(1, cnt), W * .2, 165, 90, '#ff5d6c', '900 mono'); }
      if (t > 2.6 && t < 3.6) bigTitle('UH-OH…', 140, (t - 2.6) / .4, '#ff5d6c');
      if (t > 3.9) bigTitle('KA-BOOM!', 140, (t - 3.9) / .4, '#FFC107');
      myRocket(W * .25, H * .7, 2.2, 0, t);                  // your rocket, safe on Pad 1
      if (t > 3.6 && t < 4.2) { c.fillStyle = 'rgba(255,240,200,' + (1 - (t - 3.6) / .6) * .8 + ')'; c.fillRect(0, 0, W, H); }
    }, [[0, 'beep'], [.7, 'beep'], [1.4, 'beep'], [2.1, 'beep', true], [2.2, 'rumble'], [3.6, 'boom']]];
    var shake = function (t) { return t > 3.6 && t < 4.6 ? (4.6 - t) * 18 : 0; };
    oops.shake = shake;
    var end = [2.8, '', function (t) { badge(t, 'MISSION COMPLETE', [(o.perfect || 0) + ' of 10 perfect landings', 'Score ' + (o.score || 0).toLocaleString()], '🚀'); }, [[0, 'fanfare']]];
    return o.full ? [touch, parade, oops, end] : [touch, oops, end];
  }

  var busy = false;
  function play(name, o, done) {
    o = o || {}; done = done || function () {};
    if (busy) { done(); return; }
    var shots; try { shots = SHOTS(name, o); } catch (e) { done(); return; }
    busy = true;
    var box = document.createElement('div'); box.id = 'fm'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Finale movie');
    box.innerHTML = '<div class="st"><canvas width="' + W + '" height="' + H + '"></canvas><div class="cap" aria-live="polite"></div></div>' +
      '<div class="bar"><button type="button" class="snd"></button><button type="button" class="go">Skip ▸</button></div>';
    document.documentElement.appendChild(box);
    var cv = box.querySelector('canvas'), cap = box.querySelector('.cap'), snd = box.querySelector('.snd'), skip = box.querySelector('.go');
    c = cv.getContext('2d'); ac();
    function sndLbl() { snd.textContent = quiet() ? '🔇 Sound off' : '🔊 Sound on'; }
    sndLbl(); snd.onclick = function () { muted = !quiet(); if (!muted && window.AFX) AFX.muted = false; try { localStorage.setItem('fm-mute', muted ? '1' : '0'); } catch (e) {} sndLbl(); };
    var t0 = performance.now(), idx = -1, start = 0, raf = 0, fired = {}, ended = false, total = 0;
    shots.forEach(function (s) { total += RM ? 2.6 : s[0]; });
    function finish() { if (ended) return; ended = true; cancelAnimationFrame(raf); removeEventListener('keydown', key, true); box.remove(); busy = false; c = null; try { done(); } catch (e) {} }
    function key(e) { if (['Enter', ' ', 'Escape', 'Spacebar'].indexOf(e.key) < 0) return; e.preventDefault(); e.stopPropagation(); if (performance.now() - t0 > 900) finish(); }
    addEventListener('keydown', key, true);
    skip.onclick = finish; setTimeout(function () { skip.focus(); }, 50);
    function frame(now) {
      if (ended) return;
      var T = (now - t0) / 1000, acc = 0, i = 0;
      for (; i < shots.length; i++) { var d = RM ? 2.6 : shots[i][0]; if (T < acc + d) break; acc += d; }
      if (i >= shots.length) { finish(); return; }
      var sh = shots[i], t = RM ? sh[0] * .78 : T - acc;
      if (i !== idx) { idx = i; cap.classList.remove('on'); if (sh[1]) { cap.innerHTML = sh[1]; setTimeout(function () { cap.classList.add('on'); }, 60); } }
      (sh[3] || []).forEach(function (s, k) { var id = i + ':' + k; if (!fired[id] && (RM ? k === 0 : t >= s[0])) { fired[id] = 1; try { S[s[1]](s[2]); } catch (e) {} } });
      c.save(); var q = !RM && sh.shake ? sh.shake(t) : 0; if (q) c.translate((Math.random() - .5) * q, (Math.random() - .5) * q);
      c.clearRect(-50, -50, W + 100, H + 100); try { sh[2](t, T); } catch (e) {}
      c.restore();
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    if (/[?&]debug\b/.test(location.search)) window.__FM = { total: total, shots: shots.length, finish: finish };
  }
  window.Finale = { play: play };
})();
