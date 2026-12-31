// 하루의 흐름, 상점, 이야기 장면
import { $, GOODS, RENT, calm, won } from '../core/config.js';
import { PLUS, plusCost, plusLv } from '../core/plus.js';
import { snd } from '../core/sound.js';
import { G, lv, nMold, save, sky } from '../core/state.js';
import { CHAPTERS } from '../data/chapters.js';
import { CAST } from '../data/characters.js';
import { BRIEFS, HEADLINES, NEWS } from '../data/news.js';
import { SCENES } from '../data/scenes.js';
import { say, setNoteT } from './baking.js';
import { enter, mix, planDay } from './customers.js';
import { front } from './serving.js';
import { pick } from '../three/utils.js';
import { curtain, show } from '../ui/screens.js';
import { V, thumbs } from '../view/world.js';

const goalsOf = () =>
  (CHAPTERS[G.ch] || { goals: [] }).goals.map(([n, v, t, u]) => ({ n, v: Math.min(v(G), t), t, u, ok: v(G) >= t }));
const chapterDone = () => !!CHAPTERS[G.ch] && goalsOf().every(g => g.ok);
const freshMolds = () => Array.from({ length: nMold() }, () => ({ st: 'empty', t: 0, a: 0, f: null }));
function goNext() {
  if (!G.seen.intro)
    return scene('intro', () => {
      G.seen.intro = 1;
      save('day');
      card();
    });
  if (chapterDone() && G.ch < 3) {
    G.money += CHAPTERS[G.ch].bonus;
    G.ch++;
    save('day');
    return scene('ch' + G.ch, card);
  }
  if (G.ch === 3 && !G.won && chapterDone()) G.seen.ready = 1;
  G.contest = !!(G.ch === 3 && !G.won && G.seen.ready && G.day >= G.wait);
  morning();
}
function card() {
  G.phase = 'chap';
  show();
}
function morning() {
  if (
    !G.news ||
    !G.news.s ||
    G.news.day !== G.day ||
    (G.ch > 0 && G.ch < 4 && !G.seen['n' + G.ch]) ||
    !!G.news.contest !== G.contest
  ) {
    const k = G.contest
        ? 'contest'
        : G.day === 1
          ? 'd1'
          : G.won && !G.seen.nwon
            ? 'won'
            : G.ch > 0 && G.ch < 4 && !G.seen['n' + G.ch]
              ? 'ch' + G.ch
              : '',
      was = G.news,
      old = new Set(G.past);
    if (k === 'won') G.seen.nwon = 1;
    else if (k.startsWith('ch')) G.seen['n' + G.ch] = 1;
    const can = NEWS.filter(n => (!n.need || lv(n.need)) && G.ch >= (n.ch || 0)),
      n = k ? HEADLINES[k] : pick(can.filter(n => !old.has(n.h))) || pick(can);
    // 단신: 어제 기사의 뒷이야기가 먼저, 남는 자리는 작은 사건
    const s = was && was.next ? [was.next] : [];
    for (const x of mix(BRIEFS.filter(x => !old.has(x))))
      if (s.length < 2) {
        s.push(x);
        G.past.push(x);
      }
    G.past = [...G.past, n.h].slice(-22);
    G.news = { ...n, s, tail: !!(was && was.next), day: G.day, contest: G.contest };
  }
  save('day');
  G.phase = 'news';
  V.dawn = calm ? 9 : 0;
  $('news').classList.toggle('dawn', !calm);
  snd(calm ? 'page' : 'dawn');
  show();
}
const wake = () => {
  V.dawn = 9;
  $('news').classList.remove('dawn');
}; // 아침 연출을 끝내거나 건너뛴다
function startDay() {
  Object.assign(G, {
    phase: 'play',
    dn: 0,
    tray: [],
    molds: freshMolds(),
    stat: { sales: 0, tips: 0, cost: 0, served: 0, missed: 0, happy: 0, refund: 0, baked: 0, marks: [], rev: [] },
  });
  G.cust = planDay().map(enter);
  G.n = G.cust.length;
  V.dp = 0;
  V.reset();
  show();
  const got = GOODS.filter(g => V.fresh.has(g.id)).map(g => g.n);
  const up = [...tuned].map(id => `${nameOf(id)} +${plusLv(id)}`);
  tuned.clear();
  if (got.length) say('새로 들였어요: ' + got.join(', '), 3.5);
  else if (up.length)
    say('강화했어요: ' + up.slice(0, 2).join(', ') + (up.length > 2 ? ` 외 ${up.length - 2}가지` : ''), 3.5);
  else setNoteT(0);
  V.fresh.clear();
}
function endDay() {
  const s = G.stat,
    avg = s.marks.reduce((a, b) => a + b, 0) / Math.max(1, s.marks.length);
  G.money -= RENT;
  s.net = s.sales + s.tips - s.cost - RENT;
  s.avg = Math.round(avg);
  G.total += s.net;
  G.st.profit += s.net;
  G.st.top = Math.max(G.st.top, s.net);
  s.wx = sky().n;
  s.left = G.tray.length;
  s.contest = G.contest;
  G.day++;
  G.cust = [];
  G.tray = [];
  G.molds = freshMolds();
  G.phase = 'shop';
  const was = G.contest;
  G.contest = false;
  if (was) {
    const ok = avg >= 80;
    if (ok) {
      G.won = true;
      G.ch = 4;
    } else G.wait = G.day + 1;
    save('shop');
    V.reset();
    if (ok) snd('win');
    return scene(ok ? 'win' : 'lose', () => {
      G.phase = ok ? 'fin' : 'shop';
      show();
      $('shop').scrollTop = 0;
    });
  }
  save('shop');
  V.reset();
  show();
  $('shop').scrollTop = 0;
}
function buy(id) {
  const g = GOODS.find(x => x.id === id),
    c = g.c[lv(id)];
  if (c == null || G.money < c) return;
  G.money -= c;
  G.up[id] = lv(id) + 1;
  V.fresh.add(id);
  snd('coin');
  save();
  G.molds = freshMolds();
  V.reset();
  show();
  $('mS').textContent = `${g.n}, 잘 고르셨어요! 다음 장사부터 바로 쓸 수 있어요.`;
  ($('goods').querySelector(`[data-g=${id}]:not(:disabled)`) || $('mX')).focus({ preventScroll: true });
}
const nameOf = id => GOODS.find(g => g.id === id).n;
const tuned = new Set(); // 다음 장사를 시작할 때 알려 줄, 새로 강화한 장비
function enhance(id) {
  const c = plusCost(id);
  if (c == null || G.money < c) return;
  G.money -= c;
  G.plus[id] = plusLv(id) + 1;
  tuned.add(id);
  snd('coin');
  save();
  V.reset();
  show();
  const { d, at, by, n } = PLUS[id],
    l = plusLv(id);
  $('mS').textContent = `${nameOf(id)} +${l}! ${d} ${at(l * by)}.${l === n ? ' 더 손볼 데가 없네요.' : ''}`;
  ($('goods').querySelector(`[data-g=${id}]:not(:disabled)`) || $('mX')).focus({ preventScroll: true });
}
const canPlus = () => GOODS.filter(g => plusCost(g.id) != null && plusCost(g.id) <= G.money).length;
// phase 'shop' 은 하루 매출표 (예전 저장과 이름을 맞춘 것), 'mart' 는 장비를 파는 상점
const canBuy = () => GOODS.filter(g => g.c[lv(g.id)] <= G.money).length;
const go = p => {
  G.phase = p;
  show();
  $(p).scrollTop = 0;
};
const SHELF = [
  ['굽는 장비', 'mold fire iron bell twin tong'],
  ['손님맞이', 'warm soup lamp wrap heat radio'],
  ['새로운 속', 'go cho pi'],
];
const goodHTML = id => {
  const g = GOODS.find(x => x.id === id),
    l = lv(id),
    c = g.c[l],
    full = c == null,
    lack = c - G.money;
  return `<button class="good${full ? ' own' : ''}" data-g="${id}" ${full || lack > 0 ? 'disabled' : ''}><img src="${(thumbs['g-' + id] || [thumbs[id]])[Math.min(l, g.c.length - 1)]}" alt=""><b>${g.n}</b><small>${full ? g.d[g.d.length - 1] : g.d[l]}</small><em>${full ? '들여놓음' : won(c)}${lack > 0 ? `<s>${won(lack)} 모자라요</s>` : ''}</em></button>`;
};
const plusHTML = id => {
  const { d, at, by, n } = PLUS[id],
    l = plusLv(id),
    c = plusCost(id),
    full = c == null,
    lack = c - G.money,
    pic = thumbs['g-' + id] || [thumbs[id]];
  return `<button class="good${full ? ' own' : ''}" data-g="${id}" ${full || lack > 0 ? 'disabled' : ''}><img src="${pic[Math.min(lv(id), pic.length) - 1]}" alt=""><b>${nameOf(id)}${l ? ` <i class="pl">+${l}</i>` : ''}</b><small>${d}<span class="to">${full ? at(l * by) : `${at(l * by)} → <strong>${at((l + 1) * by)}</strong>`}</span><span class="pips" role="img" aria-label="${n}단계 중 ${l}단계">${'<i class="on"></i>'.repeat(l)}${'<i></i>'.repeat(n - l)}</span></small><em>${full ? '강화 끝' : won(c)}${lack > 0 ? `<s>${won(lack)} 모자라요</s>` : ''}</em></button>`;
};
// 대화 장면
let SC = null;
function stand(who) {
  const c = CAST[who];
  G.cust.forEach(o => {
    if (o.st !== 'gone') {
      o.st = 'gone';
      o.t = 0;
    }
  });
  G.cust.push({ id: G.uid++, type: c.type, who, name: c.n, pos: 0, st: 'scene', t: 0, want: [], pat: 1, max: 1 });
}
function scene(id, done) {
  SC = { id, i: 0, t: 0, done, l: SCENES[id].l };
  G.phase = 'scene';
  G.cust = [];
  G.tray = [];
  stand(SCENES[id].who);
  show();
  V.reset();
  snd('talk', CAST[SCENES[id].who].type);
}
const lineOf = x => (typeof x[1] === 'function' ? x[1](G) : x[1]);
function sceneNext(skip) {
  const l = SC.l;
  if (!skip && SC.t < lineOf(l[SC.i]).length / 34) {
    SC.t = 99;
    return;
  }
  if (!skip && l[SC.i + 1] && l[SC.i + 1].o) return; // 대답을 골라야 넘어간다
  if (skip || ++SC.i >= l.length) {
    const d = SC.done;
    SC = null;
    G.cust = [];
    return curtain(d);
  }
  SC.t = 0;
  const w = l[SC.i][0];
  if (w !== 'me' && front()?.who !== w) stand(w);
  snd('talk', w === 'me' ? 'me' : CAST[w].type);
}
const goNext2 = () => {
  G.contest = !!(G.ch === 3 && !G.won && G.seen.ready && G.day >= G.wait);
  morning();
};

export const setSC = v => {
  SC = v;
};

export {
  SC,
  SHELF,
  buy,
  canBuy,
  canPlus,
  chapterDone,
  endDay,
  enhance,
  go,
  goNext,
  goNext2,
  goalsOf,
  goodHTML,
  lineOf,
  morning,
  plusHTML,
  scene,
  sceneNext,
  startDay,
  wake,
};
