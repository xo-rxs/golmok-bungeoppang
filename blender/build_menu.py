import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
red = M('red', '#d23a26', .5); redd = M('redd', '#a92c1c', .55); cream = M('cream', '#fff4e4', .75); steel = M('steel', '#c3c9cd', .3, .75); brass = M('brass', '#d99b36', .32, .8); ink = M('ink', '#2a2523', .55); snow = M('snow', '#f7fbfc', .9)
wood = [M('wood%d' % i, c, .7) for i, c in enumerate(('#b97a45', '#ad6f3d', '#c4864f'))]; dark = M('darkwood', '#7a4a2a', .7); cloth = M('cloth', '#d8402c', .85); white = M('clothw', '#fff6ea', .85); bulb = M('bulb', '#ffe2a0', emit=True)
# 수레 몸통(바닥이 y=0)
box((3.8, .74, 1.16), red, (0, .67, 0), bev=.03, cuts=6)
for i in range(15): box((.03, .66, .02), redd, (-1.75 + i * .25, .67, .585), bev=.006)
for y in (.32, 1.0): box((3.9, .085, 1.26), dark, (0, y, 0), bev=.02)
for x in (-1.88, 1.88): box((.1, .78, 1.24), dark, (x, .66, 0), bev=.02)
for i in range(4): box((4.24, .08, .37), wood[i % 3], (0, 1.09, -.57 + i * .38), bev=.018, cuts=3)
box((1.72, .56, .06), dark, (0, .68, .61), bev=.02); box((1.6, .45, .04), cream, (0, .68, .64), bev=.01)
for x in (-1.36, 1.36):   # 바퀴
    tor(.4, .048, dark, (x, .42, .72), n=40, m=10); tor(.4, .02, steel, (x, .42, .72), n=40, m=6, s=(1.12, 1.12, 1.3)); cyl(.095, .13, brass, (x, .42, .73), (PI/2, 0, 0))
    for k in range(8): a = k * PI / 4; tube([(x + .07 * math.cos(a), .42 + .07 * math.sin(a), .72), (x + .39 * math.cos(a), .42 + .39 * math.sin(a), .72)], .022, wood[2], smooth=0, m=8)
for z in (-.42, .42): tube([(1.9, .92, z), (2.45, .95, z), (2.75, 1.02, z)], .038, wood[0], m=10)
tube([(2.72, 1.01, -.46), (2.72, 1.01, .46)], .036, dark, smooth=0)
for x in (-1.92, 1.92):
    for z in (-.62, .62): lathe([(.045, 1.1), (.06, 1.14), (.045, 1.2), (.04, 2.1), (.055, 2.16), (.04, 2.22), (.04, 3.3), (0, 3.3)], wood[2], (x, 0, z), n=16)
# 줄무늬 지붕: 앞뒤로 둥글게 흐르는 천
N, W = 13, .37
def roof(t): z = -1.05 + 2.1 * t; return 3.24 + .5 * (1 - abs(z / 1.05) ** 1.7), z
for i in range(N):
    m = white if i % 2 else cloth; x0 = (i - N / 2) * W
    grid(lambda f, t, x0=x0: (x0 + f * W, roof(t)[0] - .02 * math.sin(PI * f), roof(t)[1]), 6, 22, m, solid=.02)
    for s in (-1, 1): grid(lambda f, t, x0=x0, s=s: (x0 + f * W, 3.25 - t * (.14 + .2 * math.sqrt(max(0, 1 - (2*f-1) ** 2))), s * (1.055 + .03 * math.sin(PI * t))), 14, 5, m, solid=.018)
X = N / 2 * W
for s in (-1, 1): grid(lambda f, t, s=s: (s * (X + .005), 3.2 + (roof(f)[0] - 3.2) * t, roof(f)[1]), 20, 5, cloth, solid=.02); tube([(s * X, roof(t / 14)[0] + .01, roof(t / 14)[1]) for t in range(15)], .032, white, smooth=0)
def edge(a): return .55 + .16 * noise.noise(Vector((a * 1.3, 3, 0))) + .05 * math.sin(a * 6.1)
grid(lambda u, v: ((lambda x, t: (x, roof(t)[0] + .035 + .14 * max(0, 1 - abs(2 * v - 1) ** 3) * (1 - abs(2 * u - 1) ** 10) + .02 * noise.noise(Vector((x * 3, t * 6, 0))), roof(t)[1]))((u - .5) * (2 * X - .05), .5 + (v - .5) * edge(u * 9) * 1.25)), 110, 26, snow, solid=.02)
pts = []
for i in range(9): pts += [(-2.12 + i * .53 - .265, 3.02, 1.0), (-2.12 + i * .53, 2.93, 1.0)]
tube(pts, .01, ink, m=6)
for i in range(9): cyl(.028, .055, ink, (-2.12 + i * .53, 2.9, 1.0), n=12); sph(.062, bulb, (-2.12 + i * .53, 2.82, 1.0), (1, 1.15, 1), n=14)
# 청사초롱
for x in (-2.2, 2.2):
    tube([(x, 3.1, .98), (x, 2.74, .98)], .009, ink, smooth=0, m=6); cyl(.1, .035, brass, (x, 2.73, .98)); cyl(.1, .035, brass, (x, 2.17, .98))
    f = lambda y0, y1: [(.155 + .055 * math.sin(PI * (y - 2.18) / .54) + .008 * math.cos((y - 2.18) * 70), y) for y in [y0 + (y1 - y0) * k / 14 for k in range(15)]]
    lathe(f(2.45, 2.72), M('lanr', '#e2452f', .7), (x, 0, .98), n=28); lathe(f(2.18, 2.45), M('lanb', '#2f6f9a', .7), (x, 0, .98), n=28); tube([(x, 2.15, .98), (x, 1.98, .98)], lambda t: .012 + .02 * t, brass, smooth=0, m=8)
# 종이봉투와 집게
for i in range(4): box((.24, .32 - .03 * i, .012), M('paper', '#d9b583', .9), (1.72, 1.29, .1 + i * .05), (-.12, .1 * i, 0), bev=.004)
tube([(.42, 1.15, .55), (.75, 1.17, .5), (1.05, 1.15, .52)], .014, steel, m=6); tube([(.42, 1.15, .55), (.75, 1.17, .62), (1.05, 1.15, .6)], .014, steel, m=6)
asset('cart', .6, dist=.5)
# 큰 간판
teal = M('teal', '#14505c', .5)
box((4.5, 1.2, .2), brass, (0, .6, 0), bev=.09, seg=5, cuts=4); box((4.34, 1.04, .2), teal, (0, .6, .03), bev=.07, seg=5, cuts=4)
for x in (-1.5, 1.5): tube([(x, .1, -.05), (x, -.45, -.1)], .04, steel, smooth=0); tube([(x, .9, -.1), (x, -.35, -.6)], .025, steel, smooth=0)
P = 2 * (4.2 + .92); n = 36
for k in range(n):
    d = k / n * P; x, y = (-2.1 + d, 1.06) if d < 4.2 else (2.1, 1.06 - (d - 4.2)) if d < 5.12 else (2.1 - (d - 5.12), .14) if d < 9.32 else (-2.1, .14 + (d - 9.32))
    sph(.043, M('bulbA', '#ffe28a', emit=True) if k % 2 else M('bulbB', '#fff6dc', emit=True), (x, y, .145), n=12)
random.seed(6)
grid(lambda u, v: ((u - .5) * 4.46, 1.19 + (.13 + .05 * noise.noise(Vector((u * 9, 1, 0)))) * max(0, 1 - abs(2 * v - 1) ** 3) * (1 - abs(2 * u - 1) ** 12) - (.1 + .1 * noise.noise(Vector((u * 14, 5, 0)))) * max(0, v - .82) / .18, -.13 + .28 * v), 80, 14, snow, solid=.01)
asset('marquee', .5)
export(sys.argv[-1])
