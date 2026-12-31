// 주문 표기 해석과 한국어로 읽어 주기
import { F, ORD } from '../core/config.js';
import { priceOf } from '../core/plus.js';
import { G, menu } from '../core/state.js';

const fkey = a => [...a].sort((x, y) => ORD.indexOf(x) - ORD.indexOf(y)).join('+');
const NUM = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟'];
const pool = () => {
  const a = menu().map(f => f.id),
    h = G.news && G.news.hot;
  return h && a.includes(h) ? [...a, h, h, h] : a;
};
function parse(s) {
  if (s === 'ALL') return menu().map(f => ({ k: f.id, d: 'gold' }));
  return s.split(' ').flatMap(t => {
    const m = /^(\*|!?[a-z+]+)(?:\*(\d+))?(?::(\w+))?$/.exec(t);
    return Array.from({ length: +(m[2] || 1) }, () => ({
      k: m[1][0] === '*' || m[1][0] === '!' ? m[1] : fkey(m[1].split('+')),
      d: m[3] || 'gold',
    }));
  });
}
const canMake = s => (s.match(/[a-z]+/g) || []).every(w => !F[w] || menu().includes(F[w]));
const fname = k => {
  if (k === '*') return '아무 맛';
  if (k[0] === '!') return `${F[k.slice(1)].n} 말고 다른 맛`;
  const [a, b] = k.split('+');
  return !b ? F[a].n : a === b ? `속 두 배 ${F[a].n}` : `${F[a].n}·${F[b].n} 반반`;
};
function desc(want) {
  const m = new Map();
  want.forEach(w => {
    const k = w.d + '|' + w.k;
    m.set(k, (m.get(k) || 0) + 1);
  });
  return [...m]
    .map(([k, n]) => {
      const [d, f] = k.split('|');
      return `${{ soft: '연하게 구운 ', crisp: '바싹 구운 ', gold: '' }[d]}${fname(f)} ${NUM[n]} 개`;
    })
    .join(', ');
}
const clear = (type, want) => {
  const o = desc(want);
  return {
    student: `그러니까 ${o}요!`,
    worker: `${o}입니다.`,
    granny: `${o} 달라는 말이야.`,
    kid: `${o}라고요!`,
    cat: `(아마도 ${o})`,
  }[type];
};
const unitPrice = k => {
  const p = k.split('+').map(f => priceOf(f) + (G.news && G.news.hot === f ? 200 : 0));
  return p.length === 1 ? p[0] : p[0] === p[1] ? Math.round((p[0] * 1.5) / 100) * 100 : Math.max(...p) + 200;
};

export { canMake, clear, desc, fkey, fname, parse, pool, unitPrice };
