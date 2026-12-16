#!/usr/bin/env python3
"""TpT catalog + setup guide: one PDF with a write-up (ready to paste into a listing) and buyer directions for every pack
built by build.py. Reads the built packs in /home/claude/tpt-dist and the unit pages' learning targets.
  python3 _build/tpt/catalog.py  → /home/claude/tpt-dist/TpT_Catalog_and_Setup_Guide.pdf  (needs Chrome + Playwright)"""
import html, json, re, subprocess, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from build import UNITS, GAMES, LABELS, OUT, G8, ROOT

def esc(t): return html.escape(str(t))
def para(t): return re.sub(r'(?<!\n)\n(?!\n)', ' ', t.strip())   # LISTING.txt is hard-wrapped; join lines inside a paragraph
def label(p): return next((t for rx, t, g in LABELS if re.search(rx, p)), p)
def goals(n):
    s = (G8 / f'unit{n}.html').read_text(encoding='utf8')
    t = re.findall(r'<ul class="ug-t">(.*?)</ul>', s, flags=re.S); st = re.findall(r'<ul class="ug-s">(.*?)</ul>', s, flags=re.S)
    targets = re.findall(r'<li>(.*?)</li>', t[0], flags=re.S) if t else []
    stds = re.findall(r'<b>(.*?)</b><span>(.*?)</span>', st[0], flags=re.S) if st else []
    return [re.sub(r'<[^>]+>', '', x).strip() for x in targets], [(a.strip(), re.sub(r'<[^>]+>', '', b).strip()) for a, b in stds]

PRICE = {'unit': '$15–18', 'game': '$4', 'arcade': '$25 (20 games)', 'bundle': '$85–95 (all nine units)'}
TAGS = 'Grade 8 · Math · NC Math standards · Google Apps · Google Classroom · Games · Printables · Interactive'

def unit_steps(n): return [x.replace('Unit 3', f'Unit {n}').replace('unit3-notes', UNITS[n]['pages'][0]).replace('unit3-practice-1', [p for p in UNITS[n]['pages'] if 'practice' in p][0]) for x in UNIT_STEPS]
UNIT_STEPS = [
 'In Google Drive make a new, empty Google Sheet. Name it anything (for example "Unit 3 — results").',
 'In the Sheet: <b>Extensions → Apps Script</b>. Delete the sample code in <code>Code.gs</code>.',
 'Open <code>apps-script/Code.gs</code> from the download in any text editor, copy ALL of it, paste it into Code.gs. Save.',
 'For EACH <code>.html</code> file in <code>apps-script/</code>: press <b>+</b> (next to "Files") → <b>HTML</b> → type the file\'s name WITHOUT .html (for example <code>unit3-notes</code>) → paste the whole file over the sample → Save. Do all of them, including <code>index</code>.',
 'Pick the function <b>setup</b> in the toolbar dropdown and press <b>Run</b>. Approve the permission screens (it only touches this Sheet). The Sheet gets its tabs.',
 '<b>Deploy → New deployment</b> → type: <b>Web app</b> → Execute as: <b>Me</b> → Who has access: <b>Anyone</b> → Deploy. Copy the Web app URL. (District restricts "Anyone"? Choose "Anyone in &lt;your school&gt;"; students then sign in with school accounts.)',
 'Paste that URL into Google Classroom. Students see the unit menu. To link ONE page, add <code>?p=unit3-practice-1</code> (the page\'s file name) to the URL.',
]
GAME_STEPS = [
 'In Google Drive make a new, empty Google Sheet (for example "Math games — results").',
 'In the Sheet: <b>Extensions → Apps Script</b>. Delete the sample code in <code>Code.gs</code>.',
 'Open <code>apps-script/Code.gs</code> from the download, copy ALL of it, paste it into Code.gs. Save.',
 'Press <b>+</b> (next to "Files") → <b>HTML</b> → type the game\'s file name WITHOUT .html → paste the whole file over the sample → Save.',
 'Pick the function <b>setup</b> in the toolbar dropdown and press <b>Run</b>. Approve the permission screens.',
 '<b>Deploy → New deployment</b> → Web app → Execute as: Me → Who has access: Anyone → Deploy. Copy the URL.',
 'Paste the URL into Google Classroom. Results appear on the Sheet\'s Arcade tab ("Arcade by Student", "Arcade by Game").',
]
def steps(lst): return '<ol class="steps">' + ''.join('<li>' + s + '</li>' for s in lst) + '</ol>'

CSS = """
@page { size: letter; margin: 0.7in 0.7in 0.8in 0.7in; }
body { font-family: Inter, system-ui, sans-serif; color: #1E2D4F; font-size: 10.5pt; line-height: 1.45; }
h1, h2, h3 { font-family: "Source Serif 4", Georgia, serif; margin: 0; }
h1 { font-size: 26pt; } h2 { font-size: 17pt; margin-top: 2pt; } h3 { font-size: 12pt; margin: 12pt 0 4pt; color: #8A6100; text-transform: uppercase; letter-spacing: .04em; font-family: Inter, sans-serif; font-weight: 700; font-size: 9.5pt; }
.cover { text-align: left; padding-top: 1.6in; } .cover p { font-size: 12pt; color: #46506A; }
.item { page-break-before: always; }
.kicker { font: 700 9pt Inter, sans-serif; color: #8A6100; letter-spacing: .06em; text-transform: uppercase; }
.meta { display: flex; gap: 14pt; flex-wrap: wrap; margin: 6pt 0 10pt; font-size: 9.5pt; color: #46506A; }
.meta span b { color: #1E2D4F; }
.box { border: 1px solid #D9DEE8; border-radius: 8pt; padding: 9pt 12pt; margin: 6pt 0; background: #FAFAF7; }
.paste { border-left: 4px solid #FFC107; background: #FFFBEB; padding: 8pt 12pt; margin: 6pt 0; white-space: pre-wrap; font-size: 10pt; }
ul, ol { margin: 4pt 0 4pt 18pt; padding: 0; } li { margin: 2pt 0; }
ol.steps li { margin: 4pt 0; }
code { font-family: "JetBrains Mono", monospace; font-size: 9pt; background: #EEF0F4; padding: 0 3pt; border-radius: 3pt; }
table { border-collapse: collapse; width: 100%; font-size: 9.5pt; margin: 6pt 0; } th, td { border: 1px solid #D9DEE8; padding: 4pt 6pt; text-align: left; vertical-align: top; } th { background: #F1F3F7; }
.two { display: grid; grid-template-columns: 1fr 1fr; gap: 12pt; }
.small { font-size: 9pt; color: #46506A; }
.toc li { margin: 1pt 0; }
"""

def tp_line(aps):
    k = len(list(aps.glob('tp-*.html')))
    return f'<li>Targeted Practice: {k} interactive sets, one page each, checked as students work <span class="small">(tp-…)</span></li>' if k else ''

def unit_item(n):
    u = UNITS[n]; d = OUT / f'Unit{n}'; aps = d / 'apps-script'
    pages = [p for p in u['pages'] if (aps / (p + '.html')).exists()]; games = [g for g in u['games'] if (aps / (g + '.html')).exists()]
    pdfs = sorted(f.name for f in (d / 'pdf').glob('*.pdf')); targets, stds = goals(n)
    listing = (d / 'LISTING.txt').read_text(encoding='utf8').strip()
    zip_mb = (OUT / f'Unit{n}.zip').stat().st_size / 1048576
    h = [f'<section class="item"><div class="kicker">Unit pack {n} of 9</div><h2>{esc(u["title"])}</h2>',
         f'<div class="meta"><span><b>File:</b> Unit{n}.zip ({zip_mb:.0f} MB)</span><span><b>Suggested price:</b> {PRICE["unit"]}</span><span><b>Set-up:</b> ~10 min, no coding</span><span><b>Standards:</b> {esc(", ".join("NC." + a for a, _ in stds))}</span></div>']
    h.append('<h3>Listing title + description (copy and paste)</h3><div class="paste">' + esc(para(listing)) + '</div>')
    h.append('<div class="two"><div><h3>What the buyer gets — interactive</h3><ul>' + ''.join(f'<li>{esc(label(p))} <span class="small">({p})</span></li>' for p in pages) +
             (''.join(f'<li>Game: {esc(GAMES[g][0])} <span class="small">({g})</span></li>' for g in games) or '') + tp_line(aps) + '<li>Menu page (<code>index</code>) linking everything</li><li>Code.gs — the Sheet script (results, reteach lists, High Scores)</li></ul></div>')
    h.append('<div><h3>What the buyer gets — printables (' + str(len(pdfs)) + ' PDFs)</h3><ul class="small">' + ''.join(f'<li>{esc(f)}</li>' for f in pdfs) + '</ul></div></div>')
    if targets: h.append('<h3>Learning targets (for the listing or preview)</h3><ul>' + ''.join(f'<li>{esc(t)}</li>' for t in targets) + '</ul>')
    if stds: h.append('<div class="box small">' + ' · '.join(f'<b>NC.{esc(a)}</b> {esc(b)}' for a, b in stds) + '</div>')
    h.append('<h3>Buyer directions (also in the pack as README.txt)</h3>' + steps(unit_steps(n)))
    h.append('<p class="small"><b>Tags:</b> ' + esc(TAGS) + f'. <b>Grade:</b> 8th. <b>Resource type:</b> Google Apps, Activities, Games, Printables, Assessment.</p></section>')
    return '\n'.join(h)

def game_item(g, i, total):
    title, unit_label, blurb = GAMES[g]; d = OUT / ('Game_' + g)
    listing = (d / 'LISTING.txt').read_text(encoding='utf8').strip(); kb = (OUT / ('Game_' + g + '.zip')).stat().st_size // 1024
    h = [f'<section class="item"><div class="kicker">Game {i} of {total}</div><h2>{esc(title)}</h2>',
         f'<div class="meta"><span><b>File:</b> Game_{g}.zip ({kb} KB)</span><span><b>Suggested price:</b> {PRICE["game"]}</span><span><b>Set-up:</b> ~5 min</span><span><b>Topic:</b> {esc(unit_label)}</span></div>',
         '<h3>Listing title + description (copy and paste)</h3><div class="paste">' + esc(para(listing)) + '</div>',
         '<h3>What the buyer gets</h3><ul><li>' + esc(title) + ' — one self-contained page (<code>' + g + '.html</code>): ' + esc(blurb) + '</li><li>Code.gs — the Sheet script (Arcade tab, by student, by game)</li><li>README.txt with the steps below</li></ul>',
         '<h3>Buyer directions (also in the pack as README.txt)</h3>' + steps(GAME_STEPS),
         '<p class="small">More than one game in the same Sheet: paste each game\'s .html into the SAME script, then open <code>&lt;web app URL&gt;?p=&lt;game file name&gt;</code> for each. <b>Tags:</b> ' + esc(TAGS) + '.</p></section>']
    return '\n'.join(h)

def arcade_item():
    d = OUT / 'Arcade_All_Games'; games = [g for g in GAMES if (d / 'apps-script' / (g + '.html')).exists()]
    listing = (d / 'LISTING.txt').read_text(encoding='utf8').strip(); kb = (OUT / 'Arcade_All_Games.zip').stat().st_size // 1024
    return (f'<section class="item"><div class="kicker">Bundle</div><h2>Math Arcade — all {len(games)} games</h2>'
            f'<div class="meta"><span><b>File:</b> Arcade_All_Games.zip ({kb} KB)</span><span><b>Suggested price:</b> {PRICE["arcade"]}</span><span><b>Set-up:</b> ~10 min</span></div>'
            '<h3>Listing title + description (copy and paste)</h3><div class="paste">' + esc(para(listing)) + '</div>'
            '<h3>What the buyer gets</h3><ul>' + ''.join(f'<li>{esc(GAMES[g][0])} — {esc(GAMES[g][1])}</li>' for g in games) + '<li>Menu page (<code>index</code>) + Code.gs</li></ul>'
            '<h3>Buyer directions</h3>' + steps(GAME_STEPS[:3] + ['For EACH .html file: press <b>+</b> → HTML → the file\'s name without .html → paste → Save. Include <code>index</code> (the Arcade menu).'] + GAME_STEPS[4:6] + ['Paste the URL into Google Classroom. Students pick a game from the menu; every result lands in the one Sheet.']) + '</section>')

def front():
    units = [(n, UNITS[n]['title']) for n in UNITS]; games = [g for g in GAMES if (OUT / ('Game_' + g)).exists()]
    return f"""
<section class="cover"><div class="kicker">Teachers Pay Teachers</div><h1>Catalog &amp; Setup Guide</h1>
<p>8th Grade Math — 9 unit packs, 20 games, 1 arcade bundle.<br>A paste-ready write-up and buyer directions for every item.</p>
<p class="small">Prepared December 16, 2026. Files are in the tpt-dist folder (Unit1.zip … Unit9.zip, Game_*.zip, Arcade_All_Games.zip).</p></section>

<section class="item"><h2>Before you list anything</h2>
<ol class="steps">
<li><b>District policy.</b> Ask HR or your principal, in writing, whether you may sell materials made for your classes. Some districts claim them; some allow it; a few want a split. Do this before the first listing.</li>
<li><b>Try one pack yourself.</b> Paste Unit 3 (or any game) into a test Sheet exactly as the README says, open the link on a Chromebook, send a result, and look at the Sheet. Fix anything odd before listing.</li>
<li><b>AI disclosure.</b> TpT asks sellers to say when AI tools helped make a resource. Every listing text below ends with that sentence. Keep it.</li>
<li><b>Nothing student-specific.</b> The packs contain no names, rosters or results. Keep it that way: never add a screenshot of a real Sheet with real names.</li>
<li><b>What a buyer must have:</b> a Google account (any), Google Sheets, and Google Classroom or any place to post a link. Chromebooks, laptops and phones all work. No student accounts.</li>
</ol>
<h3>How to create a listing (TpT)</h3>
<ol class="steps">
<li>My Store → <b>Add a new product</b>.</li>
<li>Title and description: copy the "Listing title + description" box for that item.</li>
<li>Upload the item's .zip as the product file. If a large unit zip is refused for size, split it into two zips (apps-script + pdf) and upload both.</li>
<li>Preview: take 3–5 screenshots of the pages (the menu page, one problem with a hint showing, the Sheet's Reteach tab with made-up names, a game). Add the first page of a PDF for the printables.</li>
<li>Grade 8 · Math · Resource type: Google Apps, Activities, Games, Printables. Add the standards from the item page (TpT lists Common Core; use the matching code when there is one, and put the NC code in the description).</li>
<li>Price: see each item. Bundles are priced below the sum of their parts.</li>
</ol>
<h3>Suggested prices</h3>
<table><tr><th>Item</th><th>Price</th><th>Why</th></tr>
<tr><td>Single game</td><td>{PRICE['game']}</td><td>Comparable interactive activities on TpT sell for $3–5; the Sheet reporting is a step up.</td></tr>
<tr><td>Arcade bundle (20 games)</td><td>{PRICE['arcade']}</td><td>About 30% below 20 × $4.</td></tr>
<tr><td>Unit pack</td><td>{PRICE['unit']}</td><td>Interactive notes + practice + pre-test + EOG sets + games + 11–28 printables with keys.</td></tr>
<tr><td>All nine units</td><td>{PRICE['bundle']}</td><td>Offer it once the unit packs have a few reviews.</td></tr></table>
<h3>Contents</h3><div class="two"><div><b>Unit packs</b><ul class="toc">{''.join(f'<li>{esc(t)}</li>' for n, t in units)}</ul></div>
<div><b>Games</b><ul class="toc">{''.join(f'<li>{esc(GAMES[g][0])} — {esc(GAMES[g][1])}</li>' for g in games)}<li>Math Arcade bundle</li></ul></div></div>
<h3>What every interactive page does</h3>
<ul><li>One problem at a time, a Hint on every problem, three tries, and a wrong answer gets a note that names the mistake.</li>
<li>Answers are a number or a tap (no typing words); a step-by-step workspace for equations; 🔊 Read-aloud; Save my work (per device).</li>
<li><b>Send my work</b> posts first-try right/wrong on every question, minutes worked and (for games) scores to the buyer's own Google Sheet. The Sheet makes Reteach / By Standard / By Student tabs by itself.</li>
<li>Printables are the same problems on paper, with separate answer keys.</li></ul>
<h3>Support answers you will be asked</h3>
<table><tr><th>Question</th><th>Answer</th></tr>
<tr><td>"The page says Script function not found: doGet"</td><td>Code.gs was not saved, or the deployment was made before pasting. Save, then Deploy → Manage deployments → pencil → New version.</td></tr>
<tr><td>"Students see 'You need permission'"</td><td>The deployment's "Who has access" is not Anyone. Edit the deployment and set it to Anyone (or Anyone in the school domain, with students signed in).</td></tr>
<tr><td>"Nothing shows up in the Sheet"</td><td>Run <b>setup</b> once (creates the tabs), and check the student pressed Send my work. Games send when a round ends.</td></tr>
<tr><td>"Can I edit the problems?"</td><td>Yes — the pages are plain HTML in the Apps Script editor; after editing, deploy a New version. (Keep answers and choices matched.)</td></tr>
<tr><td>"Does it work offline / without Classroom?"</td><td>No offline; any link works (email, LMS, QR code). The PDFs work anywhere.</td></tr></table>
</section>"""

def main():
    games = [g for g in GAMES if (OUT / ('Game_' + g)).exists()]
    body = front() + ''.join(unit_item(n) for n in UNITS if (OUT / f'Unit{n}').exists()) + ''.join(game_item(g, i + 1, len(games)) for i, g in enumerate(games)) + arcade_item()
    fonts = (ROOT / 'fonts' / 'fonts.css').read_text(encoding='utf8').replace('url("', 'url("' + (ROOT / 'fonts').as_uri() + '/').replace("url('", "url('" + (ROOT / 'fonts').as_uri() + '/')
    page = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>TpT Catalog & Setup Guide</title><style>' + fonts + CSS + '</style></head><body>' + body + '</body></html>'
    src = OUT / 'catalog.html'; src.write_text(page, encoding='utf8')
    js = f"""const {{chromium}}=require('/opt/npm-tools/node_modules/playwright');(async()=>{{const b=await chromium.launch({{executablePath:'/usr/bin/google-chrome'}});const p=await b.newPage();await p.goto({json.dumps(src.as_uri())},{{waitUntil:'load'}});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
await p.pdf({{path:{json.dumps(str(OUT / 'TpT_Catalog_and_Setup_Guide.pdf'))},format:'Letter',printBackground:true,displayHeaderFooter:true,headerTemplate:'<div></div>',footerTemplate:'<div style="font-family:Inter,sans-serif;font-size:8px;color:#5F687A;width:100%;text-align:center;">TpT Catalog &amp; Setup Guide · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',margin:{{top:'0.7in',bottom:'0.8in',left:'0.7in',right:'0.7in'}}}});await b.close();}})();"""
    (OUT / 'catalog_pdf.js').write_text(js); subprocess.run(['node', str(OUT / 'catalog_pdf.js')], check=True)
    print('wrote', OUT / 'TpT_Catalog_and_Setup_Guide.pdf')

if __name__ == '__main__': main()
