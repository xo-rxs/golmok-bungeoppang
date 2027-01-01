// 손님과 등장인물
import * as T from 'three';
import { fuse } from './fuse.js';
import { part } from './loader.js';
import { pick } from './utils.js';

const COATS = ['#d8402c', '#22707a', '#e9a63a', '#5c7f4f', '#b65a7c', '#3f5f8f', '#8a5a3c', '#e4d9c6'];
function makePerson(type, who) {
  // who: data/characters.js 의 CAST 한 사람. 없으면 지나가는 손님
  const g = new T.Group();
  if (type === 'cat') {
    g.add(part('cat', (who && who.look) || { fur: pick(['#e59a4a', '#77736f', '#f0e2cc']) }));
    fuse(g);
    g.mood = () => {};
    g.h = 1.35;
    return g;
  }
  const coat =
    type === 'worker'
      ? pick(['#34455a', '#5a4a44', '#7a6650', '#4a5a50'])
      : type === 'granny'
        ? pick(['#8c4b7a', '#b65a7c', '#7a5a9a', '#3f7a78'])
        : pick(COATS);
  const tint = {
    coat,
    skin: pick(['#f8d3b4', '#f0bf98', '#dda57c', '#b97f58']),
    scarf: pick(['#d8402c', '#f3efe6', '#e9a63a', '#22707a'].filter(c => c !== coat)),
    hair: type === 'granny' ? pick(['#d8d3d0', '#b9b2b0']) : pick(['#33231c', '#4a2e1f', '#6b452a', '#26222a']),
    hat: pick(COATS.filter(c => c !== coat)),
  };
  Object.assign(tint, who && who.look);
  const parts = who && who.parts;
  const add = (n, k = 1) => {
    const o = part(n, tint);
    if (k !== 1) {
      o.scale.setScalar(k);
      o.position.y = 0.7 * (1 - k);
    }
    g.add(o);
    return o;
  };
  if (type === 'granny') {
    add('p_granny');
    add('h_granny');
  } else if (parts) {
    add(type === 'worker' ? 'p_suit' : 'p_coat');
    parts.forEach(n => {
      const o = add(n, /beanie|muff|cap/.test(n) ? 1.07 : 1);
      if (n === 'stopwatch') {
        o.position.set(-0.32, -0.3, 0.7);
        o.scale.setScalar(1.15);
      }
    });
  } else if (type === 'worker') {
    add('p_suit');
    add(pick(['h_short', 'h_short', 'h_long']));
  } else {
    add('p_coat');
    const hat = type === 'kid' ? 'hat_beanie' : pick(['hat_beanie', 'hat_muff', '']);
    add(hat === 'hat_beanie' ? pick(['h_short', 'h_long']) : pick(['h_short', 'h_bowl', 'h_long']));
    if (hat) add(hat, 1.07);
    if (type === 'student') add('bag');
  }
  const smile = add('face_smile'),
    sad = add(who && who.mad ? 'face_angry' : 'face_sad');
  fuse(g, [smile, sad]);
  g.mood = v => {
    smile.visible = v > 0.3;
    sad.visible = !smile.visible;
  };
  g.mood(1);
  const s = type === 'kid' ? 0.8 : 1;
  g.scale.setScalar(s);
  g.h = (type === 'kid' ? 1.62 : 1.38) * s;
  return g;
}

export { makePerson };
