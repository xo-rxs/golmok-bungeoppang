// 봉투에 담아 건네기, 채점, 대답, 시간 흐름
import { won } from '../core/config.js';
import { plus } from '../core/plus.js';
import { snd } from '../core/sound.js';
import { DV, G, heat, lv, sky, warmFor } from '../core/state.js';
import { EPISODES } from '../data/characters.js';
import { REPLY } from '../data/dialogue.js';
import { TIPS, bagged, noteT, say, setNoteT, tapMold } from './baking.js';
import { fuss } from './customers.js';
import { SC, endDay, sceneNext } from './day.js';
import { unitPrice } from './orders.js';
import { clamp, pick } from '../three/utils.js';
import { V } from '../view/world.js';

const front = () => G.cust.find(c => c.pos === 0 && c.st !== 'gone');
// 속이 맞는 정도와 굽기가 맞는 정도
function fillFit(k, f) {
  if (k === '*' || k === f) return 1;
  if (k[0] === '!') return f.includes(k.slice(1)) ? 0 : 1;
  const a = k.split('+'),
    b = f.split('+'),
    hit = b.some(x => a.includes(x));
  if (!hit) return 0;
  return a.length === 1 ? (b.every(x => x === a[0]) ? 0.7 : 0.3) : 0.5;
}
function rate(want, bag) {
  const pairs = [];
  want.forEach((w, i) =>
    bag.forEach((x, j) => {
      const f = fillFit(w.k, x.f),
        d = 1 - Math.min(1, Math.abs(x.dv - DV[w.d]) / 1.5);
      pairs.push({ i, j, f, d, p: f ? f * 65 + d * 35 : d * 8 });
    }),
  );
  pairs.sort((a, b) => b.p - a.p);
  const I = new Set(),
    J = new Set(),
    got = [];
  for (const q of pairs)
    if (!I.has(q.i) && !J.has(q.j)) {
      I.add(q.i);
      J.add(q.j);
      got.push(q);
    }
  return {
    q: got.reduce((n, g) => n + g.p, 0) / want.length,
    got,
    miss: want.length - got.length,
    extra: bag.length - got.length,
  };
}
const tier = s => (s >= 90 ? 'best' : s >= 72 ? 'good' : s >= 45 ? 'meh' : 'bad');
function give() {
  const c = front(),
    bag = bagged();
  if (G.phase !== 'play' || !c || c.st !== 'wait') return;
  if (!bag.length) return say('진열대의 붕어빵을 눌러 봉투에 담으세요');
  const r = rate(c.want, bag),
    cold = bag.filter(x => x.age > warmFor()).length,
    left = c.pat / c.max,
    why = [];
  let s =
    r.q -
    (c.asked ? 7 : 0) -
    (cold / bag.length) * 15 -
    Math.max(0, 0.55 - left) * 32 +
    (r.extra === 1 ? 3 : r.extra > 1 ? -8 * (r.extra - 1) : 0) +
    (c.bon || 0) +
    4 * lv('wrap') +
    plus('wrap');
  const kept = c.vow === 'gift' ? r.extra === 1 && !r.miss : c.vow === 'fast' ? left >= 0.65 : null;
  if (kept != null) s += kept ? 7 : -14;
  if (r.miss) why.push(`${r.miss}개 모자람`);
  if (r.got.some(g => g.f < 1)) why.push('속이 다름');
  if (r.got.some(g => g.f && g.d < 0.7)) why.push('굽기가 다름');
  else if (r.got.some(g => g.f && g.d < 1)) why.push('굽기가 살짝 다름');
  if (cold) why.push('식었음');
  if (c.asked) why.push('되물음');
  if (left < 0.45) why.push('오래 기다림');
  if (r.extra === 1) why.push('덤 하나');
  else if (r.extra > 1) why.push('안 시킨 게 너무 많음');
  if (kept != null) why.push(kept ? '약속을 지킴' : '약속을 못 지킴');
  if (c.bon) why.push(c.bon > 0 ? '대화가 즐거움' : '말이 서운함');
  s = Math.round(clamp(s, 0, 100));
  const k = tier(s),
    base = r.got.filter(g => g.f >= 0.3).reduce((n, g) => n + unitPrice(bag[g.j].f), 0);
  let pay = k === 'bad' ? 0 : base,
    tip = 0;
  if (k === 'best') tip = base * 0.35 + left * 500;
  else if (k === 'good') tip = base * 0.12;
  if (s >= 72) tip += (c.love || 0) + (kept ? 400 : 0);
  tip =
    Math.round(
      (tip *
        (sky().tip || 1) *
        (G.news.tip || 1) *
        (1 + 0.3 * lv('radio') + plus('radio') + (sky().chill ? plus('heat') : 0))) /
        100,
    ) * 100;
  let cheat = c.jin ? (c.deal === 'free' ? 0 : c.deal === 'half' || (c.jin.cheap && !c.calm) ? 0.5 : 1) : 1;
  if (pay && cheat < 1) {
    pay = Math.round((pay * cheat) / 100) * 100;
    tip = 0;
    why.push(!cheat ? '공짜로 줌' : c.deal ? '반값에 줌' : '우겨서 반값만 냄');
  }
  if (pay) {
    const I = (G.stat.items = G.stat.items || {});
    for (const q of r.got)
      if (q.f >= 0.3) {
        const x = bag[q.j].f,
          z = (I[x] = I[x] || [0, 0]);
        z[0]++;
        z[1] += unitPrice(x);
      }
    G.stat.off = (G.stat.off || 0) + base - pay;
  } else if (k !== 'bad') G.stat.free = (G.stat.free || 0) + bag.length; // 매출표에 찍을 품목
  const S = G.stat;
  S.sales += pay;
  if (c.jin) {
    S.jin = (S.jin || 0) + 1;
    if (c.calm && !c.deal) S.tame = (S.tame || 0) + 1;
  }
  S.tips += tip;
  G.money += pay + tip;
  S.served++;
  S.marks.push(s);
  G.sold += bag.length;
  G.st.n++;
  if (k === 'bad') S.refund++;
  if (s >= 72) {
    S.happy++;
    G.st.happy++;
  }
  if (k === 'best') G.st.best++;
  G.rep = clamp(G.rep + (s / 20 - G.rep) * 0.055, 0, 5);
  let line = c.jin ? c.jin[s < 72 ? 'no' : cheat < 1 ? 'got' : 'ok'] : pick(REPLY[k][c.type]);
  if (c.who) {
    const rel = (G.rel[c.who] = G.rel[c.who] || { h: 0, ep: 0 }),
      ep = EPISODES[c.who][rel.ep];
    if (ep) {
      line = s >= 72 ? ep[2] : ep[3];
      rel.ep++;
    }
    rel.last = G.day;
    if (s >= 72 && rel.h < 5) {
      rel.h++;
      c.heart = 1;
    }
  }
  Object.assign(c, { st: 'react', t: 0, reply: line, s, k, why: why.length ? why.join(', ') : '모두 딱 맞아요' });
  S.rev.push({
    n: c.name || { student: '학생 손님', worker: '회사원 손님', granny: '할머니 손님', kid: '꼬마 손님' }[c.type],
    t: line,
    s,
  });
  G.tray = G.tray.filter(x => !x.bag);
  V.give(c);
  V.float(k === 'bad' ? '환불' : cheat ? '+' + won(pay) : '공짜', k === 'bad' || !cheat);
  V.tip(tip);
  snd(k === 'bad' ? 'bad' : 'coin');
  if (k === 'best' && lv('radio')) snd('jing');
  snd('talk', c.type);
}
// 대답하기: 손님마다 한 번
function answer(i) {
  const c = front(),
    o = c && c.opts && c.opts[i];
  if (G.phase !== 'play' || !o || c.st !== 'wait' || c.said) return;
  const e = o[2];
  c.said = o;
  c.saidT = 0;
  c.bon = { '++': 6, '+': 3, '-': -5 }[e] || 0;
  c.love = { '++': 300, '+': 100 }[e] || 0;
  if (e === 'gift' || e === 'fast') c.vow = e;
  c.pat = clamp(c.pat + c.max * ({ '++': 0.15, '+': 0.08, '-': -0.08 }[e] || 0.04), 1, c.max);
  snd('talk', 'me');
  setTimeout(() => snd('talk', c.type), 450);
  if (c.jin) {
    if (e === 'calm' || e === 'back') Object.assign(c, { calm: 1, bon: 6, love: 500 });
    if (e === 'back') c.goBack = 1;
    if (e === 'turn') c.force = 1;
    if (e === 'half' || e === 'free') Object.assign(c, { deal: e, calm: 1, bon: 3 });
    if (e === 'mad') {
      c.bon = -5;
      c.pat = Math.max(1, c.pat - c.max * 0.25);
    }
    if (e === 'let') {
      c.bon = 3;
      const n = G.cust.find(o => o.pos === 1 && o.cutBy);
      if (n) {
        n.pat = Math.max(8, n.pat - n.max * 0.15);
        n.bon = (n.bon || 0) - 3;
      }
    }
  }
  const f = {
    calm: '순해졌어요 ♥',
    back: '뒤로 보냈어요',
    let: '먼저 주기로 했어요',
    half: '반값에 주기로 했어요',
    free: '공짜로 주기로 했어요',
    mad: '더 화났어요!',
    '++': '아주 좋아해요 ♥',
    '+': '기분이 좋아졌어요',
    '-': '조금 서운해해요',
    gift: '약속: 하나 더 담기',
    fast: '약속: 빨리 건네기',
  }[e];
  if (f) V.float(f, /^(-|mad|free|half)$/.test(e));
}
function pickLine(i) {
  // 이야기 장면의 대답
  const l = SC && SC.l,
    p = l && l[SC.i + 1];
  if (!p || !p.o || !p.o[i]) return;
  G.picks[p.id] = i;
  const [mine, who, back] = p.o[i];
  SC.l = [...l.slice(0, SC.i + 1), [who, back, mine], ...l.slice(SC.i + 2)];
  SC.t = 99;
  sceneNext();
}
function choice(i) {
  if (SC) pickLine(i);
  else answer(i);
}
function ask() {
  const c = front();
  if (G.phase !== 'play' || !c || c.st !== 'wait' || c.asked) return;
  c.asked = true;
  c.t = 0;
  snd('talk', c.type);
}
function leave(c) {
  c.st = 'gone';
  c.t = 0;
  G.dn++;
  G.cust.forEach(o => {
    if (o !== c && o.st !== 'gone') o.pos--;
  });
}

function tick(dt) {
  if (noteT > 0) setNoteT(noteT - dt);
  for (const c of G.cust) {
    c.t += dt;
    if (c.said) c.saidT += dt;
  }
  if (G.phase === 'scene') {
    G.cust = G.cust.filter(c => c.st !== 'gone' || c.t < 1.8);
    return;
  }
  if (G.phase !== 'play') return;
  const ht = heat();
  let ding = false;
  G.molds.forEach((m, i) => {
    if (m.st !== 'a' && m.st !== 'b') return;
    if (lv('bell') && m.t < ht.g0 && m.t + dt >= ht.g0) ding = true;
    if (!lv('tong')) return;
    const near = m.t > ht.burn - 0.55;
    if (near && !m.tg) V.grab(i);
    m.tg = near;
    if (m.t > ht.burn - 0.2 && m.t < ht.burn - 0.02) {
      const a = m.st === 'a';
      tapMold(i);
      m.tg = false;
      if (a) say('집게가 타기 직전에 뒤집었어요');
    }
  });
  if (ding) {
    snd('ding');
    V.ring = 1;
    const c = front();
    if (c && c.st === 'wait') c.pat = Math.min(c.max, c.pat + plus('bell'));
  }
  for (const m of G.molds)
    if (m.st === 'a' || m.st === 'b') {
      // 집게를 강화하면 뒤집은 면이 덜 익은 동안만 더 빨리 익는다
      m.t += m.st === 'b' && m.t >= 0 && m.t < ht.ok ? (dt * ht.ok) / (ht.ok - plus('tong')) : dt;
      if (m.add != null && (m.add += dt) > 0.5) m.add = null;
    }
  for (const x of G.tray) x.age += dt;
  const c = front();
  if (c) {
    if (c.st === 'line') {
      c.st = 'in';
      c.t = 0;
    } else if (c.st === 'in' && c.t > (G.dn ? 0.75 : 1.3)) {
      c.st = 'wait';
      c.t = 0;
      snd('bell');
      snd('talk', c.type);
      const k = c.want.some(w => w.d === 'crisp')
        ? 'crisp'
        : c.want.some(w => w.d === 'soft')
          ? 'soft'
          : c.want.some(w => /^(\w+)\+\1$/.test(w.k))
            ? 'twice'
            : c.want.some(w => w.k.includes('+'))
              ? 'half'
              : '';
      if (c.jin && !G.seen.jin) {
        G.seen.jin = 1;
        say('진상 손님이에요! 대답을 잘 고르면 순해져요', 7);
      } else if (k && !G.seen[k]) {
        G.seen[k] = 1;
        say(TIPS[k], 9);
      }
    } else if (c.st === 'wait' && (c.pat -= dt * (c.jin && c.jin.nag && !c.calm ? 1.6 : 1)) <= 0) {
      Object.assign(c, {
        st: 'react',
        t: 0,
        reply: c.jin ? c.jin.no : pick(REPLY.gone[c.type]),
        s: 0,
        k: 'gone',
        why: '너무 오래 기다렸어요',
      });
      G.stat.missed++;
      G.stat.marks.push(0);
      G.rep = clamp(G.rep - 0.2, 0, 5);
      if (c.who) (G.rel[c.who] = G.rel[c.who] || { h: 0, ep: 0 }).last = G.day;
      snd('bad');
    } else if (c.st === 'wait') fuss(c, dt);
    else if (c.st === 'react' && c.t > 3.4) leave(c);
  }
  G.cust = G.cust.filter(c => c.st !== 'gone' || c.t < 1.8);
  if (!G.cust.length) endDay();
}

export { answer, ask, choice, front, give, rate, tick };
