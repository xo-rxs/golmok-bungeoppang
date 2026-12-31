// 하루 손님 구성과 진상 손님의 행동
import { BAGN, F } from '../core/config.js';
import { plus } from '../core/plus.js';
import { snd } from '../core/sound.js';
import { G, lv, menu, sky } from '../core/state.js';
import { CAST, EPISODES } from '../data/characters.js';
import { CHAT, GUESS, TALKS } from '../data/dialogue.js';
import { JIN } from '../data/jinsang.js';
import { ALIAS, PLAIN, RIDDLES, SPECIAL } from '../data/orders.js';
import { JUDGES } from '../data/scenes.js';
import { say } from './baking.js';
import { canMake, desc, fkey, parse, pool } from './orders.js';
import { front } from './serving.js';
import { clamp, pick } from '../three/utils.js';
import { V } from '../view/world.js';

function plainOrder() {
  const d = G.day,
    p = pool(),
    a = pick(p),
    out = [],
    big = lv('mold'),
    R = Math.random;
  const bake = () => (d >= 3 && R() < (G.news && G.news.bake ? 0.6 : 0.28) ? pick(['soft', 'crisp']) : 'gold');
  const add = (k, n, b) => {
    for (let i = 0; i < n; i++) out.push({ k, d: b });
  };
  if (d >= 5 && R() < 0.16) {
    const b = pick(p.filter(x => x !== a));
    add(fkey([a, b]), 1 + (R() < 0.4), bake());
  } else if (d >= 4 && R() < 0.2) add(fkey([a, a]), 1 + (R() < 0.4), bake());
  else add(a, d < 2 ? 1 + (R() < 0.5) : 1 + ((R() * (2.4 + big)) | 0), bake());
  if (d >= 2 && R() < 0.5) {
    const b = pick(
      menu()
        .map(f => f.id)
        .filter(x => x !== a),
    );
    add(b, 1 + (R() < 0.35 + big * 0.15), 'gold');
  }
  return out;
}
function someone(used) {
  const d = G.day,
    R = Math.random,
    type = sky().kids
      ? pick(['student', 'student', 'kid', 'kid', 'worker', 'granny'])
      : pick(['student', 'worker', 'granny', 'kid']);
  const fits = who => !who || who.includes(type),
    lvl = s => (!/:/.test(s) || d >= 3) && (!/\+/.test(s) || d >= 4),
    once = l => l.filter(x => !used.has(x[0]));
  if (R() < (d < 2 ? 0 : Math.min(0.62, 0.18 + d * 0.05))) {
    if (R() < 0.45) {
      const s = pick(once(SPECIAL.filter(x => fits(x[2]) && canMake(x[1]) && lvl(x[1]))));
      if (s) {
        used.add(s[0]);
        return { type, text: s[0], want: parse(s[1]) };
      }
    }
    const r = pick(once(RIDDLES.filter(x => fits(x[4]) && (!x[2] || d >= 3) && ((x[3] || 1) < 2 || d >= 4))));
    if (r) {
      used.add(r[0]);
      const f = pick(pool());
      return {
        type,
        text: r[0].replace('{f}', pick(ALIAS[f])),
        guess: f,
        want: Array.from({ length: r[1] }, () => ({ k: r[3] > 1 ? f + '+' + f : f, d: r[2] || 'gold' })),
      };
    }
  }
  const want = plainOrder(),
    t = pick(once(PLAIN[type].map(x => [x]))) || [pick(PLAIN[type])];
  used.add(t[0]);
  return { type, text: t[0].replace('{o}', desc(want)), want };
}
function planDay() {
  if (G.contest) return JUDGES.map(j => ({ type: j.type, name: j.n, text: j.t, want: parse(j.o), judge: 1 }));
  const n =
      Math.min(5 + (G.day >> 1), 9) +
      2 * lv('lamp') +
      plus('lamp') +
      (sky().crowd || 0) +
      (G.news.crowd || 0) +
      (sky().chill ? 2 * lv('heat') : 0),
    used = new Set(),
    list = [],
    bad = G.day < 3 ? [] : Array.from({ length: G.ch > 1 ? 2 : 1 }, (_, i) => JIN[(G.day + 1 + i * 2) % JIN.length]); // 진상 손님은 3일째부터 하루 한 명, 3장부터 두 명
  // 단골: 이야기가 남은 사람부터, 이틀에 한 번쯤
  const ready = Object.keys(EPISODES)
    .map(id => {
      const r = G.rel[id] || {},
        e = r.ep || 0,
        ep = EPISODES[id][e];
      return { id, e, ep, r };
    })
    .filter(
      ({ id, e, ep, r }) =>
        (id === 'geum' ? G.ch >= [1, 1, 2, 3, 4][e] : G.day >= CAST[id].from) &&
        (r.last || -9) + 2 <= G.day &&
        (ep ? canMake(ep[1]) : Math.random() < 0.3),
    )
    .sort((a, b) => (b.id === 'geum') - (a.id === 'geum') || a.e - b.e || Math.random() - 0.5)
    .slice(0, G.day < 2 ? 1 : 3);
  for (let i = ready.length + bad.length; i < n; i++) list.push(someone(used));
  for (const { id, ep, e } of ready) {
    const c = CAST[id],
      o = ep ? { type: c.type, text: ep[0], want: parse(ep[1]), ep: e } : { ...regular(c.type, used) };
    list.splice(id === 'soon' && !(G.rel.soon && G.rel.soon.ep) ? 0 : (1 + Math.random() * list.length) | 0, 0, {
      ...o,
      who: id,
      name: c.n,
    });
  }
  for (const j of bad) {
    const want = plainOrder();
    let alt = want;
    for (let i = 0; i < 20 && desc(alt) === desc(want); i++) alt = plainOrder();
    list.splice((2 + Math.random() * Math.max(0, list.length - 3)) | 0, 0, {
      type: j.type,
      name: j.n,
      jin: j,
      want,
      alt,
      text: j.t.replace('{o}', desc(want)),
    });
  }
  return list;
}
// 진상 손님이 부리는 진상: 재촉, 변덕, 새치기
function fuss(c, dt) {
  c.w = (c.w || 0) + dt;
  const j = c.jin;
  if (j && j.nag && !c.calm && (c.nag = (c.nag ?? 5) - dt) <= 0) {
    c.nag = 6;
    V.float(pick(j.nag), true);
    snd('talk', c.type);
  }
  if (j && j.turn && !c.calm && !c.turned && (c.force ? c.saidT > 1.8 : c.w > 9)) {
    c.turned = 1;
    c.want = c.alt;
    c.text = j.turn.replace('{o}', desc(c.want));
    c.asked = false;
    c.t = 0;
    c.pat = Math.min(c.max, c.pat + c.max * 0.25);
    if (c.said) c.saidT = 9;
    say('주문이 바뀌었어요! 말풍선을 다시 읽으세요', 4);
    snd('talk', c.type);
  }
  if (c.goBack && c.saidT > 2.4) {
    // 줄 맨 뒤로
    const all = G.cust.filter(o => o.st !== 'gone'),
      last = all.length - 1;
    c.goBack = 0;
    c.text = j.back.replace('{o}', desc(c.want));
    c.t = 0;
    if (!last) return;
    all.forEach(o => {
      if (o !== c) o.pos--;
    });
    Object.assign(c, { pos: last, st: 'line', sent: 2.5 });
    const f = front();
    f.bon = (f.bon || 0) + (f.cutBy ? 4 : 0);
    if (f.cutBy) V.float('순서를 지켜 줘서 고마워요 ♥');
    return;
  }
  const z =
    !j &&
    c.w > 5 &&
    G.cust.find(o => o.jin && o.jin.id === 'cut' && !o.cut && o.st === 'line' && o.pos > 0 && o.pos < 3); // 새치기!
  if (z) {
    G.cust.forEach(o => {
      if (o !== z && o.st !== 'gone' && o.pos < z.pos) o.pos++;
    });
    Object.assign(z, { pos: 0, cut: 1, st: 'in', t: 0 });
    Object.assign(c, { st: 'line', t: 0, w: 0, cutBy: 1 });
    say('새치기예요! 어떻게 할지 대답을 고르세요', 4);
    snd('bad');
  }
}
function regular(type, used) {
  if (type === 'cat') return { type, text: '야옹. (늘 먹던 자리에 앉아 노란 그릇을 본다)', want: parse('su') };
  let o;
  for (let i = 0; i < 30; i++) {
    o = someone(used);
    if (o.type === type) break;
  }
  o.type = type;
  return o;
}
// 고를 수 있는 대답 셋: 이야기 손님은 정해진 대답, 돌려 말한 손님은 속 맞히기, 나머지는 성격에 맞춰 고르기
const mix = a =>
  a
    .map(x => [Math.random(), x])
    .sort((p, q) => p[0] - q[0])
    .map(x => x[1]);
function options(o) {
  if (o.jin) return mix(o.jin.o);
  const gift = o.want.length < BAGN;
  if (o.ep != null) return mix(TALKS[o.who][o.ep]);
  const all = mix(CHAT[o.type]).filter(x => gift || x[2] !== 'gift'),
    by = re => all.find(x => re.test(x[2]));
  if (o.guess) {
    const no = pick(
      menu()
        .map(f => f.id)
        .filter(x => x !== o.guess),
    );
    return [
      ...mix([
        [F[o.guess].n + ' 맞죠?', GUESS.yes[o.type], '++', 1],
        [F[no].n + ' 맞죠?', GUESS.no[o.type], '-', 1],
      ]),
      by(/\+|gift|fast/),
    ];
  }
  return mix(
    [
      by(/\+/),
      by(/[-0]/),
      Math.random() < 0.6 ? by(/gift|fast/) || by(/0|-/) : all.find(x => x !== by(/\+/) && x !== by(/[-0]/)),
    ].filter((x, i, a) => x && a.indexOf(x) === i),
  );
}
function enter(o, i) {
  const k = { student: 0.95, worker: 1, granny: 1.25, kid: 1.05, cat: 1.2 }[o.type];
  const max =
    (clamp(80 - G.day * 1.2, 54, 80) + 6 * Math.max(0, o.want.length - 2)) *
    k *
    (1 + 0.4 * lv('soup') + plus('soup')) *
    (sky().kids ? 0.92 : 1) *
    (G.news.wait || 1);
  return { id: G.uid++, ...o, opts: options(o), pos: i, st: 'line', t: 0, pat: max, max, asked: false };
}

export { enter, fuss, mix, options, planDay };
