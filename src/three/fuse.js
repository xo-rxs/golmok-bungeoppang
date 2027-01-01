// 안 움직이는 메시를 재질별로 한 덩어리로 합쳐 그리기 명령을 줄인다
import * as T from 'three';

const shared = new Map(); // 색과 거칠기만 다른 재질은 그 값을 꼭짓점에 옮기고 하나로 같이 쓴다
const perVertex = s => {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec2 gloss;\nvarying vec2 vGloss;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGloss = gloss;');
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec2 vGloss;')
    .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor *= vGloss.x;')
    .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= vGloss.y;');
};
function plain(m) {
  const lit = m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0;
  // 따로 반짝이는 재질, 투명한 재질, 그림만 붙인 재질은 원래 것을 그대로 쓴다
  if (!m.isMeshStandardMaterial || lit || m.transparent || m.alphaTest || /^(lanr|lanb)$/.test(m.name)) return m;
  const env = m.userData.env ?? m.envMapIntensity,
    maps = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'],
    key = [env, m.side, ...maps.map(k => (m[k] ? m[k].uuid : ''))].join();
  if (!shared.has(key)) {
    const c = m.clone();
    c.name = '';
    c.color.setRGB(1, 1, 1);
    c.vertexColors = true;
    c.roughness = c.metalness = 1;
    c.onBeforeCompile = perVertex;
    c.customProgramCacheKey = () => 'fuse';
    c.envMapIntensity = env;
    c.userData = {};
    shared.set(key, c);
  }
  return shared.get(key);
}
// root 아래를 합친다. live 에 든 물체와 그 아래는 건드리지 않는다
function fuse(root, live = []) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(),
    lots = new Map(),
    stop = new Set(live);
  const walk = o => {
    if (stop.has(o)) return;
    if (o.isMesh && !o.isInstancedMesh && o.visible) {
      const mt = plain(o.material),
        k = [mt.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join();
      if (!lots.has(k)) lots.set(k, { mt, o, list: [] });
      lots.get(k).list.push(o);
    }
    o.children.forEach(walk);
  };
  walk(root);
  const v = new T.Vector3(),
    nm = new T.Matrix3(),
    mx = new T.Matrix4(),
    made = [];
  for (const { mt, o: first, list } of lots.values()) {
    const tint = mt !== first.material,
      paint = tint || mt.vertexColors,
      uv = !!(mt.map || mt.normalMap);
    let n = 0,
      ni = 0;
    for (const o of list) {
      n += o.geometry.attributes.position.count;
      ni += o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count;
    }
    const P = new Float32Array(n * 3),
      N = new Float32Array(n * 3),
      C = paint && new Float32Array(n * 3),
      U = uv && new Float32Array(n * 2),
      S = tint && new Float32Array(n * 2),
      I = new (n > 65535 ? Uint32Array : Uint16Array)(ni);
    let a = 0,
      b = 0;
    for (const o of list) {
      const { position: p, normal: q, color: c, uv: t } = o.geometry.attributes,
        ix = o.geometry.index,
        cnt = p.count,
        m = o.material.color;
      mx.multiplyMatrices(inv, o.matrixWorld);
      nm.getNormalMatrix(mx);
      for (let i = 0; i < cnt; i++) {
        const j = (a + i) * 3;
        v.fromBufferAttribute(p, i).applyMatrix4(mx).toArray(P, j);
        v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize().toArray(N, j);
        if (C) {
          const use = c && o.material.vertexColors;
          C[j] = (use ? c.getX(i) : 1) * (tint ? m.r : 1);
          C[j + 1] = (use ? c.getY(i) : 1) * (tint ? m.g : 1);
          C[j + 2] = (use ? c.getZ(i) : 1) * (tint ? m.b : 1);
        }
        if (S) {
          S[(a + i) * 2] = o.material.roughness;
          S[(a + i) * 2 + 1] = o.material.metalness;
        }
        if (U && t) {
          U[(a + i) * 2] = t.getX(i);
          U[(a + i) * 2 + 1] = t.getY(i);
        }
      }
      const k = ix ? ix.count : cnt;
      for (let i = 0; i < k; i++) I[b + i] = a + (ix ? ix.getX(i) : i);
      a += cnt;
      b += k;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(P, 3));
    g.setAttribute('normal', new T.BufferAttribute(N, 3));
    if (C) g.setAttribute('color', new T.BufferAttribute(C, 3));
    if (S) g.setAttribute('gloss', new T.BufferAttribute(S, 2));
    if (U) g.setAttribute('uv', new T.BufferAttribute(U, 2));
    g.setIndex(new T.BufferAttribute(I, 1));
    const o = new T.Mesh(g, mt);
    o.castShadow = first.castShadow;
    o.receiveShadow = first.receiveShadow;
    o.renderOrder = first.renderOrder;
    made.push(o);
  }
  // live 는 root 바로 아래에 있어야 한다
  root.children.filter(c => !stop.has(c)).forEach(c => root.remove(c));
  made.forEach(o => root.add(o));
  root.free = () => made.forEach(o => o.geometry.dispose());
  return root;
}

export { fuse };
