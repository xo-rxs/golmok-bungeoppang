import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *; import fishshape as FS
iron = M('iron', '#4b474b', .42, .55); black = M('black', '#2a272b', .5, .5); steel = M('steel', '#c3c9cd', .3, .75); red = M('red', '#d23a26', .5); cream = M('cream', '#fff4e4', .75); brass = M('brass', '#d99b36', .32, .8); wood = [M('wood%d' % i, c, .7) for i, c in enumerate(('#b97a45', '#ad6f3d', '#c4864f', '#b3743f'))]; grip = M('grip', '#7a4526', .6)
CW, CD = 1.42, 1.02
def cell(name, thick):
    X, Y, H, _ = FS.half(60, 30, 0); X, Y, H = X * 1.035, Y * 1.035, H * 1.06; nv = X.shape[1]; bm = bmesh.new()
    V = [[bm.verts.new((X[i, j], -H[i, j], -Y[i, j])) for j in range(nv)] for i in range(X.shape[0])]
    for i in range(X.shape[0] - 1):
        for j in range(nv - 1): bm.faces.new((V[i][j], V[i+1][j], V[i+1][j+1], V[i][j+1]))
    e = bmesh.ops.extrude_edge_only(bm, edges=[e for e in bm.edges if e.is_boundary])['geom']; top = [v for v in e if isinstance(v, bmesh.types.BMVert)]
    for v in top: v.co.y = .1
    bmesh.ops.contextual_create(bm, geom=[x for x in e if isinstance(x, bmesh.types.BMEdge) and x.is_boundary])   # 위를 막아 닫힌 입체로
    cut = put(bm, iron); PARTS.pop()
    plate = box((CW - .045, .32, CD - .045), iron, (0, -.16, 0), bev=.045, seg=3); q = plate.modifiers.new('c', 'BOOLEAN'); q.operation = 'DIFFERENCE'; q.object = cut; q.solver = 'EXACT'
    bpy.context.view_layer.update(); new = bpy.data.meshes.new_from_object(plate.evaluated_get(bpy.context.evaluated_depsgraph_get())); plate.modifiers.clear(); assert len(new.vertices) > 1200, len(new.vertices); plate.data = new; new.materials.clear(); new.materials.append(iron); new.polygons.foreach_set('material_index', [0] * len(new.polygons)); bpy.data.objects.remove(cut)
    m = brass if thick else iron
    p = [(-.655, .012, -.455), (.655, .012, -.455), (.655, .012, .455), (-.655, .012, .455)]
    for a, b in zip(p, p[1:] + p[:1]): L = abs(a[0]-b[0]) + abs(a[2]-b[2]); box((L if a[2] == b[2] else .022, .026 if thick else .016, L if a[0] == b[0] else .022), m, ((a[0]+b[0])/2, .004, (a[2]+b[2])/2), bev=.006)
    if thick:
        for x in (-.6, .6):
            for z in (-.4, .4): sph(.035, brass, (x, .008, z), (1, .6, 1), n=14)
    asset(name, .7, 32, .3)
cell('cell', 0); cell('cell2', 1)
def grill(cols, rows):
    w, d = cols * CW + .34, rows * CD + .34
    box((w, .3, d), steel, (0, -.52, 0), bev=.05, seg=3, cuts=5)
    box((w - .2, .05, d - .2), M('glow', '#ff6a1a', emit=True), (0, -.345, 0), bev=0)
    for s in (-1, 1):
        tube([(-w/2 + .06, -.08, s * (d/2 - .05)), (w/2 - .06, -.08, s * (d/2 - .05))], .026, iron, smooth=0)
        tube([(s * (w/2 - .05), -.08, -d/2 + .06), (s * (w/2 - .05), -.08, d/2 - .06)], .026, iron, smooth=0)
        for i in range(cols * 2 + 1): box((.075, .34, .075), iron, (-w/2 + .06 + i * (w - .12) / (cols * 2), -.24, s * (d/2 - .05)), bev=.014)
        for z in (-1, 1): cyl(.07, .1, black, (s * (w/2 - .2), -.68, z * (d/2 - .2)))
        tube([(s * w/2, -.46, -.28), (s * (w/2 + .14), -.44, -.24), (s * (w/2 + .14), -.44, .24), (s * w/2, -.46, .28)], .032, grip)
    box((w - .3, .17, .03), black, (0, -.52, d/2 + .008), bev=.012)
    for i in range(cols):
        x = -w/2 + .46 + i * .46; cyl(.095, .05, steel, (x, -.52, d/2 + .035), (PI/2, 0, 0), bev=.012); cyl(.072, .09, red, (x, -.52, d/2 + .09), (PI/2, 0, 0), r2=.062, bev=.016, seg=3); box((.018, .1, .02), cream, (x, -.49, d/2 + .135), (0, 0, .3 * i), bev=.004)
    for i in range(5): box((.05, .09, .02), M('glow', '#ff6a1a', emit=True), (w/2 - .3 - i * .1, -.52, d/2 + .02), bev=.004)
    asset('grill_%dx%d' % (cols, rows), .6)
for c, r in ((2, 2), (3, 2), (4, 2), (2, 3), (2, 4)): grill(c, r)
# 노란 양은 주전자
yel = M('kettle', '#efb52c', .24, .55); ink = M('ink', '#2a2523', .55)
lathe([(0, 0), (.3, 0), (.355, .025), (.395, .1), (.405, .2), (.38, .31), (.31, .395), (.235, .43), (.225, .45), (.2, .45), (0, .45)], yel, n=40, sub=1)
for y in (.13, .16): tor(.402, .006, yel, (0, y, 0), (PI/2, 0, 0), n=48, m=6)
lathe([(0, .5), (.07, .5), (.17, .478), (.235, .45), (.24, .436), (.2, .43)], yel, n=36, sub=1); cyl(.028, .05, yel, (0, .515, 0)); sph(.052, ink, (0, .56, 0), (1, .85, 1))
tube([(.31, .1, 0), (.46, .15, 0), (.55, .29, 0), (.63, .41, 0), (.72, .45, 0)], lambda t: .085 - .045 * t, yel, m=16); tor(.043, .012, yel, (.715, .447, 0), (0, PI/2 - .35, 0), n=20, m=8)
for s in (-1, 1): box((.05, .16, .07), yel, (s * .335, .4, 0), (0, 0, s * .5), bev=.014)
tor(.335, .018, steel, (0, .44, 0), arc=PI, n=30); tor(.335, .036, grip, (0, .44, 0), (0, 0, PI * .3), arc=PI * .4, n=16, m=12); asset('kettle', .55)
# 진열대
for z, y in ((-1.04, .2), (-.34, 0)):
    box((5, .035, .72), steel, (.4, y + .09, z), bev=.012, cuts=6)
    for i in range(27): tube([(-1.97 + i * .182, y + .185, z - .33), (-1.97 + i * .182, y + .185, z + .33)], .011, steel, smooth=0, m=6)
    for s in (-1, 1): tube([(-2.08, y + .175, z + s * .33), (2.88, y + .175, z + s * .33)], .017, steel, smooth=0, m=8)
    box((5.06, y + .16, .05), red, (.4, (y + .16) / 2, z + .37), bev=.014, cuts=4); box((5.06, .025, .06), cream, (.4, y + .165, z + .37), bev=.008)
    for x in (-2.1, 2.9): box((.05, y + .24, .74), red, (x, (y + .24) / 2, z), bev=.014)
asset('rack', .55)
# 조리대
for i in range(14):
    z = -1.33 + i * .78; sp = [-7, -7 + 5 + (i * 2.3 % 4), 7]
    for a, b in zip(sp, sp[1:]): box((b - a - .012, .2, .765), wood[(i * 3 + int(a) % 5) % 4], ((a + b) / 2, -.1, z), bev=.014, cuts=3)
box((14, .16, .07), M('trim', '#8a5630', .6), (0, -.1, -1.74), bev=.02); box((14, 1.5, .06), red, (0, -.95, -1.66), bev=.01, cuts=6)
for i in range(24): box((.05, 1.4, .03), M('redd', '#b52e1c', .55), (-6.9 + i * .6, -.95, -1.7), bev=.01)
asset('counter', .55)
# 줄무늬 천막
W = .72; cloth = M('cloth', '#d8402c', .85); white = M('clothw', '#fff6ea', .85)
for i in range(-10, 11):
    m = white if i % 2 else cloth
    grid(lambda f, t, i=i: ((i - .5 + f) * W, .26 - .5 * t - .075 * math.sin(PI * t) - .02 * math.sin(PI * f), -.72 + 1.5 * t), 6, 10, m, solid=.018)
    grid(lambda f, t, i=i: ((i - .5 + f) * W, .27 - t * (.27 + .35 * math.sqrt(max(0, 1 - (2*f-1) ** 2))), -.725 - .05 * math.sin(PI * t) - .025 * t * math.cos(f * 2 * PI)), 16, 6, m, solid=.016)
tube([(-7.4, .275, -.7), (7.4, .275, -.7)], .035, steel, smooth=0); tube([(-7.4, -.24, .78), (7.4, -.24, .78)], .035, steel, smooth=0)
pts = []
for i in range(-5, 6): pts += [(i * 1.25 - .625, -.02, -.5), (i * 1.25, -.13, -.5)]
tube(pts, .012, ink, m=6)
for i in range(-5, 6): cyl(.036, .07, ink, (i * 1.25, -.17, -.5), n=12); sph(.078, M('bulb', '#ffe2a0', emit=True), (i * 1.25, -.27, -.5), (1, 1.15, 1), n=16)
asset('awning', .45)
export(sys.argv[-1])
