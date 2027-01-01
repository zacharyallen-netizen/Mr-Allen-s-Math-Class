"""Welcome Back Bonus Review (Jan 2027): 21 new problems on the 7 Winter Break Review skills, for students who already finished that review.
Writes grade8/welcome-back-bonus.html (a practice-engine page: one problem at a time, Hint, named mistakes, 3 tries, step by step, Send my work)
and its three to-scale pictures (grade8/practice/fig/WK_G*.png). Every answer is checked below.
The first page, grade8/welcome-back-review.html + welcome-back.js, is written by hand; test both with  node _build/welcome_back/test.js
    python3 _build/welcome_back/make.py
"""
import json, pathlib, sys
from fractions import Fraction as F
ROOT = pathlib.Path(__file__).resolve().parents[2]; G8 = ROOT / 'grade8'
sys.path.insert(0, str(ROOT / '_build' / 'winter_review')); sys.dont_write_bytecode = True
import figs
V = '20261213a'
figs.parallel('WK_G1.png', 70, {('top', 'UR'): ('70°  ', figs.GOLD), ('bot', 'UR'): ('(4x + 10)°', figs.RED)})
figs.triangle('WK_G2.png', 40, 60, ('40°', 'x°', '(x + 20)°'), (figs.GOLD, figs.RED, figs.BLUE), place={'top': dict(dx=-0.4, dy=-1.3, ha='center', va='top')})
figs.triangle('WK_G3.png', 65, 60, ('65°', '', '(x + 30)°'), (figs.GOLD, figs.NAVY, figs.BLUE), ext=('(4x + 20)°', figs.RED), place={'top': dict(dx=0.15, dy=-2.95, ha='center', va='top')})
def fig(n): return dict(fig='practice/fig/' + n + '.png', size=figs.SIZES[n + '.png'])
def fr(a, b): return f'<span class="fr"><span>{a}</span><span>{b}</span></span>'

# ---------- exact checks ----------
assert F(18, 99) == F(2, 11)
assert F(1, 5**2) == F(1, 25) and (2**3)**2 // 2**4 == 4 and F(4)**0 * F(4)**-1 == F(1, 4)
assert F(52, 100000) == F(52, 10) / 10**4 and F(9 * 10**7) / (F(3) / 100) == 3 * 10**9 and F(64 * 10**9) / (4 * 10**6) == 16000
x = 7; assert 8*x - 9 == 3*x + 26
x = -4; assert -3*(x + 2) == 2*x + 14
v = 6; assert 30 + 4*v == 12 + 7*v
assert all(4*(x - 2) == 4*x - 8 and 3*(x + 4) == 3*x + 12 and 7*x + 2 != 7*x - 5 for x in range(-9, 10))
assert [x for x in range(-20, 20) if 3*x - 4 < 14] == list(range(-20, 6)) and [x for x in range(-20, 20) if -6*x + 1 >= 25] == list(range(-20, -3))
assert 60 - 8*6 >= 12 > 60 - 8*7
x = 15; assert 4*x + 10 == 70
x = 60; assert 40 + x + (x + 20) == 180
x = 25; assert 4*x + 20 == 65 + (x + 30) == 120

SECS = [
 dict(title='A. Rational vs. Irrational & the 9’s Rule', std='NC.8.NS.1', keys=['neg', 'frac'],
  hint='Rational = can be a fraction (it stops, it repeats, or it is √ of a perfect square). Repeating decimal → put the repeating digits over 9s.', probs=[
   dict(n=1, q='Which number is rational?', ans='√81', lv=3, choices=['√50', '√81', 'π', '√3'],
        why={'√50': '50 is not a perfect square. 7² = 49 and 8² = 64, so √50 never ends and never repeats.', 'π': 'π = 3.14159… It never ends and never repeats.', '√3': '3 is not a perfect square, so √3 never ends and never repeats.'}),
   dict(n=2, q='Use the 9’s rule. Write 0.181818… (18 repeats) as a fraction in simplest form.', ans=fr(2, 11), lv=4),
   dict(n=3, q='Ty says √16 + √2 is rational because 16 is a perfect square. Is he right?', ans='No. √2 is irrational, so 4 + √2 is irrational.', lv=5,
        choices=['Yes. √16 = 4, and 4 is rational.', 'No. √2 is irrational, so 4 + √2 is irrational.', 'Yes. √16 + √2 = √18, and √18 is rational.', 'No. √16 is irrational too.'],
        why={'Yes. √16 = 4, and 4 is rational.': '√16 = 4 is right. But look at the other part. Does √2 ever end or repeat?', 'Yes. √16 + √2 = √18, and √18 is rational.': 'You cannot add the numbers under the roots. Find √16 first. Then look at √2.', 'No. √16 is irrational too.': '4 × 4 = 16, so √16 = 4. That is rational. Look at √2.'})]),
 dict(title='B. Exponent Rules (zero and negative exponents)', std='NC.8.EE.1', keys=['neg', 'frac', 'exp'],
  hint='Same base: multiply → add the exponents, divide → subtract. Power of a power → multiply. Anything (not 0) to the 0 power is 1. A negative exponent means flip.', probs=[
   dict(n=1, q='Find the value: 5⁻² (type a fraction like 1/9)', ans=fr(1, 25), lv=3, sw='5⁻²'),
   dict(n=2, q='Find the value: (2³)² ÷ 2⁴', ans='4', lv=4, sw='(2³)² ÷ 2⁴'),
   dict(n=3, q='Kai says 4⁰ · 4⁻¹ = 0. What is his mistake?', ans='He used 4⁰ = 0. It is 1, so the answer is 1/4.', lv=5,
        choices=['He used 4⁰ = 0. It is 1, so the answer is 1/4.', 'He should have multiplied the exponents to get 4⁰ = 1.', 'He forgot the negative sign. The answer is −4.', 'There is no mistake. The answer is 0.'],
        why={'He should have multiplied the exponents to get 4⁰ = 1.': 'When you multiply with the same base, add the exponents: 0 + (−1) = −1.', 'He forgot the negative sign. The answer is −4.': 'A negative exponent flips the number. It does not make it negative. 4⁻¹ is 1 over 4.', 'There is no mistake. The answer is 0.': 'Any number (not 0) to the 0 power is 1, not 0.'})]),
 dict(title='C. Scientific Notation', std='NC.8.EE.4', keys=['neg', 'frac'],
  hint='a × 10ⁿ with 1 ≤ a < 10. Multiply: add the exponents. Divide: subtract the exponents. “How many” or “how many times” means divide.', probs=[
   dict(n=1, q='Write 0.00052 in scientific notation.', ans='5.2 × 10⁻⁴', lv=3),
   dict(n=2, q='Divide: (9 × 10⁷) ÷ (3 × 10⁻²)', ans='3 × 10⁹', lv=4),
   dict(n=3, q='A phone has 6.4 × 10¹⁰ bytes of space. One song uses 4 × 10⁶ bytes. How many songs fit? Write a standard number.', ans='16000', lv=5)]),
 dict(title='D. Equations: Distribute and Variables on Both Sides', std='NC.8.EE.7', keys=['neg', 'frac'],
  hint='1) Distribute. 2) Combine like terms. 3) Move the x-terms to one side. 4) Move the numbers to the other side. 5) Divide.', probs=[
   dict(n=1, q='Solve: 8x − 9 = 3x + 26', ans='7', lv=3),
   dict(n=2, q='Solve: −3(x + 2) = 2x + 14', ans='−4', lv=4),
   dict(n=3, q='Gym A costs $30 plus $4 per visit. Gym B costs $12 plus $7 per visit. After how many visits do the gyms cost the same?', ans='6', lv=5)]),
 dict(title='E. How Many Solutions?', std='NC.8.EE.7', keys=['neg'],
  hint='Simplify both sides. x = a number → one solution. The x’s cancel and it is TRUE → infinitely many. The x’s cancel and it is FALSE → no solution.', probs=[
   dict(n=1, q='How many solutions? 7x + 2 = 7x − 5', ans='no solution', lv=3),
   dict(n=2, q='How many solutions? 4(x − 2) = 4x − 8', ans='infinitely many solutions', lv=4),
   dict(n=3, q='What number goes in the blank so the equation has infinitely many solutions? 3(x + 4) = 3x + ___', ans='12', lv=5)]),
 dict(title='F. Inequalities: When to Flip the Sign', std='NC.8.EE.7', keys=['neg', 'frac'],
  hint='Solve like an equation. If you multiply or divide BOTH sides by a negative number, flip the sign.', probs=[
   dict(n=1, q='Solve: 3x − 4 < 14', ans='x < 6', lv=3),
   dict(n=2, q='Solve: −6x + 1 ≥ 25', ans='x ≤ −4', lv=4),
   dict(n=3, q='Ava has $60. Ride tickets cost $8 each. She wants to keep at least $12 for lunch. What is the greatest number of tickets she can buy?', ans='6', lv=5)]),
 dict(title='G. Angles: Parallel Lines and Triangles', std='NC.8.G.5', keys=['neg'],
  hint='With parallel lines, corresponding angles are equal. A triangle’s angles add to 180°. An exterior angle = the two far inside angles added.', probs=[
   dict(n=1, q='Two parallel lines are cut by a transversal. Corresponding angles are (4x + 10)° and 70°. Find x.', ans='15', lv=3, **fig('WK_G1')),
   dict(n=2, q='The angles of a triangle are 40°, x° and (x + 20)°. Find x.', ans='60', lv=4, **fig('WK_G2')),
   dict(n=3, q='An exterior angle of a triangle is (4x + 20)°. The two far inside angles are 65° and (x + 30)°. Find the exterior angle, in degrees.', ans='120', lv=5, then='4x + 20', **fig('WK_G3'))]),
]
assert sum(len(s['probs']) for s in SECS) == 21
T = 'Welcome Back Bonus Review'
P = {'unit': 'WB', 'data': {'title': T, 'sub': '21 new problems on the same 7 skills as the Winter Break Review.', 'secs': SECS,
     'intro': '<p class="wb-top">You already finished the Winter Break Review, so these are all new. Each section starts easy and gets harder. When you finish, tap <b>Send my work</b>.</p>'}}
(G8 / 'welcome-back-bonus.html').write_text(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{T} — Interactive</title>
<link href="../fonts/fonts.css" rel="stylesheet">
<link rel="stylesheet" href="../site.css">
<link rel="stylesheet" href="practice/practice.css">
<style>.wb-top{{font:15px/1.5 Inter,sans-serif;margin:8px 0 0}}</style>
<script src="../brand.js"></script>
</head>
<body>
<script src="../site-bar.js"></script>
<div class="page-wrap">
<a href="index.html" class="back-link">← 8th Grade Math</a>
<div id="practice"></div>
</div>
<div class="site-footer">© Mr. Allen's Math Class</div>
<script>window.PRACTICE = {json.dumps(P, ensure_ascii=False)};</script>
<script>window.SW_KEYS = 'always';</script>
<script src="tap-answers.js?v=20261215a"></script>
<script src="practice/practice-engine.js?v={V}"></script>
<script src="math-keys.js?v={V}"></script>
<script src="../tracker-config.js"></script>
<script src="../score-send.js?v=20261117a"></script>
<script> ScoreSend.setup({{ kind:'practice', unit:'WB', page:'{T}', mount:'#ss-mount', std:'NC.8.EE.7', band:4 }}); </script>
</body>
</html>
''')
print('welcome-back-bonus.html, 21 problems', figs.SIZES)
