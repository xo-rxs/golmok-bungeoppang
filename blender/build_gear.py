import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
steel = M('steel', '#c3c9cd', .28, .8); dark = M('dark', '#34363a', .5, .5); red = M('red', '#d23a26', .45); cream = M('cream', '#fff4e4', .7); brass = M('brass', '#d99b36', .3, .8); grip = M('grip', '#7a4526', .6); ink = M('ink', '#2a2523', .55)
# 센 불 1단계: 가스통
gas = M('gas', '#5f8f98', .38, .25)
cyl(.31, .07, dark, (0, .04, 0), n=36); lathe([(0, .07), (.27, .07), (.36, .14), (.375, .22), (.375, .78), (.35, .89), (.25, .985), (.12, 1.02), (0, 1.02)], gas, n=40, sub=1)
for y in (.3, .7): tor(.377, .009, gas, (0, y, 0), (PI/2, 0, 0), n=44, m=6)
cyl(.381, .16, cream, (0, .5, 0), n=44, bev=.004)
for a in (.6, PI - .6, PI + .6, -.6): box((.05, .22, .03), gas, (math.cos(a) * .2, 1.09, math.sin(a) * .2), (0, -a + PI/2, 0), bev=.01)
tor(.21, .024, gas, (0, 1.2, 0), (PI/2, 0, 0), n=32); cyl(.055, .14, brass, (0, 1.08, 0)); cyl(.075, .035, red, (0, 1.17, 0), n=8, bev=.008); sph(.075, brass, (.12, 1.07, .02), (1.1, .8, 1)); cyl(.05, .03, cream, (.12, 1.14, .02))
tube([(.18, 1.07, .02), (.42, 1.05, .1), (.55, .7, .3), (.5, .2, .55), (.72, .06, .9), (1.05, .07, 1.05)], .032, M('hose', '#e07a24', .5), m=10, smooth=8); asset('tank', .55)
# 센 불 2단계: 송풍기
box((.72, .06, .5), dark, (0, .04, 0), bev=.02); tor(.3, .1, red, (0, .42, 0), n=36, m=14); cyl(.31, .17, red, (0, .42, -.02), (PI/2, 0, 0), n=36); cyl(.1, .26, dark, (0, .42, -.12), (PI/2, 0, 0))
for q in (.1, .17, .24): tor(q, .009, steel, (0, .42, .115), n=30, m=6)
for i in range(4): a = i * PI/4; tube([(-.26 * math.cos(a), .42 - .26 * math.sin(a), .115), (.26 * math.cos(a), .42 + .26 * math.sin(a), .115)], .008, steel, smooth=0, m=6)
cyl(.045, .04, brass, (0, .42, .13), (PI/2, 0, 0)); tube([(.12, .12, 0), (.4, .13, .04), (.66, .13, .12)], lambda t: .13 - .04 * t, steel, m=16); box((.12, .2, .16), dark, (-.2, .14, .05), bev=.02); asset('blower', .55)
# 불꽃
lathe([(0, 0), (.05, .02), (.075, .08), (.06, .16), (.03, .25), (0, .33)], M('flame', '#ff7a18', emit=True), n=12, sub=1); lathe([(0, .0), (.035, .02), (.045, .07), (.025, .14), (0, .19)], M('flamein', '#ffe08a', emit=True), (0, .0, .045), n=10, sub=1); asset('flame', 0)
# 보온 진열대: 유리 덮개와 온열등
glass = M('glass', '#e9f7fa', .08, 0, alpha=.16); lamp = M('heat', '#ff8a34', emit=True)
X0, X1, Z0, Z1, H = -2.16, 2.96, -1.46, .06, 1.02
for x in (X0, X1):
    for z in (Z0, Z1): box((.05, H, .05), brass, (x, H/2, z), bev=.012)
    box((.045, .045, Z1 - Z0), brass, (x, H, (Z0+Z1)/2), bev=.01); box((.012, H - .1, Z1 - Z0 - .05), glass, (x, H/2, (Z0+Z1)/2), bev=0)
for z in (Z0, Z1): box((X1 - X0, .05, .05), brass, ((X0+X1)/2, H, z), bev=.012)
box((X1 - X0 - .05, .012, Z1 - Z0 - .05), glass, ((X0+X1)/2, H + .01, (Z0+Z1)/2), bev=0)
for i in range(4): x = -1.4 + i * 1.2; tube([(x - .42, H - .06, -1.36), (x + .42, H - .06, -1.36)], .028, lamp, smooth=0); box((.95, .05, .12), steel, (x, H - .015, -1.37), bev=.015)
asset('warmer', .4)
# 어묵 국물
box((1.5, .16, 1.02), dark, (0, .1, 0), bev=.03); box((1.62, .03, 1.14), steel, (0, .62, 0), bev=.012)
for s in (-1, 1): box((1.5, .48, .03), steel, (0, .4, s * .5), bev=.01, cuts=3); box((.03, .48, 1.0), steel, (s * .735, .4, 0), bev=.01, cuts=3); tube([(s * .75, .45, -.16), (s * .88, .46, -.13), (s * .88, .46, .13), (s * .75, .45, .16)], .025, steel); box((1.62, .03, .09), steel, (0, .645, s * .54), bev=.012); box((.09, .03, 1.1), steel, (s * .77, .645, 0), bev=.012)
PARTS[1].data.vertices.foreach_get  # 테두리 판은 국물 아래로 내린다
for v in PARTS[1].data.vertices: v.co.y -= .12
broth = M('broth', '#c98a3a', .12); grid(lambda u, v: ((u - .5) * 1.46, .565 + .006 * math.sin(u * 30) * math.cos(v * 22), (v - .5) * .98), 30, 20, broth); box((.02, .12, .98), steel, (.22, .6, 0), bev=.005)
eo = M('eomuk', '#ecc27c', .55); eo2 = M('eomuk2', '#dba552', .55); stick = M('stick', '#d8b27a', .7); random.seed(2)
for i in range(7):
    x, z = -.6 + i * .115, -.12 + (i % 2) * .12; top = Vector((x - .04, 1.02 + .05 * (i % 3), z + .2)); bot = Vector((x + .02, .5, z - .1)); tube([bot, top], .012, stick, smooth=0, m=6)
    pts = []; d = (top - bot).normalized()
    for k in range(7): p = bot + d * (.05 + k * .052); pts.append(p + Vector((.0, 0, .05 * (1 if k % 2 else -1))))
    tube(pts, .036, eo if i % 2 else eo2, m=8, s=(1, 1, 1))
for x, z in ((.38, .25), (.52, -.05), (.36, -.28)): cyl(.12, .1, M('radish', '#f3ecd2', .4), (x, .585, z), (.12, 0, .08), n=24, bev=.02)
for x, z in ((.6, .3), (.58, -.33)): sph(.085, M('egg', '#e8c08e', .4), (x, .59, z), (1, .85, 1.2))
tube([(.44, .6, .1), (.62, .8, .2), (.86, 1.12, .32)], .017, steel, m=8); sph(.1, steel, (.42, .6, .08), (1, .6, 1))
for i in range(5): lathe([(0, 0), (.075, 0), (.1, .17), (.108, .175), (.1, .18), (.09, .17), (.07, .02)], cream if i % 2 else M('cup', '#fbfbf6', .7), (.62, .66 + i * .035, .44), n=20)
asset('soup', .55)
# 반짝이 간판
box((1.25, .1, .5), dark, (0, .05, 0), bev=.03); box((1.4, 1.5, .24), red, (0, .86, 0), bev=.07, seg=4, cuts=4); box((1.16, 1.26, .03), brass, (0, .86, .12), bev=.012)
n = 0
for k in range(24):
    t = k / 24 * 4; a = t % 1; x, y = [(-.63 + 1.26 * a, .68), (.63, .68 - 1.36 * a), (.63 - 1.26 * a, -.68), (-.63, -.68 + 1.36 * a)][int(t)]
    sph(.042, M('bulbA', '#ffe28a', emit=True) if k % 2 else M('bulbB', '#fff6dc', emit=True), (x, .86 + y, .14), n=12)
for x in (-.35, .35): cyl(.03, .3, steel, (x, 1.7, 0))
asset('sign', .5)
# 속 그릇 다섯 가지
def bowl():
    lathe([(0, .0), (.2, 0), (.215, .02), (.2, .045), (.33, .11), (.42, .22), (.455, .34), (.47, .35), (.455, .362), (.43, .34), (.4, .23), (.3, .13), (0, .09)], M('enamel', '#f6f7f4', .25), n=44, sub=1); tor(.462, .011, M('blue', '#2f5f9a', .35), (0, .353, 0), (PI/2, 0, 0), n=48, m=8)
def heap(r, a, k=.25, base=.27): return base + k * math.sqrt(max(0, 1 - (r / .43) ** 2)) if r < .43 else base
def mound(mat, bump, k=.25, nr=16, na=48):
    grid(lambda u, v: ((lambda r, a: (math.cos(a) * r, heap(r, a, k) + bump(r, a), math.sin(a) * r))(v * .43, u * 2 * PI)), na, nr, mat, wrap=True)
def scatter(n, seed, top=.02, rm=.39, k=.25):
    random.seed(seed)
    for i in range(n): r = rm * math.sqrt((i + .5) / n); a = i * 2.39996; yield math.cos(a) * r, heap(r, a, k) + top, math.sin(a) * r, random.random()
def spoon(): tube([(.12, .45, -.1), (.36, .62, -.26), (.56, .8, -.4)], .02, steel, m=8)
nz = lambda x, y, z=0: noise.noise(Vector((x, y, z)))
bean = [M('bean%d' % i, c, .22) for i, c in enumerate(('#6e2230', '#86303c', '#571a26'))]
bowl(); mound(M('patb', '#5e1c29', .4), lambda r, a: .015 * nz(math.cos(a) * r * 14, math.sin(a) * r * 14)); [sph(.052, bean[int(t * 3)], (x, y, z), (1.25, .8, .85), (t * 2, t * 9, t), n=12) for x, y, z, t in scatter(64, 1, .008)]; spoon(); asset('bowl_pat', .6, dist=.2)
bowl(); mound(M('custard', '#fbd758', .3), lambda r, a: .035 * math.cos(a * 1 - r * 44) * min(1, r * 9) * (1 - (r / .46) ** 6), .27, 34, 64); lathe([(0, 0), (.06, 0), (.045, .05), (0, .12)], MATS['custard'], (0, .53, 0), n=16, sub=1); spoon(); asset('bowl_su', .5, dist=.2)
bowl(); mound(M('goguma', '#f2ab35', .55), lambda r, a: .03 * nz(math.cos(a) * r * 9, math.sin(a) * r * 9, 2) + .012 * nz(math.cos(a) * r * 25, math.sin(a) * r * 25))
for x, y, z, t in scatter(9, 5, .03, .33): cyl(.085, .045, MATS['goguma'], (x, y, z), (t - .3, t * 6, .5 - t), n=20, bev=.008); cyl(.09, .034, M('skin_go', '#7d2f5c', .5), (x, y, z), (t - .3, t * 6, .5 - t), n=20, bev=.006)
spoon(); asset('bowl_go', .6, dist=.2)
bowl(); mound(M('choco', '#4a2716', .14), lambda r, a: .03 * math.cos(a * 1 - r * 40) * min(1, r * 8) * (1 - (r / .46) ** 6), .24, 34, 64)
for x, y, z, t in scatter(18, 7, .025, .37): box((.07, .035, .09), M('chip', '#2f170d', .25) if t < .6 else M('chipw', '#f3e2c4', .4), (x, y, z), (t * 3, t * 9, t * 2), bev=.008)
spoon(); asset('bowl_cho', .5, dist=.2)
bowl(); mound(M('sauce', '#d2401f', .28), lambda r, a: .025 * nz(math.cos(a) * r * 11, math.sin(a) * r * 11, 5))
for x, y, z, t in scatter(16, 9, .025, .38): tube([(x - .07, y, z), (x, y + .02, z + .03 * (t - .5)), (x + .07, y - .01, z + .05 * (t - .5))], .012, M('cheese', '#ffdf86', .45), r=(0, 0, 0), m=6)
for x, y, z, t in scatter(6, 4, .03, .3): cyl(.075, .022, M('pepperoni', '#a52a1c', .4), (x, y, z), (t * .5, 0, .3 - t * .6), n=20, bev=.006)
for x, y, z, t in scatter(8, 12, .045, .36): tor(.03, .013, M('olive', '#33402a', .35), (z, y, x), (PI/2 + t * .5, 0, 0), n=14, m=6)
spoon(); asset('bowl_pi', .6, dist=.2)
export(sys.argv[-1])
