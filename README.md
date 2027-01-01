# 골목 붕어빵

겨울 골목에서 붕어빵 노점을 운영하는 3D 웹 게임입니다. 손님이 말로 하는 주문을 알아듣고, 속을 골라 딱 맞게 구워 건네면 됩니다.

**바로 하기: https://xo-rxs.github.io/golmok-bungeoppang/**

![메인 화면](docs/menu.jpg)

| 장사 화면 | 하루 매출표 |
| --- | --- |
| ![장사 화면](docs/play.jpg) | ![영수증 모양 매출표](docs/receipt.jpg) |

## 실행하기

Node.js 22.12 이상이 필요합니다.

```bash
npm install
npm run dev
```

브라우저에서 http://localhost:8791 을 엽니다.

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 배포용 파일을 `dist/`에 만들기 |
| `npm run preview` | 만든 `dist/`를 로컬에서 확인 |
| `npm run format` | 코드 모양 정리 |
| `npm run models` | Blender로 3D 모델 다시 만들고 웹용으로 줄이기 |
| `npm run optimize` | 원본 모델을 웹용으로 줄이기만 하기 (Blender 없이 가능) |

## 게임 방법

1. 빈 틀을 눌러 반죽을 붓습니다.
2. 속을 고르고 틀을 다시 눌러 넣습니다.
3. 노릇해지면 뒤집고, 양쪽이 익으면 꺼냅니다.
4. 구운 붕어빵을 눌러 봉투에 담고 건넵니다.

손님이 기다리는 동안 만족도가 천천히 줄어듭니다. 대답을 잘 고르면 기분이 좋아지고, 진상 손님도 달랠 수 있습니다. 번 돈으로 골목 상점에서 장비와 새로운 속을 들여놓습니다. 산 물건은 상점의 장비 강화에서 단계별로 더 좋게 만들 수 있습니다.

| 키 | 동작 |
| --- | --- |
| `1`~`8` | 틀 누르기 |
| `Q` `W` `E` `R` `T` | 속 고르기 |
| `Z` `X` `C` | 대답 고르기 |
| `A` | 주문 다시 듣기 |
| `F` | 건네기 |
| `P` 또는 `Esc` | 잠시 멈춤 |

진행 기록은 브라우저의 localStorage에 저장됩니다. 브라우저나 주소가 바뀌면 기록이 이어지지 않습니다.

## 폴더 구조

```
index.html          화면 뼈대
src/
  main.js           시작점, 입력 연결, 게임 루프
  core/             고정 규칙, 상태와 저장, 효과음
  game/             주문, 손님, 굽기, 건네기, 하루의 흐름
  data/             등장인물, 대사, 이야기, 신문, 진상 손님
  three/            모델 불러오기와 물체 조립
  view/             3D 장면과 카메라
  ui/               버튼, 말풍선, 전체 화면
  styles/           화면별 CSS
public/models/      게임이 불러오는 .glb 모델 (줄이고 압축한 것)
blender/            모델을 만드는 Blender 파이썬 스크립트
blender/glb/        Blender가 내보낸 원본 모델
scripts/            원본 모델을 웹용으로 줄이는 스크립트
```

대사나 뉴스를 더하려면 `src/data/`를, 가격과 상점 물건을 바꾸려면 `src/core/config.js`를, 강화 효과와 강화 비용을 바꾸려면 `src/core/plus.js`를 고치면 됩니다. 주문 표기법은 `src/data/orders.js` 맨 위에 적혀 있습니다.

## 3D 모델 다시 만들기

모델은 모두 Blender 파이썬 스크립트로 만듭니다. 전부 다시 만들거나 이름을 골라 일부만 만들 수 있습니다.

```bash
npm run models
npm run models -- fish gear
```

Blender는 원본을 `blender/glb/`에 내보내고, `scripts/optimize-models.mjs`가 면을 줄이고 압축해 `public/models/`에 넣습니다. 얼마나 줄일지는 그 스크립트 위쪽의 `SLACK`에서 정합니다.

Blender가 macOS 기본 위치에 없으면 `BLENDER` 환경 변수로 실행 파일 경로를 알려 줍니다.

## 배포

`main`에 푸시하면 GitHub Actions가 빌드해서 GitHub Pages에 올립니다. 설정은 `.github/workflows/deploy.yml`에 있습니다.

## 개발할 때 알아 둘 점

- `three`는 0.128.0으로 고정했습니다. 이후 버전은 색과 조명 계산이 달라 화면이 바뀝니다.
- 개발 서버에서는 콘솔의 `window.game`으로 게임 상태를 볼 수 있습니다. 배포용 빌드에는 들어가지 않습니다.
