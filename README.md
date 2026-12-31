# 70만 년째 환생 중이지만 매번 새롭습니다

구석기부터 다시 태어나며 한국사 속 보통 사람의 삶을 살아 보는 초등 5~6학년용 웹 게임이에요.
구석기부터 일제강점기까지 열여섯 시대가 있어요.

- **스토리 모드**: 구석기부터 차례로 다시 태어나며 기억이 이어져요.
- **자유 모드**: 시대, 성별, 시작 나이(10·20·30대)를 골라 한 생만 살아 봐요. 신분은 무작위예요.

직업은 어릴 때의 선택, 재능, 태어난 집, 전생의 버릇을 더해 셋을 권해요.

- 게임 주소: https://qqqqiipppp.github.io/K-history-time-slip/
- 교사용 화면: 게임 주소 뒤에 `teacher.html`을 붙여요. 퀴즈 정답과 시대별 QR이 있어요. 비밀번호가 없으니 학생에게는 게임 주소만 알려 주세요.
- 40분 수업용 짧은 길: 게임 주소 뒤에 `?try=bridge`를 붙여요. 수업 흐름과 물음은 교사용 화면의 ‘40분 수업: 금 간 다리’에 있어요.
- 서버와 회원 가입이 없어요. 진행은 쓰는 기기의 브라우저에만 저장돼요.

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
| 장면 그림, 캐릭터 그림 | `src/assets/images/`에 정해진 이름으로 넣기 (넣는 법: `src/assets/images/README.md`) |
| 그림이 없을 때 나오는 임시 그림 | `src/js/skin.js` |
| 그림 위에 겹치는 움직임 | `src/js/effects.js` |
| 유물과 유적 사진 | `src/js/content/photos.js` (출처: `docs/photos.md`) |
| 게임 화면의 색, 글꼴, 배치 | `src/css/game.css` |
| 시대마다의 이야기, 직업, 선택지, 퀴즈 | `src/js/content/` 안의 시대 파일 (예: `joseon2.js`는 조선 후기) |
| 하늘에서 내려다보기 | 시대 파일의 `above` (다음 세대로 이어 사는 시대는 `heir`부터 `above2`까지) |
| 시대 순서 | `src/js/content/index.js` |
| 구석기와 신석기의 퀴즈 | `src/js/content/quizzes.js` |
| 기억 카드, 재능 | `src/js/content/index.js` |
| 확률, 처음 상태값, 직업 점수 | `src/js/rules.js` |
| 미니게임 | `src/js/minigames.js` |
| 교사용 화면 | `src/js/teacher.js`, `src/css/`의 `skin.css`, `layout.css`, `teacher.css` (QR 만들기: `src/js/vendor/qrcode.js`, MIT 라이선스) |

장면, 문구, 미니게임을 고치기 전에 `docs/making-guide.md`의 만드는 기준을 먼저 읽어 주세요. 역사 근거와 아직 확인하지 못한 점은 `docs/history-notes.md`에 있어요.
