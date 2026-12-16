/* ───────────────────────────────────────────────────────────────
   site-settings.js — the Settings panel (Dec 15, 2026, Zach: Spanish "easiest approach possible", "a toggle to
   activate Digit", and "the tools for Dyslexia"). Loaded by site-bar.js on every page; opened from the Settings
   button in the side menu (side-nav.js) or SiteSettings.open(). Everything is remembered on this device only
   (localStorage "ss:*"); nothing is sent anywhere.

   • Language: English / Español. Español loads Google's website translator (translate.google.com) on this page
     and sets its "googtrans" cookie so every page opens in Spanish until it is turned off. Math, answer choices,
     the step-by-step workspace and anything typed stay as they are (class "notranslate").
   • Help me read (dyslexia supports): font (Regular / Lexend / OpenDyslexic, self-hosted in fonts/), text size
     (zoom 1 / 1.15 / 1.3), roomy spacing, a reading ruler that follows the pointer, tap-to-hear (tap any sentence
     to hear it), soft colors (a warm tint over the page).
   • Digit helper: on/off. When on, digit-helper.js puts Digit in the corner of every page that has problems.
   Not on ?paper=1 / ?key=1 / ?mini=1 or in print.
   ─────────────────────────────────────────────────────────────── */
(function () {
  if (window.SiteSettings) return;
  if (/[?&](paper|key|mini)=1/.test(location.search)) return;
  var me = document.currentScript && document.currentScript.src, root = me ? me.replace(/site-settings\.js(\?.*)?$/, '') : '';
  var V = (me && (me.match(/[?&]v=([^&]+)/) || [])[1]) || '';
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem('ss:' + k); if (v === null) localStorage.removeItem('ss:' + k); else localStorage.setItem('ss:' + k, v); } catch (e) { } return v; }
  var S = { lang: ls('lang') || 'en', font: ls('font') || '', size: ls('size') || '0', space: ls('space') === '1', ruler: ls('ruler') === '1', tap: ls('tap') === '1', tint: ls('tint') === '1', digit: ls('digit') === '1' };
  var H = document.documentElement;

  /* ---------- styles for the supports (on the page, not in the panel) ---------- */
  var KEEP = ':not(svg):not(svg *):not(code):not(pre):not(kbd):not(.ss-keep):not(.ss-keep *):not(#side-nav):not(#digit-helper):not(#digit-helper *)';
  var css = document.createElement('style'); css.id = 'ss-css';
  css.textContent =
    'html.ss-font-lex body ' + KEEP + ',html.ss-font-lex body{font-family:Lexend,Inter,system-ui,sans-serif!important}' +
    'html.ss-font-od body ' + KEEP + ',html.ss-font-od body{font-family:OpenDyslexic,Lexend,Inter,sans-serif!important}' +
    'html.ss-font-od body{line-height:1.6}' +
    'html.ss-size-1{zoom:1.15}html.ss-size-2{zoom:1.3}' +
    'html.ss-space body p,html.ss-space body li,html.ss-space body td,html.ss-space body th,html.ss-space body label,html.ss-space body dd,html.ss-space body dt,html.ss-space body h1,html.ss-space body h2,html.ss-space body h3,html.ss-space body h4,' +
    'html.ss-space body div:not(.sw-host):not(.sw-host *):not(#side-nav):not(#digit-helper):not(#digit-helper *){line-height:1.8!important;letter-spacing:.035em;word-spacing:.12em}' +
    'html.ss-space body p,html.ss-space body li{margin-bottom:.6em}' +
    'html.ss-tint body::after{content:"";position:fixed;inset:0;background:rgba(255,222,150,.16);pointer-events:none;z-index:2147482000}' +
    '#ss-ruler{position:fixed;left:0;right:0;height:46px;background:rgba(255,193,7,.2);border-top:1.5px solid rgba(224,168,0,.75);border-bottom:1.5px solid rgba(224,168,0,.75);pointer-events:none;z-index:2147482500;display:none;box-shadow:0 0 0 100vmax rgba(30,45,79,.07)}' +
    'html.ss-ruler #ss-ruler.on{display:block}' +
    'html.ss-tap .ss-saying{outline:3px solid #FFC107;outline-offset:3px;border-radius:6px;background:rgba(255,246,214,.6)}' +
    'html.ss-tap body p,html.ss-tap body li,html.ss-tap body h1,html.ss-tap body h2,html.ss-tap body h3,html.ss-tap body td,html.ss-tap body label{cursor:pointer}' +
    '#ss-gt,.goog-te-banner-frame,iframe.skiptranslate,#goog-gt-tt,.goog-te-balloon-frame,.VIpgJd-ZVi9od-ORHb-OEVmcd,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf{display:none!important}' +
    'html.translated-ltr body,html.translated-rtl body{top:0!important}' +
    'html.translated-ltr .goog-text-highlight,html.translated-ltr .VIpgJd-yAWNEb-VIpgJd{background:none!important;box-shadow:none!important}' +
    '@media print{html.ss-size-1,html.ss-size-2{zoom:1}html.ss-tint body::after,#ss-ruler{display:none!important}}';
  document.head.appendChild(css);

  function apply() {
    H.classList.toggle('ss-font-lex', S.font === 'lex'); H.classList.toggle('ss-font-od', S.font === 'od');
    H.classList.toggle('ss-size-1', S.size === '1'); H.classList.toggle('ss-size-2', S.size === '2');
    H.classList.toggle('ss-space', S.space); H.classList.toggle('ss-tint', S.tint); H.classList.toggle('ss-ruler', S.ruler); H.classList.toggle('ss-tap', S.tap);
    if (S.font === 'od' && !document.getElementById('ss-odfont')) { var l = document.createElement('link'); l.id = 'ss-odfont'; l.rel = 'stylesheet'; l.href = root + 'fonts/opendyslexic.css'; document.head.appendChild(l); }
    if (S.ruler) ruler(); if (S.tap) tapToHear();
    if (S.digit) digit();
  }

  /* ---------- reading ruler ---------- */
  var rl = null;
  function ruler() {
    if (rl) return; rl = document.createElement('div'); rl.id = 'ss-ruler'; rl.setAttribute('aria-hidden', 'true');
    function place(e) { if (!S.ruler) return; var z = parseFloat(getComputedStyle(H).zoom) || 1; rl.style.top = (e.clientY / z - 23) + 'px'; rl.classList.add('on'); }
    document.addEventListener('pointermove', place, { passive: true });
    document.addEventListener('pointerleave', function () { rl.classList.remove('on'); });
    H.appendChild(rl); /* on <html>: one-at-a-time.js hides body children */
  }

  /* ---------- voice (shared with the Digit helper): Spanish voice on a translated page ---------- */
  function lang() { return (/^es/i.test(H.lang || '') || H.classList.contains('translated-ltr') || S.lang === 'es') ? 'es-US' : 'en-US'; }
  function voiceFor(lg) {
    var vs = []; try { vs = speechSynthesis.getVoices(); } catch (e) { }
    var pre = lg.slice(0, 2), v = vs.filter(function (x) { return (x.lang || '').toLowerCase().indexOf(pre) === 0; });
    return v.filter(function (x) { return /Google|Natural|Samantha|Aria|Jenny|Paulina|Monica|Mónica|Sabina/i.test(x.name); })[0] || v[0] || null;
  }
  function speakText(t) { return (window.FX && FX.speakText) ? FX.speakText(t) : String(t).replace(/\s+/g, ' ').trim(); }
  var saying = null;
  function speak(text, onend) {
    if (!('speechSynthesis' in window)) return false;
    try { speechSynthesis.cancel(); } catch (e) { }
    var u = new SpeechSynthesisUtterance(text), lg = lang(); u.lang = lg; u.rate = 0.92; try { var v = voiceFor(lg); if (v) u.voice = v; } catch (e) { }
    u.onend = u.onerror = function () { if (onend) onend(); }; speechSynthesis.speak(u); return true;
  }
  // every voice on the site (🔊 Read, Digit) follows the page language when Español is on
  if ('speechSynthesis' in window && speechSynthesis.speak && !speechSynthesis.__ss) {
    var sp = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.__ss = 1;
    speechSynthesis.speak = function (u) { try { var lg = lang(); if (lg !== 'en-US' && u && /^en/i.test(u.lang || 'en')) { u.lang = lg; var v = voiceFor(lg); if (v) u.voice = v; } } catch (e) { } return sp(u); };
  }

  /* ---------- tap to hear: tap any sentence (not a button, link or box) and the page reads it ---------- */
  var tapOn = false;
  function tapToHear() {
    if (tapOn) return; tapOn = true;
    document.addEventListener('click', function (e) {
      if (!S.tap) return; var t = e.target; if (!t || t.nodeType !== 1) return;
      if (t.closest('a,button,input,select,textarea,label,summary,[contenteditable],#side-nav,#digit-helper,#site-settings,.sw-host,svg,[role=button]')) return;
      var el = t.closest('p,li,h1,h2,h3,h4,h5,td,th,dt,dd,blockquote,figcaption,.pr-q,.q-text,.qtext,.stem'); if (!el) return;
      var txt = (window.FX && FX.text) ? FX.text(el) : speakText(el.textContent); if (!txt || txt.length > 900) return;
      if (saying) saying.classList.remove('ss-saying');
      if (saying === el) { saying = null; try { speechSynthesis.cancel(); } catch (x) { } return; }
      saying = el; el.classList.add('ss-saying');
      if (!speak(txt, function () { if (saying === el) { el.classList.remove('ss-saying'); saying = null; } })) el.classList.remove('ss-saying');
    }, true);
  }

  /* ---------- Español: Google's website translator, on this page and (by cookie) every page after ---------- */
  var NOTR = '.ta-btn,.mcbtn,.opt,.ob,.np-ch,.choice,.sa-btn,.mc-opt,.sf,.ta-fr,.frac,.ov,sup,sub,code,pre,kbd,.mono,.num,.eq,.math,.vw,.sw-host,.sw,.sw-trail,input,textarea,select,[data-t],.fx-std,.stdtag,.tag,.coord,.m1s-eq,.mk-row,.ik-keys,.ineq-keys,.hw-crop,svg';
  function noTranslate(rootEl) {
    try { [].forEach.call((rootEl || document).querySelectorAll(NOTR), function (el) { if (!el.classList.contains('notranslate')) { el.classList.add('notranslate'); el.setAttribute('translate', 'no'); } }); } catch (e) { }
  }
  var gtLoaded = false, gtTimer = null;
  function setCookie(v) {
    var exp = v ? '' : ';expires=Thu, 01 Jan 1970 00:00:00 GMT', val = v ? v : '';
    document.cookie = 'googtrans=' + val + ';path=/' + exp + ';SameSite=Lax';
    try { document.cookie = 'googtrans=' + val + ';path=/;domain=' + location.hostname + exp + ';SameSite=Lax'; } catch (e) { }
  }
  function spanish() {
    if (gtLoaded) return; gtLoaded = true;
    setCookie('/en/es'); noTranslate();
    var ob = new MutationObserver(function () { clearTimeout(gtTimer); gtTimer = setTimeout(function () { noTranslate(); }, 400); });
    ob.observe(document.documentElement, { childList: true, subtree: true });
    if (!document.getElementById('ss-gt')) { var d = document.createElement('div'); d.id = 'ss-gt'; (document.body || H).appendChild(d); }
    window.__ssGtInit = function () { try { new google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: 'es', autoDisplay: false }, 'ss-gt'); } catch (e) { } };
    var s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=__ssGtInit';
    s.onerror = function () { note('Español could not load. Check the internet connection, then try again. / No se pudo cargar el traductor.'); };
    document.head.appendChild(s);
  }
  function english() { setCookie(''); setCookie('/en/en'); setCookie(''); if (H.classList.contains('translated-ltr') || gtLoaded) location.reload(); }

  /* ---------- Digit helper ---------- */
  function digit() {
    if (window.DigitHelper || document.getElementById('ss-digit-js')) return;
    var s = document.createElement('script'); s.id = 'ss-digit-js'; s.src = root + 'digit-helper.js' + (V ? '?v=' + V : ''); document.head.appendChild(s);
  }

  /* ---------- small note (toast) ---------- */
  function note(t) {
    var d = document.createElement('div'); d.setAttribute('role', 'status'); d.textContent = t;
    d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#1E2D4F;color:#fff;font:500 14px/1.4 Inter,system-ui,sans-serif;padding:10px 16px;border-radius:10px;z-index:2147483100;max-width:min(92vw,520px);box-shadow:0 6px 20px rgba(0,0,0,.25)';
    H.appendChild(d); setTimeout(function () { d.remove(); }, 4500);
  }

  /* ---------- the panel ---------- */
  var host = null, sr = null;
  var T = {
    en: { title: 'Settings', sub: 'Saved on this device only.', lang: 'Language', en: 'English', es: 'Español', esNote: 'Español uses Google Translate. Math, answer choices and the step-by-step tool stay the same.',
      read: 'Help me read', font: 'Font', fReg: 'Regular', fLex: 'Easy read', fOd: 'OpenDyslexic', size: 'Text size', s0: 'Normal', s1: 'Bigger', s2: 'Biggest', space: 'Roomy spacing', spaceN: 'more space between lines and letters',
      ruler: 'Reading ruler', rulerN: 'a bar follows your mouse to keep your place', tap: 'Tap to hear', tapN: 'tap any sentence and the page reads it', tint: 'Soft colors', tintN: 'a warm tint, less glare',
      digit: 'Digit helper', digitN: 'On notes and practice pages, Digit waits in the corner. Tap Digit to hear the problem and a hint.', on: 'On', off: 'Off', reset: 'Reset everything', close: 'Close', sample: 'Try it: Solve 3x + 4 = 10. The quick brown fox jumps over the lazy dog.' },
    es: { title: 'Ajustes', sub: 'Se guardan solo en este dispositivo.', lang: 'Idioma', en: 'English', es: 'Español', esNote: 'Español usa Google Translate. Las matemáticas, las opciones de respuesta y la herramienta paso a paso no cambian.',
      read: 'Ayuda para leer', font: 'Letra', fReg: 'Normal', fLex: 'Fácil de leer', fOd: 'OpenDyslexic', size: 'Tamaño del texto', s0: 'Normal', s1: 'Más grande', s2: 'Muy grande', space: 'Más espacio', spaceN: 'más espacio entre líneas y letras',
      ruler: 'Regla de lectura', rulerN: 'una barra sigue el ratón para no perder la línea', tap: 'Tocar para escuchar', tapN: 'toca una oración y la página la lee', tint: 'Colores suaves', tintN: 'un tono cálido, menos brillo',
      digit: 'Ayudante Digit', digitN: 'En las páginas de apuntes y práctica, Digit espera en la esquina. Tócalo para escuchar el problema y una pista.', on: 'Sí', off: 'No', reset: 'Borrar todo', close: 'Cerrar', sample: 'Prueba: Resuelve 3x + 4 = 10. El veloz murciélago hindú comía feliz cardillo y kiwi.' }
  };
  function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function build() {
    if (host) return;
    var L = T[S.lang === 'es' ? 'es' : 'en'];
    host = document.createElement('div'); host.id = 'site-settings'; host.className = 'notranslate'; host.setAttribute('translate', 'no'); sr = host.attachShadow({ mode: 'open' });
    function seg(name, opts, cur) { return '<div class="seg" role="radiogroup" data-k="' + name + '">' + opts.map(function (o) { return '<button type="button" role="radio" aria-checked="' + (o[0] === cur) + '" data-v="' + o[0] + '"' + (o[2] ? ' style="font-family:' + o[2] + '"' : '') + '>' + esc(o[1]) + '</button>'; }).join('') + '</div>'; }
    function sw(name, label, n, on) { return '<label class="sw"><span><b>' + esc(label) + '</b><small>' + esc(n) + '</small></span><button type="button" role="switch" aria-checked="' + on + '" data-k="' + name + '"><i></i><em>' + (on ? L.on : L.off) + '</em></button></label>'; }
    sr.innerHTML = '<style>' +
      ':host{all:initial}*{box-sizing:border-box}' +
      '.scrim{position:fixed;inset:0;background:rgba(15,23,42,.4);z-index:2147483005}' +
      '.pan{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,94vw);max-height:92vh;overflow:auto;background:#fff;color:#1E2D4F;border-radius:16px;box-shadow:0 20px 60px rgba(15,23,42,.35);z-index:2147483006;font:400 15px/1.45 Inter,system-ui,sans-serif}' +
      '.hd{display:flex;align-items:center;justify-content:space-between;background:#1E2D4F;color:#fff;padding:14px 18px;border-radius:16px 16px 0 0;position:sticky;top:0}.hd b{font:600 20px "Source Serif 4",Georgia,serif}.hd small{display:block;color:#AEB7C8;font-size:12px}' +
      '.hd button{background:none;border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:8px;height:36px;padding:0 12px;cursor:pointer;font:600 14px Inter,sans-serif}' +
      'section{padding:14px 18px;border-bottom:1px solid #EEF0F4}section h2{margin:0 0 8px;font:600 16px Inter,sans-serif;color:#1E2D4F}section h2 span{font-weight:500;color:#6B7280;font-size:13px;margin-left:6px}' +
      '.row{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:8px 0;flex-wrap:wrap}.row > b{font:600 14.5px Inter,sans-serif}' +
      '.seg{display:inline-flex;border:1.5px solid #C9D1E3;border-radius:10px;overflow:hidden}.seg button{background:#fff;border:0;border-right:1.5px solid #C9D1E3;color:#1E2D4F;font:600 14px Inter,sans-serif;padding:8px 12px;cursor:pointer;min-height:40px}.seg button:last-child{border-right:0}' +
      '.seg button[aria-checked=true]{background:#FFC107;color:#1E2D4F}.seg button:hover{background:#FFF6D6}.seg button[aria-checked=true]:hover{background:#FFC107}' +
      '.sw{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 0;cursor:pointer}.sw span b{display:block;font:600 14.5px Inter,sans-serif}.sw span small{display:block;color:#6B7280;font-size:12.5px}' +
      '.sw button{display:inline-flex;align-items:center;gap:8px;background:none;border:0;cursor:pointer;font:600 13px Inter,sans-serif;color:#46506A;flex:none}.sw button i{width:44px;height:26px;border-radius:13px;background:#C9D1E3;position:relative;transition:background .15s}' +
      '.sw button i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s;box-shadow:0 1px 3px rgba(0,0,0,.3)}.sw button[aria-checked=true] i{background:#1E2D4F}.sw button[aria-checked=true] i::after{left:21px}' +
      '.note{font-size:13px;color:#46506A;margin:4px 0 0;line-height:1.4}.sample{margin:10px 0 0;padding:10px 12px;background:#F7F7F4;border:1px dashed #C9D1E3;border-radius:10px;color:#1E2D4F}' +
      '.ft{display:flex;justify-content:space-between;align-items:center;padding:12px 18px}.ft button{background:none;border:0;color:#8A6100;font:600 14px Inter,sans-serif;cursor:pointer;text-decoration:underline}' +
      'button:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}' +
      '@media (max-width:480px){.pan{width:100vw;max-height:100vh;border-radius:0;top:0;left:0;transform:none}.hd{border-radius:0}}' +
      '</style>' +
      '<div class="scrim"></div><div class="pan" role="dialog" aria-modal="true" aria-label="' + esc(L.title) + '">' +
      '<div class="hd"><div><b>' + esc(L.title) + '</b><small>' + esc(L.sub) + '</small></div><button type="button" class="x">' + esc(L.close) + '</button></div>' +
      '<section><h2>' + esc(L.lang) + '</h2><div class="row">' + seg('lang', [['en', L.en], ['es', L.es]], S.lang) + '</div><p class="note">' + esc(L.esNote) + '</p></section>' +
      '<section><h2>' + esc(L.read) + '</h2>' +
      '<div class="row"><b>' + esc(L.font) + '</b>' + seg('font', [['', L.fReg], ['lex', L.fLex, 'Lexend,Inter,sans-serif'], ['od', L.fOd, 'OpenDyslexic,Inter,sans-serif']], S.font) + '</div>' +
      '<div class="row"><b>' + esc(L.size) + '</b>' + seg('size', [['0', L.s0], ['1', L.s1], ['2', L.s2]], S.size) + '</div>' +
      sw('space', L.space, L.spaceN, S.space) + sw('ruler', L.ruler, L.rulerN, S.ruler) + sw('tap', L.tap, L.tapN, S.tap) + sw('tint', L.tint, L.tintN, S.tint) +
      '<p class="sample" id="sample">' + esc(L.sample) + '</p></section>' +
      '<section><h2>' + esc(L.digit) + '</h2>' + sw('digit', L.digit, L.digitN, S.digit) + '</section>' +
      '<div class="ft"><button type="button" class="reset">' + esc(L.reset) + '</button><span style="color:#6B7280;font-size:12.5px">v' + esc(V || '1') + '</span></div></div>';
    H.appendChild(host);
    var pan = sr.querySelector('.pan');
    sr.querySelector('.x').addEventListener('click', close); sr.querySelector('.scrim').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && host && host.style.display !== 'none') close(); });
    [].forEach.call(sr.querySelectorAll('.seg'), function (g) {
      g.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var k = g.getAttribute('data-k'), v = b.getAttribute('data-v');
        [].forEach.call(g.querySelectorAll('button'), function (x) { x.setAttribute('aria-checked', String(x === b)); }); set(k, v); });
    });
    [].forEach.call(sr.querySelectorAll('.sw button'), function (b) {
      b.addEventListener('click', function () { var on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', String(on)); b.querySelector('em').textContent = on ? L.on : L.off; set(b.getAttribute('data-k'), on ? '1' : ''); });
    });
    sr.querySelector('.reset').addEventListener('click', function () { ['lang', 'font', 'size', 'space', 'ruler', 'tap', 'tint', 'digit'].forEach(function (k) { ls(k, null); }); setCookie(''); setCookie('/en/en'); setCookie(''); location.reload(); });
    var smp = sr.querySelector('#sample'); function sampleStyle() { smp.style.fontFamily = S.font === 'od' ? 'OpenDyslexic,Inter,sans-serif' : S.font === 'lex' ? 'Lexend,Inter,sans-serif' : ''; smp.style.lineHeight = S.space ? '1.8' : ''; smp.style.letterSpacing = S.space ? '.035em' : ''; }
    sampleStyle(); host.__sample = sampleStyle;
  }
  function set(k, v) {
    if (k === 'lang') { if (v === S.lang) return; S.lang = v; ls('lang', v); if (v === 'es') { spanish(); close(); if (host) { host.remove(); host = null; } } else { english(); } return; }
    if (k === 'font' || k === 'size') { S[k] = v; ls(k, v); }
    else { S[k] = !!v; ls(k, v ? '1' : null); if (k === 'digit' && !v && window.DigitHelper) DigitHelper.off(); if (k === 'tap' && !v) { try { speechSynthesis.cancel(); } catch (e) { } } }
    apply(); if (host && host.__sample) host.__sample();
    if (k === 'digit' && v && window.DigitHelper) DigitHelper.on();
  }
  function open() { build(); host.style.display = ''; var f = sr.querySelector('.x'); if (f) f.focus(); }
  function close() { if (host) host.style.display = 'none'; }

  window.SiteSettings = { open: open, close: close, get: function (k) { return S[k]; }, set: set, lang: lang, speak: speak, stop: function () { try { speechSynthesis.cancel(); } catch (e) { } }, speakText: speakText, note: note, root: root };
  function hash() { if (location.hash === '#settings') open(); }
  function start() { apply(); if (S.lang === 'es') spanish(); hash(); window.addEventListener('hashchange', hash); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
