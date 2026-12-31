// 장사 화면의 버튼과 글자
import { $, F, won } from '../core/config.js';
import { priceOf } from '../core/plus.js';
import { G, bakeName, judge, menu, nMold, sky, warmFor } from '../core/state.js';
import { CHAPTERS } from '../data/chapters.js';
import { bagged, note, noteT, tapFish, tapMold } from '../game/baking.js';
import { SC } from '../game/day.js';
import { fkey, fname } from '../game/orders.js';
import { front } from '../game/serving.js';
import { CD, CW, LAY, cellPos, rackPos } from '../three/grill.js';
import { clamp } from '../three/utils.js';
import { talk } from './talk.js';
import { V, W, floats, prj, put, thumbs } from '../view/world.js';

const tags = k =>
  k
    .split('+')
    .map(f => `<span class="tag" style="background:${F[f].c}">${F[f].l}</span>`)
    .join('');
const bakeTag = v =>
  `<i class="bk b${Math.round(v * 2)}">${['연함', '연·노', '노릇', '노·바', '바싹'][Math.round(v * 2)]}</i>`;
let mb = [],
  fb = new Map();
function buildUI() {
  mb.forEach(b => b.remove());
  fb.forEach(b => b.remove());
  fb.clear();
  mb = Array.from({ length: nMold() }, (_, i) => {
    const b = document.createElement('button');
    b.className = 'mold';
    b.id = 'mold' + i;
    b.onclick = () => tapMold(i);
    $('layer').append(b);
    return b;
  });
  $('fills').innerHTML = menu()
    .map(
      f =>
        `<button class="fill" id="f-${f.id}" aria-pressed="${G.sel === f.id}"><img src="${thumbs[f.id] || ''}" alt=""><span><b>${f.n}</b><small>${won(priceOf(f.id))}</small></span></button>`,
    )
    .join('');
  menu().forEach(f => ($('f-' + f.id).onclick = () => choose(f.id)));
}
function choose(id) {
  if (!F[id] || !menu().includes(F[id])) return;
  G.sel = id;
  menu().forEach(f => $('f-' + f.id).setAttribute('aria-pressed', f.id === id));
}
function setHTML(e, s) {
  if (e._h !== s) {
    e._h = s;
    e.innerHTML = s;
  }
}
function setText(e, s) {
  if (e.textContent !== s) e.textContent = s;
}
function ui(dt, h) {
  const playing = G.phase === 'play' || G.phase === 'pause';
  setText($('day'), G.contest ? '대회' : G.day - (/^(shop|mart|fin)$/.test(G.phase) ? 1 : 0) + '일째');
  setText($('money'), won(G.money));
  setHTML($('rep'), `<span aria-label="인기">★</span> <b>${G.rep.toFixed(1)}</b>`);
  const p = playing ? V.dp : 0,
    mins = (clamp(p) * 360) | 0;
  setText(
    $('clock').firstElementChild,
    playing
      ? `${W < 560 ? '' : sky().n + ' · '}남은 손님 ${G.n - G.dn}`
      : CHAPTERS[G.ch]
        ? `${G.ch + 1}장${W < 560 ? '' : ' ' + CHAPTERS[G.ch].n}`
        : W < 560
          ? '우승 가게'
          : '대회 우승 가게',
  );
  $('clock').style.setProperty('--p', p);
  talk(dt);
  const inPlay = playing || G.phase === 'scene';
  $('layer').hidden = !inPlay;
  if (SC) SC.t += dt;
  for (let i = floats.length; i--;) {
    const f = floats[i];
    f.t += dt;
    const j = f.at && f.at.position,
      [x, y] = j ? prj(j.x, 1.15 * f.at.scale.x + f.t * 0.35, j.z) : prj(f.x, 0.9 + f.t * 0.5, -2.4);
    put(
      f.e,
      clamp(x - f.e.offsetWidth / 2, 4, W - f.e.offsetWidth - 4),
      Math.max(
        j || $('view').dataset.b === 'side' || $('talk').hidden
          ? 4
          : $('talk').offsetTop + $('talk').firstElementChild.offsetHeight + 38,
        y,
      ),
    );
    f.e.style.opacity = clamp((1.6 - f.t) * 2);
    if (f.t > 1.6) {
      f.e.remove();
      floats.splice(i, 1);
    }
  }
  mb.forEach(b => (b.hidden = !playing));
  fb.forEach(b => (b.hidden = !playing));
  if (!playing) {
    $('hint').hidden = true;
    return;
  }
  const end = h.burn + 1;
  mb.forEach((b, i) => {
    const m = G.molds[i],
      p = cellPos(i),
      c = [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([x, z]) => prj(p.x + x * CW * 0.47 * LAY.s, p.y, p.z + z * CD * 0.47 * LAY.s)),
      xs = c.map(q => q[0]),
      ys = c.map(q => q[1]);
    const x0 = Math.min(...xs),
      y0 = Math.min(...ys);
    put(b, x0, y0);
    b.style.width = Math.max(...xs) - x0 + 'px';
    b.style.height = Math.max(...ys) - y0 + 'px';
    const on = m.st === 'a' || m.st === 'b',
      cook = on && m.t >= 0,
      j = cook ? judge(m.t, h) : '',
      act = m.st === 'a' ? '뒤집기' : '꺼내기';
    const go = { soft: '연함', gold: act, crisp: '바싹', burnt: '탔어요' }[j] || '';
    setHTML(
      b,
      (on ? `<span class="tg">${tags(fkey(m.f))}</span>` : '') +
        (cook ? '<span class="bar"><i></i></span>' : '') +
        (go ? `<span class="go ${j}">${go}</span>` : ''),
    );
    if (cook) {
      const bar = b.querySelector('.bar');
      bar.style.cssText = `--a:${(h.ok / end) * 100}%;--b:${(h.g0 / end) * 100}%;--c:${(h.g1 / end) * 100}%;--d:${(h.burn / end) * 100}%`;
      bar.firstChild.style.setProperty('--t', clamp(m.t / end));
    }
    const lab =
      `틀 ${i + 1}: ` +
      (m.st === 'empty'
        ? '비어 있음, 반죽 붓기'
        : m.st === 'batter'
          ? `반죽 있음, ${F[G.sel].n} 넣기`
          : `${fname(fkey(m.f))} ${m.st === 'a' ? '앞면' : '뒷면'} ${{ raw: '덜 익음', soft: '연함', gold: '노릇함', crisp: '바싹함', burnt: '탐' }[j] || '굽기 시작'}`);
    if (b._l !== lab) b.setAttribute('aria-label', (b._l = lab));
  });
  // 진열대의 붕어빵
  const ids = new Set(),
    [ax, ay] = prj(-1.55, 0.6, -1.04),
    [bx] = prj(-0.77, 0.6, -1.04),
    [, cy2] = prj(-1.55, 0.4, -0.34),
    fw = Math.max(34, bx - ax),
    gap = cy2 - ay,
    fh = Math.max(39, gap),
    sh = (fh - gap) / 2;
  for (const x of G.tray) {
    if (x.bag) continue;
    ids.add(x.id);
    let b = fb.get(x.id);
    if (!b) {
      b = document.createElement('button');
      b.className = 'fishb';
      b.id = 'fish' + x.id;
      b.innerHTML = `<span class="tg">${tags(x.f)}</span>${bakeTag(x.dv)}`;
      b.onclick = () => tapFish(x.id);
      $('layer').append(b);
      fb.set(x.id, b);
    }
    const r = rackPos(x.slot),
      [px2, py2] = prj(r.x, r.y, r.z);
    put(b, px2 - fw / 2, py2 - fh * 0.55 + (x.slot < 6 ? -sh : sh));
    b.style.width = fw + 'px';
    b.style.height = fh + 'px';
    const cold = x.age > warmFor();
    b.classList.toggle('cold', cold);
    const lab = `${fname(x.f)}, ${bakeName(x.dv)}${cold ? ', 식음' : ''}. 봉투에 담기`;
    if (b._l !== lab) b.setAttribute('aria-label', (b._l = lab));
  }
  fb.forEach((b, id) => {
    if (!ids.has(id)) {
      b.remove();
      fb.delete(id);
    }
  });
  const bg = bagged();
  setHTML(
    $('bagl'),
    bg.length
      ? bg
          .map(
            x =>
              `<button data-x="${x.id}" aria-label="${fname(x.f)}, ${bakeName(x.dv)} 꺼내기">${tags(x.f)}${bakeTag(x.dv)}</button>`,
          )
          .join('')
      : '<em>붕어빵을 눌러 담으세요</em>',
  );
  const cu = front(),
    ready = !!bg.length && !!cu && cu.st === 'wait';
  if ($('give').disabled === ready) $('give').disabled = !ready;
  let t = noteT > 0 ? note : '';
  if (!t && G.st.n < 2 && cu && cu.st === 'wait') {
    const ms = G.molds,
      any = (st, j) => ms.some(m => m.st === st && (!j || judge(m.t, h) === j)),
      busy = ms.some(m => m.st === 'a' || m.st === 'b');
    t = bg.length
      ? '다 담았으면 건네기를 누르세요'
      : G.tray.length
        ? '진열대의 붕어빵을 눌러 봉투에 담으세요'
        : any('b', 'gold')
          ? '막대가 주황 칸이에요. 눌러서 꺼내세요'
          : any('a', 'gold')
            ? '막대가 주황 칸이에요. 눌러서 뒤집으세요'
            : any('batter')
              ? '아래에서 속을 고르고, 반죽 부은 틀을 다시 누르세요'
              : !busy
                ? '주문을 읽고, 빈 틀을 눌러 반죽을 부으세요'
                : '막대가 주황 칸에 올 때까지 기다리세요';
  }
  setText($('hint'), t);
  $('hint').hidden = !t;
}

export { buildUI, choose, setHTML, setText, ui };
