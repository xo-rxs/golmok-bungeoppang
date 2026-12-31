// 말풍선, 대답 고르기, 기분 막대
import * as T from 'three';
import { $, calm } from '../core/config.js';
import { G } from '../core/state.js';
import { CAST } from '../data/characters.js';
import { SC, lineOf } from '../game/day.js';
import { clear } from '../game/orders.js';
import { front } from '../game/serving.js';
import { PI, clamp } from '../three/utils.js';
import { setHTML, setText } from './hud.js';
import { H, V, W, lineZ, prj } from '../view/world.js';

const esc = s => s.replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' })[c]);

function talk(dt = 0) {
  // 말풍선
  const box = $('talk'),
    c = front();
  let mine = '',
    name = '',
    text = '',
    t = 0,
    mode = '';
  if (G.phase === 'scene' && SC) {
    const x = SC.l[SC.i],
      w = x[0];
    name = CAST[w].n;
    text = lineOf(x);
    if (x[2]) mine = `<small>나: ${esc(x[2])}</small>`;
    t = SC.t;
    mode = w === 'me' ? 'me' : 'scene';
  } else if ((G.phase === 'play' || G.phase === 'pause') && c && (c.st === 'wait' || c.st === 'react')) {
    name = c.name || { student: '학생', worker: '회사원', granny: '할머니', kid: '꼬마', cat: '고양이' }[c.type];
    t = c.t;
    mode = c.st === 'react' ? 'react' : 'order';
    text = c.st === 'react' ? c.reply : c.asked ? clear(c.type, c.want) : c.text;
  }
  // 고를 대답: 좁은 화면은 조리대 아래쪽, 넓은 화면은 말풍선 안에 놓는다
  const typed = calm || t * 34 >= text.length,
    next = SC && SC.l[SC.i + 1],
    sc = G.phase === 'scene' && next && next.o,
    chat = mode === 'order' && c.said && c.saidT < 4;
  const list = !typed ? null : sc ? sc : mode === 'order' && !c.said && !(c.asked && c.guess) ? c.opts : null,
    pk = $('picks');
  pk.hidden = !list;
  $('view').classList.toggle('picking', !!list && V.shape !== 'wide');
  if (list) {
    const home = V.shape === 'wide' ? $('pickin') : $('view');
    if (pk.parentNode !== home) home.append(pk);
    setHTML(pk, list.map((o, i) => `<button data-i="${i}">${esc(o[0])}</button>`).join(''));
  }
  box.hidden = !mode;
  if (!mode) return;
  const act = mode === 'order' && !c.asked && !chat;
  $('chat').hidden = !chat;
  if (chat) setHTML($('chat'), `<span>나: ${esc(c.said[0])}</span>${c.saidT > 0.5 ? esc(c.said[1]) : '…'}`);
  const chip =
    mode !== 'order'
      ? ''
      : c.vow
        ? c.vow === 'gift'
          ? '하나 더 담기'
          : '빨리 건네기'
        : !c.jin
          ? ''
          : c.deal
            ? { half: '반값', free: '공짜' }[c.deal]
            : c.calm
              ? '순해짐'
              : '진상';
  $('vow').hidden = !chip;
  if (chip) {
    setText($('vow'), chip);
    $('vow').className = c.jin && !c.calm ? 'jin' : c.jin && !c.deal ? 'tame' : '';
  }
  if (box._m !== mode) {
    box.classList.remove(box._m || mode);
    box.classList.add(mode);
    box._m = mode;
  }
  setText($('tn'), name + (mode === 'react' && c.heart ? ' ♥' : ''));
  const n = calm ? 999 : Math.floor(t * 34);
  setHTML(
    $('tt'),
    n >= text.length
      ? mine + esc(text)
      : `${mine}${esc(text.slice(0, n))}<span class="un">${esc(text.slice(n))}</span>`,
  );
  $('ask').hidden = !act;
  box.querySelector('.top').classList.toggle('solo', !act);
  $('tskip').hidden = !(mode === 'me' || mode === 'scene');
  $('tnext').hidden = $('tskip').hidden || !!sc;
  $('verdict').hidden = mode !== 'react';
  $('mood').hidden = mode !== 'order';
  if (mode === 'react')
    setHTML(
      $('verdict'),
      `<b class="s-${c.k}">${c.k === 'gone' ? '놓침' : { best: '최고예요', good: '좋아요', meh: '그럭저럭', bad: '환불' }[c.k] + ' ' + c.s + '점'}</b> ${c.why}`,
    );
  if (mode === 'order') moodBar(c, dt);
  // 말풍선은 손님 머리 바로 위. 넓은 화면은 꼬리가 머리에 오게 오른쪽으로 펼치고 대답은 머리 옆에 한 줄로, 눕힌 폰은 머리 위가 좁아 옆에 둔다
  const p = c && V.people.get(c.id),
    z = lineZ(0),
    bub = box.firstElementChild,
    S = box.style;
  if (p && !p.tall)
    p.tall =
      ((new T.Box3().setFromObject(p).max.y - p.position.y) / p.scale.x) * p.k * 1.34 +
      (c.type === 'cat' ? 0.3 : c.type === 'kid' ? 0.26 : 0.42); // 맨 앞에 섰을 때의 머리 꼭대기
  const top = p ? p.tall : 2.1,
    [hx, hy] = prj(0, top, z),
    kind = V.shape !== 'wide' ? 'top' : prj(0, 2.1, z)[1] < 118 ? 'side' : 'over',
    h = bub.offsetHeight;
  if ($('view').dataset.b !== kind) {
    $('view').dataset.b = kind;
    S.left = S.top = S.width = $('pickin').style.marginLeft = '';
    $('picks').classList.toggle('tight', kind === 'side');
  }
  const edge = prj(0.72, 1.5, z)[0],
    set = (l, w) => {
      S.left = l.toFixed(0) + 'px';
      S.width = w.toFixed(0) + 'px';
    };
  if (kind === 'side') {
    const m = prj(0, top - 0.75, z)[1],
      y = clamp(m - 62, 8, Math.max(8, H * 0.66 - h - 72));
    S.top = y.toFixed(0) + 'px';
    bub.style.setProperty('--ty', clamp(m - y - 12, 16, Math.max(16, h - 46)).toFixed(0) + 'px');
    const w = Math.min(440, W - edge - 40);
    setText($('ask'), w < 330 ? '네?' : '네? 다시요');
    box.classList.toggle('slim', w < 330);
    return set(edge + 30, w);
  }
  setText($('ask'), '네? 다시요');
  box.classList.remove('slim');
  S.top = Math.max(8, hy - h - 28).toFixed(0) + 'px';
  if (kind === 'over') {
    const l = Math.max(8, hx - (W < 900 ? 180 : 72)),
      w = Math.min(640, W - l - 12),
      m = edge - l + 6;
    set(l, w);
    bub.style.setProperty('--tx', (hx - l - 8).toFixed(0) + 'px');
    $('pickin').style.marginLeft = m.toFixed(0) + 'px';
    $('picks').classList.toggle('tight', w - m < 400);
  }
}
// 기다림 막대: 끝은 부드럽게 줄고, 옅은 흔적이 잠깐 머물렀다 따라붙는다. 색은 초록(80%)→주황(55%)→빨강(25%)으로 섞고, 25% 아래에선 천천히 숨 쉬듯 빛난다
const MOODC = [
    [0.8, 61, 138, 90],
    [0.55, 233, 154, 31],
    [0.25, 207, 58, 39],
  ],
  HOLD = 1.6,
  BEAT = 1.4; // #3d8a5a, #e99a1f, #cf3a27 사이를 RGB로 섞는다
const FACE = ['M6.4 11.6q3.6 3.8 7.2 0', 'M7 12.8h6', 'M6.6 14.4q3.4-3.2 6.8 0M5.6 5.8l3 1.3M14.4 5.8l-3 1.3']; // 웃음, 무덤덤, 찡그림
const moodCol = v => {
  const [a, b] = v > 0.55 ? MOODC : MOODC.slice(1),
    t = clamp((a[0] - v) / (a[0] - b[0]));
  return `rgb(${[1, 2, 3].map(i => Math.round(a[i] + (b[i] - a[i]) * t))})`;
};
function moodBar(c, dt) {
  // talk()는 매 프레임 ui(dt)에서 불리지만, 막대가 보이는 주문 중에만 여기로 온다
  const m = $('mood'),
    r = clamp(c.pat / c.max),
    M = m._m || (m._m = { i: m.querySelector('i'), s: m.querySelector('s'), e: m.querySelector('.e+path'), k: {} }),
    k = M.k;
  if (M.c !== c) Object.assign(M, { c, v: r, w: r, r, d: HOLD, t: 0 }); // 새 손님: 지난 손님의 흔적·깜빡임 없이 바로 꽉 찬 막대
  if (G.phase !== 'play') dt = 0; // 멈춤 중에는 막대도 그대로
  if (calm)
    M.v = M.w = r; // 움직임 줄이기: 흔적·출렁임 없이 길이와 색, 얼굴만 맞춘다
  else {
    if (r < M.r - 0.02) M.d = HOLD; // 갑자기 깎이면 잃은 만큼을 흔적으로 잠깐 보여 준다
    M.v += (r - M.v) * (1 - Math.exp(-dt * 7));
    M.d -= dt;
    if (M.d <= 0) M.w = Math.max(M.v, M.w - dt * (0.04 + (M.w - M.v) * 4)); // 기다렸다가 따라붙기
    if (M.w <= M.v) {
      M.w = M.v;
      M.d = HOLD;
    } // 늘 때는 흔적 없이 막대만 자란다
  }
  M.r = r;
  M.t = !calm && (M.v < 0.25 || M.t % BEAT > 0.1) ? M.t + dt : 0; // 25% 위로 올라가면 하던 숨은 마저 쉬고 멈춘다
  const q = (1 - Math.cos((M.t / BEAT) * 2 * PI)) / 2,
    f = M.v > 0.55 ? 0 : M.v > 0.25 ? 1 : 2,
    n = Math.round(r * 10) * 10,
    set = (e, p, x) => k[p] !== x && e.style.setProperty(p, (k[p] = x));
  set(M.i, '--p', M.v.toFixed(4));
  set(M.s, '--w', M.w.toFixed(4));
  set(m, '--q', q.toFixed(3));
  set(m, '--h', moodCol(M.v));
  if (M.f !== f) M.e.setAttribute('d', FACE[(M.f = f)]);
  if (M.n !== n) {
    M.n = n;
    m.setAttribute('aria-valuenow', n);
    m.setAttribute('aria-valuetext', `${n > 50 ? '좋음' : n > 20 ? '보통' : '언짢음'}, ${n}%`);
  } // 읽기 프로그램에는 10% 단위로만
}

export { esc, talk };
