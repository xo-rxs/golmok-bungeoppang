// 굽는 틀과 진열대
import * as T from 'three';
import { A, part } from './loader.js';
import { PI, col, group, mesh } from './utils.js';

const CW = 1.42,
  CD = 1.02,
  LAY = { cols: 2, rows: 2, s: 1 }; // 화면 모양에 따라 틀 배치가 바뀐다
const backZ = () => 0.28 + 0.15 * (LAY.s - 1),
  frontZ = () => backZ() + (LAY.rows * CD + 0.2) * LAY.s;
const cellPos = i =>
  new T.Vector3(
    ((i % LAY.cols) - (LAY.cols - 1) / 2) * CW * LAY.s,
    0.57 * LAY.s,
    backZ() + (((i / LAY.cols) | 0) + 0.5) * CD * LAY.s,
  );
function makeGrill(fire) {
  const g = part(`grill_${LAY.cols}x${LAY.rows}`),
    w = LAY.cols * CW,
    d = LAY.rows * CD,
    box = group(g);
  box.flames = [];
  for (const [n, len, side] of [
    [LAY.cols * 4, w, 0],
    [LAY.rows * 3, d, 1],
    [LAY.rows * 3, d, -1],
  ])
    for (let i = 0; i < n; i++) {
      const f = part('flame'),
        t = -len / 2 + ((i + 0.5) * len) / n;
      side ? f.position.set(side * (w / 2 + 0.075), -0.33, t) : f.position.set(t, -0.33, d / 2 + 0.075);
      if (side) f.rotation.y = (side * PI) / 2;
      f.k = [0.55, 0.85, 1.15][fire];
      box.add(f);
      box.flames.push(f);
    }
  return box;
}
function makeCell(iron) {
  // 구운 붕어빵 질감을 안쪽 면에 뒤집어 입혀 비늘 자국을 낸다
  makeCell.m =
    makeCell.m ||
    Object.assign(A.fish.material.clone(), {
      side: T.BackSide,
      roughness: 0.5,
      metalness: 0.45,
      color: col('#5d5658'),
    });
  const bowl = mesh(A.fish.geometry, makeCell.m);
  bowl.castShadow = false;
  bowl.rotation.x = PI;
  bowl.scale.set(1.025, 1.03, 1.025);
  return group(part(iron ? 'cell2' : 'cell'), bowl);
}
const RACKN = 12,
  rackPos = i => new T.Vector3(-1.55 + (i % 6) * 0.78, 0.4 + (i < 6 ? 0.2 : 0), -0.62 + (i < 6 ? -0.42 : 0.28));

export { CD, CW, LAY, RACKN, backZ, cellPos, frontZ, makeCell, makeGrill, rackPos };
