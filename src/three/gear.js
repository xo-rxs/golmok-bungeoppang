// 상점에서 산 장비와 놓는 자리
import * as T from 'three';
import { makeFish } from './fish.js';
import { fuse } from './fuse.js';
import { LAY, frontZ } from './grill.js';
import { part } from './loader.js';
import { KFONT, paintTex } from './street.js';
import { PI, group } from './utils.js';

let signTex;
function makeGear(name) {
  if (name === 't_tong') {
    const t = fuse(group(part(name))),
      g = fuse(group(part('t_rest'), t), [t]),
      rest = g.free;
    g.free = () => (rest(), t.free());
    t.position.y = 0.085;
    g.tong = t;
    return g;
  }
  const o = part(name);
  if (name !== 'sign') return fuse(group(o));
  signTex =
    signTex ||
    paintTex(256, 280, (c, W, H) => {
      c.fillStyle = '#fff6e4';
      c.fillRect(0, 0, W, H);
      c.fillStyle = '#cf3a27';
      c.font = `92px ${KFONT}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('붕어빵', W / 2, 112, W - 18);
      c.fillStyle = '#123f49';
      c.font = `44px ${KFONT}`;
      c.fillText('따끈따끈', W / 2, 206);
    });
  const f = makeFish(2, 2);
  f.rotation.x = PI / 2;
  f.position.set(0.03, 2.05, 0);
  f.scale.setScalar(0.95);
  const face = new T.Mesh(new T.PlaneGeometry(1.14, 1.24), new T.MeshBasicMaterial({ map: signTex }));
  face.position.set(0, 0.86, 0.138);
  return fuse(group(o, f, face));
}
// 들여놓은 장비를 화면 모양에 맞춰 놓을 자리 [모델, 상품, x, y, z, 크기, 회전]
function gearPlan(up, shape, menu) {
  const L = [],
    has = (k, n = 1) => (up[k] || 0) >= n,
    z = frontZ(),
    wide = shape === 'wide',
    r2 = z + (shape === 'tall' ? 0.72 : 1.45);
  if (has('warm')) L.push(['warmer', 'warm', 0, 0, 0, 1, 0]);
  const spots = wide
    ? [
        [3.68, 0.45],
        [3.68, 1.45],
        [4.68, 0.45],
        [4.68, 1.45],
        [3.78, 2.45],
      ]
    : [
        [-2, z + 0.5],
        [-1, z + 0.5],
        [0, z + 0.5],
        [1, z + 0.5],
        [2, z + 0.5],
      ];
  if (shape !== 'tall')
    menu.forEach((id, i) => L.push(['bowl_' + id, id, spots[i][0], 0, spots[i][1], wide ? 1 : 0.92, 0]));
  if (has('fire'))
    L.push(wide ? ['tank', 'fire', -4.35, 0, 0.95, 0.9, 0] : ['tank', 'fire', -2.3, 0, r2 - 0.1, 0.62, 0]);
  if (has('fire', 2))
    L.push(wide ? ['blower', 'fire', -3.85, 0, 2.0, 0.95, 0.25] : ['blower', 'fire', -1.2, 0, r2, 0.8, 0]);
  if (has('soup'))
    L.push(wide ? ['soup', 'soup', -4.3, 0, -0.7, 1, 0.08] : ['soup', 'soup', 1.15, 0, r2 + 0.1, 1.05, 0]);
  if (has('lamp'))
    L.push(wide ? ['sign', 'lamp', 4.5, 0, -0.85, 0.95, -0.2] : ['sign', 'lamp', 0, -1.15, -5.2, 1.5, 0]);
  // 새 장비: 세로 화면은 틀이 8개면 불판 오른쪽에 세로로, 아니면 앞줄에 나란히
  const slim = shape === 'tall' && LAY.s < 1.4,
    spot = wide
      ? {
          tong: [-3.5, 0, 0.32, 0.9, 0.2],
          bell: [-5.75, 0, -1, 1.15, 0.3],
          radio: [5.62, 0, -0.75, 0.95, -0.3],
          heat: [-2.1, -1.6, -4.3, 1, 0],
        }
      : shape === 'mid'
        ? {
            tong: [3.55, 0, 0.1, 0.95, -0.2],
            bell: [3.6, 0, 1.45, 0.9, -0.2],
            radio: [-3.8, 0, -0.2, 0.95, 0.3],
            heat: [-1.9, -1.6, -4.4, 1, 0],
          }
        : slim
          ? {
              tong: [2.6, 0, 0.75, 0.95, -0.2],
              bell: [2.65, 0, 2.1, 0.9, -0.2],
              radio: [2.72, 0, 3.4, 0.8, -0.3],
              heat: [-1.75, -1.6, -4.2, 1, 0],
            }
          : {
              tong: [2.45, 0, r2 - 0.25, 0.85, -0.2],
              bell: [2.5, 0, r2 + 0.7, 0.72, -0.2],
              radio: [-0.38, 0, r2 + 0.3, 0.6, 0],
              heat: [-1.75, -1.6, -4.2, 1, 0],
            };
  for (const k in spot) if (has(k)) L.push([k === 'heat' ? 't_heater' : 't_' + k, k, ...spot[k]]);
  const more = has('tong') || has('bell') || has('radio'),
    front = shape === 'tall' && !slim && more;
  const row2 = !wide && (has('fire') || has('soup'));
  return {
    list: L,
    end: wide
      ? Math.max(z, 2.5) + 0.25
      : row2 || front
        ? r2 + (front && has('bell') ? 1.05 : 0.7)
        : z + (shape === 'tall' ? 0.5 : 1),
    half: wide
      ? has('cho') || has('soup') || has('fire') || more
        ? 5.1
        : 4.2
      : shape === 'mid' && more
        ? 3.9
        : slim && more
          ? 3
          : 2.75,
  };
}

export { gearPlan, makeGear };
