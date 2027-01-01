// 메인 화면의 밤 골목과 경쟁 가게
import * as T from 'three';
import { makeFish } from './fish.js';
import { fuse } from './fuse.js';
import { CD, CW, makeCell, makeFlames } from './grill.js';
import { part } from './loader.js';
import { KFONT, paintTex } from './street.js';
import { PI, group } from './utils.js';

const MENU = { x: 0, z: -3.9 };
function titleText(text, w, h, face, side) {
  // 글자를 겹겹이 쌓아 두께를 낸다
  const tex = c0 =>
    paintTex(1536, Math.round((1536 * h) / w), (c, W, H) => {
      c.font = `${H * 0.92}px ${KFONT}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.fillStyle = c.strokeStyle = c0;
      c.lineWidth = H * 0.03;
      const m = W * 0.97;
      c.strokeText(text, W / 2, H * 0.54, m);
      c.fillText(text, W / 2, H * 0.54, m);
    });
  const g = new T.Group(),
    geo = new T.PlaneGeometry(w, h),
    ms = new T.MeshBasicMaterial({ map: tex(side), alphaTest: 0.5, toneMapped: false }),
    mf = new T.MeshBasicMaterial({ map: tex(face), transparent: true, toneMapped: false });
  for (let i = 0; i < 9; i++) {
    const p = new T.Mesh(geo, ms);
    p.position.z = i * 0.011;
    g.add(p);
  }
  const f = new T.Mesh(geo, mf);
  f.position.z = 0.1;
  g.add(f);
  return g;
}
function makeMenu() {
  const g = new T.Group(),
    put = (o, x, y, z, s = 1, ry = 0) => {
      o.position.set(x, y, z);
      o.scale.setScalar(s);
      o.rotation.y = ry;
      g.add(o);
      return o;
    };
  put(part('cart'), 0, 0, 0);
  const board = new T.Mesh(
    new T.PlaneGeometry(1.5, 0.4),
    new T.MeshBasicMaterial({
      transparent: true,
      map: paintTex(512, 136, (c, W, H) => {
        c.fillStyle = '#cf3a27';
        c.font = `74px ${KFONT}`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('한 개 1,000원', W / 2, H / 2 + 4, W - 20);
      }),
    }),
  );
  put(board, 0, 0.68, 0.665);
  const sign = put(new T.Group(), 0, 3.78, 0.35);
  sign.add(part('marquee'));
  const t = titleText('골목 붕어빵', 3.85, 0.86, '#fff1cf', '#d9822b');
  t.position.set(0, 0.57, 0.15);
  sign.add(t);
  sign.rotation.x = 0.04;
  // 조리대 위
  const grill = put(new T.Group(), -1.02, 1.43, 0.12, 0.5);
  grill.add(part('grill_2x2'));
  for (let i = 0; i < 4; i++) {
    const x = ((i % 2) - 0.5) * CW,
      z = (((i / 2) | 0) - 0.5) * CD,
      c = makeCell(0);
    c.position.set(x, -0.06, z);
    grill.add(c);
    const f = makeFish(2, i === 3 ? 0.7 : 2);
    f.position.set(x, -0.02, z);
    grill.add(f);
  }
  const fire = [];
  for (let i = 0; i < 8; i++) {
    const f = new T.Object3D();
    f.position.set(-1.24 + i * 0.355, -0.33, CD + 0.075);
    fire.push(f);
  }
  g.flames = makeFlames(fire);
  // 좌표는 그릴 안에서 잡았으니 그릴과 같은 자리에 둔다
  const hearth = put(new T.Group(), -1.02, 1.43, 0.12, 0.5);
  hearth.add(g.flames);
  put(part('kettle'), 0.12, 1.13, 0.1, 0.62, 0.3);
  put(part('soup'), 1.12, 1.13, -0.02, 0.62);
  for (let i = 0; i < 5; i++) {
    const f = makeFish(2, 2);
    put(f, 0.28 + i * 0.27, 1.24, 0.52, 0.34);
    f.rotation.set(1.1, 0, 0.12 * (i % 2 ? 1 : -1));
  }
  // 사장님과 손님
  const who = (body, tint, extra, x, z, ry, s = 1, fish = true) => {
    const p = new T.Group();
    [body, ...extra].forEach(n => {
      const [nm, k] = Array.isArray(n) ? n : [n, 1],
        o = part(nm, tint);
      o.scale.setScalar(k);
      o.position.y = 0.7 * (1 - k);
      p.add(o);
    });
    if (fish) {
      const f = makeFish(2, 2);
      f.position.set(0, -0.36, 0.68);
      f.rotation.x = PI / 2 - 0.2;
      f.scale.setScalar(0.44);
      p.add(f);
    }
    put(p, x, 1.5 * s, z, s, ry);
    p.y0 = 1.5 * s;
    return fuse(p);
  };
  g.boss = who(
    'p_vendor',
    { coat: '#22707a', skin: '#f0bf98', scarf: '#e9a63a', hair: '#33231c', hat: '#d8402c' },
    ['h_short', ['hat_bandana', 1.05], 'face_smile'],
    0.05,
    -1.02,
    0,
    1.04,
    false,
  );
  g.kid = who(
    'p_coat',
    { coat: '#e9a63a', skin: '#f8d3b4', scarf: '#d8402c', hair: '#4a2e1f', hat: '#22707a' },
    ['h_short', ['hat_beanie', 1.07], 'face_smile'],
    0,
    0,
    0,
    0.8,
  );
  g.student = who(
    'p_coat',
    { coat: '#b65a7c', skin: '#dda57c', scarf: '#f3efe6', hair: '#33231c', hat: '#f3d9df' },
    ['h_long', ['hat_muff', 1.07], 'bag', 'face_smile'],
    0,
    0,
    0,
    0.95,
  );
  g.granny = who(
    'p_granny',
    { coat: '#7a5a9a', skin: '#f0bf98', scarf: '#f3efe6', hair: '#d8d3d0' },
    ['h_granny', 'face_smile'],
    0,
    0,
    0,
    0.95,
  );
  g.cat = put(fuse(group(part('cat', { fur: '#e59a4a' }))), 0, 0.93, 0);
  g.arrange = wide => {
    const at = (o, x, z, ry) => {
      o.position.x = x;
      o.position.z = z;
      o.rotation.y = ry;
    };
    at(g.kid, wide ? -2.75 : -1.75, wide ? 1.35 : 1.75, 0.45);
    at(g.student, wide ? 2.75 : 1.6, wide ? 1.3 : 1.8, -0.4);
    at(g.granny, -3.85, 0.75, 0.55);
    at(g.cat, 3.85, 1.7, -0.45);
    g.granny.visible = g.cat.visible = wide;
  };
  g.hero = makeFish(1.95, 2);
  put(g.hero, 0, 5.62, 0.3, 1.15);
  g.hero.rotation.x = PI / 2;
  fuse(g, [hearth, g.boss, g.kid, g.student, g.granny, g.cat, g.hero]);
  g.position.set(MENU.x, -1.6, MENU.z);
  return g;
}

// 맞은편 경쟁 가게 '황금잉어'
function makeRival() {
  const g = new T.Group(),
    gold = {
      cloth: '#e2a93a',
      clothw: '#3a2f38',
      red: '#3a2f38',
      redd: '#2a2229',
      darkwood: '#b98a2e',
      lanr: '#e2a93a',
      lanb: '#3a2f38',
    },
    c = part('cart', gold);
  g.add(c);
  const s = new T.Group(),
    b = part('marquee', { teal: '#3a2f38' }),
    t = titleText('황금잉어', 3.2, 0.86, '#ffd873', '#8a5a12');
  b.scale.x = 0.9;
  t.position.set(0, 0.57, 0.15);
  s.add(b, t);
  s.position.set(0, 3.78, 0.35);
  s.scale.setScalar(0.92);
  g.add(s);
  g.position.set(-4.7, -1.6, -7.3);
  g.rotation.y = 0.3;
  g.scale.setScalar(0.68);
  return fuse(g);
}

export { MENU, makeMenu, makeRival };
