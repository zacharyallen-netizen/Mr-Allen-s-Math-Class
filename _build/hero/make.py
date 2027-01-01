"""Pictures for the navy title panels (Jan 1, 2027, Zach picked "Look A: Sleek", navy, gold and white). One SVG per topic, drawn from its own numbers,
in the site colors only. site.css shows images/hero/graph.svg unless a page sets --art. Rerun:  python3 _build/hero/make.py"""
import math, pathlib
OUT = pathlib.Path(__file__).resolve().parents[2] / 'images' / 'hero'
G, B, W, D = '#FFC107', '#7DB4FF', '#FFFFFF', '#3156B8'
def save(n, body): (OUT / (n + '.svg')).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 200" fill="none" stroke-linecap="round" stroke-linejoin="round">{body}</svg>\n')
def line(x1, y1, x2, y2, c=W, w=3, o=1): return f'<path d="M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}" stroke="{c}" stroke-width="{w}" stroke-opacity="{o}"/>'
def dot(x, y, r=6, c=G): return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{c}"/>'
def poly(p, s=W, f='none', w=3, fo=1): return f'<path d="M{" L".join(f"{x:.1f} {y:.1f}" for x, y in p)}Z" stroke="{s}" stroke-width="{w}" fill="{f}" fill-opacity="{fo}"/>'
def t(x, y, s, c=W, z=22, a='middle', it=1): return f'<text x="{x:.1f}" y="{y:.1f}" fill="{c}" stroke="none" font-family="Georgia,serif"{" font-style=" + chr(34) + "italic" + chr(34) if it else ""} font-size="{z}" text-anchor="{a}">{s}</text>'
def axes(ox, oy): return line(0, oy, 460, oy, W, 1.5, .3) + line(ox, 0, ox, 200, W, 1.5, .3)
# graph: y = (x^2)/k and a line that really cross where the dots are
ox, oy, u = 250, 168, 30
P = lambda x, y: (ox + u * x, oy - u * y)
c = ' '.join(f'{"ML"[i > 0]}{P(x/10, (x/10)**2 * .5)[0]:.1f} {P(x/10, (x/10)**2 * .5)[1]:.1f}' for i, x in enumerate(range(-36, 37)))
r = [1 - math.sqrt(1 + 2 * 1.5), 1 + math.sqrt(1 + 2 * 1.5)]   # .5x^2 = x + 1.5 -> x = -1, 3
assert r == [-1, 3]
save('graph', axes(ox, oy) + line(*P(-3, -1.5 + 0), *P(5, 6.5), B, 3) + f'<path d="{c}" stroke="{G}" stroke-width="4"/>' + ''.join(dot(*P(x, x + 1.5), 7, W) for x in r) + dot(ox, oy, 7))
# unit 1: a number line; roots and pi sit at their true values
X = lambda v: 40 + (v - 0) * 88
b = line(14, 120, 446, 120, W, 3) + ''.join(line(X(i), 108, X(i), 132, W, 3) + t(X(i), 160, str(i), W, 22, it=0) for i in range(5))
for v, l in ((math.sqrt(2), '√2'), (math.pi, 'π')): b += line(X(v), 120, X(v), 74, G, 3) + dot(X(v), 120, 8) + t(X(v), 60, l, G, 32, it=0)
save('unit1', b)
# unit 2: bars 1, 2, 4, 8, 16, 32 (powers of 2)
b = line(60, 184, 440, 184, W, 2, .5)
for i in range(6): h = 2**i * 4.9; b += f'<rect x="{78 + i * 60}" y="{184 - h:.1f}" width="40" height="{h:.1f}" rx="4" fill="{G if i == 5 else B}" fill-opacity="{1 if i == 5 else .35 + i * .12:.2f}"/>'
for i in range(5): b += t(98 + i * 60, 176 - 2**i * 4.9, f'2<tspan dy="-7" font-size="13">{i}</tspan>', W, 19, it=0)
save('unit2', b)
# unit 3: a level scale, 2x + 1 = 5 (two bags and a weight, five weights)
def pan(cx, items): return line(cx, 58, cx - 66, 128, W, 1.8, .6) + line(cx, 58, cx + 66, 128, W, 1.8, .6) + f'<path d="M{cx-76} 128H{cx+76}Q{cx+66} 146 {cx+44} 146H{cx-44}Q{cx-66} 146 {cx-76} 128Z" fill="{G}"/>' + items
bag = lambda x: f'<path d="M{x-15} 127q-4 -24 8 -28h14q12 4 8 28z" fill="{B}"/>' + t(x, 122, 'x', '#14203F', 20)
wt = lambda x, y=117: f'<circle cx="{x}" cy="{y}" r="9" fill="{W}"/>'
save('unit3', line(110, 58, 350, 58, W, 5) + line(230, 48, 230, 176, W, 5) + line(186, 182, 274, 182, W, 6) + dot(230, 58, 9) + pan(110, bag(84) + bag(118) + wt(146)) + pan(350, wt(322) + wt(343) + wt(364) + wt(385) + wt(343, 98)))
# unit 4: parallel lines cut at 60 degrees; equal angles marked
k = math.radians(60); cx = 240
def cross(y): x = cx - (y - 100) / math.tan(k); return x
def arc(y, a0, a1, c): x, R = cross(y), 32; p = lambda a: (x + R * math.cos(math.radians(a)), y - R * math.sin(math.radians(a))); s, e = p(a0), p(a1); return f'<path d="M{x:.1f} {y}L{s[0]:.1f} {s[1]:.1f}A{R} {R} 0 0 0 {e[0]:.1f} {e[1]:.1f}Z" fill="{c}"/>'
b4 = arc(60, 0, 60, G) + arc(60, 180, 240, G) + arc(146, 0, 60, G) + arc(146, 180, 240, G) + arc(60, 60, 180, 'rgba(125,180,255,.35)') + arc(146, 60, 180, 'rgba(125,180,255,.35)') + line(50, 60, 430, 60, W, 4) + line(50, 146, 430, 146, W, 4) + line(cross(-10), -10, cross(210), 210, B, 4)
b4 += ''.join(f'<path d="M396 {y-8}l12 8-12 8" stroke="{W}" stroke-width="3"/>' for y in (60, 146)); save('unit4', b4)
# unit 5: a 3-4-5 triangle with its three squares
s = 16; A, Bp, C = (222, 124), (222 + 4 * s, 124), (222, 124 - 3 * s)
n = (3 * s, -4 * s)   # outward from the long side
save('unit5', poly([A, Bp, (Bp[0], 124 + 4 * s), (A[0], 124 + 4 * s)], B, B, 2.5, .3) + poly([A, C, (C[0] - 3 * s, C[1]), (A[0] - 3 * s, A[1])], B, B, 2.5, .3) + poly([C, Bp, (Bp[0] + n[0], Bp[1] + n[1]), (C[0] + n[0], C[1] + n[1])], G, G, 2.5, .3) + poly([A, Bp, C], W, W, 3.5, .16) + f'<path d="M222 114h10v10" stroke="{W}" stroke-width="2.5"/>' + t(198, 107, '3', W, 24, it=0) + t(254, 163, '4', W, 24, it=0) + t(279, 76, '5', G, 24, it=0))
# unit 6: y = 2x - 1 and y = -x + 5 cross at (2, 3)
Q = lambda x, y: (170 + 36 * x, 150 - 36 * y)
assert 2 * 2 - 1 == -2 + 5 == 3
save('unit6', axes(170, 150) + line(*Q(-.8, -2.6), *Q(2.8, 4.6), G, 4) + line(*Q(.3, 4.7), *Q(6.3, -1.3), B, 4) + dot(*Q(2, 3), 9, W) + t(*(Q(2, 3)[0] + 18, Q(2, 3)[1] + 7), '(2, 3)', W, 22, 'start', 0))
# unit 7: points and their least-squares line
pts = [(.6, .9), (1.2, 1.0), (1.9, 1.9), (2.5, 1.7), (3.1, 2.6), (3.8, 2.5), (4.4, 3.4), (5.1, 3.3), (5.8, 4.2), (6.5, 4.3)]
mx = sum(p[0] for p in pts) / 10; my = sum(p[1] for p in pts) / 10; m = sum((x - mx) * (y - my) for x, y in pts) / sum((x - mx)**2 for x, y in pts); q = my - m * mx
R7 = lambda x, y: (90 + 48 * x, 184 - 38 * y)
save('unit7', line(90, 10, 90, 184, W, 2, .5) + line(90, 184, 450, 184, W, 2, .5) + line(*R7(.1, m * .1 + q), *R7(7.2, m * 7.2 + q), G, 4) + ''.join(dot(*R7(x, y), 6.5, W) for x, y in pts))
# unit 8: a triangle reflected over a line, then turned 180 degrees about the gold point
T = [(150, 84), (208, 84), (150, 20)]; refl = [(460 - x, y) for x, y in T]; rot = [(460 - x, 204 - y) for x, y in refl]
save('unit8', line(230, 0, 230, 200, W, 2, .45) + poly(T, W, W, 3, .18) + poly(refl, B, B, 3, .35) + poly(rot, G, G, 3, .45) + dot(230, 102, 7))
# unit 9: cylinder, cone and sphere with the same radius and height (volumes 3 : 1 : 2)
e = lambda x, y, c, f='none': f'<ellipse cx="{x}" cy="{y}" rx="44" ry="12" stroke="{c}" stroke-width="3" fill="{f}"/>'
save('unit9', f'<path d="M66 60V148A44 12 0 0 0 154 148V60" stroke="{W}" stroke-width="3" fill="{W}" fill-opacity=".14"/>' + e(110, 60, W) + f'<path d="M196 148L240 60L284 148A44 12 0 0 1 196 148Z" stroke="{G}" stroke-width="3" fill="{G}" fill-opacity=".28"/>' + f'<circle cx="370" cy="104" r="44" stroke="{B}" stroke-width="3" fill="{B}" fill-opacity=".28"/><path d="M326 104A44 12 0 0 0 414 104" stroke="{B}" stroke-width="2.5"/>')
# Math 1 extras: sequence 1, 3, 5, 7, 9 ... and an area model (x + 3)(x + 2)
save('sequence', line(50, 184, 440, 184, W, 2, .5) + ''.join(''.join(dot(84 + i * 62 , 170 - j * 17.5, 7, G if j >= 2 * i - 1 else W) for j in range(2 * i + 1)) for i in range(5)))
x, a3, a2, x0, y0 = 104, 60, 40, 150, 26
save('area', poly([(x0, y0), (x0 + x, y0), (x0 + x, y0 + x), (x0, y0 + x)], W, G, 3, .75) + poly([(x0 + x, y0), (x0 + x + a3, y0), (x0 + x + a3, y0 + x), (x0 + x, y0 + x)], W, B, 3, .5) + poly([(x0, y0 + x), (x0 + x, y0 + x), (x0 + x, y0 + x + a2), (x0, y0 + x + a2)], W, B, 3, .5) + poly([(x0 + x, y0 + x), (x0 + x + a3, y0 + x), (x0 + x + a3, y0 + x + a2), (x0 + x, y0 + x + a2)], W, W, 3, .25) + t(x0 + x / 2, y0 + 62, 'x²', '#14203F', 30) + t(x0 + x + 30, y0 + 60, '3x', W, 24) + t(x0 + 52, y0 + x + 28, '2x', W, 24) + t(x0 + x + 30, y0 + x + 28, '6', W, 24, it=0))
# Math 1 unit 8: a parallelogram on the grid with its midpoint
V = [(120, 160), (290, 160), (350, 40), (180, 40)]
save('quad', axes(90, 180) + poly(V, W, W, 3.5, .14) + line(*V[0], *V[2], G, 3) + line(*V[1], *V[3], G, 3) + ''.join(dot(x, y, 6, W) for x, y in V) + dot(235, 100, 8))
# science: an atom; money: savings growing
rx, ry = 92, 30
def on(a, k): c, d = math.cos(math.radians(a)), math.sin(math.radians(a)); x, y = rx * math.cos(k), ry * math.sin(k); return 250 + x * c - y * d, 100 + x * d + y * c
save('science', ''.join(f'<ellipse cx="250" cy="100" rx="{rx}" ry="{ry}" stroke="{c}" stroke-width="3" transform="rotate({a} 250 100)"/>' for a, c in ((0, W), (60, B), (120, B))) + dot(250, 100, 13) + ''.join(dot(*on(a, k), 7, W) for a, k in ((0, 0), (60, 2.6), (120, .7))))
save('money', line(60, 184, 440, 184, W, 2, .5) + ''.join(''.join(f'<ellipse cx="{104 + i * 74}" cy="{176 - j * 13}" rx="28" ry="8" fill="{G}" stroke="#14203F" stroke-width="2"/>' for j in range(n)) for i, n in enumerate((1, 2, 4, 6, 9))) + f'<path d="M104 132Q250 128 400 22" stroke="{B}" stroke-width="3.500"/><path d="M382 24l20 -4 -6 20" stroke="{B}" stroke-width="3.500"/>')
print(len(list(OUT.glob('*.svg'))), 'pictures')
