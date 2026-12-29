// 시대 파일을 짧게 쓰기 위한 도우미예요.
const KEYS = { h: 'health', m: 'morale', t: 'trust', f: 'food', s: 'skill', w: 'wealth' };
// 'h-3 t5' → { health: -3, trust: 5 }
export const fx = (text) => Object.fromEntries(text.split(' ').filter(Boolean).map((x) => [KEYS[x[0]], Number(x.slice(1))]));
// 결과 하나: 상태 변화, 장면 글, 생애록에 남는 글
export const o = (change, text, log, extra = {}) => ({ fx: fx(change), text, log, ...extra });
// 선택지. result가 배열이면 [잘됨, 반쯤, 안됨]이에요.
export const c = (id, label, result, opts = {}) => ({ id, label, ...opts, ...(Array.isArray(result) ? { good: result[0], mid: result[1], bad: result[2] } : { result }) });
export const choice = (scene, age, title, text, why, choices, extra = {}) => ({ type: 'choice', scene, age, title, text, why, choices, ...extra });
export const pass = (scene, ages, title, lines, extra = {}) => ({ type: 'passage', scene, ages, title, lines, ...extra });
export const mini = (scene, age, game, title, text, why, scores, skip, extra = {}) => ({ type: 'mini', scene, age, game, title, text, why, scores, skip, ...extra });
export const quiz = (scene, level, topics, title, text) => ({ type: 'quiz', scene, level, topics, title, text });
export const write = (scene, age, title, text, extra = {}) => ({ type: 'write', scene, age, title, text, ...extra });
export const job = (scene, age, title, text) => ({ type: 'job', scene, age, title, text, why: '지금까지의 선택과 재능, 태어난 집을 더해 나온 길이에요. 고른 일과 관계있는 선택은 성공하기 쉬워져요.' });
// 스무 살 무렵 직접 쓴 한 줄을 뒤 장면에서 다시 보여 줘요. 화면에 그대로 들어가니 기호는 빼요.
export const mine = (life) => { const t = life.writes?.[0]?.text.replace(/[<>&{}“”]/g, ''); return t ? `“${t}”` : ''; };
export const is = (life, id, v) => life.flags[id] === v;
// 모든 시대에 똑같이 들어가는 장면
export const END = {
  fate: { type: 'fate' },
  review: { type: 'quiz', review: true, scene: 'night', title: '꿈속의 물음', text: '이상한 꿈을 꾸었어요. 처음 보는 옷을 입은 내가 물어요. 어쩐지 전에도 헷갈렸던 것 같아요.' },
  retry: { type: 'quiz', scene: 'soul', end: true, retryAll: true, title: '다시 떠오른 물음', text: '아까 헷갈린 것이 다른 모습으로 다시 떠올라요. 맞히면 도감이 열려요.' },
  recall: { type: 'quiz', recall: true, scene: 'night', title: '다시 떠오른 물음', text: '' }, // 틀린 문제는 다른 일을 겪은 뒤에 다시 만나요
  book: { type: 'book' },
};
// 퀴즈 주제: a와 b는 [물음, [정답, 오답 셋], 해설]
export const topic = (id, era, level, name, icon, note, a, b) => ({
  id, era, level, name, icon, note, q: [a, b].map(([ask, options, why]) => ({ ask, options, why })),
});
