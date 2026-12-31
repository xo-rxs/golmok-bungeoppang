// 장비 강화: 산 물건마다 단계를 올려 조금씩 더 좋게 만든다
import { BATTER, F, won } from './config.js';
import { G, lv } from './state.js';

const sec = v => `${+v.toFixed(2)}초`,
  pct = v => `+${Math.round(v * 100)}%`;
// 살 때 바로 얻는 양. 시간에 관한 장비는 조금만 주고 나머지는 강화로 채운다
const BUY = { fire: 0.4, iron: 0.6, warm: 16, soup: 0.2 };
// by 한 단계에 달라지는 양, n 끝 단계, c 첫 강화값, g 단계마다 비싸지는 배수(없으면 GROW), d 무엇이 좋아지는지, at 강화로 v 만큼 좋아졌을 때의 값
const PLUS = {
  mold: { by: 50, n: 5, c: 9000, d: '붕어빵 한 개 값', at: v => `+${v}원` },
  fire: { by: 0.25, n: 8, c: 5000, g: 1.45, d: '한 면이 노릇해지는 시간', at: v => sec(5 - bought('fire') - v) },
  iron: { by: 0.3, n: 8, c: 4000, g: 1.45, d: '노릇하게 머무는 시간', at: v => sec(3 + bought('iron') + v) },
  bell: { by: 0.1, n: 5, c: 3000, d: '땡 할 때마다 손님이 더 기다림', at: v => '+' + sec(v) },
  twin: { by: 10, n: 5, c: 3000, d: '한 틀 반죽값', at: v => won(BATTER - v) },
  tong: { by: 0.1, n: 5, c: 6000, d: '뒤집은 면이 익는 시간', at: v => (v ? '-' : '') + sec(v) },
  warm: { by: 8, n: 8, c: 3000, g: 1.4, d: '붕어빵이 따뜻한 시간', at: v => sec(40 + bought('warm') + v) },
  soup: { by: 0.06, n: 8, c: 3000, g: 1.45, d: '손님이 기다려 주는 시간', at: v => pct(bought('soup') + v) },
  lamp: { by: 1, n: 3, c: 20000, d: '하루 손님', at: v => `+${2 * lv('lamp') + v}명` },
  wrap: { by: 1, n: 5, c: 6000, d: '건넬 때 만족도', at: v => `+${4 * lv('wrap') + v}점` },
  heat: { by: 0.04, n: 5, c: 4000, d: '눈 오거나 추운 날 팁', at: v => pct(v) },
  radio: { by: 0.04, n: 5, c: 6000, d: '언제나 받는 팁', at: v => pct(0.3 * lv('radio') + v) },
  go: { by: 100, n: 5, c: 5000, d: '고구마 붕어빵 값', at: v => won(F.go.price + v) },
  cho: { by: 100, n: 5, c: 6000, d: '초코 붕어빵 값', at: v => won(F.cho.price + v) },
  pi: { by: 100, n: 5, c: 7000, d: '피자 붕어빵 값', at: v => won(F.pi.price + v) },
};
const GROW = 1.8; // 단계마다 값이 이만큼 비싸진다
const plusLv = k => (G.plus && G.plus[k]) || 0,
  plus = k => (PLUS[k] ? plusLv(k) * PLUS[k].by : 0);
const bought = k => lv(k) * BUY[k],
  gain = k => bought(k) + plus(k); // 구매와 강화를 더한 효과
// 다음 강화값. 아직 안 샀거나 끝까지 올렸으면 null
const plusCost = k =>
  lv(k) && plusLv(k) < PLUS[k].n ? Math.round((PLUS[k].c * (PLUS[k].g || GROW) ** plusLv(k)) / 500) * 500 : null;
// 예전 기록(ver 1)은 살 때 효과가 더 컸다. 느려지지 않게 모자란 만큼 강화 단계로 바꿔 준다
const WAS = { fire: [1, 0.15], iron: [1.5, 0.3], warm: [40, 8], soup: [0.4, 0.05] };
function migrate(s) {
  if (s.ver >= 2) return s;
  const p = { ...s.plus };
  for (const k in WAS) {
    const n = (s.up || {})[k] || 0;
    if (!n) continue;
    const short = n * WAS[k][0] + (p[k] || 0) * WAS[k][1] - n * BUY[k];
    p[k] = Math.min(PLUS[k].n, Math.ceil(short / PLUS[k].by - 1e-6));
  }
  return { ...s, plus: p, ver: 2 };
}
// 속 하나의 값: 속 강화와 틀 강화가 더해진다
const priceOf = k => F[k].price + plus(k) + plus('mold');

export { PLUS, gain, migrate, plus, plusCost, plusLv, priceOf };
