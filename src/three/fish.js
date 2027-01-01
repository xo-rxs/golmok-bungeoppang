// 붕어빵 모양과 구운 정도에 따른 색
import * as T from 'three';
import { A } from './loader.js';
import { PI, clamp, col, group, mesh, smooth } from './utils.js';

const FL = 1.2,
  FU = [0, 0.04, 0.12, 0.26, 0.42, 0.58, 0.72, 0.8, 0.88, 1],
  FH = [0.05, 0.17, 0.285, 0.375, 0.39, 0.32, 0.185, 0.15, 0.27, 0.41];
function curve(xs, ys, u) {
  let i = 0;
  while (i < xs.length - 2 && u > xs[i + 1]) i++;
  const s = k => (k <= 0 || k >= xs.length - 1 ? 0 : (ys[k + 1] - ys[k - 1]) / (xs[k + 1] - xs[k - 1])),
    h = xs[i + 1] - xs[i],
    t = (u - xs[i]) / h,
    t2 = t * t,
    t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * ys[i] +
    (t3 - 2 * t2 + t) * h * s(i) +
    (3 * t2 - 2 * t3) * ys[i + 1] +
    (t3 - t2) * h * s(i + 1)
  );
}
const fishXY = (u, w) =>
  new T.Vector2((u - 0.5) * FL - 0.2 * smooth(0.82, 1, u) * Math.pow(1 - Math.abs(w), 1.4), curve(FU, FH, u) * w);
const batterGeo = (() => {
  const a = [],
    n = 60;
  for (let i = 0; i <= n; i++) a.push(fishXY(Math.pow(i / n, 1.5), 1));
  for (let i = 1; i < 12; i++) a.push(fishXY(1, 1 - i / 6));
  for (let i = n; i >= 0; i--) a.push(fishXY(Math.pow(i / n, 1.5), -1));
  return new T.ShapeGeometry(new T.Shape(a)).rotateX(-PI / 2);
})();
const RAMP = ['#fff3d2', '#f8d999', '#e59a40', '#84441e', '#241812'].map(col);
function ramp(n, out) {
  n = clamp(n, 0, 3.999);
  const i = n | 0;
  return out.copy(RAMP[i]).lerp(RAMP[i + 1], n - i);
}
function makeFish(a = 0, b = 0) {
  const src = A.fish,
    up = mesh(src.geometry, src.material.clone()),
    dn = mesh(src.geometry, src.material.clone()),
    rim = mesh(A.rim.geometry, A.rim.material.clone());
  dn.rotation.x = PI;
  dn.castShadow = rim.castShadow = false; // 윗면 그림자만으로 충분하다
  const g = group(up, dn, rim);
  g.paint = (bottom, topp) => {
    ramp(bottom, dn.material.color);
    ramp(topp, up.material.color);
    rim.material.color.copy(dn.material.color).lerp(up.material.color, 0.5).multiplyScalar(0.86);
  };
  g.free = () => [up, dn, rim].forEach(o => o.material.dispose());
  g.paint(a, b);
  return g;
}

export { batterGeo, makeFish };
