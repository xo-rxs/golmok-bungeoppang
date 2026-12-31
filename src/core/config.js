// 가격, 상품, 날씨 같은 고정 규칙과 자주 쓰는 도우미

const $ = id => document.getElementById(id),
  won = n => Math.round(n).toLocaleString('ko-KR') + '원';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'bungeo3d.v2',
  OLD = 'bungeo3d.v1',
  RENT = 3000,
  BATTER = 100,
  BAGN = 8;

const FILL = [
  { id: 'pat', n: '팥', l: '팥', c: '#6e2230', price: 1000, cost: 100 },
  { id: 'su', n: '슈크림', l: '슈', c: '#c98a12', heap: '#f8d667', price: 1200, cost: 150 },
  { id: 'go', n: '고구마', l: '고', c: '#7a3f86', heap: '#eda637', price: 1500, cost: 200 },
  { id: 'cho', n: '초코', l: '초', c: '#3d2418', price: 1700, cost: 250 },
  { id: 'pi', n: '피자', l: '피', c: '#c9341f', heap: '#e2562f', price: 2000, cost: 350 },
];
const F = Object.fromEntries(FILL.map(f => [f.id, f])),
  ORD = FILL.map(f => f.id);
const GOODS = [
  { id: 'mold', n: '틀 늘리기', d: ['한 번에 4개에서 6개로', '한 번에 6개에서 8개로'], c: [18000, 48000] },
  { id: 'fire', n: '센 불', d: ['한 면이 4.6초면 노릇해짐', '한 면이 4.2초면 노릇해짐'], c: [8000, 18000] },
  { id: 'iron', n: '두꺼운 무쇠', d: ['노릇한 시간이 0.6초 길어짐'], c: [10000] },
  { id: 'warm', n: '보온 진열대', d: ['붕어빵이 16초 더 따뜻함'], c: [8000] },
  { id: 'soup', n: '어묵 국물', d: ['손님이 20% 더 오래 기다림'], c: [10000] },
  { id: 'lamp', n: '반짝이 간판', d: ['하루 손님이 두 명 늘어남'], c: [26000] },
  { id: 'bell', n: '타이머 종', d: ['노릇해지는 순간 땡 하고 알려 줌'], c: [9000] },
  { id: 'twin', n: '쌍둥이 주전자', d: ['빈 틀 두 개에 한 번에 반죽을 부음'], c: [14000] },
  { id: 'tong', n: '똑똑한 집게', d: ['타기 직전에 알아서 뒤집고 꺼내 줌'], c: [45000] },
  { id: 'wrap', n: '리본 봉투', d: ['건넬 때마다 만족도가 4점 오름'], c: [18000] },
  { id: 'heat', n: '길거리 난로', d: ['눈 오거나 추운 날 손님이 두 명 더 옴'], c: [24000] },
  { id: 'radio', n: '라디오', d: ['흥겨운 노래에 팁이 30% 더 붙음'], c: [28000] },
  { id: 'go', n: '고구마 속', d: ['1,500원에 파는 새 맛'], c: [12000] },
  { id: 'cho', n: '초코 속', d: ['1,700원에 파는 새 맛'], c: [20000] },
  { id: 'pi', n: '피자 속', d: ['2,000원에 파는 새 맛'], c: [32000] },
];
const SKY = [
  { n: '맑음', d: '장사하기 좋은 평범한 날입니다.', cool: 1, snow: 0.5 },
  { n: '함박눈', d: '눈 구경 나온 손님이 한 명 더 옵니다.', cool: 1, snow: 1.5, crowd: 1, chill: 1 },
  { n: '한파', d: '붕어빵이 빨리 식지만 팁이 두 배입니다.', cool: 1.8, snow: 0.8, tip: 2, chill: 1 },
  { n: '하굣길', d: '학생과 꼬마가 많이 옵니다. 성격이 조금 급해요.', cool: 1, snow: 0.4, kids: 1, crowd: 1 },
];

export { $, BAGN, BATTER, F, FILL, GOODS, KEY, OLD, ORD, RENT, SKY, calm, won };
