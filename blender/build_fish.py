import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from lib import *; import fishshape as FS
def gridmesh(X, Y, H, name):
    nu, nv = X.shape[0] - 1, X.shape[1] - 1; v = np.stack([X, H, -Y], -1).reshape(-1, 3); a = (np.arange(nu)[:, None] * (nv + 1) + np.arange(nv)).ravel(); b = a + nv + 1
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], np.stack([a, b, b + 1, a + 1], 1).tolist()); me.shade_smooth(); ob = bpy.data.objects.new(name, me); SC.collection.objects.link(ob); return ob
lo = gridmesh(*FS.half(60, 30, 0)[:3], 'fish'); X, Y, H, tint = FS.half(560, 280, 1); hi = gridmesh(X, Y, H, 'hi')
uv = lo.data.uv_layers.new(name='uv')
for l in lo.data.loops: c = lo.data.vertices[l.vertex_index].co; uv.data[l.index].uv = (c.x / 1.26 + .5, -c.z / .88 + .5)
at = hi.data.color_attributes.new(name='tint', type='FLOAT_COLOR', domain='POINT'); at.data.foreach_set('color', np.repeat(tint.reshape(-1, 1), 4, 1).astype(np.float32).ravel())
hm = bpy.data.materials.new('hi'); hm.use_nodes = True; nt = hm.node_tree; nt.nodes.clear(); o = nt.nodes.new('ShaderNodeOutputMaterial'); e = nt.nodes.new('ShaderNodeEmission'); t = nt.nodes.new('ShaderNodeVertexColor'); t.layer_name = 'tint'; nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0]); hi.data.materials.append(hm)
lm = M('crust', '#ffffff', .62); lo.data.materials.append(lm); nt = lm.node_tree; node = nt.nodes.new('ShaderNodeTexImage'); SZ = 1024
def bake(kind, noncolor, **k):
    im = bpy.data.images.new('b' + kind, SZ, SZ, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; node.image = im; nt.nodes.active = node; select(lo, hi)
    bpy.ops.object.bake(type=kind, use_selected_to_active=True, cage_extrusion=.03, max_ray_distance=.08, margin=12, **k); d = np.zeros(SZ * SZ * 4, np.float32); im.pixels.foreach_get(d); return d.reshape(-1, 4)
SC.world.light_settings.distance = .12; SC.cycles.samples = 48
N = bake('NORMAL', True, normal_space='TANGENT'); SC.cycles.samples = 4; T_ = bake('EMIT', True); SC.cycles.samples = 64; A = bake('AO', True)
g = np.clip(T_[:, 0], 0, 1) * (.42 + .58 * np.clip(A[:, 0], 0, 1)); g = np.where(g < .02, .75, g)
col = np.stack([g, g * (.8 + .2 * g), g * (.62 + .38 * g), np.ones_like(g)], 1); col[:, :3] = np.clip(col[:, :3], 0, 1)
def save(d, name, srgb):
    im = bpy.data.images.new(name, SZ, SZ); im.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'
    c = d.copy()
    if srgb: c[:, :3] = np.where(c[:, :3] <= .0031308, c[:, :3] * 12.92, 1.055 * np.maximum(c[:, :3], 1e-6) ** (1 / 2.4) - .055)
    im.pixels.foreach_set(c.astype(np.float32).ravel()); im.pack(); return im
b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'); node.image = save(col, 'crust', True); nt.links.new(node.outputs[0], b.inputs['Base Color'])
n2 = nt.nodes.new('ShaderNodeTexImage'); n2.image = save(N, 'crust_n', False); nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(n2.outputs[0], nm.inputs['Color']); nt.links.new(nm.outputs[0], b.inputs['Normal'])
hi.hide_render = True; OUT.append(lo)
# 바삭한 테두리
random.seed(4); p = FS.outline(0); bm = bmesh.new(); rings = []
g1 = FS.outline(.02); wob = [.7 + .9 * noise.noise(Vector((x * 9, y * 9, 1))) for x, y in g1]
for off, y in ((-.02, .012), (.012, .014), (.022, 0), (.012, -.014), (-.02, -.012)): q = FS.outline(1.0); d = q - p; rings.append([bm.verts.new((a[0] + n[0] * off * w, y, -(a[1] + n[1] * off * w))) for a, n, w in zip(p, d, wob)])
for a, c in zip(rings, rings[1:]):
    for i in range(len(p)): j = (i + 1) % len(p); bm.faces.new((a[i], a[j], c[j], c[i]))
put(bm, M('rim', '#ffffff', .7)); asset('rim', 0)
export(sys.argv[-1])
