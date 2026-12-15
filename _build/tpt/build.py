#!/usr/bin/env python3
"""
TpT / Classroom pack builder (Dec 15, 2026, Zach: "a set of files for publishing that includes the games and
materials for each unit"). Packs one unit of the site as a Google Apps Script WEB APP that a buyer pastes into
their own Google Sheet: every interactive page becomes ONE self-contained HTML file (shared scripts, styles and
pictures inlined; links rewritten to the web app's ?p= routes; "Send my work" and the Arcade log go through the
script's own google.script.run into the buyer's Sheet), plus Code.gs (the Teacher Sheet kit + page routing),
the unit's PDFs, a hub page, a buyer guide and a listing draft.

  python3 _build/tpt/build.py 3            → /home/claude/tpt-dist/Unit3/ (+ Unit3.zip)
  python3 _build/tpt/build.py all

The website itself is never changed. Output goes OUTSIDE the repo (it carries a Google Fonts link and the
white-labeled copies). Scrubbed: "Mr. Allen" → "your teacher", site title, Sheet endpoints, class code.
"""
import base64, json, os, re, shutil, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path('/home/claude/tpt-dist')
G8 = ROOT / 'grade8'
GF = 'https://fonts.goo' + 'gleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Source+Serif+4:wght@600;700&family=JetBrains+Mono:wght@500;700&family=Lexend:wght@400;600&display=swap'

UNITS = {
    1: dict(title='Unit 1 — Real Numbers', pages=['unit1-notes', 'unit1-practice-1', 'unit1-practice-2', 'unit1-pretest', 'unit1-eog', 'unit1-eog-v2', 'skill-builders-unit1', 'skill-builders-unit1-practice'],
            games=['root-rocket', 'nitro-numbers', 'integer-knockout'], pdf=['Unit1_*']),
    2: dict(title='Unit 2 — Exponents & Scientific Notation', pages=['unit2-notes-exponents', 'unit2-notes-sci-notation', 'unit2-practice-exponents-1', 'unit2-practice-exponents-2', 'unit2-practice-sci-notation-1', 'unit2-practice-sci-notation-2', 'unit2-pretest-exponents', 'unit2-pretest-sci-notation', 'unit2-eog', 'unit2-eog-v2', 'skill-builders-unit2', 'skill-builders-unit2-practice'],
            games=['neon-integer-assault'], pdf=['Unit2_*']),
    3: dict(title='Unit 3 — Linear Equations & Inequalities', pages=['unit3-notes', 'unit3-practice-1', 'unit3-practice-2', 'unit3-pretest', 'unit3-eog', 'unit3-eog-v2', 'skill-builders-unit3', 'skill-builders-unit3-practice'],
            games=['equation_master', 'neon-integer-assault', 'zero-pair-run'], pdf=['Unit3_*', 'anchor-charts/Unit3_*', 'homework/HW_3.*']),
    4: dict(title='Unit 4 — Angles & Geometry', pages=['unit4-notes', 'unit4-practice-1', 'unit4-practice-2', 'unit4-pretest', 'unit4-eog', 'unit4-eog-v2', 'skill-builders-unit4', 'skill-builders-unit4-practice'],
            games=['laser-vault', 'museum-of-angles'], pdf=['Unit4_*', 'anchor-charts/Unit4_*', 'homework/HW_4.*']),
    5: dict(title='Unit 5 — Pythagorean Theorem', pages=['unit5-notes', 'unit5-practice-1', 'unit5-practice-2', 'unit5-pretest', 'unit5-eog', 'unit5-eog-v2', 'skill-builders-unit5', 'skill-builders-unit5-practice'],
            games=['root-rocket'], pdf=['Unit5_*', 'anchor-charts/Unit5_*', 'homework/HW_5.*']),
    6: dict(title='Unit 6 — Functions, Slope & Systems', pages=['unit6-notes', 'unit6-notes-slope', 'unit6-notes-slope-intercept', 'unit6-notes-tables-systems', 'unit6-practice-1', 'unit6-practice-slope-intercept', 'unit6-pretest', 'unit6-eog', 'unit6-eog-v2', 'skill-builders-unit6', 'skill-builders-unit6-practice'],
            games=['drone_shortcut'], pdf=['Unit6_*', 'anchor-charts/Unit6_*', 'homework/HW_6.*']),
    7: dict(title='Unit 7 — Data Analysis', pages=['unit7-notes', 'unit7-practice-1', 'unit7-practice-2', 'unit7-pretest', 'unit7-eog', 'unit7-eog-v2', 'skill-builders-unit7', 'skill-builders-unit7-practice'],
            games=[], pdf=['Unit7_*', 'anchor-charts/Unit7_*', 'homework/HW_7.*']),
    8: dict(title='Unit 8 — Transformations', pages=['unit8-notes', 'unit8-practice-1', 'unit8-practice-2', 'unit8-pretest', 'unit8-eog', 'unit8-eog-v2', 'skill-builders-unit8', 'skill-builders-unit8-practice'],
            games=['transformation-quest', 'museum-of-angles'], pdf=['Unit8_*', 'anchor-charts/Unit8_*', 'homework/HW_8.*']),
    9: dict(title='Unit 9 — Volume', pages=['volume', 'unit9-practice-1', 'unit9-practice-2', 'unit9-pretest', 'unit9-eog', 'unit9-eog-v2'],
            games=[], pdf=['Unit9_*', 'Volume*', 'homework/HW_9.*']),
}
LABELS = [  # (regex on page name, card title, group)
    (r'notes', 'Interactive Notes', 'Learn'), (r'^volume$', 'Interactive Notes', 'Learn'),
    (r'practice-1', 'Unit Practice Problems 1', 'Practice'), (r'practice-2', 'Unit Practice Problems 2', 'Practice'),
    (r'practice-exponents-1', 'Exponent Rules — Practice 1', 'Practice'), (r'practice-exponents-2', 'Exponent Rules — Practice 2', 'Practice'),
    (r'practice-sci-notation-1', 'Scientific Notation — Practice 1', 'Practice'), (r'practice-sci-notation-2', 'Scientific Notation — Practice 2', 'Practice'),
    (r'practice-slope-intercept', 'Slope-Intercept Practice', 'Practice'), (r'notes-exponents', 'Interactive Notes — Exponent Rules', 'Learn'), (r'notes-sci-notation', 'Interactive Notes — Scientific Notation', 'Learn'),
    (r'notes-slope-intercept', 'Interactive Notes — Slope-Intercept', 'Learn'), (r'notes-slope$', 'Interactive Notes — Slope', 'Learn'), (r'notes-tables-systems', 'Interactive Notes — Tables & Systems', 'Learn'),
    (r'pretest-exponents', 'Pre-Test — Exponent Rules', 'Check'), (r'pretest-sci-notation', 'Pre-Test — Scientific Notation', 'Check'),
    (r'pretest', 'Pre-Test', 'Check'), (r'eog-v2', 'EOG Practice — Version 2', 'Check'), (r'eog$', 'EOG Practice', 'Check'),
    (r'skill-builders-unit\d$', 'Skill Builders — Mini-Lessons + Videos', 'Extra help'), (r'skill-builders-unit\d-practice', 'Skill Builders — Practice', 'Extra help'),
]
GAME_TITLES = {'equation_master': 'Equation Master', 'neon-integer-assault': 'Neon Integer Assault', 'zero-pair-run': 'Tiles for Miles', 'root-rocket': 'Root Rocket',
               'nitro-numbers': 'Nitro Numbers', 'integer-knockout': 'Integer Knockout', 'laser-vault': 'Laser Vault', 'museum-of-angles': 'Museum of Angles',
               'drone_shortcut': 'Drone Shortcut', 'transformation-quest': 'Transformation Quest'}
# scripts that are the site's own plumbing and must NOT go into a pack (menu, ownership line, ticker, settings, site config)
DROP = {'site-bar.js', 'side-nav.js', 'brand.js', 'copyright.js', 'ticker.js', 'site-settings.js', 'digit-helper.js', 'site-config.js', 'search-index.js', 'tracker-config.js', 'benchmark-config.js', 'fluency-config.js'}
SEARCH_DIRS = [ROOT, G8, G8 / 'practice', G8 / 'skills', G8 / 'eog', G8 / 'twins', G8 / 'homework', G8 / 'screener']

def read(p): return Path(p).read_text(encoding='utf8')

def resolve(name, frm=G8):
    """find a script/style by its path as written in a page or script"""
    n = name.split('?')[0].split('#')[0]
    cands = [frm / n] + [d / Path(n).name for d in SEARCH_DIRS] + [d / n for d in SEARCH_DIRS]
    for c in cands:
        try:
            c = c.resolve()
            if c.is_file() and ROOT in c.parents: return c
        except Exception: pass
    return None

def safe(s): return s.replace('</script', '<\\/script').replace('</SCRIPT', '<\\/SCRIPT')

def scrub(s):
    s = s.replace("Mr. Allen's Math Class", 'Math Class').replace('Mr. Allen’s Math Class', 'Math Class')
    s = re.sub(r"Mr\.\s?Allen['’]s (8th Grade Math|NC Math 1|Math 1)", r'\1', s)
    s = re.sub(r"Mr\.\s?Allen['’]s", "your teacher's", s)
    s = re.sub(r"Mr\.\s?Allen", 'your teacher', s)
    s = re.sub(r"([.!?]\s+|['\"(]|^|\n\s*)your teacher", lambda m: m.group(1) + 'Your teacher', s)
    s = s.replace('Zach Allen', 'the teacher').replace('Zach', 'the teacher')
    s = re.sub(r'https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec', '__BASE__', s)
    s = s.replace("'allen-8th'", "'__CODE__'")
    return s

IMG_RE = re.compile(r"""(?<![\w/])((?:\.\./|\./)?(?:grade8/|practice/|images/|skills/|eog/|fig/|anchor-charts/|homework/)?[\w./-]*?\.(?:png|jpg|jpeg|gif|webp|svg))(?=["'\s)])""")
def inline_images(s, frm):
    def rep(m):
        p = m.group(1)
        if p.startswith('data:') or p.startswith('http'): return p
        f = resolve(p, frm)
        if not f or f.suffix == '.svg' and f.stat().st_size > 400000: return p
        if f.stat().st_size > 900000: return p
        mime = {'.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml'}[f.suffix]
        return 'data:' + mime + ';base64,' + base64.b64encode(f.read_bytes()).decode()
    return IMG_RE.sub(rep, s)

JSNAME_RE = re.compile(r"""['"]((?:\.\./)?(?:grade8/|practice/|skills/|eog/|twins/)?[\w./-]+\.(?:js|css))(?:\?v=[\w.]+)?['"]""")
def closure(code_map, frm):
    """add every script/style a bundled script may load at run time"""
    changed = True
    while changed:
        changed = False
        for k, code in list(code_map.items()):
            for m in JSNAME_RE.finditer(code):
                name = Path(m.group(1)).name
                if name in code_map or name in DROP: continue
                f = resolve(m.group(1), frm)
                if f: code_map[name] = read(f); changed = True

BOOT = r"""
<script>
/* pack bootstrap: shared scripts and styles are bundled below; anything a script tries to load by name runs from the bundle */
window.__BUNDLE = {}; window.__CSS = {};
window.TRACKER_CONFIG = { ENDPOINT: '__BASE__', CLASS_CODE: '__CODE__' };
(function () {
  function base(u) { return String(u || '').split('?')[0].split('#')[0].split('/').pop(); }
  function runBundle(k, node) {
    var fake = { src: k, getAttribute: function () { return k; } }, d = Object.getOwnPropertyDescriptor(Document.prototype, 'currentScript');
    try { Object.defineProperty(document, 'currentScript', { get: function () { return fake; }, configurable: true }); } catch (e) {}
    try { __BUNDLE[k](); } catch (e) { console.error('bundle ' + k, e); }
    try { delete document.currentScript; } catch (e) {}
    setTimeout(function () { try { node.onload && node.onload(); } catch (e) {} node.dispatchEvent(new Event('load')); }, 0);
  }
  function hook(node) {
    if (!node || node.nodeType !== 1) return node;
    if (node.tagName === 'SCRIPT' && node.src) { var k = base(node.src); if (__BUNDLE[k]) { runBundle(k, node); return null; } if (node.src.indexOf(TRACKER_CONFIG.ENDPOINT) === 0 || /^https?:/.test(node.src)) return node; console.warn('pack: missing script ' + k); return null; }
    if (node.tagName === 'LINK' && /stylesheet/.test(node.rel || '')) { var c = base(node.href); if (__CSS[c]) { var s = document.createElement('style'); s.textContent = __CSS[c]; return s; } if (/^https?:/.test(node.href)) return node; return document.createElement('style'); }
    return node;
  }
  ['appendChild', 'insertBefore', 'append', 'prepend'].forEach(function (fn) {
    var orig = Node.prototype[fn] || Element.prototype[fn]; if (!orig) return;
    var proto = Node.prototype[fn] ? Node.prototype : Element.prototype;
    proto[fn] = function (node) { var n = hook(node); if (n === null) return node; var a = [].slice.call(arguments); a[0] = n; return orig.apply(this, a); };
  });
  /* Send my work / Arcade log / Save my work → the script's own google.script.run (no endpoint, no CORS) */
  function viaScript(body) {
    return new Promise(function (res, rej) {
      if (!(window.google && google.script && google.script.run)) return rej(new Error('no script bridge'));
      google.script.run.withSuccessHandler(function (txt) { var j = {}; try { j = JSON.parse(txt); } catch (e) {} res({ ok: true, status: 200, json: function () { return Promise.resolve(j); }, text: function () { return Promise.resolve(txt); } }); })
        .withFailureHandler(function (e) { rej(e); }).postFromPage(String(body == null ? '' : body));
    });
  }
  var F = window.fetch, B = navigator.sendBeacon;
  window.fetch = function (u, o) { if (String(u).indexOf(TRACKER_CONFIG.ENDPOINT) === 0 && o && o.method === 'POST' && window.google && google.script) return viaScript(o.body); return F.apply(this, arguments); };
  navigator.sendBeacon = function (u, data) { if (String(u).indexOf(TRACKER_CONFIG.ENDPOINT) === 0 && window.google && google.script) { var b = data; if (data && data.text) data.text().then(viaScript); else viaScript(b); return true; } return B ? B.apply(navigator, arguments) : false; };
})();
</script>
"""

def build_page(name, unit, pack_names, kind):
    src = G8 / (name + '.html')
    html = read(src)
    if '<head>' not in html: html = html.replace('<html lang="en">', '<html lang="en"><head>', 1)
    # 1. static scripts and styles
    code_map, css_map, static_js = {}, {}, []
    def take_script(m):
        s = m.group(1); n = Path(s.split('?')[0]).name
        if n in DROP: return ''
        f = resolve(s)
        if not f: print('   ! missing script', s); return ''
        static_js.append((n, read(f))); return '<!--js:' + n + '-->'
    html = re.sub(r'<script[^>]*\ssrc="([^"]+)"[^>]*>\s*</script>', take_script, html)
    def take_css(m):
        h = m.group(1); n = Path(h.split('?')[0]).name
        if n == 'fonts.css': return ''
        f = resolve(h)
        if not f: print('   ! missing css', h); return ''
        return '<style>/* ' + n + ' */\n' + inline_images(read(f), f.parent) + '</style>'
    html = re.sub(r'<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>', take_css, html)
    html = re.sub(r'<link[^>]*href="([^"]+\.css[^"]*)"[^>]*rel="stylesheet"[^>]*>', take_css, html)
    # 2. run-time loads (closure) → bundle; brand.css is what brand.js would have added
    for n, c in static_js: code_map[n] = c
    closure(code_map, G8)
    dyn = {k: v for k, v in code_map.items() if k not in dict(static_js)}
    css_map['brand.css'] = read(ROOT / 'brand.css').replace("@import url('fonts/fonts.css');", '')
    for cn in ['site.css', 'practice.css', 'eog-unit.css', 'sb.css', 'u6-match.css', 'unit-bg.css']:
        f = resolve(cn)
        if f: css_map[cn] = inline_images(read(f), f.parent)
    # 3. assemble: fonts + bootstrap + bundle, then the page's own tags in place
    bundle = '<script>\n' + '\n'.join('__CSS[' + json.dumps(k) + '] = ' + safe(json.dumps(v)) + ';' for k, v in css_map.items()) + '\n' + \
        '\n'.join('__BUNDLE[' + json.dumps(k) + '] = function () {\n' + safe(v) + '\n};' for k, v in dyn.items()) + '\n</script>\n'
    brand = '<style>/* brand.css */\n' + css_map['brand.css'] + '</style>\n' if 'brand.js' in read(src) else ''
    head = '<base target="_top">\n<link rel="stylesheet" href="' + GF + '">\n' + BOOT + bundle + brand
    hi = html.find('<head>'); hi = (hi + 6) if hi >= 0 else (html.find('<head') and html.index('>', html.find('<head')) + 1)
    html = html[:hi] + '\n' + head + html[hi:]
    for n, c in static_js: html = html.replace('<!--js:' + n + '-->', '<script>/* ' + n + ' */\n' + safe(c) + '\n</script>', 1)
    # 4. links: pack pages → ?p=, PDFs → gone, everything else → the hub
    def link(m):
        before, href, after = m.group(1), m.group(2), m.group(3)
        if href.startswith('#') or href.startswith('mailto:') or href.startswith('javascript:'): return m.group(0)
        if re.match(r'https?:', href): return m.group(0)
        base = href.split('?')[0].split('#')[0]; nm = Path(base).stem
        if base.endswith('.pdf'): return '<a' + before + 'href="#" data-pdf="1" hidden' + after + '>'
        if nm in pack_names: return '<a' + before + 'href="__BASE__?p=' + nm + '"' + after + '>'
        return '<a' + before + 'href="__BASE__"' + after + '>'
    html = re.sub(r'<a([^>]*?)href="([^"]*)"([^>]*)>', link, html)
    html = re.sub(r'<a[^>]*data-pdf="1"[^>]*>.*?</a>', '', html, flags=re.S)
    html = re.sub(r'"key":\s*"[^"]*\.pdf"', '"key": ""', html); html = re.sub(r'"pdf":\s*"[^"]*\.pdf"', '"pdf": ""', html)
    html = re.sub(r'<nav class="sb-local"[^>]*>.*?</nav>', '', html, flags=re.S)
    html = inline_images(html, G8)
    html = scrub(html)
    # a small pack header so students can get back to the unit menu
    bar = '<div id="pack-bar" style="font:600 13px Inter,system-ui,sans-serif;background:#1E2D4F;color:#fff;padding:8px 14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><a href="__BASE__" style="color:#FFC107;text-decoration:none">← ' + unit['title'].split(' — ')[0] + ' menu</a><span style="opacity:.75">' + unit['title'].split(' — ')[1] + '</span></div>'
    html = html.replace('<body>', '<body>' + bar, 1) if '<body>' in html else re.sub(r'<body([^>]*)>', lambda m: '<body' + m.group(1) + '>' + bar, html, count=1)
    return html

CODE_GS_EXTRA = r"""

/* ════════ PACK: the pages live inside this script (Dec 2026) ════════
   ?p=<page> serves one page; no ?p= serves the unit menu. Pages post results with google.script.run.postFromPage. */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.leaders) return leadersOut_(p);
  var name = String(p.p || 'index').replace(/[^A-Za-z0-9_-]/g, '');
  var t; try { t = HtmlService.createHtmlOutputFromFile(name).getContent(); } catch (err) { t = HtmlService.createHtmlOutputFromFile('index').getContent(); }
  t = t.split('__BASE__').join(ScriptApp.getService().getUrl()).split('__CODE__').join(CLASS_CODE);
  return HtmlService.createHtmlOutput(t).setTitle(PACK_TITLE).addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function postFromPage(body) {
  var out = handle_({ postData: { contents: String(body || '') } });
  return out.getContent();
}
"""

def build_code_gs(unit):
    s = read(ROOT / '_build/student_work/teacher-kit/MathClassTracker.gs')
    s = s.replace("var CLASS_CODE = 'math7-class';   // ← change this; it must match CLASS_CODE in tracker-config.js", "var CLASS_CODE = 'my-class';      // any word you like; the pages use it automatically\nvar PACK_TITLE = " + json.dumps(unit['title']) + ";")
    s = s.replace("var HEAD_BG    = '#3E2414', HEAD_FG = '#FFFFFF';", "var HEAD_BG    = '#1E2D4F', HEAD_FG = '#FFFFFF';")
    # doPost → handle_ (shared with postFromPage); the old doGet is replaced
    s = s.replace('function doPost(e) {', 'function doPost(e) { return handle_(e); }\nfunction handle_(e) {', 1)
    s = re.sub(r"function doGet\(e\) \{.*?\n\}\n", '', s, count=1, flags=re.S)
    s = s.replace("'math7-class'", "'my-class'")
    s = scrub(s).replace('__CODE__', 'my-class')
    return s + CODE_GS_EXTRA

def hub(unit, pages, games):
    rows = {}
    for p in pages:
        t, g = next(((t, g) for rx, t, g in LABELS if re.search(rx, p)), (p, 'More'))
        rows.setdefault(g, []).append((p, t))
    html = ['<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><base target="_top"><title>' + unit['title'] + '</title>',
            '<link rel="stylesheet" href="' + GF + '">',
            '<style>body{margin:0;background:#F7F7F4;color:#1E2D4F;font-family:Inter,system-ui,sans-serif}.wrap{max-width:900px;margin:0 auto;padding:28px 18px 60px}h1{font-family:"Source Serif 4",Georgia,serif;font-size:2rem;margin:0 0 4px}p.sub{color:#5F687A;margin:0 0 22px}h2{font-size:1.05rem;letter-spacing:.04em;text-transform:uppercase;color:#8A6100;margin:26px 0 10px}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}a.card{display:block;background:#fff;border:1px solid #D9DEE8;border-radius:12px;padding:14px 16px;color:#1E2D4F;text-decoration:none;font-weight:600;box-shadow:0 1px 3px rgba(30,45,79,.06)}a.card:hover{border-color:#E0A800;background:#FFFBEB}a.card small{display:block;font-weight:500;color:#5F687A;margin-top:4px}.note{font-size:13px;color:#5F687A;margin-top:30px;border-top:1px solid #D9DEE8;padding-top:12px}</style></head><body><div class="wrap">',
            '<h1>' + unit['title'] + '</h1><p class="sub">Tap a card. Every problem has a Hint, three tries, and a note that names the mistake. Press <b>Send my work</b> when you finish.</p>']
    for g in ['Learn', 'Practice', 'Check', 'Extra help', 'More']:
        if g not in rows: continue
        html.append('<h2>' + g + '</h2><div class="grid">' + ''.join('<a class="card" href="__BASE__?p=' + p + '">' + t + '</a>' for p, t in rows[g]) + '</div>')
    if games:
        html.append('<h2>Games</h2><div class="grid">' + ''.join('<a class="card" href="__BASE__?p=' + g + '">' + GAME_TITLES.get(g, g) + '<small>scores go to your teacher</small></a>' for g in games) + '</div>')
    html.append('<p class="note">Your work is saved on this device. When you press Send, it goes to your teacher\'s private Google Sheet and nowhere else.</p></div></body></html>')
    return '\n'.join(html)

README = """HOW TO SET UP THIS UNIT (about 10 minutes, no coding)

What you get
  apps-script/   the interactive pages (notes, practice, pre-test, EOG practice, Skill Builders, games) + Code.gs
  pdf/           printable notes, practice, pre-test, answer keys, anchor chart, Targeted Practice sheets
  LISTING.txt    a description you can reuse

The pages run from YOUR OWN Google account. Student results (first-try right/wrong on every question, minutes
working, game scores) land in a Google Sheet that only you can open. No accounts for students, no outside server.

Set-up
 1. In Google Drive make a new, empty Google Sheet. Name it anything (for example "Unit 3 — results").
 2. In the Sheet: Extensions → Apps Script. Delete the sample code in Code.gs.
 3. Open apps-script/Code.gs from this folder in any text editor, copy ALL of it, paste it into Code.gs. Save (disk icon).
 4. For EACH .html file in apps-script/: in the Apps Script editor press + (next to "Files") → HTML → type the
    file's name WITHOUT .html (for example  unit3-notes ) → paste the whole file's contents over the sample → Save.
    Do all of them, including  index .
 5. In the editor pick the function  setup  in the toolbar dropdown and press Run. Approve the permission screens
    (it only touches this Sheet). The Sheet gets its tabs (Roster, Notes Practice, Pre-Tests, Responses, Arcade, …).
 6. Deploy → New deployment → type: Web app → Execute as: Me → Who has access: Anyone → Deploy.
    Copy the Web app URL. (If your district restricts "Anyone", choose "Anyone in <your school>" — students must
    then be signed in to their school Google account.)
 7. Paste that URL into Google Classroom as a link (or on your website). Students see the unit menu and go from there.
    To link ONE page, add  ?p=unit3-practice-1  (the page's file name) to the URL.

Optional
 • Roster tab: type each student's name as "First Last" and their period. Names on the pages are matched to this
   list so the Sheet stays tidy. Students type their name on each page (no login).
 • The "Reteach" and "By Standard" tabs fill in by themselves as results arrive.
 • To change anything later: edit the file in Apps Script, then Deploy → Manage deployments → pencil → Version: New
   version → Deploy. The URL stays the same.

Printables: everything in pdf/ prints as-is. Answer keys are separate files.

Questions or a problem? Reply on the product page.
"""

def listing(unit, pages, games, pdfs):
    return f"""{unit['title']} — Interactive Notes, Practice, Pre-Test, EOG Practice, Games + Printables (8th Grade Math, NC standards)

A complete unit that runs from your own Google account: students work one problem at a time, every problem has a
Hint, three tries, and a wrong answer gets a note that names the mistake. A step-by-step workspace walks them
through equations. Results (right/wrong on every question, minutes worked, game scores) go to a private Google
Sheet that only you can open, with reteach lists that fill in by themselves.

Interactive (link from Google Classroom): {', '.join(next((t for rx, t, g in LABELS if re.search(rx, p)), p) for p in pages)}.
Games: {', '.join(GAME_TITLES.get(g, g) for g in games) or 'none for this unit'}.
Printables ({len(pdfs)} PDFs): notes (blank + key), practice (blank + key), pre-test (+ key), Targeted Practice sheets, anchor chart.

Set-up takes about 10 minutes (paste into a Google Sheet's script, deploy, share the link). No student accounts, no
outside server, no ads. Works on Chromebooks, laptops and phones.

Made with AI assistance (the problems, feedback notes and games were written and checked with an AI tool).
"""

def build_unit(n):
    unit = UNITS[n]; out = OUT / f'Unit{n}'
    if out.exists(): shutil.rmtree(out)
    (out / 'apps-script').mkdir(parents=True); (out / 'pdf').mkdir()
    pages = [p for p in unit['pages'] if (G8 / (p + '.html')).exists()]
    games = [g for g in unit['games'] if (G8 / (g + '.html')).exists()]
    names = set(pages + games)
    for p in pages + games:
        print(' ', p); (out / 'apps-script' / (p + '.html')).write_text(build_page(p, unit, names, 'game' if p in games else 'page'), encoding='utf8')
    (out / 'apps-script' / 'index.html').write_text(hub(unit, pages, games), encoding='utf8')
    (out / 'apps-script' / 'Code.gs').write_text(build_code_gs(unit), encoding='utf8')
    pdfs = []
    for pat in unit['pdf']:
        for f in sorted(G8.glob(pat + ('.pdf' if not pat.endswith('*') else ''))) + sorted(G8.glob(pat)):
            if f.suffix == '.pdf' and f not in pdfs and 'AnswerKey' not in f.name or (f.suffix == '.pdf' and f not in pdfs): pdfs.append(f)
    pdfs = sorted({f for f in pdfs if not re.search(r'Unit\d_\d', f.name)}, key=lambda f: f.name)   # Unit3_4 (two units) stays out of a one-unit pack
    for f in pdfs: shutil.copy(f, out / 'pdf' / f.name)
    (out / 'README.txt').write_text(README, encoding='utf8')
    (out / 'LISTING.txt').write_text(listing(unit, pages, games, pdfs), encoding='utf8')
    z = OUT / f'Unit{n}.zip'
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for f in sorted(out.rglob('*')):
            if f.is_file(): zf.write(f, f.relative_to(OUT))
    sizes = sorted(((f.stat().st_size // 1024, f.name) for f in (out / 'apps-script').glob('*.html')), reverse=True)
    print(f'Unit {n}: {len(pages)} pages, {len(games)} games, {len(pdfs)} PDFs → {z} ({z.stat().st_size // 1024} KB); largest page {sizes[0][1]} {sizes[0][0]} KB')

if __name__ == '__main__':
    arg = sys.argv[1] if len(sys.argv) > 1 else '3'
    for n in (UNITS if arg == 'all' else [int(arg)]): build_unit(n)
