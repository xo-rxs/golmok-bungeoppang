import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
coat = M('coat', '#ffffff', .85); skin = M('skin', '#ffffff', .6); scarf = M('scarf', '#ffffff', .95); hair = M('hair', '#ffffff', .6); hat = M('hat', '#ffffff', .95); wool = M('wool', '#f3efe6', .95); ink = M('ink', '#2a1c18', .3); pink = M('pink', '#f08f7e', .8); brass = M('brass', '#d99b36', .3, .7)
def head():
    sph(.44, skin, (0, .68, 0), (1.03, .97, .97), n=36)
    for s in (-1, 1): sph(.085, skin, (s * .445, .66, -.01), (.55, 1, .8), n=16)
    sph(.034, M('nose', '#e59a80', .6), (0, .625, .425), (1.2, .85, .7), n=12)
def arms(m, mit):
    for s in (-1, 1):
        tube([(s * .4, -.02, .02), (s * .53, -.2, .12), (s * .5, -.42, .34), (s * .36, -.46, .5)], lambda t: .15 - .025 * t, m, m=16, smooth=6); tor(.115, .035, wool, (s * .39, -.455, .47), (.3, s * -.9, 0), n=20, m=8)
        sph(.115, mit, (s * .3, -.455, .56), (1, .9, 1.1), n=18); sph(.05, mit, (s * .27, -.36, .57), (1, 1.3, 1), n=12)
def neck():
    tor(.27, .1, scarf, (0, .2, .02), (PI/2, 0, 0), n=40, m=14, wob=lambda t, a: 1 + .07 * math.sin(t * 2 * PI * 14)); tor(.25, .085, scarf, (0, .3, 0), (PI/2 + .12, 0, 0), n=40, m=12, wob=lambda t, a: 1 + .07 * math.sin(t * 2 * PI * 12))
    sph(.095, scarf, (.17, .16, .32), (1.1, 1, .8), n=16)
    for k, x in enumerate((.12, .25)): grid(lambda u, v, x=x, k=k: (x + (u - .5) * (.13 + .02 * v) + .02 * math.sin(v * 3 + k), .12 - v * (.42 - .08 * k), .39 + .06 * v + .012 * math.cos(u * 6 * PI)), 12, 8, scarf, solid=.04)
def torso(prof, m, ridges=0): lathe(prof, m, n=40, sub=1, wob=(lambda a, y: 1 + .012 * math.sin(a * 9 + y * 5)) if not ridges else None)
base = [(0, -1.5), (.5, -1.5), (.56, -1.45), (.56, -1.1), (.53, -.7), (.48, -.35), (.42, -.05), (.32, .12), (.2, .2), (0, .24)]
# 더플코트(학생·꼬마)
torso(base, coat); arms(coat, scarf); neck(); head()
grid(lambda u, v: ((u - .5) * .13, -.02 - v * 1.2, .42 + .13 * math.sin(min(1, v * 1.2) * PI / 2) + .012), 4, 12, coat, solid=.02)
for i in range(3): y = -.3 - i * .24; z = .53 + i * .02; tube([(-.1, y, z), (.1, y, z)], .02, wool, smooth=0, m=8); tube([(-.045, y, z + .012), (.045, y, z + .012)], .034, M('toggle', '#8a5a2c', .5), smooth=0, m=10)
for s in (-1, 1): box((.24, .2, .05), coat, (s * .28, -.86, .46), (0, s * .5, 0), bev=.025, seg=3)
asset('p_coat', .6)
# 정장 코트(직장인)
torso(base, coat); arms(coat, M('glove', '#3a2f2c', .7)); neck(); head()
for s in (-1, 1): grid(lambda u, v, s=s: (s * (.02 + .2 * u * (1 - v) + .03), .1 - v * .55, .36 + .17 * math.sin(v * PI / 2) - .06 * u * (1 - v) + .02), 6, 8, coat, solid=.03)
for i in range(3):
    for s in (-1, 1): cyl(.032, .02, M('btn', '#2a2320', .3), (s * .11, -.55 - i * .2, .545 + i * .01), (PI/2, 0, 0), n=14, bev=.005)
box((.34, .26, .1), M('bag', '#8a5a3c', .5), (.52, -.78, .34), (0, .3, 0), bev=.03, seg=3); asset('p_suit', .6)
# 누빔 조끼(할머니)
lathe([(0, -1.5), (.5, -1.5)] + [(.57 - .18 * max(0, (y + .75) / .9) ** 2 + .03 * abs(math.sin((y + 1.5) * PI / .2)), y) for y in [(-1.48 + i * .05) for i in range(32)]] + [(.24, .16), (0, .22)], coat, n=40); arms(M('knit', '#efe3d2', .95), scarf); neck(); head()
for i in range(26): a = i * 2.4; y = -.95 + (i % 9) * .1; r = .575 - .16 * max(0, (y + .75) / .9) ** 2; [sph(.03, M('flower', '#ffe3ea', .8), (math.sin(a) * r + .035 * math.cos(k * 2.1) * math.cos(a), y + .035 * math.sin(k * 2.1), math.cos(a) * r), (1, 1, 1), n=8) for k in range(3)]
for s in (-1, 1): tor(.105, .013, brass, (s * .17, .69, .432), (0, s * .22, 0), n=30, m=8); tube([(s * .275, .7, .41), (s * .43, .7, .12)], .01, brass, smooth=0, m=6)
tube([(-.066, .7, .447), (0, .715, .455), (.066, .7, .447)], .01, brass, m=6); asset('p_granny', .6)
# 사장님: 스웨터에 앞치마
torso(base, coat); arms(coat, M('mitt', '#d23a26', .9)); neck(); head(); apron = M('apron', '#fff1da', .85)
def body_r(y): return next((a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) for a, b in zip(base[1:], base[2:]) if a[1] <= y <= b[1] and b[1] > a[1]), .3)
def ap(u, v, k=.03): y = -.12 - 1.2 * v; w = (.55 + .5 * min(1, max(0, (v - .18) * 4))); a = (u - .5) * 2 * w; r = body_r(y) + k; return (math.sin(a) * r, y, math.cos(a) * r)
grid(ap, 22, 22, apron, solid=.018); grid(lambda u, v: ap(.3 + .4 * u, .55 + .2 * v, .055), 10, 6, M('pocket', '#e9a63a', .85), solid=.014)
for s in (-1, 1): tube([(s * .2, -.12, .41), (s * .24, .04, .32), (s * .2, .16, .2)], .024, apron, m=8)
asset('p_vendor', .6)
def bandana(u, v): a, t = u * 2 * PI, v * PI * .5; y = math.cos(t); sn = math.sin(t); return (math.sin(a) * sn * .5, .79 + y * .43 + .1 * math.cos(a) * sn, math.cos(a) * sn * .495 - .02)
grid(bandana, 48, 16, hat, wrap=True, solid=.014)
for s in (-1, 1): tube([(0, .74, -.51), (s * .13, .72, -.6), (s * .2, .56, -.62)], lambda t: .03 + .035 * t, hat, m=8)
sph(.06, hat, (0, .74, -.53), n=14)
for i in range(9): a = (i - 4) * .3; sph(.028, wool, (math.sin(a) * .5, .93 + .02 * (i % 2), math.cos(a) * .5 - .015), (1, 1, .5), (0, a, 0), n=10)
asset('hat_bandana', .45, dist=.2)
# 머리카락: 두피 구면을 머리선 아래에서 안쪽으로 접는다
def cap(line, R=.49, tex=.012, freq=26, mat=hair, c=(0, .7, -.02)):
    def f(u, v):
        a, t = u * 2 * PI, v * PI; y = math.cos(t); s = math.sin(t); fr = math.cos(a); L = line(a, fr); k = max(0, min(1, (y - L + .06) / .12)); k = k * k * (3 - 2 * k); r = (.36 + (R - .36) * k) * (1 + tex * math.sin(a * freq) * s * k)
        return (c[0] + math.sin(a) * s * r * 1.03, c[1] + y * r, c[2] + fr * s * r)
    grid(f, 96, 44, mat, wrap=True)
front = lambda fr, a: max(0, fr)
cap(lambda a, fr: .52 * front(fr, a) ** .6 - .35 + (.05 * abs(math.sin(a * 5)) if fr > 0 else 0) - .25 * max(0, -fr)); tube([(0, 1.17, -.05), (.03, 1.25, -.03), (.09, 1.27, 0)], lambda t: .022 * (1 - t) + .003, hair, m=8); asset('h_short', .55, dist=.25)
cap(lambda a, fr: .3 - .45 * max(0, -fr) - .12 * (1 - abs(fr)), .505, .008, 40); asset('h_bowl', .55, dist=.25)
cap(lambda a, fr: .5 * front(fr, a) ** .5 - .3 + .04 * abs(math.sin(a * 3)), .495, .012, 30)
for i in range(13): a = PI * .5 + PI * i / 12; x, z = math.cos(a + PI/2) * -1, 0; q = -PI * .55 + PI * 1.1 * i / 12 + PI; tube([(math.sin(q) * .43, .82, math.cos(q) * .43 - .02), (math.sin(q) * .5, .5, math.cos(q) * .46 - .04), (math.sin(q) * .49, .2, math.cos(q) * .44 - .06), (math.sin(q) * .43, -.02, math.cos(q) * .4 - .05)], lambda t: .095 * (1 - .55 * t ** 3), hair, m=10)
asset('h_long', .55, dist=.25)
random.seed(8)
for i in range(46):
    t = (i + .5) / 46; y = 1 - t * 1.25; r = math.sqrt(max(0, 1 - y * y)); a = i * 2.39996; x, z = math.cos(a) * r, math.sin(a) * r
    if z > .35 and y < .52: continue
    sph(.125, hair, (x * .44, .72 + y * .43, z * .43 - .03), n=16, disp=.03, dscale=14.)
asset('h_granny', .6, dist=.2)
# 모자
lathe([(.5, .84), (.505, .98), (.46, 1.14), (.34, 1.27), (.17, 1.335), (0, 1.35)], hat, n=72, wob=lambda a, y: 1 + .014 * math.sin(a * 24)); lathe([(.475, .78), (.535, .79), (.55, .87), (.535, .95), (.48, .96)], wool, n=96, wob=lambda a, y: 1 + .016 * math.sin(a * 32)); sph(.15, wool, (0, 1.44, 0), n=36, disp=.045, dscale=17.); asset('hat_beanie', .5, dist=.2)
tor(.51, .028, hat, (0, .7, 0), arc=PI, n=36)
for s in (-1, 1): cyl(.12, .06, M('muffin', '#d9d2c6', .8), (s * .485, .67, 0), (0, 0, PI/2)); sph(.155, hat, (s * .53, .67, 0), (.7, 1, 1), n=36, disp=.035, dscale=16.)
asset('hat_muff', .5, dist=.2)
for s in (-1, 1): tube([(s * .24, .1, .36), (s * .27, -.15, .48), (s * .3, -.5, .54), (s * .36, -.75, .47)], .045, hat, m=8, s=(1, 1, 1))
box((.62, .75, .28), hat, (0, -.32, -.55), bev=.1, seg=4); asset('bag', .4)
# 표정
def eyes(sad):
    for s in (-1, 1):
        sph(.052, ink, (s * .17, .7, .415), (1, 1.3, .5), n=18); sph(.016, wool, (s * .17 + .016, .725, .444), n=8); sph(.08, pink, (s * .285, .585, .345), (1, .75, .3), (0, s * .6, 0), n=16)
        tube([(s * .12, .81 + (.0 if sad else .015), .405), (s * .17, .825 + (.0 if sad else .015), .4), (s * .225, .81 + (.03 if sad else 0), .385)], .011, ink, m=6)
eyes(0); tube([(math.cos(a) * .085, .575 - math.sin(a) * .075, .435 - .1 * math.cos(a) ** 2 * .2) for a in [i / 10 * PI for i in range(11)]], .013, ink, smooth=0, m=8); asset('face_smile', 0)
eyes(1); tube([(math.cos(a) * .075, .49 + math.sin(a) * .06, .425) for a in [i / 10 * PI for i in range(11)]], .013, ink, smooth=0, m=8); asset('face_sad', 0)
# 길고양이
fur = M('fur', '#ffffff', .9); fur2 = M('fur2', '#f7efe2', .9)
sph(.42, fur, (0, .08, 0), (1, 1.15, .92), n=32); sph(.3, fur2, (0, .02, .17), (.95, 1.15, .85), n=26); sph(.41, fur, (0, .72, .08), (1.12, .92, .95), n=36); sph(.17, fur2, (0, .6, .36), (1.25, .8, .8), n=22)
for s in (-1, 1):
    lathe([(.17, 0), (.12, .14), (.035, .28), (0, .3)], fur, (s * .27, .96, .06), (0, 0, -s * .28), n=24, sub=1); lathe([(.1, 0), (.07, .1), (0, .2)], pink, (s * .265, .985, .12), (.12, 0, -s * .28), n=16); sph(.125, fur2, (s * .19, -.24, .36), (.95, .8, 1.15), n=18); sph(.055, ink, (s * .17, .76, .435), (1, 1.25, .45), n=16); sph(.017, wool, (s * .17 + .017, .785, .463), n=8)
    for k in (-1, 0, 1): tube([(s * .16, .61 + k * .025, .47), (s * .44, .63 + k * .07, .42)], .005, wool, smooth=0, m=5)
    tube([(0, .6, .5), (s * .035, .565, .5), (s * .08, .585, .485)], .01, ink, m=6)
sph(.03, pink, (0, .64, .495), (1.2, .8, .7), n=12)
for x in (-.12, 0, .12): tube([(x * .8, .99, .36), (x, 1.07, .2), (x, 1.1, .04)], .02, M('fur3', '#8a5a3c', .9), m=8)
tor(.3, .035, M('collar', '#d23a26', .5), (0, .42, .06), (PI/2 + .15, 0, 0), n=32); sph(.055, brass, (0, .36, .37), n=14)
tube([(.3, -.2, -.1), (.62, -.12, -.1), (.72, .2, -.1), (.62, .5, -.1), (.7, .66, -.1)], .075, fur, m=14, smooth=7); sph(.076, fur2, (.7, .67, -.1), n=14)
for k in range(3):
    for s in (-1, 1): box((1.1, .15, .05), M('crate', '#b27a46', .8), (0, -.45 - k * .18, s * .4), bev=.012); box((.05, .15, .84), MATS['crate'], (s * .53, -.45 - k * .18, 0), bev=.012)
box((1.06, .05, .8), MATS['crate'], (0, -.36, 0), bev=.012); asset('cat', .55)
export(sys.argv[-1])
