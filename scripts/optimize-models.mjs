// Blender가 만든 원본(blender/glb)을 웹용으로 가볍게 만들어 public/models에 넣는다.
// 눈에 띄지 않는 만큼만 면을 줄이고(simplify) meshopt로 압축한다. 사용법: node scripts/optimize-models.mjs [이름 …]
import { NodeIO, PropertyType } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { compactPrimitive, dedup, meshopt, prune, weld } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { mkdirSync, readdirSync, statSync } from 'node:fs';

const SRC = new URL('../blender/glb/', import.meta.url),
  OUT = new URL('../public/models/', import.meta.url);
// 허용 오차는 실제 길이(m)로 준다. 물체 크기의 비율로 주면 가게처럼 큰 메시의 모서리가 뭉개진다.
// 가까이서 보는 붕어빵은 덜 줄이고, 멀리 있는 골목은 더 줄인다
const SLACK = { fish: 0.001, street: 0.008, menu: 0.005 },
  BASE = 0.003;
// 면의 방향(명암)과 색이 달라지는 만큼도 오차로 쳐서 줄인다
function slim(error) {
  return doc => {
    for (const p of doc
      .getRoot()
      .listMeshes()
      .flatMap(m => m.listPrimitives())) {
      const pos = p.getAttribute('POSITION'),
        nor = p.getAttribute('NORMAL'),
        col = p.getAttribute('COLOR_0'),
        n = pos.getCount(),
        k = col ? 6 : 3,
        at = new Float32Array(n * k),
        xyz = new Float32Array(n * 3),
        v = [];
      for (let i = 0; i < n; i++) {
        xyz.set(pos.getElement(i, v).slice(0, 3), i * 3);
        at.set(nor.getElement(i, v).slice(0, 3), i * k);
        if (col) at.set(col.getElement(i, v).slice(0, 3), i * k + 3);
      }
      const weights = Array(k).fill(error * 9),
        [out] = MeshoptSimplifier.simplifyWithAttributes(
          new Uint32Array(p.getIndices().getArray()),
          xyz,
          3,
          at,
          k,
          weights,
          null,
          0,
          error,
          ['ErrorAbsolute'],
        );
      if (out.length)
        p.setIndices(
          doc
            .createAccessor()
            .setType('SCALAR')
            .setArray(n > 65535 ? out : new Uint16Array(out))
            .setBuffer(pos.getBuffer()),
        );
    }
  };
}

await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
const faces = doc =>
  doc
    .getRoot()
    .listMeshes()
    .flatMap(m => m.listPrimitives())
    .reduce((n, p) => n + p.getIndices().getCount() / 3, 0);
mkdirSync(OUT, { recursive: true });
const names = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(SRC)
      .filter(f => f.endsWith('.glb'))
      .map(f => f.slice(0, -4));
let total = 0;
for (const n of names) {
  const from = new URL(`${n}.glb`, SRC).pathname,
    to = new URL(`${n}.glb`, OUT).pathname,
    doc = await io.read(decodeURI(from)),
    was = faces(doc),
    error = SLACK[n] || BASE;
  await doc.transform(
    weld(),
    slim(error),
    doc =>
      doc
        .getRoot()
        .listMeshes()
        .forEach(m => m.listPrimitives().forEach(p => compactPrimitive(p))),
    dedup({ propertyTypes: [PropertyType.ACCESSOR] }), // 재질은 이름으로 색을 바꾸므로 합치지 않는다
    prune({ propertyTypes: [PropertyType.ACCESSOR], keepAttributes: true, keepLeaves: true }),
    meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 14, quantizeNormal: 8, quantizeColor: 8 }),
  );
  await io.write(decodeURI(to), doc);
  const kb = f => Math.round(statSync(decodeURI(f)).size / 1024);
  total += kb(to);
  console.log(`${n}: 면 ${was} → ${faces(doc)}, ${kb(from)}KB → ${kb(to)}KB`);
}
console.log(`합계 ${total}KB`);
