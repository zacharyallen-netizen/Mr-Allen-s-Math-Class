#!/usr/bin/env python3
"""Squeaky Cheeks: Cartoon + First-Person Pooter for the Arcade (Dec 31, 2026).
Copies the finished cartoon games into grade8/squeaky/ and fits them to this site:
Arcade back link, play logging (arcade-send.js), side menu, this site's fonts folder, own saved progress.
Usage:  python3 _build/squeaky_cartoon.py PATH/TO/squeakycheeks      (the games' own private repo; edit the games there)
Never edit grade8/squeaky/*.html by hand: rerun this."""
import sys, os, shutil
SRC = sys.argv[1]; ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); OUT = os.path.join(ROOT, 'grade8/squeaky')
V = '20261231a'
os.makedirs(OUT, exist_ok=True)
SCRIPTS = ['squeaky-sound.js', 'squeaky-flight.js', 'toon.js', 'toon-sounds.js', 'toon-rooms.js', 'toon-food.js', 'toon-pooter.js', 'toon-gl.js', 'cartoon.css']
for f in SCRIPTS: shutil.copy(os.path.join(SRC, f), os.path.join(OUT, f))
PAGES = [('classic-cartoon.html', 'classic-cartoon.html', 'Squeaky Cheeks: Cartoon', 'squeaky-cheeks', 'people cleared'),
         ('first-person-pooter.html', 'first-person-pooter.html', 'First-Person Pooter', 'squeaky-mansion', 'guests cleared')]
for src, out, name, key, word in PAGES:
    s = open(os.path.join(SRC, src), encoding='utf-8').read()
    def rep(a, b, n=1):
        global s
        assert s.count(a) == n, (src, a[:90], s.count(a)); s = s.replace(a, b)
    rep('href="fonts/fonts.css"', 'href="../../fonts/fonts.css"')
    rep('<a class="back" href="index.html">← Both games</a>', '<a class="back" href="../arcade.html">← The Arcade</a>')
    rep('<body>', '<body>\n<script src="../../tracker-config.js"></script>\n<script src="../../arcade-send.js" data-game="%s" data-unit="F"></script>\n<script src="../../site-bar.js"></script>' % name)
    rep("'%s-site'" % key, "'%s-toon'" % key, 2)
    rep('  if(ok)right();else wrong();', '  try{if(window.ArcadeSend)ArcadeSend.answer(ok)}catch(e){}\n  if(ok)right();else wrong();')
    i = s.index('const tot=G.right+G.wrong;') + len('const tot=G.right+G.wrong;')
    s = s[:i] + "\n  try{if(window.ArcadeSend)ArcadeSend.round({level:'Room '+n+': '+G.T.name,score:save.earned||save.beans,details:G.right+'/'+tot+' problems right, '+G.out+' %s, '+G.toots+' toots'})}catch(e){}" % word + s[i:]
    a = s.index('<footer style='); s = s[:a] + s[s.index('</footer>', a) + 10:]            # copyright.js writes the notice here
    for f in SCRIPTS: s = s.replace('"%s"' % f, '"%s?v=%s"' % (f, V))
    open(os.path.join(OUT, out), 'w', encoding='utf-8').write(s)
print('built', sorted(os.listdir(OUT)))
