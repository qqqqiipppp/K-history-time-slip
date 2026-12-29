// 화면과 상관없는 게임 규칙이에요. 상태(state)는 그대로 저장할 수 있는 값만 담아요.
import { RULES } from './rules.js';
import { fill } from './text.js';
import { ERAS, ERA_ORDER, TALENTS, MEMORIES, LEANS } from './content/index.js';
import { TOPICS } from './content/quizzes.js';

const BARS = ['health', 'morale', 'trust'];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function newGame(seed = (Math.random() * 2 ** 31) | 0) {
  // books: 지금 이어 가는 생들, archive: 처음부터 다시 하기 전의 생들, review: 끝내 틀려서 다음 생에 다시 만날 주제
  // mode: story(구석기부터 이어서) / free(고른 시대만). 다른 모드에서 하던 생은 parked에 넣어 둬요
  return { v: 3, mode: 'story', parked: null, rng: seed, screen: 'prologue', soul: { memories: [], codex: {}, books: [], archive: [], review: [], rank: null, jobs: [] }, life: null };
}

function rand(s) { // mulberry32: 새로고침해도 같은 결과가 이어져요
  s.rng = (s.rng + 0x6d2b79f5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (s, list) => list[Math.floor(rand(s) * list.length)];
function shuffle(s, list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const eraOf = (s) => ERAS[s.life.era];
const lazy = (v, life) => (typeof v === 'function' ? v(life) : v);
export const say = (s, v) => fill(lazy(v, s.life) ?? '', s.life.name);

// ── 태어나기 ──
// 신분은 무작위예요. 흔했던 신분이 자주 나오고, 앞선 생의 신분이 낮았으면 높은 신분이 나오기 쉬워요.
function pickRole(s, era) {
  const list = Object.entries(era.roles);
  const { rank } = s.soul;
  const weight = (r) => (r.weight ?? 1) * (rank === 0 && r.rank !== undefined ? RULES.rebirth[r.rank] : 1);
  let x = rand(s) * list.reduce((sum, [, r]) => sum + weight(r), 0);
  for (const [id, r] of list) { x -= weight(r); if (x < 0) return id; }
  return list.at(-1)[0];
}
export function beginBirth(s, eraId = ERA_ORDER[s.soul.books.length]) {
  const era = ERAS[eraId];
  s.life = {
    era: eraId, gender: null, name: pick(s, era.names), talent: pick(s, era.talents ?? ['hand', 'body', 'eye', 'talk']),
    role: pickRole(s, era), wish: null, memory: null, memoryFrom: null, memoryUsed: [], path: null,
    stats: { ...RULES.start }, flags: {}, idx: -1, detour: null, log: [], roads: [], writes: [],
    quizzes: [], pending: [], quiz: null, retried: false, reviewed: 0, result: null, early: false,
    gained: [], leanFrom: [], out: (era.either ?? []).map((pair) => pick(s, pair)), startAge: 0, decisions: 0,
  };
  addFx(s.life, era.roles[s.life.role].fx);
  s.screen = 'birth';
}
export function setGender(s, gender) {
  s.life.gender = gender;
  s.screen = s.soul.memories.length ? 'memory' : 'wish';
}
export function setMemory(s, id) {
  s.life.memory = id;
  s.life.memoryFrom = s.soul.memories.find((m) => m.id === id) ?? null;
  if (id) addFx(s.life, MEMORIES[id].carry);
  s.screen = 'wish';
}
export function setWish(s, id) {
  s.life.wish = id;
  if (s.life.startAge) fastForward(s); else advance(s);
}

// ── 자유 모드 ──
export function switchMode(s, mode) { // 하던 생을 넣어 두고 다른 모드의 생을 꺼내요
  if (s.mode === mode) return;
  const now = { screen: s.screen, life: s.life };
  Object.assign(s, s.parked ?? { screen: mode === 'free' ? 'pick' : 'prologue', life: null });
  s.parked = now;
  s.mode = mode;
}
export function beginFree(s, eraId, gender, age) {
  beginBirth(s, eraId);
  s.life.startAge = age;
  s.life.gender = gender;
}
export function afterBirth(s) { s.screen = s.soul.memories.length ? 'memory' : 'wish'; }
// 20대, 30대로 시작하면 그 전의 일을 무작위로 겪은 것으로 하고 줄거리만 보여 줘요.
function fastForward(s) {
  const { life } = s;
  const { food } = life.stats;
  advance(s);
  while (true) {
    const n = node(s);
    if ((n.age ?? n.until ?? 0) >= life.startAge || n.type === 'fate') break;
    if (n.type === 'choice') choose(s, pick(s, choices(s).filter((c) => !c.memory)).id);
    else if (n.type === 'job') setJob(s, jobs(s)[0].id);
    else if (n.type === 'mini') finishMini(s, 1 + Math.floor(rand(s) * 2));
    else if (n.type === 'quiz') life.quiz = null;
    advance(s, true);
  }
  life.stats.food = Math.max(life.stats.food, food);
  s.screen = 'past';
}
export function startNow(s) { enter(s); }

// ── 직업: 앞선 선택, 재능, 상태, 태어난 집, 전생의 버릇을 더해 어울리는 일을 골라요 ──
export function jobs(s) {
  const { life } = s;
  const J = RULES.job;
  return Object.entries(eraOf(s).jobs).filter(([, j]) => !j.need || j.need(life)).map(([id, j]) => {
    const why = [];
    const add = (v, text) => { if (v) why.push({ v, text }); };
    for (const { k, v, text } of life.leanFrom) add(v * (j.lean[k] ?? 0), text);
    if (j.talent === life.talent) add(J.talent, `타고난 재능이 ‘${TALENTS[life.talent].name}’이에요.`);
    if (j.home?.includes(life.role)) add(J.home, '우리 집에서 보고 자란 일과 가까워요.');
    if (j.stat) { const v = (life.stats[j.stat] - 50) / J.stat; add(v, v > 0 ? { trust: '사람들이 나를 믿어 줘요.', health: '몸이 튼튼해요.' }[j.stat] : { trust: '아직 사람들의 믿음이 모자라요.', health: '몸이 지쳐 있어요.' }[j.stat]); }
    for (const k of s.soul.jobs) if (j.lean[k]) add(J.echo * j.lean[k], `전생에서 하던 일의 버릇이 남았는지 ${LEANS[k]} 일이 낯설지 않아요.`);
    const score = why.reduce((sum, w) => sum + w.v, 0) + tie(s, id);
    return { id, score, reasons: why.filter((w) => w.v > 0).sort((a, b) => b.v - a.v).slice(0, 3).map((w) => w.text) };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
}
const tie = (s, id) => ((s.life.name.charCodeAt(0) * 31 + id.charCodeAt(0) * 17 + id.length * 7) % 10) / 100; // 점수가 같을 때만 순서를 갈라요
export function setJob(s, id) {
  const { life } = s;
  const n = node(s);
  const best = jobs(s)[0].id === id;
  const j = eraOf(s).jobs[id];
  life.path = id;
  life.decisions += 1;
  life.flags.job = id;
  const fx = addFx(life, merge({ ...j.fx }, best ? RULES.job.best : {}));
  const text = say(s, j.text) + (best ? ' 처음인데도 몸에 꼭 맞는 옷을 입은 것 같았어요.' : '');
  life.log.push({ age: n.age, text: say(s, j.log), key: false });
  life.result = { label: j.name, grade: null, text, fx, gained: null };
  s.screen = 'result';
}

// ── 상태값 ──
function addFx(life, fx = {}) {
  const real = {};
  for (const [k, v] of Object.entries(fx)) {
    const before = life.stats[k];
    life.stats[k] = BARS.includes(k) ? clamp(before + v, 0, 100) : clamp(before + v, 0, k === 'skill' ? 10 : 99);
    if (life.stats[k] !== before) real[k] = life.stats[k] - before;
  }
  return real;
}
function leanTo(life, lean, times, text) { for (const [k, v] of Object.entries(lean ?? {})) if (times) life.leanFrom.push({ k, v: v * times, text }); }
function merge(a, b) { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a; }

// ── 장면 넘기기 ──
export function node(s) {
  const era = eraOf(s);
  return at(era, s.life, s.life.detour ?? era.flow[s.life.idx]);
}
// 직업마다 다른 장면은 'work.직업'처럼 적어요
const at = (era, life, id) => era.nodes[id] ?? era.nodes[`${id}.${life.path}`];
export function advance(s, quiet) {
  const { life } = s;
  const era = eraOf(s);
  life.result = null;
  if (life.next) { life.detour = life.next; life.next = null; } else {
    life.detour = null;
    do { life.idx++; } while (life.out.includes(era.flow[life.idx]) || at(era, life, era.flow[life.idx]).when?.(life) === false);
  }
  if (quiet) { const n = node(s); if (n.type === 'passage' && n.until < life.startAge) enterPassage(s, n); } else enter(s);
}
function enter(s) {
  s.screen = 'node';
  const n = node(s);
  if (n.type === 'passage') enterPassage(s, n);
  if (n.type === 'fate') enterFate(s);
  if (n.type === 'quiz') enterQuiz(s, n);
  if (n.type === 'book') finishLife(s);
}
function enterPassage(s, n) {
  const { life } = s;
  const fx = addFx(life, lazy(n.fx, life));
  let hungry = 0;
  if (n.eat) {
    if (life.path && eraOf(s).wealth) merge(fx, addFx(life, { food: RULES.earn }));
    hungry = Math.max(0, n.eat - life.stats.food);
    const bought = Math.min(hungry, life.stats.wealth); // 모자란 식량은 재산으로 사요
    hungry -= bought;
    merge(fx, addFx(life, { wealth: -bought }));
    merge(fx, addFx(life, { food: -n.eat, health: -hungry * RULES.hunger, trust: life.stats.trust > 50 ? -RULES.fade : 0 }));
  }
  life.result = { fx, hungry };
}
export function deathRisk(life) {
  const d = RULES.earlyDeath;
  return clamp(d.base + (50 - life.stats.health) * d.perHealth, d.min, d.max);
}
function enterFate(s) {
  const { life } = s;
  if (rand(s) < deathRisk(life)) {
    life.early = true;
    life.idx = eraOf(s).flow.indexOf('death') - 1;
  }
  advance(s);
}

// ── 선택 ──
export function choices(s) {
  const { life } = s;
  return node(s).choices.filter((c) => (!c.memory || c.memory === life.memory) && (!c.when || c.when(life)))
    .sort((a, b) => !!b.memory - !!a.memory); // 전생 기억 카드를 맨 위에 보여 줘요
}
export function odds(life, check) {
  const C = RULES.chance;
  const reasons = [];
  let p = check.base;
  const add = (v, text) => { if (v) { p += v; reasons.push({ up: v > 0, text }); } };
  const role = ERAS[life.era].roles[life.role];
  if (check.talent === life.talent) add(C.talent, `타고난 재능 '${TALENTS[life.talent].name}' 덕분이에요.`);
  const paths = [check.path].flat();
  if (check.path && paths.includes(role.path)) add(C.role, '우리 집에서 어릴 때부터 보아 온 일이에요.');
  if (check.path && paths.includes(life.path)) add(C.path, '이 일을 배워 두었어요.');
  if (check.skill && life.stats.skill > 0) add(life.stats.skill * C.skill, `지금까지 쌓은 기술(${life.stats.skill})이 도와줘요.`);
  if (check.trust) {
    const v = (life.stats.trust - 50) * C.trust;
    if (Math.abs(v) >= 0.02) add(v, v > 0 ? '사람들이 나를 믿어 줘요.' : '사람들이 아직 나를 믿지 못해요.');
  }
  if (check.health) {
    const v = (life.stats.health - 60) * 0.004;
    if (Math.abs(v) >= 0.02) add(v, v > 0 ? '몸이 튼튼해요.' : '몸이 지쳐 있어요.');
  }
  if (check.rank && role.rank !== undefined) add((role.rank - 1) * C.rank, role.rank > 1 ? '높은 신분 덕분에 말이 쉽게 통해요.' : '낮은 신분이라 말을 들어 주지 않아요.');
  if (life.stats.morale >= 70) add(C.highMorale, '사기가 높아 힘이 나요.');
  if (life.stats.morale <= 30) add(C.lowMorale, '사기가 낮아 마음이 무거워요.');
  for (const b of check.bonus ?? []) if (b.when(life)) add(b.v, b.text);
  p = clamp(p, C.min, C.max);
  const word = (v) => (v >= C.good ? '유리함' : v >= C.even ? '반반' : '불리함');
  return { p, word: word(p), from: word(check.base), reasons };
}
export function outcomesOf(life, c) {
  return c.check ? ['good', 'mid', 'bad'].map((k) => lazy(c[k], life)) : [lazy(c.result, life)];
}
export function choose(s, id) {
  const { life } = s;
  const n = node(s);
  const list = choices(s);
  const c = list.find((x) => x.id === id);
  let grade = null;
  let o;
  life.decisions += 1;
  if (c.check) {
    const { p } = odds(life, c.check);
    const r = rand(s);
    grade = r < p ? 'good' : r < p + (1 - p) / 2 ? 'mid' : 'bad';
    o = lazy(c[grade], life);
  } else o = lazy(c.result, life);
  const text = say(s, o.text);
  const log = o.log && say(s, o.log);
  Object.assign(life.flags, { [n.id]: c.id }, o.flags);
  leanTo(life, c.lean, 1, `${n.age}살에 ‘${c.label}’ 쪽을 골랐어요.`);
  const fx = addFx(life, o.fx);
  if (log) life.log.push({ age: n.age, text: log, key: !!n.key });
  if (n.key) {
    life.roads.push({
      title: n.title, took: c.label,
      others: n.choices.filter((x) => x !== c && x.road).map((x) => ({
        label: list.includes(x) ? x.label : '전생 기억이 있어야 열리는 길', road: list.includes(x) ? say(s, x.road) : null,
      })),
    });
  }
  if (c.memory) life.memoryUsed.push({ grade, age: n.age, text: log });
  let gained = null;
  if (o.memory) { // 같은 기억을 다시 얻으면 새 장면으로 바뀌어요
    gained = o.memory;
    s.soul.memories = s.soul.memories.filter((m) => m.id !== o.memory);
    life.gained.push(gained);
    s.soul.memories.push({ id: o.memory, era: life.era, name: life.name, age: n.age, scene: fill(o.memoryScene ?? MEMORIES[o.memory].scene, life.name) });
  }
  life.next = o.next ?? null;
  life.result = { label: c.label, grade, text, fx, gained };
  s.screen = 'result';
}

// ── 미니게임: 0~3점, 이야기로 넘기면 null ──
export function finishMini(s, score) {
  const { life } = s;
  const n = node(s);
  const o = score === null ? n.skip : n.scores[score];
  life.flags[n.id] = score ?? 1;
  leanTo(life, n.lean, (score ?? 1) / 2, `${n.title}에서 솜씨를 보였어요.`);
  if (o.log) life.log.push({ age: n.age, text: say(s, o.log) });
  life.result = { label: n.title, text: say(s, o.text), fx: addFx(life, o.fx), score };
  s.screen = 'result';
}

// ── 한 줄 쓰기 ──
export function write(s, text) {
  const line = text.trim().slice(0, 60);
  if (line) s.life.writes.push({ age: node(s).age, ask: node(s).title, text: line });
  advance(s);
}

// ── 퀴즈 ──
// kind: new(새 문제) / retry(이번 생에서 틀린 주제를 다른 문제로) / review(앞선 생에서 끝내 틀린 주제)
function enterQuiz(s, n) {
  const { life } = s;
  if (n.review) {
    if (s.soul.review.length) startQuiz(s, s.soul.review.shift(), 'review'); else advance(s);
  } else if (life.pending.length && !life.retried) {
    life.retried = !n.retryAll;
    startQuiz(s, life.pending.shift(), 'retry');
  } else if (n.retryAll) advance(s);
  else {
    life.retried = false;
    const asked = life.quizzes.map((q) => q.topic);
    const free = TOPICS.filter((t) => t.era === life.era && t.level === n.level && !asked.includes(t.id));
    const near = free.filter((t) => n.topics?.includes(t.id));
    const pool = near.length ? near : free;
    const fresh = pool.filter((t) => !s.soul.codex[t.id]); // 도감이 덜 열린 주제를 먼저 내요
    startQuiz(s, pick(s, fresh.length ? fresh : pool).id, 'new');
  }
}
function startQuiz(s, topic, kind) {
  const { life } = s;
  const before = life.quizzes.find((q) => q.topic === topic);
  const variant = kind === 'retry' ? 1 - before.variant : Math.floor(rand(s) * 2);
  life.quiz = { topic, variant, kind, order: shuffle(s, [0, 1, 2, 3]) };
  s.soul.codex[topic] ??= 0;
  s.screen = 'node';
}
export function quizView(s) {
  const { topic, variant, kind, order } = s.life.quiz;
  const t = TOPICS.find((x) => x.id === topic);
  const q = t.q[variant];
  return { topic: t, kind, ask: q.ask, options: order.map((i) => ({ i, text: q.options[i] })), why: q.why };
}
export function answer(s, i) { // 0번 보기가 늘 정답이고, 화면에는 섞어서 보여 줘요
  const { life, soul } = s;
  const { topic, variant, kind } = life.quiz;
  const right = i === 0;
  const R = RULES.quiz;
  let fx = {};
  if (kind === 'new') {
    const entry = { topic, variant, right, again: null, lost: null };
    if (!right) {
      entry.lost = life.stats.wealth >= R.wealth ? { wealth: R.wealth } : life.stats.food >= R.food ? { food: R.food } : { morale: R.morale };
      fx = addFx(life, Object.fromEntries(Object.entries(entry.lost).map(([k, v]) => [k, -v])));
      life.pending.push(topic);
    } else fx = addFx(life, { morale: R.right });
    life.quizzes.push(entry);
  } else if (kind === 'retry') {
    const entry = life.quizzes.find((q) => q.topic === topic);
    entry.again = right;
    // 생이 끝난 뒤에는 상태값 대신 도감만 열려요
    if (right && !node(s).retryAll) fx = addFx(life, Object.fromEntries(Object.entries(entry.lost).map(([k, v]) => [k, Math.ceil(v * R.recover)])));
    if (!right) soul.review.push(topic);
  } else fx = addFx(life, { morale: right ? R.right : -R.right });
  if (right) soul.codex[topic] = 1;
  life.result = { quiz: true, picked: i, right, fx };
  s.screen = 'result';
}
export function next(s) {
  const n = node(s);
  if (n.type === 'quiz' && hasMoreQuiz(s, n)) { s.life.result = null; enterQuiz(s, n); } else { s.life.retried = false; advance(s); }
}
function hasMoreQuiz(s, n) {
  if (n.review) return s.soul.review.length > 0 && !s.life.reviewed++; // 한 생에 두 문제까지
  // 다시 풀기를 마쳤으면 새 문제로, 마지막 되짚기에서는 남은 문제가 없을 때까지
  return n.retryAll ? s.life.pending.length > 0 : s.life.quiz.kind === 'retry';
}

// ── 생애록 ──
function finishLife(s) {
  const { life } = s;
  const era = eraOf(s);
  const wish = era.wishes[life.wish];
  const stage = wish.done(life);
  const mem = life.memoryFrom;
  const job = era.jobs?.[life.path];
  if (era.roles[life.role].rank !== undefined) s.soul.rank = era.roles[life.role].rank;
  const book = {
    free: s.mode === 'free', decisions: life.decisions, job: job?.name ?? null,
    era: life.era, name: life.name, gender: life.gender, talent: life.talent, role: life.role, early: life.early,
    age: life.early ? era.earlyAge : era.lastAge, stats: { ...life.stats }, log: life.log, roads: life.roads,
    wish: { name: wish.name, stage, text: say(s, wish.ends[stage]) }, voice: say(s, era.voice),
    writes: life.writes, quizzes: life.quizzes.map(({ topic, right, again }) => ({ topic, right, again })),
    gained: life.gained,
    link: mem ? { id: mem.id, scene: mem.scene, from: mem.name, used: life.memoryUsed } : null,
  };
  if (s.mode === 'free') s.soul.archive = [...s.soul.archive, book].slice(-20);
  else { s.soul.books.push(book); if (job) s.soul.jobs = [Object.keys(job.lean)[0]]; }
  s.screen = 'book';
}
// 이 시대에서 기억이 새 선택지를 여는 장면들
export function opens(eraId, memory) {
  return Object.values(ERAS[eraId].nodes).filter((n) => n.choices?.some((c) => c.memory === memory)).map((n) => n.title);
}
export function reincarnate(s) {
  if (s.mode === 'free') { s.life = null; s.screen = 'pick'; return; }
  if (s.soul.books.length < ERA_ORDER.length) beginBirth(s);
  else { s.life = null; s.screen = 'soul'; }
}
// 도감과 생애록은 남기고 처음부터 다시 살아요.
export function restart(s) {
  const fresh = newGame();
  fresh.soul.codex = s.soul.codex;
  fresh.soul.review = s.soul.review;
  fresh.soul.rank = s.soul.rank;
  fresh.soul.archive = [...s.soul.archive, ...s.soul.books].slice(-20);
  return fresh;
}
export function codexDone(codex, era) {
  return TOPICS.filter((t) => t.era === era).every((t) => codex[t.id] === 1);
}
