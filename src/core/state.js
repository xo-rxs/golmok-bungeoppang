// 게임 상태와 저장
import { FILL, KEY, OLD, SKY } from './config.js';
import { gain, migrate } from './plus.js';

const sky = () => SKY[(G.news && G.news.sky) ?? [0, 0, 1, 3, 2, 1, 0, 3, 2, 1, 1][G.day] ?? (G.day * 7) % 4];

const blank = () => ({
  day: 1,
  money: 10000,
  rep: 2.5,
  total: 0,
  sold: 0,
  up: {},
  plus: {},
  ver: 2,
  phase: 'start',
  sel: 'pat',
  mute: false,
  uid: 1,
  n: 0,
  dn: 0,
  cust: [],
  molds: [],
  tray: [],
  stat: null,
  news: null,
  ch: 0,
  rel: {},
  st: { happy: 0, best: 0, profit: 0, top: 0, n: 0 },
  seen: {},
  contest: false,
  won: false,
  wait: 0,
  picks: {},
  past: [],
});
let G = blank();
const lv = k => G.up[k] || 0,
  nMold = () => 4 + 2 * lv('mold'),
  menu = () => FILL.filter((f, i) => i < 2 || lv(f.id));
const heat = () => {
  const g0 = 5 - gain('fire'),
    g1 = g0 + 3 + gain('iron');
  // 불이 아무리 세도 연하게 구울 틈은 1초 남긴다
  return { ok: Math.min(g0 * 0.65, g0 - 1), g0, g1, burn: g1 + 2.2 };
};
// 굽기: 덜 익음 raw, 연함 soft, 노릇 gold, 바싹 crisp, 탐 burnt
const judge = (t, h = heat()) =>
  t < h.ok ? 'raw' : t < h.g0 ? 'soft' : t <= h.g1 ? 'gold' : t < h.burn ? 'crisp' : 'burnt';
const DV = { soft: 0, gold: 1, crisp: 2 },
  bakeName = v => ['연함', '살짝 연함', '노릇', '살짝 바싹', '바싹'][Math.round(v * 2)];
const tone = (t, h = heat()) =>
  t < h.ok
    ? Math.max(0, t) / h.ok
    : t < h.g0
      ? 1 + ((t - h.ok) / (h.g0 - h.ok)) * 0.85
      : t < h.g1
        ? 1.85 + ((t - h.g0) / (h.g1 - h.g0)) * 0.4
        : t < h.burn
          ? 2.25 + ((t - h.g1) / (h.burn - h.g1)) * 0.75
          : 3 + Math.min(1, (t - h.burn) / 3);
const warmFor = () => (40 + gain('warm')) / sky().cool;

const KEEP = [
  'day',
  'money',
  'rep',
  'total',
  'sold',
  'up',
  'plus',
  'ver',
  'mute',
  'stat',
  'news',
  'ch',
  'rel',
  'st',
  'seen',
  'contest',
  'won',
  'wait',
  'picks',
  'past',
];
function save(at) {
  G.at = at || G.at || 'shop';
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...Object.fromEntries(KEEP.map(k => [k, G[k]])), at: G.at }));
  } catch (e) {}
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s) return migrate(s);
    const o = JSON.parse(localStorage.getItem(OLD)); // 예전 기록: 돈과 장비, 인기를 그대로 물려받는다
    return (
      o &&
      migrate({
        day: o.day,
        money: o.money,
        rep: o.rep,
        total: o.total,
        sold: o.sold,
        up: o.up || {},
        mute: o.mute,
        at: 'day',
      })
    );
  } catch (e) {
    return null;
  }
}

export const setG = v => {
  G = v;
};

export { DV, G, bakeName, blank, heat, judge, load, lv, menu, nMold, save, sky, tone, warmFor };
