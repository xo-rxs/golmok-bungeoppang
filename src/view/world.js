// 3D 장면, 카메라, 매 프레임 그리기
import * as T from 'three';
import { $, F, FILL, calm, won } from '../core/config.js';
import { snd } from '../core/sound.js';
import { G, heat, judge, lv, menu, nMold, sky, tone, warmFor } from '../core/state.js';
import { CAST } from '../data/characters.js';
import { wake } from '../game/day.js';
import { makeSnow, puffTex } from '../three/effects.js';
import { batterGeo, makeFish } from '../three/fish.js';
import { fuse } from '../three/fuse.js';
import { gearPlan, makeGear } from '../three/gear.js';
import { CD, CW, LAY, backZ, cellPos, makeCell, makeGrill, rackPos } from '../three/grill.js';
import { MATS, glow, part } from '../three/loader.js';
import { MENU, makeMenu, makeRival } from '../three/menuScene.js';
import { makePerson } from '../three/person.js';
import { makeStreet, nightTex, paintTex, skyTex } from '../three/street.js';
import { makeTip } from '../three/tipJar.js';
import { PI, clamp, col, group, mat, mesh, smooth } from '../three/utils.js';
import { buildUI, ui } from '../ui/hud.js';

const V = {};
let R,
  world,
  cam,
  thumbs = {};
function init3D() {
  R = new T.WebGLRenderer({ canvas: $('cv'), antialias: true, alpha: true });
  R.outputEncoding = T.sRGBEncoding;
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 0.88;
  R.shadowMap.enabled = true;
  R.shadowMap.type = touch ? T.PCFShadowMap : T.PCFSoftShadowMap;
  R.shadowMap.autoUpdate = false; // draw 가 필요할 때만 다시 그린다
  // 금속에 비칠 주변 빛
  const es = new T.Scene();
  es.add(new T.Mesh(new T.SphereGeometry(20, 24, 12), new T.MeshBasicMaterial({ side: T.BackSide, map: skyTex })));
  for (const [x, y, z, w, h, c] of [
    [-6, 9, 6, 7, 5, 6],
    [7, 6, 5, 4, 6, 3],
    [0, 5, -9, 14, 2, 2.4],
  ]) {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ side: T.DoubleSide }));
    m.material.color.setRGB(c, c * 0.86, c * 0.7);
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    es.add(m);
  }
  const shine = () => new T.PMREMGenerator(R).fromScene(es, 0.03).texture;
  let env = shine();
  // 버튼과 상점 그림도 같은 3D 모델로 찍는다
  const shot = (o, w, h, zoom = 1, up = 0.62) => {
    const s = new T.Scene(),
      c = new T.PerspectiveCamera(24, w / h, 0.1, 60),
      b = new T.Box3().setFromObject(o),
      mid = b.getCenter(new T.Vector3()),
      size = b.getSize(new T.Vector3());
    const r =
      ((Math.max(size.y * 0.95 + size.z * 0.45, size.x / (w / h)) / 2 / Math.tan((12 * PI) / 180)) * 1.12) / zoom +
      size.z * 0.3;
    c.position.set(mid.x + r * 0.12, mid.y + Math.sin(up) * r, mid.z + Math.cos(up) * r);
    c.lookAt(mid);
    const d = new T.DirectionalLight(0xffffff, 1.7);
    d.position.set(-2, 4, 3);
    s.environment = env;
    s.add(o, d, new T.HemisphereLight(0xffffff, 0xc9a58a, 0.35));
    R.setPixelRatio(1);
    R.setSize(w, h, false);
    R.setClearColor(0, 0);
    R.render(s, c);
    return $('cv').toDataURL();
  };
  const face = (o, type) => {
    // 수첩과 대화에 쓰는 얼굴 사진
    const s = new T.Scene(),
      c = new T.PerspectiveCamera(24, 1, 0.1, 60),
      y = type === 'cat' ? 0.45 : type === 'kid' ? 0.62 : 0.72,
      d = type === 'cat' ? 4.9 : type === 'kid' ? 4.4 : 5;
    c.position.set(0.5, y + 0.5, d);
    c.lookAt(0, y, 0);
    const l = new T.DirectionalLight(0xffffff, 1.6);
    l.position.set(-2, 4, 4);
    s.environment = env;
    s.add(o, l, new T.HemisphereLight(0xffffff, 0xc9a58a, 0.4));
    R.setPixelRatio(1);
    R.setSize(168, 168, false);
    R.setClearColor(0, 0);
    R.render(s, c);
    return $('cv').toDataURL();
  };
  thumbs.fish = shot(makeFish(2, 2), 144, 104, 1.12, 1.1);
  FILL.forEach(x => (thumbs[x.id] = shot(part('bowl_' + x.id), 174, 138, 1.1)));
  const molds = (c, r) => {
    const g = part(`grill_${c}x${r}`);
    for (let i = 0; i < c * r; i++) {
      const k = makeCell(0);
      k.position.set(((i % c) - (c - 1) / 2) * CW, -0.06, (((i / c) | 0) - (r - 1) / 2) * CD);
      g.add(k);
    }
    return group(g);
  };
  const show = group(part('rack'), part('warmer'));
  for (let i = 0; i < 12; i += 1) {
    const f = makeFish(2, 2);
    f.position.copy(rackPos(i));
    f.rotation.set(0.3, 0.95, 0);
    f.scale.setScalar(0.7);
    show.add(f);
  }
  const how = (...a) => {
      const g = makeCell(0);
      a.forEach(o => g.add(o));
      return group(g);
    },
    bat = () => {
      const b = mesh(batterGeo, mat('#fff0cf', { roughness: 0.35 }));
      b.position.y = -0.02;
      return b;
    };
  const kt = part('kettle');
  kt.position.set(-0.85, 0.62, 0);
  kt.rotation.z = -0.6;
  const st = mesh(new T.CylinderGeometry(0.03, 0.04, 0.55, 10), mat('#fff0cf'), -0.08, 0.27, 0);
  thumbs.h0 = shot(how(bat(), kt, st), 240, 170, 1);
  const bw = part('bowl_pat');
  bw.scale.setScalar(0.8);
  bw.position.set(0.62, 0.02, -0.5);
  const lp = mesh(new T.SphereGeometry(0.2, 20, 14), mat('#6e2230', { roughness: 0.4 }), -0.08, 0.06, 0);
  lp.scale.set(1.5, 0.6, 1);
  thumbs.h1 = shot(how(bat(), bw, lp), 240, 170, 1);
  const fl = makeFish(2, 0.6);
  fl.position.y = 0.5;
  fl.rotation.x = 2.1;
  thumbs.h2 = shot(how(fl), 240, 170, 1);
  const kid = makePerson('kid'),
    kf = makeFish(2, 2);
  kf.position.set(0, -0.3, 0.78);
  kf.rotation.x = 1.4;
  kf.scale.setScalar(0.7);
  kid.add(kf);
  kid.scale.setScalar(1);
  thumbs.h3 = shot(group(kid), 240, 170, 1.45, 0.12);
  const pb = part('pbag'),
    pb2 = part('t_bag'),
    pf = makeFish(2, 2),
    pg = makeFish(2, 2);
  pf.scale.setScalar(0.75);
  pg.scale.setScalar(0.75);
  pf.rotation.set(1.4, 0, 1.2);
  pf.position.set(-0.1, 0.86, 0);
  pg.rotation.set(1.4, 0, 1.9);
  pg.position.set(0.14, 0.84, 0.05);
  thumbs.bag = shot(group(pb, pf, pg), 200, 170, 1.5, 0.5);
  thumbs.bag2 = shot(group(pb2, pf, pg), 200, 170, 1.5, 0.5);
  $('bagi').src = thumbs.bag;
  document.querySelectorAll('#how img').forEach((e, i) => (e.src = [thumbs.h3, thumbs.h1, thumbs.h2, thumbs.bag][i]));
  for (const id in CAST)
    if (CAST[id].type) thumbs['c-' + id] = face(makePerson(CAST[id].type, CAST[id]), CAST[id].type);
  thumbs.keeper = face(
    makePerson('worker', {
      look: { coat: '#3f7a78', skin: '#dda57c', scarf: '#e9a63a', hair: '#4a2e1f', hat: '#d8402c' },
      parts: ['h_short', 'hat_beanie'],
    }),
    'worker',
  );
  $('mF').src = thumbs.keeper;
  const goods = {
    mold: [molds(3, 2), molds(4, 2)],
    fire: [part('tank'), part('blower')],
    iron: [makeCell(1)],
    warm: [show],
    soup: [part('soup')],
    lamp: [makeGear('sign')],
    bell: [part('t_bell')],
    twin: [part('t_kettle')],
    tong: [makeGear('t_tong')],
    wrap: [group(part('t_bag'))],
    heat: [part('t_heater')],
    radio: [part('t_radio')],
  };
  for (const k in goods) thumbs['g-' + k] = goods[k].map(o => shot(o, 176, 136, 1.05));
  world = new T.Scene();
  world.environment = env;
  world.fog = new T.Fog(col('#e9c9b4'), 14, 46);
  cam = new T.PerspectiveCamera(36, 1, 0.1, 120);
  V.hemi = new T.HemisphereLight(col('#dff2f5'), col('#c98a63'), 0.85);
  world.add(V.hemi);
  const sun = (V.sun = new T.DirectionalLight(col('#ffe3c2'), 1.7));
  sun.position.set(-5, 9, 6);
  sun.target.position.set(0, 0, -0.5);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(touch ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 7, bottom: -7, near: 1, far: 26 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  world.add(sun, sun.target);
  V.lamp = new T.PointLight(col('#ffb765'), 0.7, 9, 1.6);
  V.lamp.position.set(0, 2.7, 0.1);
  world.add(V.lamp);
  V.street = makeStreet();
  V.awning = fuse(group(part('awning')));
  V.snow = makeSnow();
  V.rival = makeRival();
  V.street.add(V.rival);
  V.bag = group(part('pbag'), part('t_bag'));
  V.cup = part('trophy');
  V.jar = makeTip();
  V.jar.in = 0;
  world.add(V.jar, V.street, fuse(group(part('counter'), part('rack'))), V.awning, V.snow, V.bag, V.cup);
  V.kettle = group(part('kettle'), part('t_kettle'));
  V.kettle.scale.setScalar(0.95);
  V.home = new T.Vector3(-2.82, 0, -0.55);
  V.kettle.position.copy(V.home);
  world.add(V.kettle);
  V.stream = mesh(new T.CylinderGeometry(0.03, 0.045, 1, 10), mat('#fbefcb'), 0, 0, 0, false);
  V.stream.visible = false;
  V.stream2 = V.stream.clone();
  world.add(V.stream, V.stream2);
  V.menu = makeMenu();
  world.add(V.menu);
  V.moon = new T.DirectionalLight(col('#9fc4ff'), 0);
  V.moon.position.set(6, 8, 4);
  V.moon.target.position.set(0, 0, -4);
  world.add(V.moon, V.moon.target);
  ['lanr', 'lanb'].forEach(n => MATS[n].forEach(m => m.emissive.copy(m.color)));
  V.puffs = Array.from({ length: 46 }, () => {
    const s = new T.Sprite(new T.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 }));
    s.life = 9;
    world.add(s);
    return s;
  });
  V.disc = new T.Group();
  V.disc.add(
    new T.Mesh(
      new T.CircleGeometry(1, 48),
      new T.MeshBasicMaterial({ color: col('#fff3cf'), fog: false, toneMapped: false }),
    ),
  );
  V.disc.add(
    new T.Mesh(
      new T.PlaneGeometry(7, 7),
      new T.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        map: paintTex(256, 256, (c, w) => {
          const q = c.createRadialGradient(w / 2, w / 2, w * 0.13, w / 2, w / 2, w / 2);
          q.addColorStop(0, 'rgba(255,240,200,.45)');
          q.addColorStop(1, 'rgba(255,240,200,0)');
          c.fillStyle = q;
          c.fillRect(0, 0, w, w);
        }),
      }),
    ),
  );
  V.disc.children[1].position.z = -0.1;
  world.add(V.disc);
  V.day = V.street.sky.material.map;
  V.always = new Set([
    V.disc,
    V.street,
    V.snow,
    V.menu,
    V.hemi,
    sun,
    sun.target,
    V.lamp,
    V.moon,
    V.moon.target,
    ...V.puffs,
  ]);
  V.cells = [];
  V.gear = [];
  V.fresh = new Set();
  V.tray = new Map();
  V.people = new Map();
  V.fly = [];
  V.time = 0;
  V.dp = 0;
  V.dawn = 9;
  V.pics = {};
  V.bagT = 1;
  V.reset();
  new ResizeObserver(fit).observe($('view'));
  // 휴대폰은 다른 앱을 다녀오면 그래픽 메모리를 비우기도 한다. 반사광만 다시 만들면 나머지는 저절로 되살아난다
  $('cv').addEventListener('webglcontextrestored', () => {
    world.environment = env = shine();
    fit();
  });
}
V.reset = () => {
  if (!world) return;
  const n = nMold(),
    tall = V.shape === 'tall',
    key = [n, V.shape, lv('iron'), lv('fire')].join();
  if (V.key !== key) {
    V.key = key;
    Object.assign(
      LAY,
      tall ? { cols: 2, rows: n / 2, s: { 4: 1.75, 6: 1.5, 8: 1.3 }[n] } : { cols: n / 2, rows: 2, s: 1 },
    );
    for (const o of [V.grill, V.tins])
      if (o) {
        world.remove(o);
        o.free();
      }
    V.tins = new T.Group();
    V.cells.forEach(c => {
      world.remove(c.root);
      c.fish.free();
    });
    V.grill = makeGrill(lv('fire'));
    V.grill.scale.setScalar(LAY.s);
    V.grill.position.set(0, 0.63 * LAY.s, backZ() + (LAY.rows * CD * LAY.s) / 2);
    world.add(V.grill);
    V.cells = Array.from({ length: n }, (_, i) => {
      const root = new T.Group(),
        tin = makeCell(lv('iron')),
        batter = mesh(batterGeo, mat('#fff0cf', { roughness: 0.35 }), 0, -0.03, 0, false),
        lump = mesh(new T.SphereGeometry(0.2, 20, 14), mat('#6e2230', { roughness: 0.4 })),
        fish = makeFish();
      batter.receiveShadow = true;
      root.position.copy(cellPos(i));
      root.scale.setScalar(LAY.s);
      tin.position.copy(root.position);
      tin.scale.copy(root.scale);
      V.tins.add(tin);
      root.add(batter, lump, fish);
      world.add(root);
      return { root, batter, lump, fish, fill: 0, rot: 0, puff: 0 };
    });
    world.add(fuse(V.tins));
  }
  V.gear.forEach(o => {
    world.remove(o);
    o.free();
  });
  V.plan = gearPlan(
    G.up,
    V.shape,
    menu().map(f => f.id),
  );
  V.gear = V.plan.list.map(([name, id, x, y, z, k, ry]) => {
    const o = makeGear(name);
    o.position.set(x, y, z);
    o.rotation.y = ry;
    o.scale.setScalar(k);
    Object.assign(o, { k, name, pop: V.fresh.has(id) ? -0.25 : 1 });
    world.add(o);
    return o;
  });
  V.tray.forEach(f => {
    world.remove(f);
    f.free();
  });
  V.tray.clear();
  V.people.forEach(p => {
    world.remove(p);
    p.free();
  });
  V.people.clear();
  V.fly.forEach(o => {
    world.remove(o.o);
    o.o.free();
  });
  V.fly = [];
  for (const [o, k] of [
    [V.kettle, 'twin'],
    [V.bag, 'wrap'],
  ]) {
    o.children[0].visible = !lv(k);
    o.children[1].visible = !!lv(k);
  }
  $('bagi').src = lv('wrap') ? thumbs.bag2 : thumbs.bag;
  V.tg = null;
  V.rival.visible = G.ch > 0;
  V.bag.position.copy(BAGP[V.shape || 'wide']);
  V.bag.scale.setScalar(V.shape === 'tall' ? 0.95 : 1.05);
  V.bag.rotation.y = -0.25;
  V.cup.position.copy(CUPP[V.shape || 'wide']);
  {
    const j = JARP[tall && LAY.s < 1.4 ? 'slim' : V.shape === 'wide' && innerHeight < 500 ? 'low' : V.shape || 'wide'];
    V.jar.position.copy(j);
    V.jar.scale.setScalar(j.k);
    V.jar.k = j.k;
    V.jar.hold = 0;
  } // 8구 세로 화면은 불판 왼쪽 빈자리, 눕힌 폰은 말풍선을 피해 왼쪽 끝
  buildUI();
  fit();
};
V.pour = (i, j = -1) => (V.kt = { i, j, t: 0 });
V.grab = i => (V.tg = { i, t: 0 }); // 집게가 틀로 날아간다
V.toss = i => {
  const f = makeFish(4, 4);
  fly(f, cellPos(i), new T.Vector3(6, -1, 3), 0.7, 2);
};
V.tip = n => {
  // 손님 자리에서 팁통으로 동전이 날아간다
  if (!n) return;
  const p = V.jar.position,
    k = V.jar.scale.x,
    m = clamp(Math.ceil(n / 350), 1, 7);
  V.jar.hold = n;
  for (let i = 0; i < m; i++) {
    const o = part(i % 3 === 1 ? 'coin_g' : 'coin_s'),
      a = new T.Vector3(0.2 + Math.random() * 0.3, 0.75, -2.3);
    o.scale.setScalar(k * 1.15);
    o.free = () => {
      V.jar.hold = Math.max(0, V.jar.hold - n / m);
      V.jar.bump = 1;
      if (i < 3) snd('clink');
    };
    o.position.copy(a);
    fly(o, a, new T.Vector3(p.x, p.y + (V.jar.top() + 0.06) * k, p.z), 0.55, 1.15);
    V.fly[V.fly.length - 1].t = -0.16 * i;
  }
  V.float('팁 +' + won(n), false, V.jar);
};
V.give = c => {
  V.bagT = 0;
  c.got = 1;
};
function fly(o, a, b, d, up) {
  world.add(o);
  V.fly.push({ o, a, b, d, up, t: 0 });
}
V.float = (s, no, at) => {
  const e = document.createElement('div');
  e.className = 'float' + (no ? ' no' : at ? ' tip' : '');
  e.textContent = s;
  $('layer').append(e);
  floats.push({ e, x: 0, t: 0, at });
};
const floats = [],
  lineX = p => (p ? 1.75 + (p - 1) * 1.2 : 0),
  lineZ = p => (p ? -3.75 - p * 0.25 : -2.75);
const JARP = {
  slim: Object.assign(new T.Vector3(-3, 0, 1.75), { k: 1.55 }),
  low: Object.assign(new T.Vector3(-5.5, 0, 0.2), { k: 1.7 }),
  tall: Object.assign(new T.Vector3(-2.4, 0, -1.6), { k: 1.3 }),
  mid: Object.assign(new T.Vector3(-2.8, 0, -1.65), { k: 1.3 }),
  wide: Object.assign(new T.Vector3(3.5, 0, -0.75), { k: 1.25 }),
};
const BAGP = {
    tall: new T.Vector3(2.02, 0, -1.72),
    mid: new T.Vector3(2.5, 0, -1.75),
    wide: new T.Vector3(2.35, 0, -1.8),
  },
  CUPP = {
    tall: new T.Vector3(-1.4, 0, -1.85),
    mid: new T.Vector3(-1.75, 0, -1.85),
    wide: new T.Vector3(-2.75, 0, -1.75),
  };
function puff(x, y, z, dark, s = 0.5) {
  const p = V.puffs.find(p => p.life > 1.3);
  if (!p) return;
  p.life = 0;
  p.dark = dark;
  p.s = s;
  p.position.set(x + (Math.random() - 0.5) * 0.4, y, z + (Math.random() - 0.5) * 0.2);
  p.material.color.set(dark ? 0x2a2624 : 0xffffff);
}

// 휴대폰과 태블릿은 그림자를 가볍게 그리고, 그래도 느리면 해상도를 조금씩 낮춘다
const touch = matchMedia('(pointer: coarse)').matches;
let quality = 1,
  frame = 0,
  prior = 1, // 낮추기 전 해상도
  slow = 0, // 낮추기 전 한 장에 걸린 시간
  stuck = false,
  bad = 0, // 느린 구간이 이어진 횟수
  seen = 0,
  spent = 0;
function pace(sec) {
  if (sec > 0.25) return; // 탭을 옮겼다 온 것처럼 튀는 값은 뺀다
  spent += sec;
  if (++seen < 50) return;
  const avg = spent / seen;
  seen = spent = 0;
  if (slow) {
    // 낮췄는데도 그대로면 해상도 탓이 아니다(저전력 모드는 원래 30번만 그린다). 되돌리고 더 건드리지 않는다
    const same = avg > slow * 0.92;
    slow = 0;
    if (same) {
      quality = prior;
      stuck = true;
      return fit();
    }
  }
  bad = avg < 0.024 ? 0 : bad + 1;
  if (stuck || bad < 2 || quality <= 0.5) return; // 잠깐 버벅인 것은 넘긴다
  bad = 1;
  prior = quality;
  slow = avg;
  quality = Math.max(0.5, quality * 0.82);
  fit();
}
let W = 1,
  H = 1,
  camBase = new T.Vector3(),
  camLook = new T.Vector3(),
  px = 0,
  py = 0,
  cx = 0,
  cy = 0;
// 메인 화면: 버튼을 뺀 빈자리 한가운데에 포장마차가 오도록 맞춘다
function night(on) {
  // 메인 화면만 밤: 하늘을 바꾸고 주변광을 낮춘다
  V.street.sky.material.map = on ? nightTex : V.day;
  V.disc.visible = on;
  world.traverse(o => {
    for (const m of [].concat(o.material || [])) {
      if (m.envMapIntensity === undefined) continue;
      const u = m.userData;
      u.env ??= m.envMapIntensity;
      m.envMapIntensity = u.env * (on ? 0.3 : 1);
    }
  });
}
function fitMenu(a) {
  const b = $('mm').getBoundingClientRect(),
    v = $('view').getBoundingClientRect(),
    side = W >= 700 && a > 1.05,
    x0 = side ? (b.right - v.left) * 0.92 : 0,
    y1 = side ? H : b.top - v.top,
    fw = (W - x0) / W,
    fh = y1 / H,
    t = Math.tan((cam.fov * PI) / 360);
  V.menu.arrange((fw * W) / y1 > 1.15);
  const need = V.menu.granny.visible ? 9.2 : 5.5,
    d = Math.max(6.7 / (2 * t * fh), need / (2 * t * a * fw)) + 1.2;
  camLook.set(MENU.x, 1.32, MENU.z + 0.4);
  camBase.set(MENU.x, 1.32 + d * 0.13, MENU.z + d);
  world.fog.near = d + 3;
  world.fog.far = d + 46;
  cam.setViewOffset(W, H, -(x0 + (W - x0) / 2 - W / 2), -(y1 / 2 - H / 2), W, H);
}
function fit() {
  const r = $('view').getBoundingClientRect();
  W = Math.max(1, r.width);
  H = Math.max(1, r.height);
  const a = W / H;
  R.setPixelRatio(Math.max(0.9, Math.min(devicePixelRatio || 1, 2) * quality));
  R.setSize(W, H, false);
  cam.aspect = a;
  cam.updateProjectionMatrix();
  const shape = a < 0.8 ? 'tall' : a < 1.25 ? 'mid' : 'wide';
  if (V.shape !== shape) {
    V.shape = shape;
    return V.reset();
  }
  night(G.phase === 'start');
  cam.clearViewOffset();
  if (G.phase === 'start') return fitMenu(a);
  world.fog.near = 14;
  world.fog.far = 46;
  // 조리대 앞쪽 끝과 손님 머리가 모두 화면에 들어올 때까지 카메라를 뒤로 뺀다
  const pitch = { tall: 0.72, mid: 0.58, wide: 0.46 }[shape],
    { end, half } = V.plan;
  const aim = (d, z) => {
    camLook.set(0, 0.4, z);
    camBase.set(0, 0.4 + Math.sin(pitch) * d, z + Math.cos(pitch) * d);
    cam.position.copy(camBase);
    cam.lookAt(camLook);
    cam.updateMatrixWorld();
  };
  for (let d = 7; d < 34; d += 0.25) {
    let lo = -4,
      hi = 9;
    for (let i = 0; i < 14; i++) {
      const z = (lo + hi) / 2;
      aim(d, z);
      prj(0, 0, end)[1] > H * 0.96 ? (lo = z) : (hi = z);
    }
    if (
      prj(0, 2.1, -2.75)[1] > H * (shape === 'wide' ? (H > 440 ? 0.255 : 0.2) : 0.235) &&
      prj(half, 0.3, shape === 'wide' ? 1.2 : end - 0.6)[0] < W * 0.985 &&
      prj(2.8, 0.3, -0.5)[0] < W * 0.99
    )
      break;
  }
  let ay = 1.2;
  while (ay < 9 && prj(0, ay - 0.4, -1.92)[1] > H * 0.085) ay += 0.04;
  V.awning.position.set(0, ay, -1.2);
  V.lamp.position.y = 2.6;
}
const v3 = new T.Vector3(),
  prj = (x, y, z) => {
    v3.set(x, y, z).project(cam);
    return [((v3.x + 1) / 2) * W, ((1 - v3.y) / 2) * H];
  };
const put = (e, x, y) => (e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`);

function draw(dt) {
  V.time += dt;
  const tm = V.time,
    h = heat(),
    k = 1 - Math.exp(-dt * 12);
  const menuUp = G.phase === 'start';
  for (const o of world.children) if (!V.always.has(o)) o.visible = !menuUp;
  V.menu.visible = menuUp;
  cx += (px - cx) * Math.min(1, dt * 4);
  cy += (py - cy) * Math.min(1, dt * 4);
  const sway = menuUp ? 3.2 : 1;
  cam.position.set(
    camBase.x + (calm ? 0 : cx * 0.35 * sway + (menuUp ? Math.sin(tm * 0.22) * 0.9 : 0)),
    camBase.y + (calm ? 0 : cy * 0.2 * sway),
    camBase.z,
  );
  cam.lookAt(camLook);
  cam.updateMatrixWorld();
  // 해가 진다
  V.dp += ((G.phase === 'play' || G.phase === 'pause' ? G.dn / Math.max(1, G.n) : V.dp) - V.dp) * Math.min(1, dt * 0.5);
  const dusk =
    G.phase === 'play' || G.phase === 'pause'
      ? clamp(V.dp)
      : menuUp
        ? 0.92
        : G.phase === 'news'
          ? 1.15 - 1.05 * smooth(0.2, 1.7, V.dawn)
          : G.phase === 'scene' || G.phase === 'chap'
            ? 0.1
            : 1;
  {
    const was = V.dawn,
      e = G.phase === 'news' ? 1 - smooth(0.2, 1.9, V.dawn) : 0;
    if (was < 9) {
      V.dawn += dt;
      if (was < 1.95 && V.dawn >= 1.95) snd('page');
      if (V.dawn > 3) wake();
    }
    V.sun.position.set(-5 - 6 * e, 9 - 6.5 * e, 6);
  }
  V.street.sky.material.color.setRGB(1 - dusk * 0.72, 1 - dusk * 0.62, 1 - dusk * 0.48);
  world.fog.color.copy(col('#e9c9b4')).lerp(col('#2f5a68'), dusk);
  V.hemi.intensity = 0.42 - dusk * 0.22;
  V.sun.intensity = 1.5 - dusk * 0.95;
  V.lamp.intensity = 0.45 + dusk * 1.2;
  glow('lit', 0.5 + dusk * 0.75);
  glow('bulb', 0.7 + dusk * 0.6);
  glow('lamp', 0.7 + dusk * 0.6);
  const bl = calm || Math.sin(tm * 5) > 0;
  glow('bulbA', bl ? 1.2 : 0.35);
  glow('bulbB', bl && !calm ? 0.35 : 1.2);
  V.lamp.color.copy(col('#ffb765'));
  if (!calm) V.snow.fall(dt, sky().snow);
  glow('rheat', 0.85 + 0.15 * Math.sin(tm * 3));
  glow('glow', 0.85 + 0.12 * Math.sin(tm * 9));
  if (!menuUp)
    V.grill.flames.flicker(
      (f, i) => f.k * (calm ? 1 : 1 + 0.22 * Math.sin(tm * 13 + i * 2.1) + 0.12 * Math.sin(tm * 23 + i)),
    );
  for (const o of V.gear) {
    if (o.pop < 1 && G.phase === 'play') {
      o.pop = Math.min(1, o.pop + dt * 1.8);
      const q = clamp(o.pop) - 1;
      o.scale.setScalar(Math.max(0.001, o.k * (1 + 2.7 * q * q * q + 1.7 * q * q)));
    }
    if (o.name === 't_radio' && o.pop >= 1 && !calm) o.scale.y = o.k * (1 + 0.035 * Math.max(0, Math.sin(tm * 7)));
    if (o.name === 't_bell') {
      V.ring = Math.max(0, (V.ring || 0) - dt * 1.6);
      o.rotation.z = calm ? 0 : Math.sin(tm * 60) * 0.12 * V.ring;
    }
    if (o.name === 't_tong') {
      const a = o.tong,
        g = V.tg;
      a.position.set(0, 0.085, 0);
      a.rotation.z = 0;
      if (g && (g.t += dt) < 1) {
        v3.copy(cellPos(g.i));
        v3.y += 0.12 * LAY.s;
        o.worldToLocal(v3);
        const e = smooth(0, 0.32, g.t) * (1 - smooth(0.62, 1, g.t));
        a.position.lerp(v3, e);
        a.position.y += Math.sin(e * PI) * 0.5 + smooth(0.38, 0.5, g.t) * (1 - smooth(0.5, 0.7, g.t)) * 0.4;
        a.rotation.z = -0.35 * e;
      } else V.tg = null;
    }
    if (o.name === 'soup' && o.pop >= 1 && Math.random() < dt * 5)
      puff(o.position.x - 0.2, 0.75, o.position.z, false, 0.6);
  }
  V.moon.intensity = menuUp ? 0.42 : 0;
  if (menuUp) {
    V.street.sky.material.color.setRGB(1, 1, 1);
    world.fog.color.copy(col('#33597c'));
    V.hemi.intensity = 0.14;
    V.sun.intensity = 0.3;
    const big = V.shape === 'wide';
    v3.set(big ? (H < 480 ? -0.13 : -0.72) : -0.74, big ? (H < 480 ? 0.8 : 0.7) : 0.88, 0.5)
      .unproject(cam)
      .sub(cam.position)
      .normalize()
      .multiplyScalar(55)
      .add(cam.position);
    V.disc.position.copy(v3);
    V.disc.quaternion.copy(cam.quaternion);
    V.disc.scale.setScalar(55 * Math.tan((cam.fov * PI) / 360) * (big ? 0.13 : 0.075));
    const M = V.menu;
    V.lamp.position.set(MENU.x, 1.15, MENU.z + 1.5);
    V.lamp.intensity = 3.1;
    glow('lanr', 0.8 + 0.08 * Math.sin(tm * 3));
    glow('lanb', 0.8);
    glow('lit', 1.15);
    M.flames.flicker((f, i) => 0.8 * (calm ? 1 : 1 + 0.25 * Math.sin(tm * 13 + i * 2)));
    if (!calm) {
      M.hero.rotation.z = Math.sin(tm * 0.9) * 0.07;
      M.hero.rotation.y = 0;
      M.hero.position.y = 5.6 + Math.sin(tm * 1.5) * 0.05;
      [M.boss, M.kid, M.student, M.granny].forEach((p, i) => {
        p.position.y = p.y0 + Math.abs(Math.sin(tm * 1.8 + i * 1.3)) * (i === 1 ? 0.09 : 0.025);
        p.rotation.z = Math.sin(tm * 1.4 + i * 2) * 0.03;
      });
    }
    if (Math.random() < dt * 7) puff(MENU.x - 1 + (Math.random() - 0.5) * 0.8, -1.6 + 1.6, MENU.z + 0.3, false, 0.6);
    if (Math.random() < dt * 5) puff(MENU.x + 1, -1.6 + 1.7, MENU.z + 0.1, false, 0.6);
  } else V.lamp.position.set(0, 2.6, 0.1);

  // 틀
  V.cells.forEach((c, i) => {
    const m = G.molds[i] || { st: 'empty', t: 0 },
      on = m.st !== 'empty',
      cook = m.st === 'a' || m.st === 'b';
    c.fill = on ? Math.min(1, c.fill + dt * 2.6) : 0;
    const settled = m.st === 'b' || (m.st === 'a' && m.t > -0.12);
    c.batter.visible = on && !settled;
    c.batter.scale.setScalar(0.25 + 0.75 * Math.sqrt(c.fill));
    c.batter.position.y = -0.12 + 0.1 * c.fill;
    c.lump.visible = m.st === 'a' && !settled;
    if (c.lump.visible) {
      const q = clamp((m.t + 0.45) / 0.28);
      c.lump.material.color.copy(col(F[m.f[0]].heap || F[m.f[0]].c));
      c.lump.position.set(-0.05, 0.05 + (1 - q * q) * 1.3, 0);
      c.lump.scale.set(1.5, 0.55 + 0.3 * (1 - q), 1);
    }
    if (m.st === 'a' && m.add != null) {
      const q = clamp(m.add / 0.4),
        f = F[m.f[1]];
      c.lump.visible = true;
      c.lump.material.color.copy(col(f.heap || f.c));
      c.lump.position.set(0.12, 0.12 + (1 - q * q) * 1.3, 0);
      c.lump.scale.set(1.3, 0.8 * (1 - q * 0.7), 1);
    }
    c.fish.visible = settled;
    if (settled) {
      const target = m.st === 'b' ? PI : 0;
      c.rot = m.st === 'a' ? 0 : c.rot + (target - c.rot) * k;
      if (Math.abs(target - c.rot) < 0.01) c.rot = target;
      c.fish.rotation.x = c.rot;
      c.fish.position.y = Math.sin(c.rot) * 0.85;
      const s = m.st === 'a' ? clamp((m.t + 0.12) / 0.2, 0.3, 1) : 1;
      c.fish.scale.set(1, s, 1);
      const n = tone(m.t, h);
      m.st === 'a' ? c.fish.paint(n, n < 2.4 ? n * 0.22 : 0.53 + (n - 2.4) * 1.6) : c.fish.paint(tone(m.a, h), n);
      c.puff -= dt;
      if (cook && m.t > 0.3 && c.puff <= 0 && G.phase === 'play') {
        const j = judge(m.t, h),
          p = c.root.position;
        puff(p.x, p.y + 0.15, p.z, j === 'burnt', j === 'burnt' ? 0.75 : 0.42);
        c.puff = j === 'burnt' ? 0.22 : j === 'crisp' ? 0.28 : j === 'gold' ? 0.38 : 0.8;
      }
    }
  });
  // 주전자
  const kt = V.kt;
  V.stream.visible = V.stream2.visible = false;
  if (kt) {
    kt.t += dt;
    const p = cellPos(kt.i),
      p2 = kt.j >= 0 && cellPos(kt.j),
      go = kt.t < 0.62,
      q = p2 ? p.clone().lerp(p2, 0.5) : p;
    v3.set(q.x - 0.68, q.y + 0.62 * LAY.s, q.z);
    V.kettle.position.lerp(go ? v3 : V.home, 1 - Math.exp(-dt * (go ? 22 : 9)));
    V.kettle.rotation.z += ((go && kt.t > 0.1 ? -0.62 : 0) - V.kettle.rotation.z) * k;
    if (go && kt.t > 0.16) {
      const sx = p.x + 0.1,
        a = p.y + 0.1 + 0.62 * LAY.s,
        b = p.y - 0.15;
      V.stream.visible = true;
      V.stream.position.set(sx, (a + b) / 2, p.z);
      V.stream.scale.y = a - b;
      if (p2) {
        V.stream2.visible = true;
        V.stream2.position.set(p2.x + 0.1, (a + b) / 2, p2.z);
        V.stream2.scale.y = a - b;
      }
    }
    if (kt.t > 1.5) {
      V.kt = null;
      V.kettle.position.copy(V.home);
      V.kettle.rotation.z = 0;
    }
  }
  // 진열대
  V.tray.forEach((f, id) => {
    if (!G.tray.some(x => x.id === id)) {
      world.remove(f);
      f.free();
      V.tray.delete(id);
    }
  });
  for (const x of G.tray) {
    let f = V.tray.get(x.id);
    if (!f) {
      f = makeFish(x.na, x.nb);
      f.t = 0;
      f.a = cellPos(x.from);
      world.add(f);
      V.tray.set(x.id, f);
    }
    f.g = clamp((f.g || 0) + (x.bag ? dt : -dt) * 3.4);
    f.t = Math.min(1, f.t + dt * 2.6);
    const q = smooth(0, 1, f.t),
      b = rackPos(x.slot);
    f.position.lerpVectors(f.a, b, q);
    f.position.y += Math.sin(q * PI) * 1.1;
    f.rotation.set(PI + (1 - q) * PI * 2 + 0.3, 0.95 * q, 0);
    f.scale.setScalar(LAY.s + (0.7 - LAY.s) * q);
    if (f.g) {
      const e = smooth(0, 1, f.g);
      v3.copy(V.bag.position);
      v3.y += 0.5;
      f.position.lerp(v3, e);
      f.position.y += Math.sin(e * PI) * 0.8;
      f.scale.multiplyScalar(1 - 0.35 * e);
      f.rotation.z = e * 1.4;
    }
    f.visible = f.g < 1;
    if (f.t === 1 && !x.bag && x.age < warmFor() && Math.random() < dt * 0.7) puff(b.x, b.y + 0.2, b.z, false, 0.3);
  }
  V.fly = V.fly.filter(o => {
    o.t += dt / o.d;
    const q = clamp(o.t);
    o.o.visible = o.t > 0;
    o.o.position.lerpVectors(o.a, o.b, q);
    o.o.position.y += Math.sin(q * PI) * o.up;
    o.o.rotation.x += dt * 9;
    if (o.t >= 1) {
      world.remove(o.o);
      o.o.free();
      return false;
    }
    return true;
  });
  // 팁통: 날아가는 중인 동전은 닿은 뒤에 쌓인다
  if (G.stat) V.jar.fill(Math.round(G.stat.tips - V.jar.hold));
  else V.jar.fill(0);
  V.jar.bump = Math.max(0, (V.jar.bump || 0) - dt * 3);
  V.jar.rotation.z = calm ? 0 : Math.sin(V.jar.bump * 14) * 0.045 * V.jar.bump;
  // 손님
  const seen = new Set();
  for (const c of G.cust) {
    if (c.pos > 3 && !((c.sent = (c.sent || 0) - dt) > 0)) continue;
    seen.add(c.id);
    let p = V.people.get(c.id);
    const out = c.st === 'gone',
      tx = out ? -9 : lineX(c.pos),
      tz = out ? -3.1 : lineZ(c.pos);
    if (!p) {
      p = makePerson(c.type, CAST[c.who] || c.jin);
      p.position.set(c.st === 'scene' ? 5 : 7.5, 0, tz);
      p.k = p.scale.x;
      world.add(p);
      V.people.set(c.id, p);
    }
    if (c.got && !p.bag) {
      p.bag = part(lv('wrap') ? 't_bag' : 'pbag');
      p.bag.scale.setScalar(c.type === 'cat' ? 0.5 : 0.62);
      p.bag.position.set(0, c.type === 'cat' ? -0.3 : -0.68, c.type === 'cat' ? 0.62 : 0.74);
      p.add(p.bag);
    }
    const d = tx - p.position.x,
      step = Math.sign(d) * Math.min(Math.abs(d), dt * 6.5);
    p.position.x += step;
    p.position.z += (tz - p.position.z) * Math.min(1, dt * 5);
    const walk = Math.abs(d) > 0.05,
      up = !c.pos && !out,
      base = c.type === 'cat' ? 0.3 : (c.type === 'kid' ? -0.08 : 0.08) + (up ? 0.34 : 0),
      happy = c.st === 'react' && c.s >= 72,
      talk = (c.st === 'wait' || c.st === 'react' || c.st === 'scene') && c.t < 1.6;
    const s = p.k * (1 + (up ? 0.34 : 0));
    p.scale.setScalar(p.scale.x + (s - p.scale.x) * k);
    p.position.y =
      base +
      (walk
        ? Math.abs(Math.sin(tm * 11)) * 0.12
        : happy && c.k === 'best'
          ? Math.abs(Math.sin(c.t * 8)) * 0.2
          : talk
            ? Math.abs(Math.sin(tm * 9)) * 0.045
            : Math.sin(tm * 2 + c.id) * 0.015);
    p.rotation.y += ((walk ? Math.sign(d) * 0.9 : c.pos ? -0.35 : 0) - p.rotation.y) * k;
    const r = c.pat / c.max;
    p.rotation.z = !walk && c.st === 'wait' && r < 0.3 ? Math.sin(tm * 14) * 0.035 : 0;
    p.mood(c.st === 'react' || out ? (c.s == null || c.s >= 72 ? 1 : 0) : c.jin && !c.calm ? 0 : r);
    if (p.tail) p.tail.rotation.z = Math.sin(tm * 3) * 0.12;
  }
  V.bagT = Math.min(1, V.bagT + dt * 1.4);
  V.bag.visible = V.bag.visible && (G.phase === 'play' || G.phase === 'pause') && V.bagT > 0.45;
  if (V.bag.visible) V.bag.scale.setScalar((V.shape === 'tall' ? 0.95 : 1.05) * smooth(0.4, 1, V.bagT));
  V.cup.visible = V.cup.visible && G.won;
  V.people.forEach((p, id) => {
    if (!seen.has(id)) {
      world.remove(p);
      p.free();
      V.people.delete(id);
    }
  });
  for (const p of V.puffs) {
    p.life += dt;
    const q = p.life / 1.3;
    p.material.opacity = q < 1 ? Math.sin(q * PI) * (p.dark ? 0.6 : 0.34) : 0;
    p.visible = q < 1;
    p.position.y += dt * 0.6;
    p.scale.setScalar((p.s || 0.4) * (0.6 + q));
  }
  R.shadowMap.needsUpdate = frame++ % (touch ? (quality < 0.8 ? 3 : 2) : 1) === 0;
  R.render(world, cam);
  ui(dt, h);
}
const scene3 = () => !!world;

export const setPx = v => {
  px = v;
};
export const setPy = v => {
  py = v;
};

export { H, R, V, W, draw, pace, touch, fit, floats, init3D, lineZ, prj, put, scene3, thumbs, world };
