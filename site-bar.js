/* ==========================================================================
   Mr. Allen's Math Class — shared top bar
   One file draws the top bar on every page of the site.
   To change a link, edit the LINKS list below. Paths are from the site root.
   The bar's styles live inside a shadow root, so they never change how a
   page, game, or worksheet looks, and a page's styles never change the bar.
   ========================================================================== */
(function () {
  var LINKS = [
    { label: "8th Grade Math", href: "grade8/index.html",            section: "grade8/" },
    { label: "NC Math 1",      href: "math1/index.html",             section: "math1/" },
    { label: "Grading & Standards", href: "grade8/grading.html", section: "grade8/targets/" },
    { label: "Math Arcade",    href: "grade8/arcade.html" },
    // A "menu" is a dropdown. Menu items: href from the site root (or a full https:// address),
    // newtab: true opens a new tab, note: a short line under the name, section: same as above.
    { label: "Reset Room & Music", menu: [
        { label: "Reset Room", note: "calm-down activities", href: "grade8/reset-room.html", section: "grade8/ripples" },
        { label: "Chill Math Music", note: "focus music · opens in a new tab ↗", href: "grade8/drift.html", newtab: true } ] },
    { label: "Calculators", menu: [
        { label: "Desmos Scientific Calculator", note: "opens in a new tab ↗", href: "https://www.desmos.com/scientific", newtab: true },
        { label: "Desmos Graphing Calculator",   note: "opens in a new tab ↗", href: "https://www.desmos.com/calculator", newtab: true } ] },
    { label: "Check-Ins & EOG Prep", menu: [
        { label: "NC Check-Ins / Benchmarks", note: "benchmark reviews", href: "grade8/benchmarks.html" },
        { label: "EOG Prep", note: "end-of-grade test review", href: "grade8/8th_grade_eog_hub.html" } ] },
    { label: "Class Info",     href: "class-information.html" }
  ];

  var me = document.currentScript;
  if (!me || document.getElementById("site-bar")) return;
  if (/[?&]mini=1/.test(location.search)) return;                 // the small pop-out music player has no top bar
  var root = me.src.replace(/site-bar\.js(\?.*)?$/, "");          // site root URL
  (function () { var c = document.createElement("script"); c.src = root + "copyright.js?v=20261215a"; document.head.appendChild(c); })();
  // Dec 15, 2026: Settings (Español, help me read, Digit helper): applies what this device saved, on every page
  window.__SSV = "20261216a"; (function () { var c = document.createElement("script"); c.src = root + "site-settings.js?v=" + window.__SSV; document.head.appendChild(c); })();   // ownership notice on every page (Dec 9, 2026)
  var here = location.href.split("#")[0].split("?")[0];
  var rel  = here.indexOf(root) === 0 ? here.slice(root.length) : "";
  if (rel === "" || /\/$/.test(rel)) rel += "index.html";

  // Current page: an exact link match wins; otherwise the course section.
  // Items inside a dropdown count for their dropdown (current = the dropdown's index, curItem = the item).
  var current = -1, curItem = null;
  LINKS.forEach(function (l, i) {
    if (rel === l.href) current = i;
    (l.menu || []).forEach(function (m) { if (rel === m.href) { current = i; curItem = m; } });
  });
  var best = 0;
  if (current < 0) LINKS.forEach(function (l, i) {   // longest matching section wins (a section can be a list)
    [l].concat(l.menu || []).forEach(function (it) {
      [].concat(it.section || []).forEach(function (sec) { if (rel.indexOf(sec) === 0 && sec.length > best) { best = sec.length; current = i; curItem = it === l ? null : it; } });
    });
  });

  // Fonts (shared with the page; harmless if already loaded or blocked)
  if (!document.querySelector('link[data-site-fonts]')) {
    var f = document.createElement("link");
    f.rel = "stylesheet"; f.setAttribute("data-site-fonts", "");
    f.href = root + "fonts/fonts.css";   // self-hosted fonts (Dec 13, 2026)
    document.head.appendChild(f);
  }

  // The slim row of page-specific links (e.g. "← Unit 5", U1–U9) that some
  // pages keep under the bar. Styled here so it looks the same on every page.
  if (!document.getElementById("sb-local-css")) {
    var st = document.createElement("style");
    st.id = "sb-local-css";
    st.textContent =
      ".sb-local{display:flex;flex-wrap:wrap;align-items:center;gap:4px 20px;margin:0;padding:10px max(20px,calc((100% - 1080px)/2));" +
      "background:#fff;border-bottom:1px solid #E3E5EA;font:500 14px/1.5 Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;position:relative;z-index:999}" +
      ".sb-local a,.sb-local button{color:#1E2D4F;text-decoration:none;background:none;border:0;padding:4px 0;font:inherit;cursor:pointer;" +
      "border-bottom:2px solid transparent}" +
      ".sb-local a:hover,.sb-local button:hover{border-bottom-color:#E0A800}" +
      ".sb-local a.active,.sb-local a[aria-current]{border-bottom-color:#E0A800;font-weight:600}" +
      ".sb-local a:focus-visible,.sb-local button:focus-visible{outline:2px solid #E0A800;outline-offset:3px}" +
      "@media print{.sb-local{display:none}}";
    document.head.appendChild(st);
  }

  // Nov 18, 2026 site rebuild: a gold NEW badge on any card with data-new="YYYY-MM-DD" for 14 days after that date
  function newBadges() {
    var now = Date.now(), any = false;
    [].forEach.call(document.querySelectorAll("[data-new]"), function (c) {
      var d = Date.parse(c.getAttribute("data-new") + "T12:00:00"); if (!(now - d >= 0 && now - d < 14 * 864e5) || c.querySelector(".nb-new")) return;
      var b = document.createElement("span"); b.className = "nb-new"; b.textContent = "NEW";
      var t = c.querySelector(".unit-card-title,.ft,h3") || c; t.appendChild(b); any = true;
    });
    if (any && !document.getElementById("nb-new-css")) { var st = document.createElement("style"); st.id = "nb-new-css";
      st.textContent = ".nb-new{display:inline-block;margin-left:8px;vertical-align:middle;font:800 10.5px/1 Inter,system-ui,sans-serif;letter-spacing:.08em;color:#1E2D4F;background:#FFC107;border-radius:999px;padding:4px 8px;box-shadow:0 2px 0 #E0A800}@media print{.nb-new{display:none}}";
      document.head.appendChild(st); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", newBadges); else newBadges();

  // Nov 17, 2026: Top Students ticker on the 8th grade hub pages (ticker.js decides where it shows)
  try { var tk = document.createElement("script"); tk.src = root + "ticker.js?v=20261222a"; document.head.appendChild(tk); } catch (e) {}

  // Jan 1, 2027: the math facts line on the main pages (math-line.js decides where it shows)
  try { var ml = document.createElement("script"); ml.src = root + "math-line.js?v=20270102a"; document.head.appendChild(ml); } catch (e) {}

  // Nov 13, 2026 (Zach: "lets try that as the menu for everyone"): the side menu (side-nav.js) is the menu on every page.
  // ?nav=top brings the old top bar back on that browser only (for checking); ?nav=side undoes it.
  try {
    var nv = (/[?&]nav=(side|top)\b/.exec(location.search) || [])[1];
    if (nv) localStorage.setItem("nav-style", nv);
    if (localStorage.getItem("nav-style") !== "top") {
      var sn = document.createElement("script"); sn.src = root + "side-nav.js?v=20270102b"; document.head.appendChild(sn); return;
    }
  } catch (e) {}
  var host = document.createElement("div");
  host.id = "site-bar";
  host.setAttribute("role", "banner");
  var sr = host.attachShadow ? host.attachShadow({ mode: "open" }) : host;

  var css =
    ":host{all:initial;display:block;position:relative;z-index:1000}" +
    "*{box-sizing:border-box}" +
    ".bar{background:#1E2D4F;color:#fff;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;-webkit-font-smoothing:antialiased}" +
    ".in{max-width:1320px;margin:0 auto;padding:0 20px;height:56px;display:flex;align-items:center;gap:28px}" +
    ".mark{color:#fff;text-decoration:none;display:flex;align-items:baseline;gap:8px;white-space:nowrap;margin-right:auto}" +
    ".mark b{font-family:'Source Serif 4',Georgia,serif;font-weight:600;font-size:19px;letter-spacing:.005em}" +
    ".mark span{font-size:13px;color:#AEB7C8;letter-spacing:.04em}" +
    "nav{display:flex;align-items:center;gap:24px}" +
    "nav a{color:#D9DEE8;text-decoration:none;font-size:14.5px;font-weight:500;padding:18px 0 16px;border-bottom:2px solid transparent;white-space:nowrap}" +
    "nav a:hover{color:#fff}" +
    "nav a[aria-current]{color:#fff;border-bottom-color:#FFC107}" +
    "a:focus-visible,button:focus-visible{outline:2px solid #FFC107;outline-offset:3px;border-radius:2px}" +
    ".menu{display:none;background:none;border:1px solid rgba(255,255,255,.28);color:#fff;font:500 14px Inter,system-ui,sans-serif;border-radius:6px;height:36px;padding:0 14px;cursor:pointer}" +
    ".dd{position:relative;display:flex;align-items:center}" +
    ".ddb{background:none;border:0;border-bottom:2px solid transparent;color:#D9DEE8;font:500 14.5px Inter,system-ui,sans-serif;padding:18px 0 16px;cursor:pointer;white-space:nowrap;display:flex;align-items:center;gap:5px}" +
    ".ddb.cur{color:#fff;border-bottom-color:#FFC107}.mob .ddb.cur{box-shadow:inset 3px 0 0 #FFC107;padding-left:12px}" +
    ".ddb:hover,.ddb[aria-expanded=true]{color:#fff}.ddb svg{width:10px;height:10px;transition:transform .15s}.ddb[aria-expanded=true] svg{transform:rotate(180deg)}" +
    ".ddm{position:absolute;right:0;top:calc(100% - 4px);background:#fff;border-radius:10px;box-shadow:0 12px 30px rgba(15,23,42,.25);padding:6px;min-width:250px;z-index:5}" +
    ".ddm[hidden]{display:none}" +
    "nav .ddm a{display:flex;justify-content:space-between;gap:12px;color:#1E2D4F;font-size:15px;font-weight:600;padding:11px 12px;border:0;border-radius:7px;white-space:nowrap}" +
    "nav .ddm a:hover{background:#FFF6D6;color:#1E2D4F}.ddm small{color:#5B6576;font-weight:500}" +
    "nav .ddm a[aria-current]{color:#1E2D4F;background:#FFF6D6;box-shadow:inset 3px 0 0 #FFC107;border-bottom:0}" +
    // Sizes are chosen by measuring (see fitNav below): t1 = tighter, t2 = tightest, mob = Menu button.
    ".t1 nav,.t2 nav{gap:14px}.t1 nav a,.t1 .ddb{font-size:14px}.t1 .in{gap:18px}" +
    ".t2 nav{gap:11px}.t2 nav a,.t2 .ddb{font-size:13.5px}.t2 .in{gap:14px;padding:0 16px}.t2 .mark span{display:none}" +
    ".mob .in{gap:12px}" +
    ".mob .menu{display:inline-flex;align-items:center;gap:8px}" +
    ".mob nav{display:none;position:absolute;left:0;right:0;top:56px;background:#1E2D4F;flex-direction:column;align-items:stretch;gap:0;padding:4px 20px 12px;box-shadow:0 10px 24px rgba(15,23,42,.25)}" +
    ".mob.open nav{display:flex}" +
    ".mob nav a{padding:13px 0;border-bottom:1px solid rgba(255,255,255,.1);font-size:16px}" +
    ".mob nav a:last-child{border-bottom:0}" +
    ".mob .dd{display:block}.mob .ddb{width:100%;padding:13px 0;font-size:16px;border-bottom:1px solid rgba(255,255,255,.1);justify-content:space-between}" +
    ".mob .ddm{position:static;box-shadow:none;background:rgba(255,255,255,.06);margin:6px 0 8px;min-width:0}" +
    ".mob nav .ddm a{color:#fff;font-size:15.5px;border-bottom:0}.mob nav .ddm a[aria-current]{background:rgba(255,255,255,.1);color:#fff}.mob nav .ddm a:hover{background:rgba(255,255,255,.1);color:#fff}.mob .ddm small{color:#AEB7C8}" +
    ".mob nav a[aria-current]{border-bottom-color:rgba(255,255,255,.1);box-shadow:inset 3px 0 0 #FFC107;padding-left:12px}" +
    // ♪ Music (Nov 13, 2026): opens the small pop-out music player (grade8/drift.html?mini=1); it keeps playing from page to page.
    ".mus{flex:none;display:inline-flex;align-items:center;gap:6px;background:none;border:1px solid rgba(255,255,255,.28);color:#fff;border-radius:999px;height:34px;padding:0 13px;font:600 13.5px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}" +
    ".mus:hover{border-color:#FFC107}.mus.on{border-color:#FFC107;color:#FFC107}.mus i{font-style:normal;font-size:15px}" +
    ".t2 .mus b,.mob .mus b{display:none}.t2 .mus,.mob .mus{padding:0 11px}" +
    "@media (max-width:380px){.mark span{display:none}}" +
    "@media print{.bar{display:none}}";

  var nav = LINKS.map(function (l, i) {
    if (l.menu) return '<div class="dd"><button type="button" class="ddb' + (i === current ? ' cur' : '') + '" aria-expanded="false" aria-controls="sb-dd' + i + '">' + l.label +
      '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>' +
      '<div class="ddm" id="sb-dd' + i + '" hidden>' + l.menu.map(function (m) {
        var h = /^https?:/.test(m.href) ? m.href : root + m.href;
        return '<a href="' + h + '"' + (m.newtab ? ' target="_blank" rel="noopener"' : '') + (m === curItem ? ' aria-current="page"' : '') + '>' + m.label +
          (m.note ? ' <small>' + m.note + '</small>' : '') + '</a>';
      }).join("") + "</div></div>";
    return '<a href="' + root + l.href + '"' + (l.newtab ? ' target="_blank" rel="noopener"' : "") + (i === current ? ' aria-current="page"' : "") + ">" + l.label + "</a>";
  }).join("");

  sr.innerHTML =
    "<style>" + css + "</style>" +
    '<div class="bar"><div class="in">' +
      '<a class="mark" href="' + root + 'index.html"><b>Mr. Allen</b><span>Mathematics</span></a>' +
      '<button type="button" class="menu" aria-expanded="false" aria-controls="sb-nav">Menu</button>' +
      '<nav id="sb-nav" aria-label="Site">' + nav + "</nav>" +
      '<button type="button" class="mus" title="Music player: opens a small window that keeps playing while you work" aria-label="Music player (opens a small window)"><i aria-hidden="true">♪</i><b>Music</b></button>' +
    "</div></div>";

  var bar = sr.querySelector(".bar"), btn = sr.querySelector(".menu");
  btn.addEventListener("click", function () {
    var open = bar.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.textContent = open ? "Close" : "Menu";
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && bar.classList.contains("open")) btn.click();
  });

  // ♪ Music: open (or bring back) the small player window. If it is already open, do not reload it (that would stop the music).
  var mus = sr.querySelector(".mus");
  mus.addEventListener("click", function () {
    var url = root + "grade8/drift.html?mini=1", w = null;
    try { w = window.open("", "mathmusic", "popup,width=420,height=700"); } catch (e) {}
    if (!w) { location.href = root + "grade8/drift.html"; return; }   // pop-ups blocked: open the full music page instead
    var fresh = true; try { fresh = !w.location.href || w.location.href === "about:blank"; } catch (e) { fresh = false; }
    if (fresh) w.location.href = url;
    w.focus();
  });
  function musState() {
    var on = false; try { on = Date.now() - Number(localStorage.getItem("mm-beat") || 0) < 4000; } catch (e) {}
    mus.classList.toggle("on", on); mus.querySelector("b").textContent = on ? "Playing" : "Music";
  }
  musState(); setInterval(musState, 2500);

  // Fit the links: try full size, then tighter, then tightest; if they still do not fit, use the Menu button.
  var inEl = sr.querySelector(".in");
  function fitNav() {
    var steps = ["", "t1", "t2", "mob"];
    for (var k = 0; k < steps.length; k++) {
      bar.classList.remove("t1", "t2", "mob");
      if (steps[k]) bar.classList.add(steps[k]);
      if (steps[k] === "mob") break;
      if (window.innerWidth >= 700 && inEl.scrollWidth <= inEl.clientWidth + 1) break;
    }
    if (!bar.classList.contains("mob") && bar.classList.contains("open")) { bar.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.textContent = "Menu"; }
  }
  fitNav();
  window.addEventListener("resize", fitNav);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNav);
  window.addEventListener("load", fitNav);

  // Dropdowns (Reset Room & Music, Calculators, Check-Ins & EOG Prep): open and close; close when clicking elsewhere or pressing Escape
  var closers = [];                                  // only one dropdown open at a time
  [].forEach.call(sr.querySelectorAll(".ddb"), function (b) {
    var m = sr.getElementById ? sr.getElementById(b.getAttribute("aria-controls")) : sr.querySelector("#" + b.getAttribute("aria-controls"));
    function set(open) { b.setAttribute("aria-expanded", open ? "true" : "false"); m.hidden = !open; }
    closers.push(set);
    b.addEventListener("click", function (e) { e.stopPropagation(); var open = m.hidden; closers.forEach(function (c) { c(false); }); set(open); });
    m.addEventListener("click", function (e) { e.stopPropagation(); if (e.target.closest("a")) setTimeout(function () { set(false); }, 0); });
    document.addEventListener("click", function () { set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !m.hidden) { set(false); b.focus(); } });
  });

  // Some pages pad, center or flex their <body>. Stretch the bar (and the slim
  // row of page links, if any) to the full width of the window and pull it up to
  // the very top, whatever the page's own layout is. The top space the page had
  // (its body padding and margin) is then given back UNDER the bar / slim row,
  // so the page's first line keeps its own breathing room.
  function px(v) { return parseFloat(v) || 0; }
  function fit() {
    var w = document.documentElement.clientWidth;
    var local = document.querySelector("body > .sb-local");
    var last = local || host;
    [host, local].forEach(function (el, i) {
      if (!el) return;
      el.style.alignSelf = "stretch"; el.style.flex = "none"; el.style.boxSizing = "border-box";
      el.style.marginLeft = "0px"; el.style.marginRight = "0px"; el.style.width = w + "px";
      if (i === 0) el.style.marginTop = "0px";
      var r = el.getBoundingClientRect();
      el.style.marginLeft = -(r.left + window.scrollX) + "px";
      if (i === 0) {
        var off = Math.max(0, r.top + window.scrollY);
        el.style.marginTop = -off + "px";
        // What the page itself put above its content (not any centering offset).
        var b = getComputedStyle(document.body), h = getComputedStyle(document.documentElement);
        var pad = px(b.paddingTop) + px(b.borderTopWidth) + px(h.paddingTop) + px(h.borderTopWidth);
        var mar = px(b.marginTop) + px(h.marginTop);
        pad = Math.min(pad, off); mar = Math.min(mar, off - pad);
        host.style.paddingBottom = "0px"; host.style.marginBottom = "0px";
        if (local) local.style.marginBottom = "0px";
        if (last === host) {
          // padding keeps the page's own padding exactly; margin still collapses
          // with the first element's margin, as the body margin used to.
          host.style.paddingBottom = pad + "px";
          host.style.marginBottom = mar + "px";
        } else {
          last.style.marginBottom = (pad + mar) + "px";
        }
      }
    });
  }
  function mount() {
    document.body.insertBefore(host, document.body.firstChild);
    fit();
    window.addEventListener("resize", fit);
    window.addEventListener("load", fit);
    document.addEventListener("DOMContentLoaded", fit);
  }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
})();
