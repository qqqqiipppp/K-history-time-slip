// 게임 규칙 숫자를 모아 둔 곳이에요. 플레이해 보고 여기만 고치면 됩니다.
export const RULES = {
  start: { health: 65, morale: 60, trust: 50, food: 5, skill: 1, wealth: 0 },
  chance: {
    talent: 0.15,   // 타고난 재능이 맞을 때
    role: 0.08,     // 태어난 집의 일이 맞을 때
    path: 0.1,      // 배운 일이 맞을 때
    skill: 0.025,   // 기술 1마다
    trust: 0.005,   // 신뢰가 50에서 1 멀어질 때마다
    rank: 0.1,      // 신분이 한 단계 다를 때마다
    highMorale: 0.05, lowMorale: -0.1,
    min: 0.1, max: 0.9,
    good: 0.62, even: 0.42, // 성공할 가능성이 이 값 이상이면 '높음', '보통'
  },
  // 이른 죽음: 건강 50일 때 base, 건강이 낮을수록 커져요.
  earlyDeath: { base: 0.12, perHealth: 0.004, min: 0.03, max: 0.35 },
  // 앞선 생의 신분이 가장 낮았을 때, 다음 생의 신분(낮음, 보통, 높음)이 나오기 쉬운 정도
  rebirth: [0.4, 1, 3],
  // 직업 점수: 재능, 집안, 전생의 버릇. stat은 상태 몇마다 1점인지, best는 가장 어울리는 일을 골랐을 때 얻는 것
  job: { talent: 2.5, home: 0.7, echo: 1, stat: 15, best: { skill: 1 } },
  earn: { food: 2, wealth: 2, trust: 4, morale: 5, health: 3 }, // 해가 여럿 지날 때마다 하는 일이 가져다주는 것 (일마다 하나)
  hunger: 6,        // 모자란 식량 1마다 깎이는 건강
  short: 3,         // 내줄 식량이나 재산이 모자란 만큼 1마다 깎이는 건강
  fade: 4,          // 해가 여럿 지날 때마다 옅어지는 신뢰
  calm: { over: 65, by: 6 }, // 사기가 over보다 높으면 해가 지나며 by만큼 가라앉아요
  wit: 1,           // 한 번에 지닐 수 있는 슬기
  tool: 0.06, toolMax: 0.18, // 탁월하게 뗀 횟수마다 도구를 쓰는 일이 잘될 가능성
  great: { cast: 2, rhythm: 4, hut: 3 }, // 이만큼 탁월하면 기술을 1 더 얻어요
  look: { after: 2, wish: 3, focus: { health: 6, morale: 6, trust: 6, food: 2, wealth: 2, skill: 1 } }, // 돌아보기: 나이대가 바뀌고 고른 일이 after개 이상일 때. wish: 목표를 이미 이루었고 고를 일이 이만큼 남았으면 새 목표를 정해요. focus는 힘쓰기로 한 상태가 바로, 그리고 해가 지난 뒤 한 번 더 느는 만큼
  level: { low: 30, high: 70 }, // 건강, 사기, 신뢰가 낮다, 높다고 말해 주는 값
  quiz: { asks: 5, tries: 3, wealth: 1, food: 1, morale: 3, recover: 0.5, right: 3 },
};
