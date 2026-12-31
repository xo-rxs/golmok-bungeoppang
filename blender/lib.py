# 공용 도구. 좌표는 게임과 같은 y-up(x 오른쪽, y 위, z 카메라 쪽)으로 다룬다.
import bpy, bmesh, math, random, json, struct
import numpy as np
from mathutils import Matrix, Vector, noise
PI = math.pi
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
SC = bpy.context.scene
SC.render.engine = 'CYCLES'; SC.cycles.device = 'CPU'; SC.cycles.samples = 40
SC.render.threads_mode = 'FIXED'; SC.render.threads = 3
if not SC.world: SC.world = bpy.data.worlds.new('w')
SC.world.light_settings.distance = .55
PARTS, OUT, MATS = [], [], {}

def lin(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c]
def M(name, hx, rough=.75, metal=0., emit=False, alpha=1.):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); c = lin(hx)
    b.inputs['Base Color'].default_value = (*([0, 0, 0] if emit else c), 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = 1
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        if hasattr(m, 'surface_render_method'): m.surface_render_method = 'BLENDED'
    MATS[name] = m; return m
def rot(r): return Matrix.Rotation(r[0], 4, 'X') @ Matrix.Rotation(r[1], 4, 'Y') @ Matrix.Rotation(r[2], 4, 'Z')

def put(bm, mat, loc=(0, 0, 0), r=(0, 0, 0), s=(1, 1, 1), bev=0, seg=2, sub=0, disp=0, dscale=3., solid=0):
    me = bpy.data.meshes.new('p'); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.transform(Matrix.Diagonal((*s, 1)))
    ob = bpy.data.objects.new('p', me); SC.collection.objects.link(ob)
    if solid: q = ob.modifiers.new('s', 'SOLIDIFY'); q.thickness = solid
    if bev: q = ob.modifiers.new('b', 'BEVEL'); q.width = bev; q.segments = seg; q.limit_method = 'ANGLE'
    if sub: q = ob.modifiers.new('u', 'SUBSURF'); q.levels = q.render_levels = sub
    if bev or sub or solid:
        bpy.context.view_layer.update()
        new = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
        ob.modifiers.clear(); ob.data = new; me = new
    if disp:
        ns = [v.normal.copy() for v in me.vertices]
        for v, n in zip(me.vertices, ns): v.co += n * disp * noise.noise(v.co * dscale + Vector(loc))
    me.transform(Matrix.Translation(loc) @ rot(r)); me.materials.clear(); me.materials.append(mat)
    PARTS.append(ob); return ob
def box(sz, mat, loc=(0, 0, 0), r=(0, 0, 0), bev=.02, cuts=0, **k):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    if cuts: bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=cuts, use_grid_fill=True)
    return put(bm, mat, loc, r, sz, bev=bev, **k)
def lathe(pts, mat, loc=(0, 0, 0), r=(0, 0, 0), n=32, wob=None, **k):
    """pts: (반지름, 높이) 목록. wob(각도, 높이) → 반지름 배율"""
    bm = bmesh.new(); rings = []
    for (rad, y) in pts:
        if rad < 1e-5: rings.append([bm.verts.new((0, y, 0))]); continue
        rings.append([bm.verts.new((math.cos(a) * rad * (wob(a, y) if wob else 1), y, math.sin(a) * rad * (wob(a, y) if wob else 1))) for a in (i / n * 2 * PI for i in range(n))])
    for a, b in zip(rings, rings[1:]):
        for i in range(n):
            j = (i + 1) % n
            f = [a[i % len(a)], a[j % len(a)], b[j % len(b)], b[i % len(b)]]
            f = list(dict.fromkeys(f))
            if len(f) > 2: bm.faces.new(f)
    return put(bm, mat, loc, r, **k)
def cyl(rad, h, mat, loc=(0, 0, 0), r=(0, 0, 0), r2=None, n=24, bev=.015, **k):
    r2 = rad if r2 is None else r2
    return lathe([(0, -h/2), (rad, -h/2), (r2, h/2), (0, h/2)], mat, loc, r, n, bev=bev, **k)
def sph(rad, mat, loc=(0, 0, 0), s=(1, 1, 1), r=(0, 0, 0), n=24, **k):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=max(6, n * 2 // 3), radius=rad)
    bm.transform(Matrix.Rotation(-PI/2, 4, 'X')); return put(bm, mat, loc, r, s, **k)
def tor(R, rad, mat, loc=(0, 0, 0), r=(0, 0, 0), arc=2*PI, n=32, m=10, wob=None, **k):
    """x-y 평면의 고리(three.js 와 같음)"""
    pts = [(math.cos(i / n * arc) * R, math.sin(i / n * arc) * R, 0) for i in range(n + (arc < 6.28))]
    return tube(pts, rad, mat, loc, r, closed=arc >= 6.28, m=m, smooth=0, wob=wob, **k)
def tube(pts, rad, mat, loc=(0, 0, 0), r=(0, 0, 0), closed=False, m=10, smooth=5, wob=None, **k):
    P = [Vector(p) for p in pts]
    if smooth:   # Catmull-Rom
        Q = []; L = len(P)
        for i in range(L - 1):
            a, b, c, d = P[max(0, i-1)], P[i], P[i+1], P[min(L-1, i+2)]
            for j in range(smooth):
                t = j / smooth; Q.append(.5 * ((2*b) + (c-a)*t + (2*a-5*b+4*c-d)*t*t + (3*b-a-3*c+d)*t*t*t))
        P = Q + [P[-1]]
    L = len(P); bm = bmesh.new(); rings = []; up = None
    for i, p in enumerate(P):
        t = (P[(i+1) % L] - P[i-1]) if closed else (P[min(L-1, i+1)] - P[max(0, i-1)]); t.normalize()
        up = (Vector((0, 0, 1)) if abs(t.z) < .9 else Vector((0, 1, 0))) if up is None else up
        u = (up - t * up.dot(t)).normalized(); v = t.cross(u); up = u
        q = rad(i / max(1, L - 1)) if callable(rad) else rad
        rings.append([bm.verts.new(p + (u * math.cos(a) + v * math.sin(a)) * q * (wob(i / L, a) if wob else 1)) for a in (j / m * 2 * PI for j in range(m))])
    for a, b in zip(rings, rings[1:] + ([rings[0]] if closed else [])):
        for j in range(m): bm.faces.new((a[j], a[(j+1) % m], b[(j+1) % m], b[j]))
    if not closed: bm.faces.new(rings[0]); bm.faces.new(rings[-1][::-1])
    return put(bm, mat, loc, r, **k)
def grid(fn, nu, nv, mat, wrap=False, **k):
    bm = bmesh.new(); V = [[bm.verts.new(fn(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
    for i in range(nu):
        for j in range(nv): bm.faces.new((V[i][j], V[i+1][j], V[i+1][j+1], V[i][j+1]))
    if wrap: bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    return put(bm, mat, **k)

def select(*obs):
    for o in SC.objects: o.select_set(False)
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
def asset(name, ao=.62, sharp=38, dist=.55):
    """모아 둔 조각을 한 물체로 합치고, Cycles 로 그늘(AO)을 정점색에 굽는다."""
    obs = PARTS[:]; PARTS.clear(); select(*obs)
    if len(obs) > 1: bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active; ob.name = ob.data.name = name; me = ob.data
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(sharp))
    if ao:
        for o in SC.objects: o.hide_render = o is not ob
        SC.world.light_settings.distance = dist
        a = me.color_attributes.new(name='Col', type='FLOAT_COLOR', domain='POINT'); me.color_attributes.active_color = a
        me.color_attributes.render_color_index = 0
        select(ob); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS')
        a = me.color_attributes['Col']; d = np.zeros(len(me.vertices) * 4, np.float32); a.data.foreach_get('color', d); d = d.reshape(-1, 4)
        k = np.clip(d[:, 0], 0, 1) ** .8
        for i, sh in enumerate((1 - ao, 1 - ao * 1.12, 1 - ao * 1.1)): d[:, i] = sh + (1 - sh) * k
        d[:, 3] = 1; a.data.foreach_set('color', d.ravel())
    OUT.append(ob); return ob
def export(path):
    for o in SC.objects: o.hide_render = False
    select(*OUT)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_yup=False, export_apply=False,
        export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_animations=False, export_image_format='JPEG', export_image_quality=88, export_skins=False, export_morph=False)
    pack(path); print('RESULT', path, {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in OUT})

def pack(path):
    """법선과 정점색을 8비트로 줄여 파일을 절반 크기로 만든다(KHR_mesh_quantization)."""
    raw = open(path, 'rb').read(); n = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20+n]); B = raw[28+n:]; views, acc = J['bufferViews'], J['accessors']; new, data = {}, {}
    T_ = {5120: 'i1', 5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}; C = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
    def arr(i): a = acc[i]; v = views[a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); return np.frombuffer(B, T_[a['componentType']], a['count'] * C[a['type']], o).reshape(a['count'], -1)
    for m in J['meshes']:
        for p in m['primitives']:
            at = p['attributes']
            if 'NORMAL' in at:
                i = at['NORMAL']; d = arr(i) if acc[i]['componentType'] == 5126 else None
                if d is not None: q = np.zeros((len(d), 4), 'i1'); q[:, :3] = np.round(np.clip(d, -1, 1) * 127); data[acc[i]['bufferView']] = q.tobytes(); acc[i].update(componentType=5120, normalized=True); views[acc[i]['bufferView']]['byteStride'] = 4
            if 'COLOR_0' in at:
                i = at['COLOR_0']; d = arr(i).astype(float) / {5126: 1, 5123: 65535, 5121: 255}[acc[i]['componentType']]; q = np.full((len(d), 4), 255, 'u1'); q[:, :d.shape[1]] = np.round(np.clip(d, 0, 1) * 255); q[:, 3] = 255
                data[acc[i]['bufferView']] = q.tobytes(); acc[i].update(componentType=5121, normalized=True, type='VEC4'); [acc[i].pop(k, None) for k in ('min', 'max')]
    out = b''
    for k, v in enumerate(views):
        d = data.get(k) or B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]; v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d + b'\0' * (-len(d) % 4)
    J['buffers'][0]['byteLength'] = len(out); 
    for k in ('extensionsUsed', 'extensionsRequired'): J[k] = sorted(set(J.get(k, [])) | {'KHR_mesh_quantization'})
    js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    open(path, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(out)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(out), b'BIN\0') + out)
