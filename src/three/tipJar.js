// 동전이 쌓이는 팁통
import * as T from 'three';
import { A, part } from './loader.js';
import { KFONT, paintTex } from './street.js';
import { group } from './utils.js';

const TIPN = 72; // 병에 들어가는 동전 수
function makeTip() {
  const rnd = (() => {
      let s = 7;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })(),
    g = group(part('tipjar')),
    pile = new T.Group(),
    at = [];
  // 동전 자리: 바닥부터 여섯 개씩, 위로 갈수록 제멋대로 기울어진다
  for (let i = 0; i < TIPN; i++) {
    const l = (i / 6) | 0,
      k = i % 6,
      a = k * 1.2566 + l * 0.7 + rnd() * 0.4,
      r = k === 5 ? rnd() * 0.07 : 0.19 + rnd() * 0.06,
      t = l ? 0.42 : 0.06;
    at.push(new T.Object3D());
    at[i].position.set(Math.cos(a) * r, 0.165 + l * 0.053 + (k === 5 ? 0.022 : 0) + rnd() * 0.014, Math.sin(a) * r);
    at[i].rotation.set((rnd() - 0.5) * 2 * t, rnd() * 6.3, (rnd() - 0.5) * 2 * t);
    at[i].updateMatrix();
  }
  // 같은 동전을 자리마다 옮겨 한 덩어리로 합치고, 그리는 범위로 보이는 개수를 정한다
  const kinds = ['coin_s', 'coin_g'].map((n, q) => {
    const idx = at.map((_, i) => i).filter(i => (i * 7) % 5 < 3 === !!q),
      src = A[n].geometry.toNonIndexed(),
      P = src.attributes.position,
      N = src.attributes.normal,
      C = src.attributes.color,
      k = P.count,
      pos = new Float32Array(k * idx.length * 3),
      nor = new Float32Array(pos.length),
      cl = new Float32Array(pos.length),
      v = new T.Vector3();
    idx.forEach((i, j) => {
      for (let p = 0; p < k; p++) {
        const o = (j * k + p) * 3;
        v.fromBufferAttribute(P, p).applyMatrix4(at[i].matrix).toArray(pos, o);
        v.set(N.getX(p), N.getY(p), N.getZ(p)).transformDirection(at[i].matrix).toArray(nor, o);
        const u = C && C.normalized && C.array instanceof Uint8Array ? 255 : 1;
        cl.set(C ? [C.getX(p) / u, C.getY(p) / u, C.getZ(p) / u] : [1, 1, 1], o);
      }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    geo.setAttribute('color', new T.BufferAttribute(cl, 3));
    const mt = A[n].material;
    mt.vertexColors = true;
    mt.metalness = 0;
    mt.roughness = 0.75;
    mt.envMapIntensity = 0.35;
    mt.color.set(q ? '#c26a10' : '#5f6c76'); // 거울처럼 눈밭을 비추면 유리로 보여서 윤을 줄인다
    const m = new T.Mesh(geo, mt);
    m.receiveShadow = true;
    m.show = c => {
      m.visible = c > 0;
      geo.setDrawRange(0, c * k);
    };
    m.idx = idx;
    m.show(0);
    pile.add(m);
    return m;
  });
  const bills = [
    ['bill_g', -0.12, 0.72, -0.04, 0.25, 0.2],
    ['bill_y', 0.1, 0.76, 0.05, -0.5, -0.24],
    ['bill_g', 0.02, 0.8, -0.12, 0.9, 0.06],
  ].map(([n, x, y, z, ry, rz]) => {
    const b = part(n);
    b.position.set(x, y, z);
    b.rotation.set(-0.12, ry, rz);
    b.visible = false;
    pile.add(b);
    return b;
  });
  // 앞에 붙은 종이 이름표
  const tag = paintTex(512, 256, (c, W, H) => {
    const r = 34;
    c.fillStyle = '#f7e3b8';
    c.beginPath();
    c.moveTo(r, 10);
    c.arcTo(W - 10, 10, W - 10, H - 10, r);
    c.arcTo(W - 10, H - 10, 10, H - 10, r);
    c.arcTo(10, H - 10, 10, 10, r);
    c.arcTo(10, 10, W - 10, 10, r);
    c.fill();
    c.strokeStyle = '#cf3a27';
    c.lineWidth = 9;
    c.setLineDash([26, 15]);
    c.stroke();
    c.fillStyle = '#cf3a27';
    c.font = `168px ${KFONT}`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('팁', W * 0.36, H * 0.54);
    c.font = `120px ${KFONT}`;
    c.fillText('♥', W * 0.69, H * 0.56);
  });
  const label = new T.Mesh(
    new T.CylinderGeometry(0.406, 0.406, 0.25, 28, 1, true, -0.62, 1.24),
    new T.MeshStandardMaterial({ map: tag, transparent: true, roughness: 0.85 }),
  );
  label.position.y = 0.33;
  label.renderOrder = 3;
  g.add(pile, part('tipglass'), part('tiplip'), label);
  g.n = 0;
  g.fill = won => {
    // 팁이 늘수록 천천히 차오른다
    const n = won > 0 ? Math.max(1, Math.round(TIPN * (1 - Math.exp(-won / 15000)))) : 0;
    if (g.won === won) return;
    g.won = won;
    g.n = n;
    kinds.forEach(m => m.show(m.idx.filter(i => i < n).length));
    bills.forEach((b, i) => (b.visible = won >= [8000, 18000, 30000][i]));
  };
  g.top = () => 0.16 + ((g.n / 6) | 0) * 0.053;
  return g;
}

export { makeTip };
