# 구운 GLB를 격자로 늘어놓고 확인용 그림을 만든다
import bpy, sys, math
from mathutils import Matrix, Vector
a = sys.argv[sys.argv.index('--') + 1:]; out, files = a[0], a[1:]
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
obs = []
for f in files:
    b = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); obs += [o for o in bpy.data.objects if o not in b and o.type == 'MESH']
skip = {'rim', 'counter', 'awning', 'shops', 'drift'}; obs = [o for o in obs if o.name not in skip]
n = math.ceil(math.sqrt(len(obs) * 1.5))
for m in bpy.data.materials:   # 정점색 곱하기
    if not m.use_nodes: continue
    b = next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)
    if b and not b.inputs['Base Color'].is_linked:
        c = b.inputs['Base Color'].default_value[:]; nt = m.node_tree; v = nt.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'Color'; x = nt.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; x.inputs[6].default_value = c; nt.links.new(v.outputs[0], x.inputs[7]); nt.links.new(x.outputs[2], b.inputs['Base Color'])
for i, o in enumerate(obs):
    o.parent = None; v = [o.matrix_world @ Vector(c) for c in o.bound_box]; lo = Vector([min(q[k] for q in v) for k in range(3)]); hi = Vector([max(q[k] for q in v) for k in range(3)]); s = 1.7 / max(hi - lo)
    # 파일은 y-up 그대로 저장했고, 임포터가 z-up 으로 돌려 놓는다
    o.matrix_world = Matrix.Translation(((i % n) * 2.1, 0, -(i // n) * 2.1)) @ Matrix.Rotation(math.radians(32), 4, 'X') @ Matrix.Scale(s, 4) @ Matrix.Translation(-(lo + hi) / 2) @ o.matrix_world
rows = math.ceil(len(obs) / n); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True
sc.render.resolution_x = 1500; sc.render.resolution_y = int(1500 * rows / n); sc.render.filepath = out; sc.view_settings.view_transform = 'Standard'
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = n * 2.1; cam.location = ((n - 1) * 1.05, -20, -(rows - 1) * 1.05); cam.rotation_euler = (math.pi / 2, 0, 0)
l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = 3; l.rotation_euler = (.7, -.5, 0); sc.collection.objects.link(l)
w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(x for x in w.node_tree.nodes if x.type == 'BACKGROUND'); bg.inputs[0].default_value = (.55, .65, .7, 1); bg.inputs[1].default_value = .9
bpy.ops.render.render(write_still=True)
