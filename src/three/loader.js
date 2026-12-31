// Blender에서 만든 .glb를 불러와 이름으로 꺼내 쓴다
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { col } from './utils.js';

const A = {},
  MATS = {},
  FILES = ['fish', 'stall', 'gear', 'people', 'street', 'menu', 'story', 'tip', 'tools'],
  BYTES = 11.06e6; // BYTES: 진행률 계산용 모델 파일 크기의 합
async function loadModels(progress) {
  let got = 0;
  const loader = new GLTFLoader();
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
      for (const n of [...g.scene.children]) {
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
