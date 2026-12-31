// 장과 목표

// 장: 목표를 다 채우면 다음 장으로 넘어간다. v 는 지금까지 한 만큼, t 는 목표
const CHAPTERS = [
  {
    n: '물려받은 수레',
    d: '할머니의 붕어빵 수레를 물려받았습니다. 골목에 냄새부터 퍼뜨려 봐요.',
    bonus: 10000,
    goals: [
      ['만족한 손님', g => g.st.happy, 15, '명'],
      ['모은 이익', g => g.st.profit, 35000, '원'],
      ['새로 들인 장비나 속', g => kinds(g), 2, '개'],
    ],
  },
  {
    n: '맞은편 황금잉어',
    d: '맞은편에 번쩍이는 경쟁 가게가 생겼습니다. 금 사장의 콧대를 꺾어 봐요.',
    bonus: 20000,
    goals: [
      ['인기', g => g.rep, 3.7, '점'],
      ['파는 맛', g => 2 + ['go', 'cho', 'pi'].filter(k => g.up[k]).length, 3, '가지'],
      ['금 사장 만족시키기', g => (g.rel.geum || {}).h || 0, 2, '번'],
    ],
  },
  {
    n: '눈이 그치지 않는 골목',
    d: '폭설로 골목이 조용해졌습니다. 이럴 때 찾아와 주는 단골이 진짜예요.',
    bonus: 30000,
    goals: [
      ['최고 평가', g => g.st.best, 35, '번'],
      ['새로 들인 장비나 속', g => kinds(g), 6, '개'],
      ['단골 하트', g => hearts(g), 16, '개'],
    ],
  },
  {
    n: '겨울 축제',
    d: '동네 붕어빵 대회가 열립니다. 참가 자격을 갖추고 금 사장과 겨뤄 봐요.',
    bonus: 0,
    goals: [
      ['인기', g => g.rep, 4.1, '점'],
      ['하루에 번 돈', g => g.st.top, 30000, '원'],
      ['단골 하트', g => hearts(g), 22, '개'],
    ],
  },
];
const kinds = g => Object.values(g.up).filter(Boolean).length,
  hearts = g => Object.values(g.rel).reduce((n, r) => n + r.h, 0);

export { CHAPTERS, hearts };
