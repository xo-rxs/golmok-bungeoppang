// 겨울 골목 풍경과 하늘
import * as T from 'three';
import { fuse } from './fuse.js';
import { part } from './loader.js';
import { PI, mat, mesh } from './utils.js';

function paintTex(w, h, fn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  fn(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c);
  t.encoding = T.sRGBEncoding;
  t.anisotropy = 4;
  return t;
}
const KFONT = 'Jua, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
const skyTex = paintTex(8, 256, (c, w, h) => {
  const q = c.createLinearGradient(0, 0, 0, h);
  [
    [0, '#1d5663'],
    [0.3, '#3a7f88'],
    [0.44, '#e9b79a'],
    [0.52, '#fbdcc0'],
    [1, '#fbdcc0'],
  ].forEach(s => q.addColorStop(...s));
  c.fillStyle = q;
  c.fillRect(0, 0, w, h);
});
function makeStreet() {
  const g = new T.Group(),
    sky = mesh(
      new T.SphereGeometry(60, 24, 16),
      new T.MeshBasicMaterial({ side: T.BackSide, fog: false, map: skyTex }),
      0,
      0,
      0,
      false,
    );
  g.add(sky);
  g.sky = sky;
  for (const [h, w, d, y, z] of [
    ['#eef4f5', 90, 90, -1.6, -15],
    ['#a9bcc0', 80, 3.4, -1.585, -7.1],
  ]) {
    const p = mesh(new T.PlaneGeometry(w, d), mat(h, { roughness: 0.95 }), 0, y, z);
    p.rotation.x = -PI / 2;
    g.add(p);
  }
  g.add(part('shops'), part('drift'));
  let x = -12.4; // blender/build_street.py 의 가게 폭과 같은 순서
  [
    ['분식', 4.4],
    ['문방구', 4],
    ['약국', 3.6],
    ['만화방', 4.2],
    ['목욕탕', 4.4],
    ['사진관', 4],
  ].forEach(([nm, w]) => {
    const p = mesh(
      new T.PlaneGeometry(2.9, 0.72),
      new T.MeshBasicMaterial({
        transparent: true,
        map: paintTex(256, 64, (c, W, H) => {
          c.fillStyle = '#fff';
          c.font = `50px ${KFONT}`;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText(nm, W / 2, H / 2 + 2);
        }),
      }),
      x + w / 2,
      0.75,
      -9.845,
      false,
    );
    x += w + 0.15;
    g.add(p);
  });
  const at = (n, x, y, z, s = 1, r = 0) => {
    const o = part(n);
    o.position.set(x, y, z);
    o.scale.setScalar(s);
    o.rotation.y = r;
    g.add(o);
  };
  at('tree', -7.35, -1.6, -8.7, 1.15);
  at('tree', 8.1, -1.6, -8.7, 1.25, 1);
  at('tree', -11.8, -1.6, -8.7, 1.4, 2);
  at('tree', 12.4, -1.6, -8.7, 1.3, 3);
  at('lamp', -3.8, -1.6, -9.1);
  at('lamp', 4.35, -1.6, -9.1);
  at('snowman', 4.7, -1.6, -5.7, 1, -0.4);
  return fuse(g, [sky]);
}

// 밤하늘: 별이 박힌 남색
const nightTex = paintTex(2048, 1024, (c, w, h) => {
  const q = c.createLinearGradient(0, 0, 0, h);
  [
    [0, '#071a33'],
    [0.28, '#0f2f52'],
    [0.44, '#28527a'],
    [0.52, '#4a7192'],
    [1, '#4a7192'],
  ].forEach(s => q.addColorStop(...s));
  c.fillStyle = q;
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const y = Math.random() * h * 0.46;
    c.globalAlpha = (0.25 + Math.random() * 0.75) * (1 - (y / h) * 1.7);
    c.fillStyle = i % 5 ? '#eaf3ff' : '#ffe9bd';
    c.beginPath();
    c.arc(Math.random() * w, y, 0.6 + Math.random() * 1.1, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
});

export { KFONT, makeStreet, nightTex, paintTex, skyTex };
