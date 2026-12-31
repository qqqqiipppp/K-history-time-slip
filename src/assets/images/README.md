# 그림 넣기

정해진 이름으로 이 폴더에 넣으면 게임에 나와요. 코드는 고치지 않아요. 없는 그림은 임시 그림이 대신 나와요.

- **규격:** webp, 가로 960 × 세로 320, 품질 85, 100~150KB쯤. PNG 원본은 여기 넣지 말고 따로 보관해요.
- **구도:** 화면에 따라 위아래나 양옆이 조금 잘려요. 얼굴과 중요한 물건은 가로세로 모두 가운데 3분의 2 안에 두세요. 그림 안에 글자를 넣지 않아요.

## 이름

앞에 있는 것부터 찾아요.

| 차례 | 무엇 | 이름 |
| --- | --- | --- |
| 1 | 고른 것과 결과 | `시대/results/장면.선택.결과.webp` (결과: `good` 성공, `mid` 반만 성공, `bad` 실패) |
| 2 | 고른 것 (결과가 하나뿐이거나 어떤 결과에나 맞을 때) | `시대/results/장면.선택.webp` |
| 3 | 장면 | `시대/scenes/장면.webp` |
| 4 | 장소 | `시대/locations/장소.webp` |
| 5 | 시대의 기본 그림 | `시대/default.webp` |

- 첫 화면은 `common/title.webp`, 다시 태어나는 길은 `common/soul.webp`예요.
- 미니게임의 결과는 `시대/results/장면.점수.webp`예요. 점수는 0~3이에요.
- 캐릭터는 `characters/시대.성별.나이.webp`예요(정사각형, 160 × 160). 모든 시대에 같이 쓰려면 시대를 빼요. 성별은 `f` 여자, `m` 남자이고, 나이는 `baby` 0~6살, `child` 7~12살, `youth` 13~19살, `adult` 20~49살, `old` 50살부터예요.

시대: paleo, neo, bronze, gojo, three, ns, goryeo1, goryeo2, goryeo3, joseon0, joseon1, imjin, joseon2, open, empire, colony
장소: camp, river, night, plain, snow, fire, village, forest, kiln, field, dolmen, town, wall, market, port, sea, room, school, temple, street, sky
장면과 선택의 이름은 `src/js/content/시대.js`에 있어요. 이름이 틀리면 `npm run build`가 알려 주고 배포를 멈춰요.

## 더 적을 것이 있는 그림 (`info.json`)

꼭 필요한 그림만 적어요. 열쇠는 `.webp`를 뺀 이름이에요.

- `alt`: 그림을 볼 수 없는 사람을 위한 설명
- `focus`: 그림이 잘릴 때 꼭 보여야 하는 자리. `"50% 40%"`는 가로 가운데, 위에서 40%예요.
- `effects`: 겹치는 움직임과 자리. `light`(떠다니는 빛: 왼쪽, 위, 너비, 높이), `birds`(새), `shine`(반짝임), `sleep`(졸음). 새 움직임은 `src/js/effects.js`에 더해요.
