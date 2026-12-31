import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *
# 팁통: 나무 받침 위 유리병, 놋쇠 테두리, 노끈 리본. 동전과 지폐는 따로 만들어 게임에서 쌓는다
glass = M('tipglassm', '#d3eef0', .06, 0, alpha=.2); lip = M('tiplip', '#e4f6f6', .08, 0, alpha=.5)
wood = M('tipwood', '#8a5a34', .7); brass = M('tipbrass', '#d9a441', .3, .85); twine = M('twine', '#c79a5e', .95); red = M('tipred', '#cf3a27', .8)
silver = M('coinsilver', '#d5d8dc', .3, .8); gold = M('coingold', '#e0a63c', .3, .8); note = M('noteg', '#8fc0a0', .85); notey = M('notey', '#edbf6a', .85); ink = M('noteink', '#3d6b55', .85); inky = M('noteinky', '#a86a1f', .85)
random.seed(8)
# 받침: 나이테가 살짝 울퉁불퉁한 원판
lathe([(0, 0), (.45, 0), (.47, .02), (.47, .07), (.45, .09), (0, .09)], wood, n=56, wob=lambda a, y: 1 + .012 * math.sin(a * 5) + .006 * math.sin(a * 13))
for q in (.16, .27, .37): tor(q, .004, wood, (0, .091, 0), (PI / 2, 0, 0), n=48, m=5)
# 병목의 놋쇠 고리와 노끈
lathe([(.335, .86), (.352, .86), (.357, .875), (.357, .915), (.352, .93), (.335, .93)], brass, n=56)
for k in range(3): tor(.336 + .004 * (k % 2), .013, twine, (0, .79 + k * .021, 0), (PI / 2, 0, 0), n=64, m=7, wob=lambda u, a: 1 + .16 * math.sin(u * 2 * PI * 40 + a))
wb = lambda t: .0115
for s in (-1, 1):
    tube([(0, .812, .35), (s * .07, .87, .375), (s * .145, .868, .368), (s * .135, .806, .37), (s * .05, .8, .37), (0, .812, .355)], wb, twine, m=7)
    tube([(0, .812, .355), (s * .05, .76, .385), (s * .075, .69, .4), (s * .105, .645, .4)], wb, twine, m=7)
sph(.026, twine, (0, .812, .365), n=12)
asset('tipjar', .6, dist=.25)
# 유리: 도톰한 바닥과 어깨, 위로 열린 입구
lathe([(0, .1), (.34, .1), (.385, .125), (.4, .17), (.4, .66), (.385, .73), (.345, .785), (.325, .82), (.325, .95), (.338, .965), (.33, .98), (.312, .97), (.308, .82), (.33, .775), (.37, .72), (.384, .65), (.384, .18), (.36, .145), (0, .135)], glass, n=64)
asset('tipglass', 0)
tor(.325, .017, lip, (0, .968, 0), (PI / 2, 0, 0), n=56, m=8); tor(.365, .02, lip, (0, .128, 0), (PI / 2, 0, 0), n=56, m=8)
asset('tiplip', 0)
# 동전: 테두리가 도드라지고 앞뒤에 붕어빵이 새겨졌다. 가운데가 원점
def coin(m, name, r):
    h = .013; lathe([(0, -h * .7), (r * .84, -h * .7), (r * .88, -h), (r * .97, -h), (r, -h * .7), (r, h * .7), (r * .97, h), (r * .88, h), (r * .84, h * .7), (0, h * .7)], m, n=20)
    for s in (-1, 1):
        y = s * h * .75; sph(r * .4, m, (-r * .1, y, 0), (1.15, .16, .72), n=10)
        for k in (-1, 1): sph(r * .2, m, (r * .5, y, k * r * .14), (1.0, .2, .55), (0, k * .55, 0), n=6)
    asset(name, .35, dist=.05)
coin(silver, 'coin_s', .115); coin(gold, 'coin_g', .102)
# 지폐: 세로로 접혀 비스듬히 꽂힌다
def bill(m, k, name, bend):
    f = lambda u, v: ((u - .5) * .27, (v - .5) * .6, .045 * math.sin(u * PI) + bend * math.sin(v * 2.6) + .012 * math.sin(v * 14 + u * 3))
    g = lambda a, b, c, d, z: (lambda u, v: (lambda p: (p[0], p[1], p[2] + z))(f(a + (b - a) * u, c + (d - c) * v)))
    grid(f, 12, 26, m, solid=.006)
    for z in (.0045, -.0095):
        for q in (.07, .9): grid(g(.1, .9, q, q + .03, z), 10, 2, k, solid=.003)
        grid(g(.1, .13, .12, .88, z), 2, 20, k, solid=.003); grid(g(.87, .9, .12, .88, z), 2, 20, k, solid=.003)
        grid(lambda u, v: (lambda p: (p[0], p[1], p[2] + z))(f(.5 + .2 * u * math.cos(v * 2 * PI), .7 + .085 * u * math.sin(v * 2 * PI))), 3, 22, k, solid=.003)
    asset(name, .45, dist=.12)
bill(note, ink, 'bill_g', .05); bill(notey, inky, 'bill_y', -.06)
export(sys.argv[-1])
