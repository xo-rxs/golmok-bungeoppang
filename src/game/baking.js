// 반죽, 속, 뒤집기
import { BAGN, BATTER, F } from '../core/config.js';
import { plus } from '../core/plus.js';
import { snd } from '../core/sound.js';
import { DV, G, bakeName, heat, judge, lv, tone } from '../core/state.js';
import { fkey, fname } from './orders.js';
import { LAY, RACKN } from '../three/grill.js';
import { V } from '../view/world.js';

let note = '',
  noteT = 0;
const say = (s, t = 2.2) => {
  note = s;
  noteT = t;
};
const TIPS = {
  soft: '연하게: 막대가 노란 칸일 때 뒤집고 꺼내세요',
  crisp: '바싹: 막대가 갈색 칸에 왔을 때 뒤집고 꺼내세요',
  twice: '속 두 배: 속을 넣고, 익기 전에 같은 속을 한 번 더 넣으세요',
  half: '반반: 속을 넣고, 익기 전에 다른 속을 한 번 더 넣으세요',
};
const scoop = f => spend(F[f].cost * (G.news && G.news.cheap === f ? 0.5 : 1));
function spend(n) {
  G.money -= n;
  G.stat.cost += n;
}
const batter = () => spend(BATTER - plus('twin'));
const nextEmpty = i => {
  const c = LAY.cols,
    far = j => Math.abs((i % c) - (j % c)) * 1.4 + Math.abs(((i / c) | 0) - ((j / c) | 0));
  return (
    G.molds
      .map((m, j) => j)
      .filter(j => j !== i && G.molds[j].st === 'empty')
      .sort((a, b) => far(a) - far(b))[0] ?? -1
  );
};
function tapMold(i) {
  const m = G.molds[i];
  if (G.phase !== 'play' || !m) return;
  const h = heat(),
    j = judge(m.t, h);
  if (m.st === 'empty') {
    m.st = 'batter';
    m.t = 0;
    batter();
    snd('pour');
    const j = lv('twin') ? nextEmpty(i) : -1;
    if (j >= 0) {
      G.molds[j].st = 'batter';
      G.molds[j].t = 0;
      batter();
    }
    V.pour(i, j);
  } else if (m.st === 'batter') {
    m.f = [G.sel];
    m.st = 'a';
    m.t = -0.45;
    scoop(G.sel);
    snd('fill');
  } else if (m.t < 0) return;
  else if (j === 'burnt') {
    V.toss(i);
    Object.assign(m, { st: 'empty', t: 0, a: 0 });
    say('탄 붕어빵을 긁어냈어요');
    snd('bad');
  } else if (j === 'raw') {
    if (m.st === 'a' && m.f.length < 2 && m.t < h.ok * 0.7) {
      m.f.push(G.sel);
      m.add = 0;
      scoop(G.sel);
      snd('fill');
      say(m.f[0] === m.f[1] ? `${F[m.f[0]].n} 속이 두 배!` : `${F[m.f[0]].n} 반, ${F[m.f[1]].n} 반!`);
    } else say('아직 덜 익었어요. 조금만 더!');
  } else if (m.st === 'a') {
    m.a = m.t;
    m.st = 'b';
    m.t = -0.35;
    snd('flip');
  } else {
    let old = null;
    if (G.tray.length >= RACKN) {
      old = G.tray.filter(x => !x.bag).sort((a, b) => b.age - a.age)[0];
      G.tray.splice(G.tray.indexOf(old), 1);
    }
    const dv = (DV[judge(m.a, h)] + DV[j]) / 2,
      used = new Set(G.tray.map(x => x.slot));
    let slot = 0;
    while (used.has(slot)) slot++;
    G.tray.push({ id: G.uid++, f: fkey(m.f), dv, age: 0, slot, na: tone(m.a), nb: tone(m.t), from: i, bag: 0 });
    G.stat.baked++;
    say(`${fname(fkey(m.f))}, ${bakeName(dv)}!` + (old ? ' 진열대가 꽉 차서 제일 오래된 걸 치웠어요' : ''));
    snd(dv === 1 ? 'gold' : 'out');
    Object.assign(m, { st: 'empty', t: 0, a: 0 });
  }
}
const bagged = () => G.tray.filter(x => x.bag).sort((a, b) => a.bag - b.bag);
function tapFish(id) {
  const x = G.tray.find(x => x.id === id);
  if (G.phase !== 'play' || !x) return;
  if (!x.bag && bagged().length >= BAGN) return say('봉투가 꽉 찼어요');
  x.bag = x.bag ? 0 : G.uid++;
  snd('bag');
}

export const setNoteT = v => {
  noteT = v;
};

export { TIPS, bagged, note, noteT, say, tapFish, tapMold };
