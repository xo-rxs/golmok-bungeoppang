import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
snow = M('snow', '#f7fbfc', .9); lit = M('lit', '#ffd68a', emit=True); dim = M('dim', '#56757e', .25); frame = M('frame', '#5a4338', .7); stone = M('stone', '#c9cdca', .9); red = M('red', '#d23a26', .7); cream = M('cream', '#fff4e4', .8)
shops = [('#d8402c', '#e8d9c4', 4.4, 4.2), ('#22707a', '#c98f6b', 4, 5.4), ('#3d8a5a', '#dfe5e2', 3.6, 4.4), ('#e9a63a', '#a86a58', 4.2, 5.8), ('#3f5f8f', '#d9c6ae', 4.4, 4.8), ('#b65a7c', '#b9c4c2', 4, 5.2)]
random.seed(11); x = -12.4
for n, (sg, wl, w, h) in enumerate(shops):
    cx = x + w / 2; x += w + .15; Z = -10; wall = M('wall%d' % n, wl, .9); sign = M('sign%d' % n, sg, .6)
    box((w, h, 4), wall, (cx, h/2 - 1.6, Z - 2), bev=.04, cuts=9); box((w + .12, .3, 4.1), stone, (cx, -1.48, Z - 1.98), bev=.04)
    if n % 2:   # 벽돌 띠
        for k in range(7): box((w + .03, .03, .04), stone, (cx, 1.4 + k * .4 if 1.4 + k * .4 < h - 1.8 else 1.4, Z + .005), bev=.006)
    box((w + .3, .2, .5), cream, (cx, h - 1.68, Z + .02), bev=.05); box((w + .34, .34, 4.4), snow, (cx, h - 1.46, Z - 1.95), bev=.15, seg=4, cuts=4, disp=.08, dscale=1.6)
    for k in range(9):
        q = -w/2 + .2 + k * (w - .4) / 8
        if random.random() < .6: lathe([(.045, 0), (.03, -.12), (0, -.22 - .16 * random.random())], snow, (cx + q, h - 1.62, Z + .24), n=8)
    box((w * .9, .86, .16), sign, (cx, .75, Z + .06), bev=.05, seg=3); box((w * .92, .1, .24), snow, (cx, 1.2, Z + .08), bev=.045, seg=3, cuts=3, disp=.03)
    W = w * .84; box((W, 1.78, .1), frame, (cx, -.62, Z + .0), bev=.02)
    for k, (a, b) in enumerate(((-.5, -.17), (-.15, .15), (.17, .5))):
        box(((b - a) * W - .07, 1.6 if k != 1 else 1.7, .04), lit, (cx + (a + b) / 2 * W, -.62, Z + .05), bev=0)
        if k != 1: box(((b - a) * W - .07, .04, .05), frame, (cx + (a + b) / 2 * W, -.25, Z + .07), bev=.008); box(((b - a) * W - .1, .34, .05), wall, (cx + (a + b) / 2 * W, -1.27, Z + .07), bev=.015)
    box((.04, .3, .06), M('knob', '#d99b36', .3, .8), (cx + .1 * W, -.72, Z + .1), bev=.01); box((.9, .1, .5), snow, (cx, -1.56, Z + .35), bev=.04)
    for f in range(int((h - 3) / 1.25)):
        for s in (-1, 1):
            X, Y = cx + s * w * .22, 1.9 + f * 1.25; on = random.random() < .62; box((1.02, .92, .1), frame if n % 2 else cream, (X, Y, Z + .01), bev=.025); box((.86, .76, .05), lit if on else dim, (X, Y, Z + .05), bev=0); box((.035, .76, .05), frame if n % 2 else cream, (X, Y, Z + .075), bev=.006); box((.86, .035, .05), frame if n % 2 else cream, (X, Y + .08, Z + .075), bev=.006); box((1.16, .13, .28), snow, (X, Y - .5, Z + .12), bev=.055, seg=3, cuts=2, disp=.03)
    # 가게 앞 물건
    if n in (0, 3): 
        for k in range(3): box((.5, .34, .4), M('crate', '#b27a46', .85), (cx + w * .32, -1.42 + k * .34 * (k < 2), Z + .65 + .1 * k), (0, k * .2, 0), bev=.03)
    if n in (1, 4): cyl(.22, .4, M('pot', '#a85a3a', .8), (cx - w * .4, -1.4, Z + .6), r2=.28); sph(.34, M('bush', '#2f6b5b', .9), (cx - w * .4, -1.0, Z + .6), disp=.06, dscale=8, n=30); sph(.27, snow, (cx - w * .4, -.83, Z + .6), (1, .6, 1), disp=.05, dscale=9, n=18)
asset('shops', .6, dist=.8)
# 눈 쌓인 나무
g = M('pine', '#2f6b5b', .9); cyl(.14, .9, M('bark', '#5a4338', .9), (0, .4, 0), r2=.1)
for i in range(4):
    R, y, hh = 1.06 - i * .22, .72 + i * .56, .95; w = lambda a, yy, i=i: 1 + .09 * math.sin(a * 9 + i) + .03 * math.sin(a * 23)
    lathe([(0, y + .12), (R * .55, y + .1), (R, y - .04), (R * .96, y + .06), (R * .6, y + hh * .5), (R * .24, y + hh * .92), (0, y + hh)], g, n=54, wob=w); lathe([(R * .99, y - .0), (R * 1.0, y + .06), (R * .66, y + hh * .5), (R * .3, y + hh * .93), (0, y + hh * 1.04)], snow, n=54, wob=lambda a, yy, i=i, y=y, hh=hh: w(a, yy) * (1 if yy > y + .2 else .84 + .16 * math.sin(a * 5 + i * 2)))
asset('tree', .6)
# 가로등
ir = M('ironw', '#33413f', .5, .4); lathe([(0, 0), (.2, 0), (.2, .12), (.13, .2), (.09, .5), (.065, .6), (.055, 3.9), (.09, 3.95), (.05, 4.05), (0, 4.05)], ir, n=20); tor(.12, .025, ir, (0, 3.6, 0), (PI/2, 0, 0), n=20); lathe([(.1, 4.05), (.19, 4.2), (.22, 4.42), (.17, 4.62), (0, 4.68)], M('lamp', '#fff0c4', emit=True), n=24, sub=1); lathe([(.27, 4.6), (.2, 4.7), (.05, 4.82), (0, 4.9)], ir, n=20); lathe([(.24, 4.66), (.19, 4.77), (.05, 4.88), (0, 4.93)], snow, n=20); asset('lamp', .4)
# 눈사람
sph(.62, snow, (0, .5, 0), (1, .95, 1), n=36, disp=.05, dscale=4); sph(.43, snow, (0, 1.32, 0), n=30, disp=.03, dscale=5); tor(.33, .085, red, (0, 1.02, .02), (PI/2, 0, 0), n=36, wob=lambda t, a: 1 + .07 * math.sin(t * 90)); box((.15, .4, .06), red, (.2, .82, .53), (-.3, 0, .1), bev=.02)
ink = M('ink', '#2a1c18', .4)
for s in (-1, 1): sph(.045, ink, (s * .14, 1.42, .4), n=12); sph(.07, M('pink', '#f08f7e', .8), (s * .25, 1.3, .35), (1, .8, .4), (0, s * .6, 0), n=12); tube([(s * .5, .7, .05), (s * .85, .95, .12), (s * 1.05, 1.2, .12)], lambda t: .03 - .01 * t, M('bark', '#5a4338'), m=7); tube([(s * .85, .95, .12), (s * 1.02, .93, .16)], .017, M('bark', '#5a4338'), smooth=0, m=6)
lathe([(.055, 0), (.035, .17), (0, .34)], M('carrot', '#ee7b2a', .6), (0, 1.33, .4), (PI/2, 0, 0), n=14, sub=1); tube([(math.cos(a) * .12, 1.24 - math.sin(a) * .07, .415) for a in [i / 6 * PI for i in range(7)]], .014, ink, smooth=0, m=6)
for k in range(3): sph(.045, ink, (0, .78 - k * .2, .56 + .04 * k), n=12)
cyl(.4, .05, M('hat', '#33363c', .7), (0, 1.66, -.02), (-.1, 0, 0), n=30); cyl(.25, .36, MATS['hat'], (0, 1.85, -.04), (-.1, 0, 0), n=30); cyl(.257, .08, red, (0, 1.73, -.03), (-.1, 0, 0), n=30); asset('snowman', .5)
# 길가 눈더미와 작은 울타리
random.seed(5)
for i in range(26): q = -13 + i * 1.05; sph(.5 + .3 * random.random(), snow, (q, -1.72, -9.0 + .3 * random.random()), (1.5, .55 + .3 * random.random(), .75), n=20, disp=.08, dscale=3); sph(.4 + .2 * random.random(), snow, (q + .4, -1.72, -5.2 + .3 * random.random()), (1.7, .55, .8), n=18, disp=.07, dscale=3)
asset('drift', .5)
export(sys.argv[-1])
