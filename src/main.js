// 시작점: 불러오기, 입력 연결, 게임 루프
import './styles/index.css';
import { $, KEY } from './core/config.js';
import { PLUS, plus, plusCost } from './core/plus.js';
import { snd } from './core/sound.js';
import { G, heat, judge, load, menu } from './core/state.js';
import { bagged, tapFish, tapMold } from './game/baking.js';
import { options } from './game/customers.js';
import {
  SC,
  buy,
  canBuy,
  canPlus,
  chapterDone,
  enhance,
  go,
  goNext,
  goNext2,
  morning,
  scene,
  sceneNext,
  startDay,
  wake,
} from './game/day.js';
import { clear, desc, fkey, parse } from './game/orders.js';
import { answer, ask, choice, front, give, rate, tick } from './game/serving.js';
import { loadModels } from './three/loader.js';
import { choose } from './ui/hud.js';
import {
  curtain,
  openBook,
  pause,
  photo,
  pop,
  popUp,
  restart,
  setMartTab,
  setSure,
  setSureNew,
  show,
  sure,
  sureNew,
  toMenu,
} from './ui/screens.js';
import { R, V, draw, init3D, pace, setPx, setPy, touch } from './view/world.js';

async function start() {
  const saved = load();
  if (saved) Object.assign(G, saved);
  show();
  let dead = false;
  try {
    await Promise.all([
      loadModels(p => dead || ($('go').textContent = `3D 불러오는 중 ${(p * 100) | 0}%`)),
      document.fonts?.load('50px Jua', '골목붕어빵따끈분식문방구약국만화목욕탕사진관황금잉한개원').catch(() => {}),
    ]);
    init3D();
  } catch (e) {
    dead = true;
    console.error(e);
    $('go').textContent = '3D를 열 수 없어요';
    $('lead').textContent = '새로 고침하거나 최신 Chrome, Safari에서 열어 주세요';
    return;
  }
  $('go').disabled = false;
  document.body.classList.add('ready');
  $('fresh').onclick = () => {
    if (sureNew) return curtain(restart);
    setSureNew(true);
    $('fresh').textContent = '기록을 지우고 시작할까요?';
  };
  $('howb').onclick = $('howp').onclick = () => pop('how');
  $('bookb').onclick = $('bookS').onclick = $('bookp').onclick = openBook;
  $('howX').onclick = $('bookX').onclick = () => pop('');
  $('sndm').onclick = () => $('snd').click();
  $('home').onclick = $('homeS').onclick = $('homeF').onclick = $('homeN').onclick = () => curtain(toMenu);
  $('next').onclick = $('mX').onclick = () => curtain(goNext);
  $('toM').onclick = () => {
    snd('bell');
    curtain(() => {
      go('mart');
      setMartTab(!canBuy() && canPlus() ? 'plus' : 'buy'); // 살 물건이 없으면 강화부터 보여 준다
    });
  };
  $('tB').onclick = () => setMartTab('buy');
  $('tP').onclick = () => setMartTab('plus');
  $('mB').onclick = () => curtain(() => go('shop'));
  $('sheet').onanimationend = wake;
  $('news').addEventListener(
    'click',
    e => {
      if ($('news').classList.contains('dawn')) {
        e.stopPropagation();
        wake();
      }
    },
    true,
  );
  $('nX').onclick = () => curtain(() => (G.contest ? scene('contest', startDay) : startDay()));
  $('chX').onclick = () => curtain(goNext2);
  $('give').onclick = give;
  $('ask').onclick = ask;
  $('tnext').onclick = () => sceneNext();
  $('tskip').onclick = () => sceneNext(true);
  $('talk').addEventListener('click', e => {
    if (e.target.closest('button')) return;
    const c = front();
    if (SC) sceneNext();
    else if (c && c.st === 'react' && c.t > 0.5) c.t = 9;
  });
  $('picks').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) choice(+b.dataset.i);
  });
  $('bagl').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) tapFish(+b.dataset.x);
  });
  $('more').onclick = () => go('shop');
  $('resume').onclick = () => pause(false);
  $('psb').onclick = () => pause(G.phase === 'play');
  $('wipe').onclick = () => {
    if (sure) return curtain(restart);
    setSure(true);
    $('wipe').textContent = '한 번 더 누르면 기록이 지워져요';
  };
  $('snd').onclick = () => {
    G.mute = !G.mute;
    const s = load();
    if (s)
      try {
        localStorage.setItem(KEY, JSON.stringify({ ...s, mute: G.mute }));
      } catch (e) {}
    show();
    if (!G.mute) snd('bell');
  };
  addEventListener('pointermove', e => {
    setPx((e.clientX / innerWidth) * 2 - 1);
    setPy(1 - (e.clientY / innerHeight) * 2);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause(true);
  });
  addEventListener('keydown', e => {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    const c = e.code;
    if (popUp()) {
      if (c === 'Escape') pop('');
      return;
    }
    if (c === 'KeyP' || c === 'Escape') return pause(G.phase === 'play');
    if (/^(Digit|Numpad)[1-8]$/.test(c)) return tapMold(+c.slice(-1) - 1);
    const q = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT'].indexOf(c);
    if (q >= 0 && menu()[q]) return choose(menu()[q].id);
    const z = ['KeyZ', 'KeyX', 'KeyC'].indexOf(c);
    if (z >= 0 && !$('picks').hidden) return choice(z);
    if (c === 'KeyA') ask();
    if (c === 'KeyF') give();
  });
  show();
  let last = performance.now();
  const loop = now => {
    requestAnimationFrame(loop);
    const gap = now - last,
      back = popUp() || /^(shop|mart|pause|chap|fin)$/.test(G.phase); // 3D 위를 창이 덮고 있다
    // 창 뒤에서는 1초에 열두 번만, 휴대폰의 120Hz 화면에서는 60번만 그려 배터리를 아낀다
    if (gap < (back ? 80 : touch ? 10 : 0)) return;
    last = now;
    const dt = Math.min(back ? 0.1 : 0.05, gap / 1000);
    tick(dt);
    draw(dt);
    if (!back && !document.hidden) pace(gap / 1000);
  };
  requestAnimationFrame(loop);
}
// 개발 서버에서만 콘솔로 상태를 들여다본다
if (import.meta.env.DEV)
  window.game = {
    photo,
    get V() {
      return V;
    },
    get R() {
      return R;
    },
    get info() {
      return { ...R.info.render };
    },
    get G() {
      return G;
    },
    get SC() {
      return SC;
    },
    tick,
    draw,
    tapMold,
    tapFish,
    give,
    ask,
    answer,
    choice,
    options,
    choose,
    buy,
    enhance,
    PLUS,
    plus,
    plusCost,
    heat,
    judge,
    front,
    menu,
    rate,
    parse,
    desc,
    clear,
    goNext,
    startDay,
    sceneNext,
    chapterDone,
    morning,
    bagged,
    fkey,
  };

start();
