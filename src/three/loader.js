// Blender에서 만든 .glb를 불러와 이름으로 꺼내 쓴다
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { col } from './utils.js';

const A = {},
  MATS = {},
  FILES = ['fish', 'stall', 'gear', 'people', 'street', 'menu', 'story', 'tip', 'tools'],
  BYTES = 2.49e6; // BYTES: 진행률 계산용 모델 파일 크기의 합
// 압축하느라 정수로 바꾼 좌표를 되돌리고, 물체의 자리와 크기를 꼭짓점에 반영한다
function unpack(n, done) {
  n.updateMatrix();
  n.traverse(o => {
    if (!o.isMesh) return;
    const at = o.geometry.attributes;
    if (!done.has(o.geometry)) {
      done.add(o.geometry);
      for (const k in at) {
        const a = at[k],
          f = new Float32Array(a.count * a.itemSize),
          by = a.normalized
            ? { Int8Array: 127, Uint8Array: 255, Int16Array: 32767, Uint16Array: 65535 }[a.array.constructor.name] || 1
            : 1;
        const src = a.isInterleavedBufferAttribute ? a.data : null,
          step = src ? src.stride : a.itemSize,
          off = src ? a.offset : 0;
        for (let i = 0; i < a.count; i++)
          for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = Math.max(-1e9, a.array[i * step + off + j] / by);
        o.geometry.setAttribute(k, new T.BufferAttribute(f, a.itemSize));
      }
      o.geometry.applyMatrix4(n.matrix);
      o.geometry.computeBoundingBox();
    }
  });
  n.position.set(0, 0, 0);
  n.quaternion.identity();
  n.scale.set(1, 1, 1);
}
async function loadModels(progress) {
  let got = 0;
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  // 잠깐 끊겨도 게임이 멈추지 않게 파일마다 세 번까지 다시 받는다
  const again = async (fn, n = 3) => {
    for (let i = 1; ; i++)
      try {
        return await fn();
      } catch (e) {
        if (i >= n) throw e;
        await new Promise(r => setTimeout(r, 500 * i));
      }
  };
  const read = async f => {
    const res = await fetch(`${import.meta.env.BASE_URL}models/${f}.glb`);
    if (!res.ok) throw new Error(`${f}.glb ${res.status}`);
    let buf,
      mine = 0;
    try {
      if (res.body && res.body.getReader) {
        const rd = res.body.getReader(),
          parts = [];
        let n = 0;
        for (;;) {
          const { done, value } = await rd.read();
          if (done) break;
          parts.push(value);
          n += value.length;
          mine += value.length;
          got += value.length;
          progress(Math.min(0.99, got / BYTES));
        }
        const u = new Uint8Array(n);
        let o = 0;
        parts.forEach(p => {
          u.set(p, o);
          o += p.length;
        });
        buf = u.buffer;
      } else buf = await res.arrayBuffer();
    } catch (e) {
      got -= mine;
      throw e;
    }
    return buf;
  };
  await Promise.all(
    FILES.map(async f => {
      const buf = await again(() => read(f));
      const g = await new Promise((ok, no) => loader.parse(buf, '', ok, no));
      const done = new Set();
      for (const n of [...g.scene.children]) {
        unpack(n, done);
        A[n.name] = n;
        n.traverse(o => {
          if (!o.isMesh) return;
          const m = o.material,
            clear = m.transparent;
          o.castShadow = o.receiveShadow = !clear && !(m.emissive && m.emissive.r + m.emissive.g > 0);
          m.envMapIntensity = m.metalness > 0.4 ? 0.85 : 0.4;
          if (clear) {
            m.depthWrite = false;
            o.renderOrder = 2;
          }
          (MATS[m.name] = MATS[m.name] || new Set()).add(m);
        });
      }
    }),
  );
}
const glow = (name, v) => MATS[name] && MATS[name].forEach(m => (m.emissiveIntensity = v));
const tinted = new Map(); // 같은 색 재질은 한 번만 만든다
function part(name, tint) {
  const o = A[name].clone();
  if (tint)
    o.traverse(q => {
      const h = q.isMesh && tint[q.material.name];
      if (!h) return;
      const k = q.material.uuid + h;
      if (!tinted.has(k)) {
        const m = q.material.clone();
        m.color.copy(col(h));
        tinted.set(k, m);
      }
      q.material = tinted.get(k);
    });
  return o;
}

export { A, MATS, glow, loadModels, part };
