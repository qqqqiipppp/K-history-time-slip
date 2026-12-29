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
export const job = (scene, age, title, text) => ({ type: 'job', scene, age, title, text, why: '지금까지 한 일과 타고난 재능, 태어난 집을 보고 어울리는 일을 골랐어요. 하는 일과 관계있는 선택은 더 잘돼요.' });
// 스무 살 무렵 직접 쓴 한 줄을 뒤 장면에서 다시 보여 줘요. 화면에 그대로 들어가니 기호는 빼요.
export const mine = (life) => { const t = life.writes?.[0]?.text.replace(/[<>&{}“”]/g, ''); return t ? `“${t}”` : ''; };
export const is = (life, id, v) => life.flags[id] === v;
// 상태에 따라 열리는 선택지: hi는 높을 때, lo는 낮을 때. 까닭을 카드에 함께 보여 주고, 열리지 않았으면 생애록의 ‘고르지 않은 길’에 적어요.
// not은 그 전생 기억의 카드가 나올 때는 숨겨서, 카드가 다섯 장을 넘지 않게 해요.
const OPENS = { h: ['몸이 튼튼해서', '몸이 약해져서'], m: ['기운이 넘쳐서', '마음이 지쳐서'], t: ['믿어 주는 사람이 많아서', '믿어 주는 사람이 적어서'], f: ['먹을 것이 넉넉해서', '먹을 것이 모자라서'], s: ['솜씨가 좋아서', '아직 솜씨가 서툴러서'], w: ['재산이 넉넉해서', '가진 재산이 적어서'] };
const if_ = (t) => `${t.slice(0, -2)}${String.fromCharCode(t.at(-2).charCodeAt() + 20)}다면`; // 넉넉해서 → 넉넉했다면
export const hi = (k, n, not) => ({ when: (l) => l.stats[KEYS[k]] >= n && !(not && l.memory === not), note: `${OPENS[k][0]} 열린 길이에요`, shut: `${if_(OPENS[k][0])} 열렸을 길` });
export const lo = (k, n, not) => ({ when: (l) => l.stats[KEYS[k]] <= n && !(not && l.memory === not), note: `${OPENS[k][1]} 보이는 길이에요`, shut: `${if_(OPENS[k][1])} 보였을 길` });
// 지난 선택이 뒤에서 돌아오는 글: [장면, 선택지, 글]. again은 다음 장면 글의 앞에 붙여요.
export const later = (life, ...rows) => rows.filter(([id, v]) => is(life, id, v)).map((r) => r[2]);
export const again = (life, ...rows) => later(life, ...rows).map((t) => `${t} `).join('');
// 모든 시대에 똑같이 들어가는 장면
export const END = {
  fate: { type: 'fate' },
  review: { type: 'quiz', review: true, scene: 'night', title: '꿈속의 물음', text: '이상한 꿈을 꾸었어요. 처음 보는 옷을 입은 내가 물어요. 어쩐지 전에도 헷갈렸던 것 같아요.' },
  retry: { type: 'quiz', scene: 'soul', end: true, retryAll: true, title: '이번에는 맞혀 봐요', text: '아까 헷갈린 것을 다르게 물어볼게요. 맞히면 도감이 열려요.' },
  recall: { type: 'quiz', recall: true, scene: 'night', title: '다시 떠오른 물음', text: '' }, // 틀린 문제는 다른 일을 겪은 뒤에 다시 만나요
  book: { type: 'book' },
};
// 퀴즈 주제: a와 b는 [물음, [정답, 오답 셋], 해설]
export const topic = (id, era, level, name, icon, note, a, b) => ({
  id, era, level, name, icon, note, q: [a, b].map(([ask, options, why]) => ({ ask, options, why })),
});
