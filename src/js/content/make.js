// 시대 파일을 짧게 쓰기 위한 도우미예요.
import { josa } from '../text.js';
const KEYS = { h: 'health', m: 'morale', t: 'trust', f: 'food', s: 'skill', w: 'wealth' };
// 'h-3 t5' → { health: -3, trust: 5 }
export const fx = (text) => Object.fromEntries(text.split(' ').filter(Boolean).map((x) => [KEYS[x[0]], Number(x.slice(1))]));
// 결과 하나: 상태 변화, 장면 글, 생애록에 남는 글
export const o = (change, text, log, extra = {}) => ({ fx: fx(change), text, log, ...extra });
// 선택지. result가 배열이면 [잘됨, 반쯤, 안됨]이에요.
export const c = (id, label, result, opts = {}) => ({ id, label, ...opts, ...(Array.isArray(result) ? { good: result[0], mid: result[1], bad: result[2] } : { result }) });
// 그 직업이라서 할 수 있는 선택지. 시대마다 후반의 큰일 하나에 직업별로 하나씩 있어요. 일이 잘되면 byJob을 적어 내려다보기에서 돌아와요.
export const byJob = (job, label, result, opts = {}) => {
  const mark = (x) => ({ ...x, flags: { ...x.flags, byJob: true } });
  return c(`job-${job}`, label, Array.isArray(result) ? [mark(result[0]), mark(result[1]), result[2]] : mark(result), { ...opts, job, when: (l) => l.path === job });
};
export const choice = (scene, age, title, text, why, choices, extra = {}) => ({ type: 'choice', scene, age, title, text, why, choices, ...extra });
export const pass = (scene, ages, title, lines, extra = {}) => ({ type: 'passage', scene, ages, title, lines, ...extra });
export const mini = (scene, age, game, title, text, why, scores, skip, extra = {}) => ({ type: 'mini', scene, age, game, title, text, why, scores, skip, ...extra });
export const quiz = (scene, level, topics, title, text) => ({ type: 'quiz', scene, level, topics, title, text });
export const write = (scene, age, title, text, extra = {}) => ({ type: 'write', scene, age, title, text, ...extra });
export const job = (scene, age, title, text) => ({ type: 'job', scene, age, title, text, why: '지금까지 한 일과 타고난 재능, 태어난 집에 어울리는 일들입니다. 하는 일과 관계있는 선택은 더 잘됩니다.' });
// 스무 살 무렵 직접 쓴 한 줄을 뒤 장면에서 다시 보여 줘요. 화면에 그대로 들어가니 기호는 빼요.
export const mine = (life) => { const t = life.writes?.[0]?.text.replace(/[<>&{}“”]/g, ''); return t ? `“${t}”` : ''; };
export const is = (life, id, v) => life.flags[id] === v;
// 상태에 따라 열리는 선택지: hi는 높을 때, lo는 낮을 때. 까닭을 카드에 함께 보여 주고, 열리지 않았으면 생애록의 ‘고르지 않은 길’에 적어요.
// not은 그 전생 기억이나 지난 선택('장면=선택지')의 카드가 나올 때는 숨겨서, 카드가 다섯 장을 넘지 않게 해요.
const OPENS = { h: ['몸이 튼튼해서', '몸이 조금 지쳐서'], m: ['기운이 넘쳐서', '기운이 조금 빠져서'], t: ['믿어 주는 사람이 많아서', '아직 믿음이 덜 쌓여서'], f: ['먹을 것이 넉넉해서', '먹을 것이 모자라서'], s: ['솜씨가 좋아서', '아직 솜씨가 서툴러서'], w: ['재산이 넉넉해서', '가진 재산이 적어서'] };
const if_ = (t) => `${t.slice(0, -2)}${String.fromCharCode(t.at(-2).charCodeAt() + 20)}다면`; // 넉넉해서 → 넉넉했다면
const busy = (l, not) => !!not && not.split('|').some((x) => (x.includes('=') ? met(l, x) : l.memory === x));
export const hi = (k, n, not) => ({ when: (l) => l.stats[KEYS[k]] >= n && !busy(l, not), note: `${OPENS[k][0]} 열린 길`, shut: `${if_(OPENS[k][0])} 열렸을 길` });
export const lo = (k, n, not) => ({ when: (l) => l.stats[KEYS[k]] <= n && !busy(l, not), note: `${OPENS[k][1]} 보이는 길`, shut: `${if_(OPENS[k][1])} 보였을 길` });
// 지난 선택이 뒤에서 돌아오는 글: [장면, 선택지, 글]. again은 다음 장면 글의 앞에 붙여요.
export const later = (life, ...rows) => rows.filter(([id, v]) => is(life, id, v)).map((r) => r[2]);
export const again = (life, ...rows) => later(life, ...rows).map((t) => `${t} `).join('');
// ── 내가 떠난 뒤 ──
// left: [조건, 내가 남긴 것]. 조건은 '표시' 또는 '장면=선택지'이고 |로 여럿 적어요. 맞는 것 가운데 셋을 보여 줘요. 맨 앞의 것은 꼭 나오고, 나머지는 생마다 달라요. 빈 조건은 모자랄 때만 나와요.
// after: [언제, 떠난 뒤의 큰일]
export const met = (l, when) => !when || when.split('|').some((w) => { const [k, v] = w.split('='); return v ? l.flags[k] === v : l.flags[k] === true; });
const rows = (l, list) => {
  const mine = list.filter(([when]) => when && met(l, when));
  const rest = mine.slice(1);
  const from = ([...l.name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) + l.decisions) % (rest.length || 1);
  return [...mine.slice(0, 1), ...rest.slice(from), ...rest.slice(0, from), ...list.filter(([when]) => !when)].slice(0, 3).map(([, text]) => text);
};
const UP = '나는 세상을 떠났어요. 이제 하늘에서, 남은 사람들이 어떻게 지내는지 내려다봐요.';
// 첫 줄은 지금 무슨 상황인지, 끝 줄은 다음 이야기로 넘어가는 말이에요.
export const sky = (left, after, end, title = '하늘에서 내려다보기', ages = '세상을 떠난 뒤', begin = () => UP) => ({ type: 'passage', sky: true, left, scene: 'sky', ages, title, lines: (l) => [begin(l) ?? UP, ...rows(l, left), ...after.map(([when, text]) => `<b>${when}</b> ${text}`), typeof end === 'function' ? end(l) : end] });
export const skyAgain = () => '살림을 물려준 뒤로 세월이 흘렀어요. 나도 나이가 들어 세상을 떠났어요. 다시 하늘에서 마을을 내려다봐요.';
// ── 목표 결과 ──
// 이루면 win을 보여 주고, 못 이루면 한 일과 모자란 것을 사실대로 적어요. need는 그 가운데 몇 가지를 해야 하는지예요.
// part: ['표시' 또는 '장면=선택지' 또는 함수, 할 일] 또는 [상태, 필요한 만큼]. 함수가 null을 주면 적지 않아요.
const STATS = { trust: '신뢰', health: '건강', skill: '기술', wealth: '재산' };
export const told = (win, ...parts) => (l, stage) => {
  if (stage === 2) return `${win} 목표를 이루었어요.`;
  const need = typeof parts.at(-1) === 'number' ? parts.at(-1) : 0;
  const did = []; const not = []; const low = []; const fine = []; let n = 0;
  for (const [test, x] of parts.filter(Array.isArray)) {
    if (STATS[test]) {
      const goal = typeof x === 'function' ? x(l) : x; const now = l.stats[test];
      if (now >= goal) { n += 1; fine.push(`${STATS[test]}${josa(STATS[test], '은/는')} ${goal}${josa(String(goal), '을/를')} 채웠어요.`); } else low.push(`${STATS[test]}${josa(STATS[test], '은/는')} ${goal}${josa(String(goal), '이/가')} 되어야 했는데 ${now}${josa(String(now), '이었/였')}어요.`);
    } else {
      const ok = typeof test === 'function' ? test(l) : met(l, test);
      if (ok) { did.push(`‘${x}’`); n += 1; } else if (ok !== null) not.push(`‘${x}’`);
    }
  }
  return [...fine, did.length ? `${did.join(', ')}는 해냈어요.` : '', not.length ? `${did.length || fine.length ? '하지만 ' : ''}${not.join(', ')}는 하지 못했어요.` : '', ...low, need && need - n === 1 ? '하나만 더 채웠으면 목표를 이루었을 거예요.' : ''].filter(Boolean).join(' ');
};
// 앞사람의 살림을 이어 살 사람을 골라요. 같은 시대 안에서만 이어지고, 시대가 바뀌면 다시 환생해요.
export const KIN = {
  daughter: { name: '딸', gender: 'f', call: ['어머니', '아버지'] }, son: { name: '아들', gender: 'm', call: ['어머니', '아버지'] },
  niece: { name: '조카', call: ['고모', '큰아버지'] }, raised: { name: '함께 살던 아이', call: ['아주머니', '아저씨'] },
};
export const heir = (text, why) => ({ type: 'choice', scene: 'sky', ages: '세상을 떠난 뒤', title: '누가 살림을 이을까요?', text, why, choices: [
  c('daughter', '딸로 이어 살아요', { heir: 'daughter', text: '나는 이제 {나|이에요/예요}. 이 집 딸이에요. 눈매가 {어른|을/를} 닮았대요.' }),
  c('son', '아들로 이어 살아요', { heir: 'son', text: '나는 이제 {나|이에요/예요}. 이 집 아들이에요. 웃는 얼굴이 {어른|을/를} 닮았대요.' }),
  c('niece', '조카로 이어 살아요', { heir: 'niece', text: '나는 이제 {나|이에요/예요}. 이 집 조카예요. 걸음마도 이 집 마당에서 배웠어요.' }),
  c('raised', '함께 살던 아이로 이어 살아요', { heir: 'raised', text: '나는 이제 {나|이에요/예요}. 어릴 때 이 집에 와서 한솥밥을 먹고 자랐어요. 낳은 부모는 달라도 한 식구예요.' }),
] });
// 앞사람의 상태. 물려받는 장면에서 무엇이 남았는지 볼 때 써요.
export const left = (l) => l.heir?.stats ?? l.stats;
// 앞사람이 한 일 때문에 열리는 선택지
export const thanks = (when, note) => ({ when: (l) => met(l, when), note });
// ── 숨긴 잘못 ──
// cost: 잘못한 일이 뒤 장면에서 돌아올 때 치르는 값. [조건, 상태 변화]
export const WRONGS = new Set(); // '장면=선택지'로 모아 둔 숨긴 잘못들
const wrong = (when) => when.split('|').forEach((x) => WRONGS.add(x));
export const cost = (...list) => { list.forEach(([when]) => wrong(when)); return (l) => Object.assign({}, ...list.filter(([when]) => met(l, when)).map(([, change]) => fx(change))); };
// admit: 그 잘못을 했을 때만 열리는 털어놓기 카드. own: 그 잘못을 한 사람에게는 털어놓기 카드를, 하지 않은 사람에게는 전생 기억으로 열리는 다른 말(kind)의 카드를 보여 줘요.
export const admit = (when, not) => { wrong(when); return { own: true, note: '이번 생에 마음에 걸린 일을 털어놓는 길', when: (l) => met(l, when) && !(not && l.memory === not) }; };
export const own = (card, when, kind = {}) => [{ ...card, ...kind, memory: card.memory, when: (l) => !met(l, when) }, { ...card, memory: undefined, ...admit(when) }];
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
