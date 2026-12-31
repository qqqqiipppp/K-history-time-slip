// 화면과 상관없는 게임 규칙이에요. 상태(state)는 그대로 저장할 수 있는 값만 담아요.
import { RULES } from './rules.js';
import { bold, clues, fill, josa } from './text.js';
import { ERAS, ERA_ORDER, TALENTS, MEMORIES } from './content/index.js';
import { KIN, WRONGS } from './content/make.js';
import { TOPICS } from './content/quizzes.js';
import { WORKS } from './content/works.js';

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
// 장면이나 결과에 붙은 책과 작품 소개
export const worksOf = (s, x) => [lazy(x.work, s.life) ?? []].flat().map((id) => WORKS[id]);
export const say = (s, v) => bold(fill(lazy(v, s.life) ?? '', s.life.name, s.life.heir));
// 이번 생에서 읽은 퀴즈의 근거를 장면과 함께 적어 둬요. 퀴즈는 읽은 것에서만 나오고, 틀리면 그 장면들을 다시 보여 줘요.
function read(s, ...texts) {
  const { life } = s;
  const n = node(s);
  for (const t of texts.map((x) => [lazy(x, life)].flat().join('\n'))) {
    const ids = t ? clues(t) : [];
    if (!ids.length) continue;
    const text = fill(t, life.name, life.heir);
    if (life.known?.some((k) => k.text === text)) continue;
    life.known?.push({ ids, text, scene: n.scene, era: life.era, title: fill(lazy(n.title, life), life.name), when: n.ages ? lazy(n.ages, life) : `${n.age}살` });
  }
}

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
// 삼국 시대부터는 기록에 나오는 이름을 성별과 신분에 맞게 뽑아요. 그 전 시대는 이름 목록이 하나예요.
function pickName(s, era, role, gender, not) {
  const { names } = era;
  const list = Array.isArray(names) ? names : (era.roles[role].rank === 2 ? names.high : names)[gender];
  const used = s.mode === 'free' ? [] : s.soul.books.flatMap((b) => [b.name, b.heir?.name]); // 이어지는 생에서 같은 이름이 또 나오지 않게 해요
  const fresh = list.filter((x) => x !== not && !used.includes(x));
  return pick(s, fresh.length ? fresh : list.filter((x) => x !== not));
}
export function beginBirth(s, eraId = ERA_ORDER[s.soul.books.length]) {
  const era = ERAS[eraId];
  const role = pickRole(s, era);
  const given = { f: pickName(s, era, role, 'f'), m: pickName(s, era, role, 'm') }; // 성별을 고르면 하나로 정해요
  s.life = {
    era: eraId, gender: null, name: given.f, given, talent: pick(s, era.talents ?? ['hand', 'body', 'eye', 'talk']),
    role, wish: null, memory: null, memoryFrom: null, memoryUsed: [], path: null,
    stats: { ...RULES.start }, flags: {}, idx: -1, detour: null, log: [], roads: [],
    quizzes: [], known: [], pending: [], missedAt: 0, quiz: null, wit: 0, tool: 0, redo: null, reviewed: 0, result: null, early: false,
    gained: [], leanFrom: [], out: [...(era.either ?? []).flatMap((set) => { const on = pick(s, set); return set.filter((id) => id !== on); }), ...quizzesOut(s, era)], startAge: 0, decisions: 0,
  };
  addFx(s.life, era.roles[s.life.role].fx);
  lookFrom(s.life, 0);
  s.screen = 'birth';
}
// 비워 두면 시대에 어울리게 뽑아 둔 이름을 그대로 써요. 글자와 숫자만 남겨서 화면에 안전하게 넣어요.
export function setName(s, text) {
  const name = [...text.normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').replace(/ +/g, ' ').trim()].slice(0, 8).join('').trim();
  if (name) { s.life.name = name; delete s.life.given; }
}
function takeGender(s, gender) {
  s.life.gender = gender;
  s.life.name = s.life.given?.[gender] ?? s.life.name;
}
export function setGender(s, gender) {
  takeGender(s, gender);
  afterBirth(s);
}
export function setMemory(s, id) {
  s.life.memory = id;
  s.life.memoryFrom = s.soul.memories.find((m) => m.id === id) ?? null;
  if (id) addFx(s.life, MEMORIES[id].carry);
  s.screen = 'wish';
}
// 지금 몇 년인지: 태어난 해(zero)를 아는 시대는 나이에 맞춰 세고, 먼 옛날은 '약 2만 년 전'처럼 말해요.
export function yearText(s) {
  const era = eraOf(s);
  if (era.zero === undefined) return era.when.split(' · ')[0];
  let ages = [0];
  let zero = era.zero;
  let late = '';
  if (s.life.idx >= 0) {
    for (let i = s.life.idx + 1, n = node(s); ; n = at(era, s.life, era.flow[--i])) { // 나이가 없는 장면은 바로 앞 장면의 나이로 봐요
      const text = n?.ages ? say(s, n.ages) : String(n?.age ?? '');
      if (/\d/.test(text)) { ages = text.match(/\d+/g).map(Number); if (n.kin) zero = era.kin; if (i <= s.life.idx && s.life.idx > era.flow.indexOf('death') && !node(s)?.topics) late = ' 뒤'; break; }
      if (i <= 0) break;
    }
  }
  const years = [...new Set(ages.map((a) => zero + a))];
  return `${years[0] < 0 ? '기원전 ' : ''}${years.map(Math.abs).join('~')}년${late}`;
}
// 자유 모드에서 늦게 시작하면, 그 전에 이미 결과가 정해지는 목표는 고르지 않게 해요
export const wishesOf = (s) => Object.entries(eraOf(s).wishes).filter(([, w]) => (s.life.wish ? (node(s).until ?? node(s).age ?? 0) <= (w.until ?? 99) && w.done(s.life) < 2 && w.done(best(s)) === 2 : !(s.life.startAge > w.until)));
const scenesLeft = (s) => { const { life } = s; const era = eraOf(s); return era.flow.slice(life.idx + 1, era.flow.indexOf('death')).filter((id) => !life.out.includes(id)).map((id) => at(era, life, id)).filter((n) => n?.choices); };
// 남은 일이 모두 잘 풀렸을 때의 모습. 이래도 이룰 수 없는 목표는 새 목표로 내놓지 않아요.
function best(s) {
  const { life } = s; const { stats } = life;
  const cards = scenesLeft(s).flatMap((n) => n.choices).filter((c) => (!c.memory || c.memory === life.memory) && (!c.job || !life.path || c.job === life.path));
  const flags = Object.assign({ ...life.flags }, ...cards.flatMap((c) => outcomesOf(life, c)).map((o) => o.flags));
  return { ...life, flags, stats: { ...stats, health: stats.health + 15, trust: stats.trust + 15, morale: stats.morale + 15, skill: stats.skill + 2, food: stats.food + 5, wealth: stats.wealth + 5 } };
}
// 목표를 일찍 이루었으면 바로 다음 장면 앞에서 새 목표를 하나 더 정해요. 처음 이룬 것은 그대로 남아요.
const wishDue = (s) => !s.life.first && goal(s).stage === 2 && scenesLeft(s).length >= RULES.look.wish && wishesOf(s).length > 0;
export function setWish(s, id) {
  if (s.life.wish) { s.life.first = s.life.wish; s.life.wish = id; s.screen = 'node'; advance(s); return; }
  s.life.wish = id;
  if (!s.life.startAge) { advance(s); return; }
  const before = JSON.stringify({ life: s.life, memories: s.soul.memories });
  for (let i = 0; i < 20; i++) { // 시작하기도 전에 목표를 다 이루었으면 지나온 날을 다시 정해요
    fastForward(s, i > 0);
    if (goal(s).stage < 2) return;
    const old = JSON.parse(before); s.life = old.life; s.soul.memories = old.memories;
  }
  fastForward(s);
}

// ── 자유 모드 ──
export function switchMode(s, mode) { // 하던 생을 넣어 두고 다른 모드의 생을 꺼내요
  if (s.mode === mode) return;
  const now = { screen: s.screen, life: s.life };
  Object.assign(s, s.parked ?? { screen: mode === 'free' ? 'pick' : 'prologue', life: null });
  s.parked = now;
  s.mode = mode;
}
const lateScene = (era, id, age) => era.nodes[id].choices && era.nodes[id].age >= age && era.flow.indexOf(id) < era.flow.indexOf('death');
export function beginFree(s, eraId, gender, age) {
  beginBirth(s, eraId);
  s.life.startAge = age;
  if (age >= 30) s.life.out = s.life.out.filter((id) => !lateScene(ERAS[eraId], id, age)); // 남은 이야기가 짧으니 번갈아 나오던 장면도 다 나와요
  takeGender(s, gender);
}
// 수업용 짧은 길: 모두 석수의 '다리 밑의 금'에서 시작해 '돌에 새기는 이름' 뒤에 멈춰요. 이른 죽음, 퀴즈, 미니게임은 나오지 않아요.
export function beginTry(s) {
  beginBirth(s, 'joseon2');
  const { flow } = eraOf(s);
  Object.assign(s.life, { try: true, name: '복돌', gender: 'm', role: 'common', wish: 'name', path: 'stone', jobAge: 17, stats: { ...RULES.start, wealth: 3 }, idx: flow.indexOf('work') - 1, out: flow.filter((id) => !['work', 'move0', 'signed'].includes(id)) });
  s.life.flags.job = 'stone';
  advance(s, true); enter(s);
}
export const useful = (s) => s.soul.memories.filter((m) => opens(s.life.era, m.id, s.life.startAge, s.life.out).length); // 앞으로 쓸 곳이 있는 기억만 고르게 해요
export function afterBirth(s) { s.screen = useful(s).length ? 'memory' : 'wish'; }
// 20대, 30대로 시작하면 그 전의 일을 무작위로 겪은 것으로 하고 줄거리만 보여 줘요.
function fastForward(s, again) {
  const { life } = s;
  const { food } = life.stats;
  advance(s);
  while (true) {
    const n = node(s);
    if ((n.age ?? n.until ?? 0) >= life.startAge || n.type === 'fate') break;
    if (n.type !== 'quiz') read(s, n.text, n.lines, n.why);
    if (n.type === 'choice') {
      const list = choices(s).filter((c) => !c.memory);
      const good = list.filter((c) => !WRONGS.has(`${n.id}=${c.id}`) && !outcomesOf(life, c).some((o) => o.memory === 'broken')); // 고르지도 않은 잘못으로 벌받지 않게 해요
      choose(s, pick(s, good.length ? good : list).id);
    }
    else if (n.type === 'job') setJob(s, (again ? pick(s, jobs(s)) : jobs(s)[0]).id);
    else if (n.type === 'mini') finishMini(s, 1 + Math.floor(rand(s) * 2));
    else if (n.type === 'quiz') life.quiz = null;
    advance(s, true);
  }
  life.stats.food = Math.max(life.stats.food, food);
  lookFrom(life, life.startAge);
  if (life.log.length) s.screen = 'past'; else enter(s); // 지나온 일이 없으면 바로 시작해요
}
export function startNow(s) { enter(s); }
// 건너뛴 이야기에서 퀴즈의 근거가 되는 문장만 모아 '지나온 날들'에서 읽게 해요
export const learned = (s) => s.life.known.map((k) => {
  const text = k.text.split('\n').flatMap((line) => {
    const all = line.split(/(?<=[.!?][”’]?(?:\]\])?) (?!하고 |[^[]*\]\])/);
    return all.slice(0, all.findLastIndex((x) => x.includes('[[')) + 1); // 문단 처음부터 있어야 언제, 누구 이야기인지 알 수 있어요
  }).join(' ');
  return { text: bold(text.includes('“') === text.includes('”') ? text : text.replace(/[“”]/g, '')) }; // 대사에서 떼면 짝 없는 따옴표가 남아요
});

// ── 직업: 앞선 선택, 재능, 상태, 태어난 집, 전생의 버릇을 더해 어울리는 일을 골라요 ──
export function jobs(s) {
  const { life } = s;
  const J = RULES.job;
  return Object.entries(eraOf(s).jobs).filter(([, j]) => !j.need || j.need(life)).map(([id, j]) => {
    const why = [];
    const add = (v, text) => { const old = why.find((w) => w.text === text); if (old) old.v += v; else if (v) why.push({ v, text }); }; // 같은 까닭은 하나로 합쳐요
    const wide = Object.values(j.lean).reduce((sum, v) => sum + v, 0) ** 0.5; // 여러 성향에 걸친 일이 늘 앞서지 않게 해요
    for (const { k, v, text } of life.leanFrom) add((v * (j.lean[k] ?? 0)) / wide, text);
    if (j.talent === life.talent) add(J.talent, `${TALENTS[life.talent].name}${josa(TALENTS[life.talent].name, '을/를')} 타고남.`);
    if (j.home?.includes(life.role)) add(J.home, '우리 집에서 보고 자란 일과 가까움.');
    if (j.stat) add((life.stats[j.stat] - 50) / J.stat, j.stat === 'trust' ? `신뢰 ${life.stats.trust}, 사람들이 믿고 맡김.` : `건강 ${life.stats.health}, 몸이 튼튼함.`); // 모자랄 때는 점수만 깎이고 까닭으로는 안 나와요
    for (const k of s.soul.jobs) if (j.lean[k]) add(J.echo * j.lean[k], `전생에서 하던 일과 비슷해서 낯설지 않음.`);
    const score = why.reduce((sum, w) => sum + w.v, 0) + tie(s, id);
    return { id, score, reasons: why.filter((w) => w.v > 0).sort((a, b) => b.v - a.v).slice(0, 3).map((w) => w.text) };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
}
const tie = (s, id) => ((s.life.name.charCodeAt(0) * 31 + id.charCodeAt(0) * 17 + id.length * 7) % 10) / 100; // 점수가 같을 때만 순서를 갈라요
export function setJob(s, id) {
  const { life } = s;
  const n = node(s);
  const scene = told(s, n);
  const best = jobs(s)[0].id === id;
  const j = eraOf(s).jobs[id];
  life.path = id;
  life.decisions += 1;
  life.jobAge = n.age;
  life.flags.job = id;
  read(s, j.text, n.fact);
  const fx = addFx(life, merge({ ...j.fx }, best ? RULES.job.best : {}), `‘${j.name}’ 일을 시작해서`);
  const text = say(s, j.text) + (best ? ' 처음 하는데도 오래 해 온 일처럼 손에 익었어요.' : '');
  life.log.push({ age: n.age, text: say(s, j.log), key: false });
  life.result = { scene, label: j.name, grade: null, text, fx, gained: null };
  s.screen = 'result';
}

// ── 상태값 ──
function addFx(life, fx = {}, why) { // why: 돌아보기에서 보여 줄 까닭
  const real = {};
  for (let [k, v] of Object.entries(fx)) {
    const before = life.stats[k];
    if ((k === 'trust' || k === 'morale') && v > 0 && before >= RULES.level.high) v = Math.ceil(v / 2); // 이미 높으면 절반만 늘어요
    life.stats[k] = BARS.includes(k) ? clamp(before + v, 0, 100) : clamp(before + v, 0, k === 'skill' ? 10 : 99);
    if (life.stats[k] !== before) real[k] = life.stats[k] - before;
  }
  if (why) (life.trace ??= []).push({ why, fx: real });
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
  if (!quiet && s.screen === 'node' && lookDue(s)) { s.screen = 'look'; return; }
  if (life.try && era.flow[life.idx] === 'signed') { s.screen = 'tried'; return; }
  if (!quiet && !life.early && !life.heir && !life.try && life.idx >= 0 && wishDue(s)) { s.screen = 'wish'; return; }
  life.result = null;
  if (life.next) { life.detour = life.next; life.next = null; } else {
    let to = life.idx;
    do { to++; } while (life.out.includes(era.flow[to]) || at(era, life, era.flow[to]).when?.(life) === false);
    if (canRecall(s, at(era, life, era.flow[to]))) life.detour = 'recall';
    else { life.detour = null; life.idx = to; }
  }
  if (quiet) { const n = node(s); if (n.type === 'passage' && n.until < life.startAge) enterPassage(s, n); } else enter(s);
}
// ── 돌아보기: 나이대가 바뀌면 달라진 상태와 까닭을 보고, 힘쓸 일을 하나 골라요 ──
function lookFrom(life, age) { life.look = { age, stats: { ...life.stats }, decisions: life.decisions }; life.trace = []; }
function lookDue(s) {
  const { life } = s;
  const n = node(s);
  const from = life.look ?? { age: 0, decisions: 0 };
  return n.type === 'passage' && !life.early && !life.heir && Math.floor(n.until / 10) > Math.floor(from.age / 10) && life.decisions - from.decisions >= RULES.look.after;
}
const ahead = (s) => { const era = eraOf(s); return era.flow.slice(s.life.idx + 1).filter((id) => id !== 'death').map((id) => at(era, s.life, id)); };
const nextEat = (s) => ahead(s).find((n) => n?.eat)?.eat ?? 0;
// 지금 상태가 낮은지 높은지. 식량은 다음에 먹을 만큼 있는지로 봐요. 낮으면 무슨 일이 생기는지도 알려 줘요.
export function level(s, k, v = s.life.stats[k]) {
  const { life } = s;
  if (k === 'food') {
    const eat = nextEat(s);
    if (!eat) return {};
    const work = life.path && earns(s);
    const earned = ['food', 'wealth'].includes(work) ? RULES.earn[work] : 0;
    if (v + (work === 'food' ? earned : 0) >= eat) return { word: 'high', name: '넉넉함' };
    return v + life.stats.wealth + earned >= eat ? { word: 'even', name: '모자란 만큼 재산으로 삼' } : { word: 'low', name: '모자람', warn: '이대로 해가 지나면 배를 곯아 건강이 나빠집니다.' };
  }
  if (!BARS.includes(k)) return {};
  if (v >= RULES.level.high) return { word: 'high', name: '높음' };
  if (v > RULES.level.low) return { word: 'even', name: '보통' };
  const sick = ahead(s).some((n) => n?.type === 'fate');
  return { word: 'low', name: '낮음', warn: { health: sick ? '이대로면 큰 병을 이기기 어렵습니다.' : '몸이 무거워서 힘든 일이 잘 안됩니다.', morale: '자꾸 힘이 빠져서 하는 일마다 잘 안됩니다.', trust: '부탁하거나 설득하는 일이 잘 안됩니다.' }[k] };
}
// 방금 낮아져서 바로 알려 줘야 하는 상태
export const warnings = (s) => Object.entries(s.life.result?.fx ?? {}).filter(([k, v]) => v < 0 && level(s, k).warn && !level(s, k, s.life.stats[k] - v).warn).map(([k]) => ({ k, warn: level(s, k).warn }));
export function lookBack(s) {
  const { life } = s;
  const old = life.look?.stats ?? life.stats;
  return Object.keys(RULES.look.focus).filter((k) => k !== 'wealth' || eraOf(s).wealth).map((k) => {
    const now = life.stats[k];
    const sum = {};
    for (const t of life.trace ?? []) if (t.fx[k]) sum[t.why] = (sum[t.why] ?? 0) + t.fx[k];
    const [why, v] = Object.entries(sum).filter(([, x]) => x * (now - old[k]) > 0).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]))[0] ?? [];
    const plus = Math.min(RULES.look.focus[k], (BARS.includes(k) ? 100 : k === 'skill' ? 10 : 99) - now);
    return { k, old: old[k], now, why, v, plus, again: nextEat(s) > 0, ...level(s, k) };
  });
}
export function setFocus(s, k) {
  const { life } = s;
  lookFrom(life, node(s).until);
  addFx(life, { [k]: RULES.look.focus[k] }, '지난번 돌아보기에서 힘써서');
  life.focus = k;
  s.screen = 'node';
  advance(s);
}
// 틀린 문제는 다른 장면을 하나 이상 겪은 뒤, 퀴즈가 잇달아 나오지 않는 자리에서 다시 물어요.
function canRecall(s, after) {
  const { life } = s;
  return life.pending.length > 0 && canAsk(life) && life.quizzes.length > 1 && life.idx < eraOf(s).flow.indexOf('death') && knows(life, life.pending[0], other(life, life.pending[0])) && !life.early && life.idx > (life.missedAt ?? 0) && node(s).type !== 'quiz' && !['quiz', 'fate'].includes(after.type);
}
function enter(s) {
  s.screen = 'node';
  const n = node(s);
  if (n.type !== 'quiz') read(s, n.text, n.lines, n.why);
  if (n.type === 'passage') enterPassage(s, n);
  if (n.type === 'fate') enterFate(s);
  if (n.type === 'quiz') enterQuiz(s, n);
  if (n.type === 'book') finishLife(s);
}
function enterPassage(s, n) {
  const { life } = s;
  const fx = addFx(life, lazy(n.fx, life), `‘${fill(lazy(n.title, life), life.name)}’ 때 일로`);
  let focus = null;
  let hungry = 0;
  if (n.eat) {
    if (life.path) { const k = earns(s); merge(fx, addFx(life, { [k]: RULES.earn[k] }, `‘${eraOf(s).jobs[life.path].name}’ 일을 해서`)); }
    if (life.focus) {
      const more = addFx(life, { [life.focus]: RULES.look.focus[life.focus] }, '계속 힘써서');
      if (more[life.focus]) focus = life.focus; // 이미 가득 찼으면 늘었다고 말하지 않아요
      life.focus = null;
      merge(fx, more);
    }
    hungry = Math.max(0, n.eat - life.stats.food);
    const bought = Math.min(hungry, life.stats.wealth); // 모자란 식량은 재산으로 사요
    hungry -= bought;
    merge(fx, addFx(life, { wealth: -bought }, '모자란 식량을 사서'));
    merge(fx, addFx(life, { food: -n.eat }, '해마다 먹어서'));
    merge(fx, addFx(life, { health: -hungry * RULES.hunger }, '먹을 것이 모자라서'));
    merge(fx, addFx(life, { trust: life.stats.trust > 50 ? -RULES.fade : 0 }, '해가 지나며 서먹해져서'));
    merge(fx, addFx(life, { morale: life.stats.morale > RULES.calm.over ? -RULES.calm.by : 0 }, '들뜬 마음이 가라앉아서'));
  }
  if (n.sky) (life.heir ?? life).after = n.lines(life).slice(1, -1).map((t) => say(s, t)); // 생애록에 남겨요
  const faded = fx.trust < 0 && !life.faded; // 서먹해졌다는 말은 한 생에 한 번만 해요
  if (faded) life.faded = true;
  life.result = { fx, hungry, focus, faded, earned: n.eat && life.path ? earns(s) : null };
}
// 하는 일이 해마다 가져다주는 것. 직업의 fx에서 가장 두드러진 것 하나예요. 솜씨만 느는 일은 만든 것을 바꿔 써요.
export function earns(s) {
  const era = eraOf(s);
  const { fx } = era.jobs[s.life.path];
  const top = Object.keys(RULES.earn).filter((k) => fx[k] > 0).sort((a, b) => fx[b] / RULES.earn[b] - fx[a] / RULES.earn[a])[0];
  return top ?? (era.wealth ? 'wealth' : 'food');
}
export function deathRisk(life) {
  if (life.startAge >= 30 || life.cared) return 0; // 늦게 시작한 생과, 방금 몸이 나아진 때에는 갑자기 죽지 않아요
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
    .sort((a, b) => !!b.memory - !!a.memory || !!b.job - !!a.job || !!b.shut - !!a.shut); // 전생 기억으로 열린 카드, 직업으로 열린 카드, 상태에 따라 열린 카드를 위에 보여 줘요
}
export function odds(life, check) {
  const C = RULES.chance;
  const reasons = [];
  let p = check.base;
  const add = (v, text) => { if (v) { p += v; reasons.push({ up: v > 0, text }); } };
  const role = ERAS[life.era].roles[life.role];
  if (check.talent === life.talent) add(C.talent, `${TALENTS[life.talent].name}${josa(TALENTS[life.talent].name, '을/를')} 타고남.`);
  const paths = [check.path].flat();
  if (check.path && paths.includes(role.path)) add(C.role, '우리 집에서 하던 일이라 어릴 때부터 익숙함.');
  const job = ERAS[life.era].jobs[life.path];
  const worked = job && `${life.jobAge ? `${life.jobAge}살부터 ` : ''}‘${job.name}’${josa(job.name, '으로/로')} 일해서 손에 익음.`;
  if (check.path && paths.includes(life.path)) add(C.path, worked);
  else if (job && check.talent === job.talent) add(C.path, worked);
  if (check.tool && life.tool) add(Math.min(RULES.toolMax, life.tool * RULES.tool), '10살 때 만든 날카로운 뗀석기가 있음.');
  if (check.skill && life.stats.skill > 0) add(life.stats.skill * C.skill, `기술 ${life.stats.skill}, 만드는 솜씨가 늘어남.`);
  if (check.trust) {
    const v = (life.stats.trust - 50) * C.trust;
    if (Math.abs(v) >= 0.02) add(v, `신뢰 ${life.stats.trust}, ${v > 0 ? '사람들이 내 말을 믿어 줌.' : '사람들이 내 말을 잘 안 믿음.'}`);
  }
  if (check.health) {
    const v = (life.stats.health - 60) * 0.004;
    if (Math.abs(v) >= 0.02) add(v, `건강 ${life.stats.health}, ${v > 0 ? '몸이 가뿐함.' : '몸이 무거움.'}`);
  }
  if (check.rank && role.rank !== undefined) add((role.rank - 1) * C.rank, role.rank > 1 ? '신분이 높아서 다들 말을 들어줌.' : '신분이 낮아서 말을 잘 안 들어줌.');
  if (life.stats.morale >= 70) add(C.highMorale, `사기 ${life.stats.morale}, 기운이 넘침.`);
  if (life.stats.morale <= 30) add(C.lowMorale, `사기 ${life.stats.morale}, 자꾸 힘이 빠짐.`);
  for (const b of check.bonus ?? []) if (b.when(life)) add(b.v, b.text);
  p = clamp(p, C.min, C.max);
  const word = (v) => (v >= C.good ? 'high' : v >= C.even ? 'even' : 'low');
  return { p, word: word(p), reasons };
}
export function outcomesOf(life, c) {
  return (c.check ? ['good', 'mid', 'bad'].map((k) => lazy(c[k], life)) : [lazy(c.result, life)]).map((o) => ({ ...o, ...afford(life, o.fx) }));
}
// 내줄 식량이나 재산이 모자라면 서로 바꿔 쓰고, 그래도 모자란 만큼은 몸으로 메워요
function afford(life, fx = {}) {
  const out = { ...fx };
  const has = (k) => life.stats[k] + (out[k] ?? 0);
  for (const [k, other] of [['food', 'wealth'], ['wealth', 'food']]) {
    const lack = fx[k] < 0 ? Math.max(0, -has(k)) : 0;
    const swap = Math.min(lack, Math.max(0, has(other)));
    if (!lack) continue;
    out[k] += lack;
    if (swap) out[other] = (out[other] ?? 0) - swap;
    if (lack > swap) out.health = (out.health ?? 0) - (lack - swap) * RULES.short;
  }
  return { fx: out, short: (out.health ?? 0) < (fx.health ?? 0) };
}
// 이번 생의 목표에 얼마나 다가갔는지: 단계(0~2)와, 목표가 살피는 일 가운데 해낸 것
export function goal(s) {
  const { life } = s;
  if (life.heir) return { stage: life.heir.stage, met: 0 }; // 목표는 앞사람의 생이 끝날 때 정해져요
  const met = new Set();
  const flags = new Proxy(life.flags, { get: (f, k) => { if (f[k] === true) met.add(k); return f[k]; } });
  return { stage: eraOf(s).wishes[life.wish].done({ ...life, flags }), met: met.size };
}
const closer = (a, b) => b.stage > a.stage || b.met > a.met;
// 슬기: 퀴즈를 맞히면 얻고, 일이 잘 안됐을 때 한 번 다시 해 봐요. 다시 하면 적어도 반쯤은 돼요.
export function redo(s) {
  const { before, id } = s.life.redo;
  const old = JSON.parse(before);
  s.life = old.life;
  s.soul.memories = old.memories;
  s.life.wit -= 1;
  choose(s, id, true);
}
// 고르기 전에 읽은 글. 고른 뒤에는 이름이나 상태가 바뀌어 글이 달라질 수 있어서, 결과와 함께 보여 줄 글을 그대로 남겨요
const told = (s, n) => ({ title: say(s, n.title), text: say(s, n.text), why: say(s, n.why) });
export function choose(s, id, again = false) {
  const { life } = s;
  const before = life.wit ? JSON.stringify({ life, memories: s.soul.memories }) : null;
  const was = goal(s);
  const n = node(s);
  const list = choices(s);
  const c = list.find((x) => x.id === id);
  let grade = null;
  let o;
  const scene = told(s, n);
  life.decisions += 1;
  if (c.check) {
    const { p } = odds(life, c.check);
    const r = rand(s);
    grade = r < p ? 'good' : again || r < p + (1 - p) / 2 ? 'mid' : 'bad';
    o = lazy(c[grade], life);
  } else o = lazy(c.result, life);
  if (o.heir) takeOver(s, o.heir);
  const text = say(s, o.text);
  const log = o.log && say(s, o.log);
  read(s, o.text, n.fact);
  Object.assign(life.flags, { [n.id]: c.id }, o.flags);
  leanTo(life, c.lean, 1, `${n.age}살 때 ‘${c.label}’${josa(c.label, '을/를')} 고름.`);
  const paid = afford(life, o.fx);
  const fx = addFx(life, paid.fx, `${n.age}살 때 ‘${c.label}’`);
  if (log) (life.heir?.log ?? life.log).push({ age: n.age, text: log, key: !!n.key });
  if (n.key) {
    life.roads.push({
      title: n.title, took: c.label,
      others: n.choices.filter((x) => x.id !== c.id && x.road && (list.includes(x) || (!x.own && !x.job && !list.some((y) => y.id === x.id)))).map((x) => ({
        label: list.includes(x) ? x.label : x.shut ?? '전생 기억이 있어야 고를 수 있는 일', road: list.includes(x) ? say(s, x.road) : null,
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
  life.cared = (fx.health ?? 0) > 0;
  life.result = { scene, label: say(s, c.label), grade, text, fx, gained, again, closer: closer(was, goal(s)), work: o.work, short: paid.short };
  if (grade === 'bad' && before) life.redo = { before, id };
  s.screen = 'result';
}

// 앞사람의 살림을 물려받아요. 몸과 마음은 새로, 먹을 것과 재산은 그대로, 이웃의 믿음은 반만 이어져요.
function takeOver(s, id) {
  const { life } = s;
  const era = eraOf(s);
  const { gender, call } = KIN[id];
  const { stats } = life;
  const born = gender ?? pick(s, ['f', 'm']);
  life.heir = { id, name: pickName(s, era, life.role, born, life.name), gender: born, call: call[life.gender === 'f' ? 0 : 1], stage: era.wishes[life.wish].done(life), stats, log: [] };
  life.heir.told = era.wishes[life.wish].ends(life, life.heir.stage);
  life.stats = { ...RULES.start, food: stats.food, wealth: stats.wealth, trust: Math.round((stats.trust + 50) / 2) };
}

// ── 미니게임: 0~3점, 이야기로 넘기면 null. great는 탁월하게 해낸 횟수예요 ──
export function finishMini(s, score, great = 0) {
  const { life } = s;
  const n = node(s);
  const scene = told(s, n);
  const was = goal(s);
  const o = score === null ? n.skip : n.scores[score];
  Object.assign(life.flags, { [n.id]: score ?? 1 }, o.flags);
  read(s, o.text, n.fact);
  leanTo(life, n.lean, (score ?? 1) / 2, `${n.title}에서 솜씨를 보임.`);
  if (o.log) (life.heir?.log ?? life.log).push({ age: n.age, text: say(s, o.log) });
  const fx = addFx(life, o.fx, `${n.age}살 때 ‘${n.title}’`);
  let more = null;
  if (n.makesTool && great) {
    life.tool = great;
    more = `탁월한 솜씨가 ${great}번 나와 ${great >= 3 ? '아주 ' : ''}날카로운 뗀석기를 얻었어요. 앞으로 사냥과 고기 손질이 더 잘돼요.`;
  } else if (n.usesTool && life.tool) {
    merge(fx, addFx(life, { food: life.tool >= 3 ? 2 : 1 }, '날카로운 뗀석기를 써서'));
    more = '탁월하게 뗀 뗀석기를 창끝에 달아 고기를 더 얻었어요.';
  } else if (great >= RULES.great[n.game]) {
    merge(fx, addFx(life, { skill: 1 }, '탁월한 솜씨가 나와서'));
    more = `탁월한 순간이 ${great}번이나 있었어요! 손이 그 느낌을 기억해요.`;
  }
  life.result = { scene, label: n.title, text: say(s, o.text), fx, score, more, closer: closer(was, goal(s)) };
  s.screen = 'result';
}

// ── 한 줄 쓰기를 빼기 전의 저장 ──
// 하던 생(life.writes가 있어요)은 빠진 장면 수만큼 자리를 당겨요. WROTE는 첫 쓰기 장면이 있던 자리, 둘째는 늘 death 바로 앞이었어요.
const WROTE = { paleo: 8, bronze: 8, gojo: 8, three: 10, ns: 10, goryeo1: 8, goryeo2: 9, goryeo3: 11, joseon0: 8, joseon1: 8, open: 7, empire: 6 };
export function dropWriting(s) {
  const { life } = s;
  if (!life?.writes) return;
  const { idx } = life;
  const first = WROTE[life.era];
  const second = eraOf(s).flow.indexOf('death') + (first ? 1 : 0);
  const on = idx === first || idx === second || life.detour === 'write1';
  life.idx -= (idx >= first ? 1 : 0) + (idx >= second ? 1 : 0);
  if (life.next === 'write1') life.next = null;
  delete life.writes;
  if (on && s.screen === 'node') { life.detour = null; advance(s); }
}

// ── 퀴즈 ──
// kind: new(새 문제) / retry(이번 생에서 틀린 주제를 다른 문제로) / review(앞선 생에서 끝내 틀린 주제)
// 틀릴수록 퀴즈가 늘어 이야기가 묻히지 않게, 한 생에서 퀴즈를 푼 횟수가 차면 새로 내지 않아요. 풀던 문제는 끝까지 풀어요.
const canAsk = (life) => (life.asks ?? 0) < RULES.quiz.asks;
function shelve(s, topic) { s.soul.review.push(topic); (s.soul.stories ??= {})[topic] = about(s.life, topic); } // 다음 생에서 다시 만나요
function enterQuiz(s, n) {
  const { life } = s;
  if (!canAsk(life)) {
    if (n.retryAll) life.pending.splice(0).forEach((t) => shelve(s, t));
    return advance(s);
  }
  if (n.review) {
    if (s.soul.review.length) startQuiz(s, s.soul.review.shift(), 'review'); else advance(s);
  } else if (n.recall || (n.retryAll && life.pending.length)) {
    startQuiz(s, life.pending.shift(), 'retry');
  } else if (n.retryAll) advance(s);
  else {
    const asked = life.quizzes.map((q) => q.topic);
    const free = TOPICS.filter((t) => t.era === life.era && t.level === n.level && !asked.includes(t.id) && [0, 1].some((v) => knows(life, t.id, v)));
    if (!free.length) return advance(s);
    const near = free.filter((t) => n.topics?.includes(t.id));
    const pool = near.length ? near : free;
    const fresh = [pool, free].map((l) => l.filter((t) => !s.soul.codex[t.id])).find((l) => l.length) ?? []; // 도감이 덜 열린 주제를 먼저 내요
    startQuiz(s, pick(s, fresh.length ? fresh : pool).id, 'new');
  }
}
// 한 생이 수업 시간에 끝나도록 이웃한 퀴즈 둘 가운데 하나만 내요. 도감에 아직 못 연 주제가 많은 쪽을 남겨서, 다시 태어나면 다른 퀴즈가 나와요.
function quizzesOut(s, era) {
  const ids = era.flow.slice(0, era.flow.indexOf('death')).filter((id) => era.nodes[id]?.level); // 살림을 이은 뒤의 퀴즈는 늘 나와요
  const left = (id) => (era.nodes[id].topics ?? TOPICS.filter((t) => ERAS[t.era] === era && t.level === era.nodes[id].level).map((t) => t.id)).filter((t) => !s.soul.codex[t]).length;
  return ids.flatMap((id, i) => {
    if (i % 2 === 0) return [];
    const pair = [ids[i - 1], id];
    const [a, b] = pair.map(left);
    return [a + b ? pair[rand(s) * (a + b) < a ? 1 : 0] : pick(s, pair)];
  });
}
const knows = (life, topic, v) => !life.known || life.known.some((k) => k.ids.includes(`${topic}.${'ab'[v]}`));
const about = (life, topic) => (life.known ?? []).filter((k) => k.ids.some((id) => id.startsWith(`${topic}.`)));
const other = (life, topic) => 1 - life.quizzes.find((q) => q.topic === topic).variant;
function startQuiz(s, topic, kind) {
  const { life } = s;
  let variant = Math.floor(rand(s) * 2);
  if (kind === 'retry') variant = other(life, topic);
  if (kind !== 'review' && !knows(life, topic, variant)) variant = 1 - variant;
  life.quiz = { topic, variant, kind, order: shuffle(s, [0, 1, 2, 3]) };
  s.soul.codex[topic] ??= 0;
  s.screen = 'node';
}
// 한 번 틀렸을 때의 힌트: 도감 설명을 보여 주되, 답이 그대로 나오면 첫소리만 남겨요. 짧은 답은 첫소리를 덧붙여요
const FIRST = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
function hint(note, right) {
  const first = right.replace(/[가-힣]/g, (ch) => FIRST[Math.floor((ch.charCodeAt(0) - 0xac00) / 588)]);
  return note.includes(right) ? note.replaceAll(right, first) : note + (right.length <= 8 && first !== right ? ` 답의 첫소리: ${first}` : '');
}
// 중요 스토리: 지금 문제의 근거가 된 장면들을 읽은 차례대로 엮어요. 지난 생에서 틀린 문제는 그때 읽은 장면을 보여 줘요.
function storyOf(s) {
  const { topic, variant, kind } = s.life.quiz;
  const id = `${topic}.${'ab'[variant]}`;
  const list = kind === 'review' ? s.soul.stories?.[topic] ?? [] : about(s.life, topic);
  return list.some((k) => k.ids.includes(id)) ? list.map((k) => ({ ...k, text: bold(k.text, id) })) : [];
}
export function quizView(s) {
  const { topic, variant, kind, order, tried = [] } = s.life.quiz;
  const t = TOPICS.find((x) => x.id === topic);
  const q = t.q[variant];
  return { topic: t, kind, ask: q.ask, options: order.map((i) => ({ i, text: q.options[i] })), tried, left: RULES.quiz.tries - tried.length, why: q.why, hint: hint(t.note, q.options[0]), story: storyOf(s) };
}
export function answer(s, i) { // 0번 보기가 늘 정답이고, 화면에는 섞어서 보여 줘요
  const { life, soul } = s;
  const { topic, variant, kind } = life.quiz;
  const right = i === 0;
  const tried = life.quiz.tried ?? []; // 틀릴 때마다 조금씩 손해를 보고, 고른 보기를 지운 채 바로 다시 풀어요
  const last = tried.length + 1 >= RULES.quiz.tries; // 세 번 틀리면 답을 알려 줘요
  const R = RULES.quiz;
  life.asks = (life.asks ?? 0) + 1;
  let fx = {};
  if (kind === 'new') {
    let entry = life.quizzes.find((q) => q.topic === topic);
    if (!tried.length) { entry = { topic, variant, right, again: null, lost: null }; life.quizzes.push(entry); }
    if (right) { if (tried.length) entry.again = true; else fx = addFx(life, { morale: R.right }, '퀴즈를 맞혀서'); } else {
      const k = life.stats.wealth >= R.wealth ? 'wealth' : life.stats.food >= R.food ? 'food' : 'morale';
      entry.lost = { ...entry.lost, [k]: (entry.lost?.[k] ?? 0) + R[k] };
      fx = addFx(life, { [k]: -R[k] }, '퀴즈를 틀려서');
      if (last) { life.pending.push(topic); life.missedAt = life.idx; }
    }
  } else if (kind === 'retry' && (right || last)) {
    const entry = life.quizzes.find((q) => q.topic === topic);
    entry.again = right;
    // 생이 끝난 뒤에는 상태값 대신 도감만 열려요
    if (right && !node(s).retryAll) fx = addFx(life, Object.fromEntries(Object.entries(entry.lost).map(([k, v]) => [k, Math.ceil(v * R.recover)])), '틀렸던 문제를 다시 맞혀서');
    if (!right) shelve(s, topic);
  } else if (kind === 'review' && (right || !tried.length)) fx = addFx(life, { morale: right ? R.right : -R.right }, `퀴즈를 ${right ? '맞혀서' : '틀려서'}`);
  if (right) soul.codex[topic] = 1;
  const wit = right && !tried.length && !node(s).retryAll && (life.wit ?? 0) < RULES.wit;
  if (wit) life.wit = (life.wit ?? 0) + 1;
  life.result = { quiz: true, picked: i, right, fx, wit, more: !right && !last };
  if (!right && !last) life.quiz.tried = [...tried, i];
  s.screen = 'result';
}
export function next(s) {
  const n = node(s);
  s.life.redo = null;
  if (s.life.result.quiz && s.life.result.more && n.type === 'quiz') { s.life.result = null; s.screen = 'node'; return; }
  if (n.type === 'quiz' && hasMoreQuiz(s, n)) { s.life.result = null; enterQuiz(s, n); } else advance(s);
}
function hasMoreQuiz(s, n) {
  if (n.review) return s.soul.review.length > 0 && !s.life.reviewed++; // 한 생에 두 문제까지
  return !!n.retryAll && s.life.pending.length > 0; // 마지막 되짚기에서는 남은 문제가 없을 때까지
}

// ── 생애록 ──
// 일찍 죽어서 보지 못한 뒷날의 이야기 가운데 배울 것이 든 문장
function missed(s) {
  const { life } = s;
  const era = eraOf(s);
  const rest = era.flow.slice(era.flow.indexOf('fate') + 1, era.flow.indexOf('death')).filter((id) => !life.out.includes(id)).map((id) => at(era, life, id));
  return rest.filter((n) => n && n.when?.(life) !== false).flatMap((n) => [n.type === 'passage' ? lazy(n.lines, life) : [], lazy(n.fact, life) ?? []].flat()
    .filter((t) => clues(t).length).map((t) => ({ when: n.ages ? lazy(n.ages, life) : `${n.age}살`, text: say(s, t) })));
}
function finishLife(s) {
  const { life } = s;
  const era = eraOf(s);
  const wish = era.wishes[life.wish];
  const stage = life.heir?.stage ?? wish.done(life);
  const mem = life.memoryFrom;
  const job = era.jobs?.[life.path];
  if (era.roles[life.role].rank !== undefined) s.soul.rank = era.roles[life.role].rank;
  const book = {
    free: s.mode === 'free', decisions: life.decisions, job: job?.name ?? null,
    era: life.era, name: life.name, gender: life.gender, talent: life.talent, role: life.role, early: life.early,
    age: life.early ? era.earlyAge : era.lastAge, stats: { ...(life.heir?.stats ?? life.stats) }, log: life.log, roads: life.roads,
    wish: { name: wish.name, stage, text: say(s, life.heir?.told ?? wish.ends(life, stage)) }, first: life.first ? { name: era.wishes[life.first].name, text: say(s, era.wishes[life.first].ends(life, 2)) } : null, voice: say(s, era.voice),
    quizzes: life.quizzes.map(({ topic, right, again }) => ({ topic, right, again })),
    gained: life.gained, missed: life.early ? missed(s) : [], after: life.after ?? [],
    heir: life.heir ? { name: life.heir.name, who: KIN[life.heir.id].name, log: life.heir.log, after: life.heir.after } : null,
    link: mem ? { id: mem.id, scene: mem.scene, from: mem.name, used: life.memoryUsed } : null,
  };
  if (s.mode === 'free') s.soul.archive = [...s.soul.archive, book].slice(-20);
  else { s.soul.books.push(book); if (job) s.soul.jobs = [Object.keys(job.lean)[0]]; }
  s.screen = 'book';
}
// 이 시대에서 기억이 새 선택지를 여는 장면들
export function opens(eraId, memory, from = 0, out = []) {
  return Object.entries(ERAS[eraId].nodes).filter(([id]) => !out.includes(id)).map(([, n]) => n).filter((n) => (n.age ?? from) >= from && n.choices?.some((c) => c.memory === memory)).map((n) => n.title);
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
  fresh.soul.stories = s.soul.stories;
  fresh.soul.rank = s.soul.rank;
  fresh.soul.archive = [...s.soul.archive, ...s.soul.books].slice(-20);
  return fresh;
}
export function codexDone(codex, era) {
  return TOPICS.filter((t) => t.era === era).every((t) => codex[t.id] === 1);
}
