// 메뉴, 신문, 매출표, 상점 등 전체 화면
import * as T from 'three';
import { $, F, GOODS, OLD, RENT, calm, won } from '../core/config.js';
import { plusCost } from '../core/plus.js';
import { snd } from '../core/sound.js';
import { G, blank, load, lv, save, setG, sky } from '../core/state.js';
import { CHAPTERS, hearts } from '../data/chapters.js';
import { CAST, EPISODES } from '../data/characters.js';
import {
  SHELF,
  buy,
  canBuy,
  canPlus,
  chapterDone,
  enhance,
  go,
  goNext,
  goalsOf,
  goodHTML,
  plusHTML,
  setSC,
} from '../game/day.js';
import { fname } from '../game/orders.js';
import { makeFish } from '../three/fish.js';
import { part } from '../three/loader.js';
import { makePerson } from '../three/person.js';
import { clamp, group } from '../three/utils.js';
import { esc } from './talk.js';
import { R, V, fit, scene3, thumbs, world } from '../view/world.js';

function toMenu() {
  const m = G.mute,
    s = load();
  setG(Object.assign(blank(), s || {}));
  G.mute = m;
  G.phase = 'start';
  setSC(null);
  V.fresh.clear();
  V.reset();
  show();
}
function showMenu() {
  const s = load(),
    run = !!s && (s.day > 1 || !!(s.seen && s.seen.intro)),
    ch = CHAPTERS[(s && s.ch) || 0],
    full = run && s.at === 'shop' && s.stat;
  sureNew = false;
  $('go').textContent = run ? '이어하기' : '장사 시작';
  $('fresh').hidden = !run;
  $('fresh').textContent = '새로 시작';
  $('lead').textContent = run
    ? `${s.day}일째 · ${won(s.money)} · 인기 ${s.rep.toFixed(1)}`
    : '손님 말을 알아듣고, 딱 맞게 구워 건네세요';
  $('best').textContent = run ? (s.won ? '붕어빵 대회 우승 가게' : `${(s.ch || 0) + 1}장 ${ch.n}`) : '';
  $('best').hidden = !run;
  $('go').onclick = () => {
    snd('bell');
    curtain(() => {
      full ? go('shop') : goNext();
    });
  };
}
let sureNew = false,
  busy = false;
function curtain(fn) {
  if (busy) return;
  if (calm) return fn();
  busy = true;
  $('fade').className = 'on';
  setTimeout(() => {
    busy = false;
    fn();
    $('fade').className = '';
  }, 380);
}
let popBack = null;
const pops = ['how', 'book'],
  popUp = () => pops.find(i => !$(i).hidden);
function pop(id) {
  const was = popUp();
  if (id && !was) popBack = document.activeElement;
  pops.forEach(i => ($(i).hidden = i !== id));
  if (id) {
    $(id).scrollTop = 0;
    $(id + 'X').focus({ preventScroll: true });
  } else popBack?.focus?.({ preventScroll: true });
}
function openBook() {
  $('cards').innerHTML = Object.keys(EPISODES)
    .map(id => {
      const c = CAST[id],
        r = G.rel[id];
      return r
        ? `<li><img src="${thumbs['c-' + id]}" alt=""><div><b>${c.n}</b><small>${c.role}</small><span class="ht" aria-label="하트 ${r.h}개">${'♥'.repeat(r.h)}<s>${'♥'.repeat(5 - r.h)}</s></span><small>${r.h > 1 ? '좋아하는 것: ' + c.like : '하트 2개가 되면 취향을 알 수 있어요'}</small></div></li>`
        : `<li class="no"><img src="${thumbs['c-' + id]}" alt=""><div><b>아직 만나지 못함</b><small>골목 어딘가에 있어요</small></div></li>`;
    })
    .join('');
  pop('book');
}
// 기사 사진: 진짜 골목 배경 앞에 사람과 물건을 세우고 찍는다
const SHOPX = { 분식: -10.2, 문방구: -5.85, 약국: -1.9, 만화방: 2.15, 목욕탕: 6.6, 사진관: 10.95, 황금잉어: -4.1 };
function photo(n) {
  if (V.pics[n.h]) return V.pics[n.h];
  const s = new T.Scene(),
    x0 = SHOPX[n.at] ?? 0,
    c = new T.PerspectiveCamera(30, 16 / 9, 0.1, 120),
    box = new T.Box3(),
    names = (n.pic || 'student').split(' '),
    rv = V.rival.visible,
    sk = V.street.sky.material.color.clone();
  names.forEach((t, i) => {
    const m = /^(\w+?)([!~]*)(?:\+([\d.]+))?$/.exec(t),
      who = CAST[m[1]],
      type = who ? who.type : m[1],
      man = /^(student|worker|granny|kid|cat)$/.test(type),
      o = group(man ? makePerson(type, who) : type === 'fish' ? makeFish(2, 2) : part(type));
    if (m[2].includes('!') && o.children[0].mood) o.children[0].mood(0);
    if (m[2] === '~') {
      o.children[0].mood(0);
      o.children[0].rotation.set(-0.5, 0.3, 1.35);
    }
    if (type === 'fish') o.children[0].rotation.x = 1.25;
    if (m[3]) o.scale.setScalar(+m[3]);
    const w = names.length - 1;
    o.rotation.y = man ? (w / 2 - i) * 0.3 : 0;
    box.setFromObject(o);
    o.position.set(x0 + (w ? (i - w / 2) * 1.75 : 1.7), -1.58 - box.min.y, -5 + (i % 2) * 0.35);
    s.add(o);
  });
  const l = new T.DirectionalLight(0xfff0dc, 1.15);
  l.position.set(x0 - 4, 6, 4);
  l.target.position.set(x0, 0, -5);
  s.environment = world.environment;
  s.add(l, l.target, new T.HemisphereLight(0xffffff, 0xc9a58a, 0.25), V.street);
  V.rival.visible = n.at === '황금잉어';
  V.street.sky.material.color.setRGB(1, 1, 1);
  c.position.set(x0 + 0.5, 0.1, 1.6);
  c.lookAt(x0, -0.25, -5);
  R.setPixelRatio(1);
  R.setSize(720, 405, false);
  R.render(s, c);
  V.pics[n.h] = $('cv').toDataURL('image/jpeg', 0.86);
  V.rival.visible = rv;
  V.street.sky.material.color.copy(sk);
  world.add(V.street);
  return V.pics[n.h];
}
const goalHTML = () =>
  goalsOf()
    .map(
      g =>
        `<li class="${g.ok ? 'ok' : ''}"><span>${g.n}</span><b>${g.ok ? '완료' : `${g.u === '원' ? won(Math.max(0, g.v)).slice(0, -1) : +g.v.toFixed(1)} / ${g.u === '원' ? won(g.t) : g.t + g.u}`}</b><i style="--p:${clamp(g.v / g.t)}"></i></li>`,
    )
    .join('');
const goalBox = () =>
  CHAPTERS[G.ch] ? `<h3>${G.ch + 1}장 ${CHAPTERS[G.ch].n}</h3><ul class="goals">${goalHTML()}</ul>` : '';
let billed = 0;
function show() {
  const p = G.phase,
    home = p === 'start',
    s = G.stat;
  document.body.classList.toggle('home', home);
  if (home && scene3()) showMenu();
  for (const id of ['start', 'news', 'chap', 'shop', 'mart', 'pause', 'fin']) $(id).hidden = p !== id;
  $('foot').hidden = p !== 'play' && p !== 'pause';
  $('psb').disabled = p !== 'play' && p !== 'pause';
  if (scene3()) fit();
  if (p === 'chap') {
    const c = CHAPTERS[G.ch];
    $('chN').textContent = `${G.ch + 1}장`;
    $('chT').textContent = c.n;
    $('chD').textContent = c.d;
    $('chG').innerHTML = goalHTML();
    $('chB').textContent = G.ch ? `지난 장 보너스 ${won(CHAPTERS[G.ch - 1].bonus)}을 받았어요.` : '';
    $('chX').focus({ preventScroll: true });
  }
  if (p === 'news') {
    const n = G.news,
      w = sky(),
      f = n.hot || n.cheap,
      fx = [
        n.hot && `${F[n.hot].n} 붕어빵이 잘 팔리고 200원 더 받아요`,
        n.cheap && `${F[n.cheap].n} 재료값이 반값이에요`,
        n.bake && '굽기를 따지는 손님이 많아요',
        n.crowd && '손님이 한 명 더 와요',
        n.tip && '팁이 절반쯤 더 붙어요',
        n.wait && (n.wait > 1 ? '손님들이 더 오래 기다려 줘요' : '손님들 마음이 조금 급해요'),
      ].filter(Boolean);
    $('nN').textContent = `제${G.day}호`;
    $('nD').textContent = $('dwT').textContent = `${G.day}일째 아침`;
    $('nK').textContent = n.k || '사건사고';
    $('nH').textContent = n.h;
    $('nB').textContent = n.b;
    $('nW').innerHTML = `<b>날씨: ${w.n}</b>${w.d}${w.chill && lv('heat') ? ' 난로 덕분에 두 명이 더 와요.' : ''}`;
    $('nF').hidden = !fx.length;
    $('nF').innerHTML = `${f ? `<img src="${thumbs[f]}" alt="">` : ''}<div><b>오늘 장사에는</b>${fx.join('. ')}.</div>`;
    $('nS').innerHTML = (n.s || []).map((x, i) => `<li>${!i && n.tail ? '<b>뒷이야기</b>' : ''}${x}</li>`).join('');
    $('nG').innerHTML = G.contest ? '' : goalBox();
    $('nX').textContent = G.contest ? '대회장으로' : '문 열기';
    if (scene3()) {
      $('nP').src = photo(n);
      fit();
    }
    $('nX').focus({ preventScroll: true });
    $('news').scrollTop = 0;
  }
  if (p === 'shop' && s) {
    const num = n => Math.round(n).toLocaleString('ko-KR'),
      all = s.served + s.missed,
      tr = (a, b, c) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${c}</td></tr>`,
      two2 = rows =>
        rows
          .filter(Boolean)
          .map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`)
          .join('');
    const items = Object.entries(s.items || {}).sort((a, b) => b[1][1] - a[1][1]); // 예전 저장에는 품목이 없어 합계만 찍는다
    $('sumT').textContent = s.contest ? `대회 결과: 평균 ${s.avg}점` : `${G.day - 1}일째 매출표`;
    $('sumD').textContent = [s.wx && `날씨 ${s.wx}`, `손님 ${all}명`].filter(Boolean).join(' / ');
    $('sum').innerHTML =
      `${items.length ? `<tbody><tr class="hd"><th>품목</th><th>수량</th><th>금액</th></tr>${items.map(([k, [n, m]]) => tr(fname(k), n, num(m))).join('')}${s.off ? tr('깎아 줌', '', '-' + num(s.off)) : ''}${s.free ? tr('공짜로 줌', s.free, 0) : ''}</tbody>` : ''}<tbody>${tr('판매 합계', '', num(s.sales))}${tr('팁', '', num(s.tips))}${tr('재료값', '', '-' + num(s.cost))}${tr('자릿세', '', '-' + num(RENT))}</tbody><tbody class="tot"><tr><th scope="row">오늘 번 돈</th><td colspan="2">${won(s.net)}</td></tr><tr><th scope="row">가진 돈</th><td colspan="2">${won(G.money)}</td></tr></tbody>`;
    $('sumP').innerHTML = two2([
      ['만족한 손님', `${s.happy}/${all}명`],
      ['평균 만족도', `${s.avg}점`],
      s.refund && ['환불', `${s.refund}명`],
      s.missed && ['기다리다 감', `${s.missed}명`],
      s.jin && ['달랜 진상 손님', `${s.tame || 0}/${s.jin}명`],
    ]);
    $('sumS').textContent = s.avg >= 85 ? '참\n잘했어요' : s.avg >= 65 ? '잘했어요' : '수고\n했어요';
    $('sumS').className = s.avg >= 65 ? '' : 'so';
    const rv = [...s.rev].sort((a, b) => b.s - a.s),
      two = rv.length > 1 ? [rv[0], rv[rv.length - 1]] : rv;
    $('revs').hidden = !two.length;
    $('revs').innerHTML = two.map(r => `<li><b><span>${r.n}</span><span>${r.s}점</span></b>${esc(r.t)}</li>`).join('');
    let x = 0,
      d = '',
      z = G.day * 7919 + s.sales;
    while (x < 198) {
      z = (z * 75 + 74) % 65537;
      const w = 1 + (z % 3);
      d += `M${x} 0h${w}v34h-${w}z`;
      x += w + 1 + ((z >> 7) % 3);
    }
    $('barc').firstElementChild.setAttribute('d', d); // 날마다 다른 바코드
    if (billed !== G.day) {
      billed = G.day;
      $('shop').classList.toggle('print', !calm);
      if (!calm) snd('print');
    } else $('shop').classList.remove('print'); // 영수증은 하루에 한 번만 뽑힌다
    $('goalB').innerHTML = goalBox();
    $('goalB').hidden = !CHAPTERS[G.ch];
    const n = canBuy() + canPlus();
    $('toM').innerHTML = '상점 가기' + (n ? `<i aria-label="사거나 강화할 수 있는 물건 ${n}가지">${n}</i>` : '');
    $('next').textContent = nextName();
    $('next').focus({ preventScroll: true });
  }
  if (p === 'mart') {
    const n = canBuy(),
      m = canPlus(),
      owned = GOODS.filter(g => lv(g.id)),
      soldOut = GOODS.every(g => g.c[lv(g.id)] == null),
      up = martTab === 'plus',
      later = '천천히 둘러보세요. 돈이 모이면 또 들러 주시고요.';
    $('mW').textContent = won(G.money);
    $('mS').textContent = up
      ? !owned.length
        ? '강화는 산 물건만 할 수 있어요. 먼저 하나 들여놓으세요.'
        : owned.every(g => plusCost(g.id) == null)
          ? '가진 장비는 전부 끝까지 손봤어요. 대단하세요!'
          : m
            ? `쓰던 장비를 손봐 드려요. 지금 ${m}가지를 강화할 수 있어요.`
            : later
      : soldOut
        ? '물건은 전부 사 가셨어요! 이제 강화를 해 보세요.'
        : n
          ? `어서 오세요! 지금 ${n}가지를 살 수 있어요.`
          : later;
    for (const [id, on, t, k] of [
      ['tB', !up, '물건 사기', n],
      ['tP', up, '장비 강화', m],
    ]) {
      $(id).setAttribute('aria-pressed', on);
      $(id).innerHTML = t + (k ? `<i aria-label="${k}가지 가능">${k}</i>` : '');
    }
    $('goods').innerHTML = SHELF.map(([t, ids]) => [t, ids.split(' ').filter(id => !up || lv(id))])
      .filter(([, ids]) => ids.length)
      .map(([t, ids]) => `<h3>${t}</h3><div class="shelf">${ids.map(up ? plusHTML : goodHTML).join('')}</div>`)
      .join('');
    $('goods')
      .querySelectorAll('button')
      .forEach(b => (b.onclick = () => (up ? enhance : buy)(b.dataset.g)));
    $('mX').textContent = nextName();
    $('mX').focus({ preventScroll: true });
  }
  if (p === 'fin') {
    $('finT').textContent = '붕어빵 대회 우승!';
    $('finP').textContent =
      `평균 ${s ? s.avg : 0}점. ${G.day - 1}일 동안 붕어빵 ${G.sold.toLocaleString('ko-KR')}개를 구웠고, 단골 하트 ${hearts(G)}개를 모았습니다. 우승컵은 조리대에 올려 두었어요.`;
    $('more').focus({ preventScroll: true });
  }
  if (p === 'pause') $('resume').focus({ preventScroll: true });
  $('snd').innerHTML =
    `<svg viewBox="0 0 20 20"><path d="M2 7v6h4l5 4V3L6 7z"/>${G.mute ? '<path d="M13 7l5 6M18 7l-5 6" stroke="#fff" stroke-width="2"/>' : '<path d="M14 6q4 4 0 8" fill="none" stroke="#fff" stroke-width="2"/>'}</svg>`;
  $('snd').setAttribute('aria-label', G.mute ? '소리 켜기' : '소리 끄기');
  $('sndm').textContent = G.mute ? '소리 켜기' : '소리 끄기';
}
let martTab = 'buy';
function setMartTab(t) {
  martTab = t;
  show();
  $(t === 'plus' ? 'tP' : 'tB').focus({ preventScroll: true });
}
const nextName = () =>
  chapterDone() && G.ch < 3
    ? '다음 이야기로'
    : chapterDone() && G.day >= G.wait
      ? '대회 나가기'
      : `${G.day}일째 준비하기`;
const pause = on => {
  if (on && G.phase === 'play') G.phase = 'pause';
  else if (!on && G.phase === 'pause') G.phase = 'play';
  else return;
  $('wipe').textContent = '처음부터 다시';
  sure = false;
  show();
};
let sure = false;
const restart = () => {
  const m = G.mute;
  setG(blank());
  G.mute = m;
  setSC(null);
  try {
    localStorage.removeItem(OLD);
  } catch (e) {}
  save('day');
  goNext();
};

export const setSureNew = v => {
  sureNew = v;
};
export const setSure = v => {
  sure = v;
};

export { curtain, openBook, pause, photo, pop, popUp, restart, setMartTab, show, sure, sureNew, toMenu };
