// 게임 규칙 숫자를 모아 둔 곳이에요. 플레이해 보고 여기만 고치면 됩니다.
export const RULES = {
  start: { health: 65, morale: 60, trust: 50, food: 5, skill: 1 },
  chance: {
    talent: 0.15,   // 타고난 재능이 맞을 때
    role: 0.08,     // 태어난 집의 일이 맞을 때
    path: 0.1,      // 배운 일이 맞을 때
    skill: 0.025,   // 기술 1마다
    trust: 0.005,   // 신뢰가 50에서 1 멀어질 때마다
    highMorale: 0.05, lowMorale: -0.1,
    min: 0.1, max: 0.9,
    good: 0.62, even: 0.42, // 이 값 이상이면 '유리함', '반반'
  },
  // 이른 죽음: 건강 50일 때 base, 건강이 낮을수록 커져요.
  earlyDeath: { base: 0.12, perHealth: 0.004, min: 0.03, max: 0.35 },
  hunger: 6,        // 모자란 식량 1마다 깎이는 건강
  fade: 4,          // 해가 여럿 지날 때마다 옅어지는 신뢰
  quiz: { food: 2, morale: 8, recover: 0.5, right: 3 },
};
