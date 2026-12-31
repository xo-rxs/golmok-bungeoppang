// three.js 공통 도우미: 색, 재질, 메시 만들기와 보간
import * as T from 'three';

const PI = Math.PI;
const col = h => new T.Color(h).convertSRGBToLinear();
const mat = (h, o = {}) => new T.MeshStandardMaterial({ color: col(h), roughness: 0.8, ...o });
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => {
  v = clamp((v - a) / (b - a));
  return v * v * (3 - 2 * v);
};
const pick = a => a[(Math.random() * a.length) | 0];
const mesh = (g, m, x = 0, y = 0, z = 0, sh = true) => {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = sh;
  return o;
};
const group = (...kids) => {
  const g = new T.Group();
  kids.forEach(k => k && g.add(k));
  return g;
};

export { PI, clamp, col, group, mat, mesh, pick, smooth };
