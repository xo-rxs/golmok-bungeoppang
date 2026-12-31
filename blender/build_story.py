import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
hat = M('hat', '#3f5f8f', .85); band = M('band', '#d99b36', .5); kraft = M('kraft', '#d8b27c', .92); kraftd = M('kraftd', '#b98d57', .95); red = M('stamp', '#cf3a27', .8); gold = M('goldm', '#e2a93a', .28, .85); wood = M('basew', '#6e4327', .6); ink = M('stache', '#2b211d', .6)
random.seed(3)
# 종이봉투: 위가 벌어지고 톱니로 잘린 입구, 앞면에 붕어빵 도장
def side(u, v):
    a = u * 4; k = int(a) % 4; f = a - int(a); w, d = .34 + .03 * v, .2 + .035 * v; y = .92 * v
    c = [(-w, d), (w, d), (w, -d), (-w, -d)]; p, q = c[k], c[(k + 1) % 4]; x, z = p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f
    b = .02 * noise.noise(Vector((x * 4, y * 4, z * 4))); 
    if k in (1, 3): x *= 1 - .13 * math.sin(PI * f) * v
    if v > .97: y += .03 * abs(math.sin(u * 60 * PI))
    return (x + b, y, z + b)
grid(side, 120, 26, kraft, wrap=True, solid=.012)
box((.66, .02, .38), kraftd, (0, .012, 0), bev=.004)
def stamp(u, v):   # 납작한 물고기 도장
    x = (u - .5) * .4; h = .085 * math.sqrt(max(0, 1 - ((u - .42) / .42) ** 2)) if u < .8 else .02 + (u - .8) * .42
    return (x, .46 + (v - .5) * 2 * h, .222 + .012)
grid(stamp, 30, 8, red, solid=.006); sph(.013, kraft, (-.13, .48, .247), (1, 1, .5), n=10)
tor(.215, .008, red, (0, .46, .232), n=48, m=6)
asset('pbag', .6, dist=.3)
# 중절모
lathe([(.44, .98), (.47, .99), (.76, .985), (.79, 1.0), (.77, 1.02), (.5, 1.03), (.47, 1.06), (.46, 1.3), (.42, 1.41), (.3, 1.44), (.12, 1.39), (0, 1.375)], hat, n=72, wob=lambda a, y: 1 + (.05 * abs(math.cos(a)) if y < 1.03 else -.03 * abs(math.sin(a)) * (y - 1.03) * 2))
lathe([(.472, 1.04), (.482, 1.05), (.478, 1.13), (.468, 1.14)], band, n=64); asset('hat_fedora', .5, dist=.2)
# 베레모
lathe([(.47, .9), (.5, .93), (.6, 1.0), (.6, 1.08), (.48, 1.17), (.25, 1.215), (0, 1.22)], hat, (.07, 0, -.02), (0, 0, -.14), n=64, wob=lambda a, y: 1 + .02 * math.sin(a * 3 + y * 6)); tube([(.24, 1.18, -.02), (.26, 1.27, -.02)], .018, hat, smooth=0, m=8); asset('hat_beret', .5, dist=.2)
# 콧수염
for s in (-1, 1): tube([(s * .012, .575, .455), (s * .07, .585, .458), (s * .15, .565, .436), (s * .215, .6, .40)], lambda t: .034 * (1 - t) ** .7 + .004, ink, m=10)
asset('stache', .3)
# 우승컵: 붕어빵이 올라앉은 금컵
box((.62, .16, .42), wood, (0, .08, 0), bev=.025, seg=3); box((.34, .08, .012), gold, (0, .085, .212), bev=.004)
lathe([(.0, .16), (.2, .16), (.19, .2), (.07, .25), (.05, .36), (.09, .43), (.24, .52), (.31, .68), (.33, .88), (.35, .9), (.33, .92), (.3, .9), (.27, .7), (.18, .56), (0, .52)], gold, n=56)
for s in (-1, 1): tor(.15, .026, gold, (s * .37, .74, 0), arc=2 * PI, n=32)
sph(.17, gold, (0, 1.05, 0), (1.35, .85, .5), n=28); 
for s in (-1, 1): tube([(.18, 1.05, 0), (.28, 1.05 + s * .07, 0), (.36, 1.05 + s * .15, 0)], lambda t: .035 + .02 * t, gold, m=8)
sph(.02, ink, (-.14, 1.08, .075), n=10); asset('trophy', .5, dist=.3)
export(sys.argv[-1])
