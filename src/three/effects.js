// 김과 눈
import * as T from 'three';
import { paintTex } from './street.js';

const puffTex = paintTex(64, 64, c => {
  const q = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, 'rgba(255,255,255,.75)');
  q.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = q;
  c.fillRect(0, 0, 64, 64);
});
function makeSnow(n = 420) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    p[i * 3] = (Math.random() - 0.5) * 22;
    p[i * 3 + 1] = Math.random() * 9 - 1.6;
    p[i * 3 + 2] = -2.6 - Math.random() * 9;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  const s = new T.Points(g, new T.PointsMaterial({ map: puffTex, size: 0.17, transparent: true, depthWrite: false }));
  s.frustumCulled = false;
  s.fall = (dt, k) => {
    for (let i = 0; i < n; i++) {
      p[i * 3 + 1] -= dt * k * (0.6 + (i % 7) * 0.08);
      p[i * 3] += Math.sin(p[i * 3 + 1] + i) * dt * 0.25;
      if (p[i * 3 + 1] < -1.6) p[i * 3 + 1] = 7.4;
    }
    g.attributes.position.needsUpdate = true;
  };
  return s;
}

export { makeSnow, puffTex };
