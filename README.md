# 70만 년째 환생 중이지만 매번 새롭습니다

구석기부터 다시 태어나며 한국사 속 보통 사람의 삶을 살아 보는 초등 5~6학년용 웹 게임이에요.
지금은 스토리 모드의 두 생(구석기 → 신석기)을 이어서 해 볼 수 있어요.

- 게임 주소: https://qqqqiipppp.github.io/K-history-time-slip/
- 서버와 회원 가입이 없어요. 진행과 한 줄 쓰기는 쓰는 기기의 브라우저에만 저장돼요.

## 내 컴퓨터에서 실행하기

Node.js 22 이상이 필요해요. 따로 설치할 패키지는 없어요.

```
npm start        # http://localhost:4173/ 에서 열려요
npm test         # 규칙과 이야기 자동 검사
npm run build    # dist/ 만들기와 파일 연결 검사
```

## 자동 배포

`main` 브랜치에 올리면 GitHub Actions가 테스트, 빌드, GitHub Pages 배포를 차례로 해요. 테스트가 실패하면 배포하지 않아요.
처음 한 번은 저장소 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 골라야 해요.

## 무엇을 고치려면 어디를 보나요?

| 바꾸고 싶은 것 | 파일 |
| --- | --- |
| 그림 | `src/js/skin.js` (넣는 법: `src/assets/art/README.md`) |
| 색, 글꼴 | `src/css/skin.css` |
| 배치 | `src/css/layout.css` |
| 이야기와 선택지 | `src/js/content/paleo.js`, `neo.js` |
| 퀴즈와 도감 | `src/js/content/quizzes.js` |
| 기억 카드, 재능 | `src/js/content/index.js` |
| 확률, 처음 상태값 | `src/js/rules.js` |
| 미니게임 | `src/js/minigames.js` |

역사 근거와 아직 확인하지 못한 점은 `docs/history-notes.md`에 있어요.
