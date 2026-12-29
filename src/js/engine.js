// 화면과 상관없는 게임 규칙이에요. 상태(state)는 그대로 저장할 수 있는 값만 담아요.
import { RULES } from './rules.js';
import { fill } from './text.js';
import { ERAS, ERA_ORDER, TALENTS, MEMORIES } from './content/index.js';
import { TOPICS } from './content/quizzes.js';

const BARS = ['health', 'morale', 'trust'];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function newGame(seed = (Math.random() * 2 ** 31) | 0) {
  // books: 지금 이어 가는 생들, archive: 처음부터 다시 하기 전의 생들, review: 끝내 틀려서 다음 생에 다시 만날 주제
  return { v: 2, rng: seed, screen: 'prologue', soul: { memories: [], codex: {}, books: [], archive: [], review: [] }, life: null };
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
export function beginBirth(s, eraId = ERA_ORDER[s.soul.books.length]) {
  const era = ERAS[eraId];
  s.life = {
    era: eraId, gender: null, name: pick(s, era.names), talent: pick(s, Object.keys(TALENTS)),
    role: pick(s, Object.keys(era.roles)), wish: null, memory: null, memoryUsed: [], path: null,
    stats: { ...RULES.start }, flags: {}, idx: -1, detour: null, log: [], roads: [], writes: [],
    quizzes: [], pending: [], quiz: null, retried: false, reviewed: 0, result: null, early: false,
  };
  addFx(s.life, era.roles[s.life.role].fx);
  s.screen = 'birth';
}
export function setGender(s, gender) {
  s.life.gender = gender;
  s.screen = s.soul.books.length && s.soul.memories.length ? 'memory' : 'wish';
}
export function setMemory(s, id) {
  s.life.memory = id;
  if (id) addFx(s.life, MEMORIES[id].carry);
  s.screen = 'wish';
}
export function setWish(s, id) { s.life.wish = id; advance(s); }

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
function merge(a, b) { for (const k in b) a[k] = (a[k] || 0) + b[k]; return a; }

// ── 장면 넘기기 ──
export function node(s) {
  const era = eraOf(s);
  return era.nodes[s.life.detour ?? era.flow[s.life.idx]];
}
export function advance(s) {
  const { life } = s;
  const era = eraOf(s);
  life.result = null;
  if (life.next) { life.detour = life.next; life.next = null; } else {
    life.detour = null;
    do { life.idx++; } while (era.nodes[era.flow[life.idx]].when?.(life) === false);
  }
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
    hungry = Math.max(0, n.eat - life.stats.food);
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
  if (check.path && role.path === check.path) add(C.role, '우리 집에서 어릴 때부터 보아 온 일이에요.');
  if (check.path && life.path === check.path) add(C.path, '이 일을 배워 두었어요.');
  if (check.skill && life.stats.skill > 0) add(life.stats.skill * C.skill, `지금까지 쌓은 기술(${life.stats.skill})이 도와줘요.`);
  if (check.trust) {
    const v = (life.stats.trust - 50) * C.trust;
    if (Math.abs(v) >= 0.02) add(v, v > 0 ? '사람들이 나를 믿어 줘요.' : '사람들이 아직 나를 믿지 못해요.');
  }
  if (check.health) {
    const v = (life.stats.health - 60) * 0.004;
    if (Math.abs(v) >= 0.02) add(v, v > 0 ? '몸이 튼튼해요.' : '몸이 지쳐 있어요.');
  }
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
  if (c.check) {
    const { p } = odds(life, c.check);
    const r = rand(s);
    grade = r < p ? 'good' : r < p + (1 - p) / 2 ? 'mid' : 'bad';
    o = lazy(c[grade], life);
  } else o = lazy(c.result, life);
  const text = say(s, o.text);
  const log = o.log && say(s, o.log);
  Object.assign(life.flags, { [n.id]: c.id }, o.flags);
  if (c.path) life.path = c.path;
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
  if (o.memory && !s.soul.memories.some((m) => m.id === o.memory)) {
    gained = o.memory;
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
      entry.lost = life.stats.food >= R.food ? { food: R.food } : { morale: R.morale };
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
  const mem = life.memory && s.soul.memories.find((m) => m.id === life.memory);
  s.soul.books.push({
    era: life.era, name: life.name, gender: life.gender, talent: life.talent, role: life.role, early: life.early,
    age: life.early ? era.earlyAge : era.lastAge, stats: { ...life.stats }, log: life.log, roads: life.roads,
    wish: { name: wish.name, stage, text: say(s, wish.ends[stage]) }, voice: say(s, era.voice),
    writes: life.writes, quizzes: life.quizzes.map(({ topic, right, again }) => ({ topic, right, again })),
    gained: s.soul.memories.filter((m) => m.era === life.era).map((m) => m.id),
    link: mem ? { id: mem.id, scene: mem.scene, from: mem.name, used: life.memoryUsed } : null,
  });
  s.screen = 'book';
}
export function reincarnate(s) {
  if (s.soul.books.length < ERA_ORDER.length) beginBirth(s);
  else { s.life = null; s.screen = 'soul'; }
}
// 도감과 생애록은 남기고 처음부터 다시 살아요.
export function restart(s) {
  const fresh = newGame();
  fresh.soul.codex = s.soul.codex;
  fresh.soul.review = s.soul.review;
  fresh.soul.archive = [...s.soul.archive, ...s.soul.books].slice(-20);
  return fresh;
}
export function codexDone(codex, era) {
  return TOPICS.filter((t) => t.era === era).every((t) => codex[t.id] === 1);
}
