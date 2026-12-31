import test from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../src/js/engine.js';
import { josa, fill, clues, mark } from '../src/js/text.js';
import { KEYWORDS } from '../src/js/content/keywords.js';
import { WRONGS } from '../src/js/content/make.js';
import { ERAS, ERA_ORDER, MEMORIES } from '../src/js/content/index.js';
import { TOPICS } from '../src/js/content/quizzes.js';
import { RULES } from '../src/js/rules.js';
import { art } from '../src/js/skin.js';
import { PHOTOS } from '../src/js/content/photos.js';
import { RECORDS } from '../src/js/content/records.js';
import { ageName, faceOf, imageOf } from '../src/js/images.js';
import { goodNames, imageList } from '../tools/images.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { playLife, rng } from './play.mjs';

// 스토리 모드의 첫 두 생을 이어서 플레이해요.
function playTwo(seed, first = {}, second = {}) {
  const rand = rng(seed * 7919);
  const s = G.newGame(seed);
  playLife(s, { rand, ...first });
  G.reincarnate(s);
  playLife(s, { rand, ...second });
  return s;
}
// 조건에 맞는 판이 나올 때까지 씨앗을 바꿔요.
function find(ok, first, second) {
  for (let i = 1; i < 400; i++) { const s = playTwo(i, first, second); if (ok(s)) return s; }
  assert.fail('조건에 맞는 판을 찾지 못했어요');
}
const topic = (id) => TOPICS.find((t) => t.id === id);

test('조사는 받침에 맞게 붙어요', () => {
  assert.equal(josa('바람', '은/는'), '은');
  assert.equal(josa('아라', '을/를'), '를');
  assert.equal(josa('별', '으로/로'), '로');
  assert.equal(fill('{이름|이/가} {이름}에게', '솔'), '솔이 솔에게');
  for (const [name, want] of [['민준', '민준이'], ['지우', '지우가'], ['Tom', 'Tom이'], ['Minsu', 'Minsu가'], ['별7', '별7이'], ['별2', '별2가']]) assert.equal(fill('{이름|이/가}', name), want);
  assert.equal(josa('하늘', '으로/로'), '로');
});

test('이야기 자료: 이어지는 장면, 기억, 퀴즈 주제가 모두 있어요', () => {
  for (const era of Object.values(ERAS)) {
    era.flow.forEach((id) => assert.ok(era.nodes[id] || era.nodes[`${id}.${Object.keys(era.jobs)[0]}`], id));
    assert.ok(Object.keys(era.jobs).length >= 5, `${era.name} 직업`);
    for (const id of Object.keys(era.jobs)) assert.ok(era.nodes[`work.${id}`], `${era.name} work.${id}`);
    for (const id of Object.keys(MEMORIES)) assert.ok(era === ERAS.paleo || G.opens(Object.keys(ERAS).find((k) => ERAS[k] === era), id).length, `${era.name} ${id}`);
    for (const n of Object.values(era.nodes)) {
      if (n.scene) assert.ok(art(n.scene, 'paleo'), n.id);
      if (n.type === 'mini') { assert.equal(n.scores.length, 4); assert.ok(n.skip); }
      (n.topics ?? []).forEach((id) => assert.equal(topic(id)?.level, n.level));
      for (const c of n.choices ?? []) {
        if (c.check) assert.ok(c.good && c.mid && c.bad, `${n.id}.${c.id}`);
        else assert.ok(c.result, `${n.id}.${c.id}`);
      }
      if (n.key) n.choices.forEach((c) => assert.ok(c.road || c.memory, `${n.id}.${c.id} 가지 않은 길`));
    }
  }
});

test('퀴즈: 보기 4개가 서로 다르고, 시대마다 기본 문제와 심화 문제가 있어요', () => {
  for (const t of TOPICS) {
    assert.equal(t.q.length, 2);
    t.q.forEach((q) => { assert.equal(new Set(q.options).size, 4, q.ask); assert.ok(q.why); });
    assert.notEqual(t.q[0].ask, t.q[1].ask);
    t.q.forEach((q) => assert.ok(!/(아닌|않은|않는) (것|모형)은/.test(q.ask.replace(/<u>.*?<\/u>/g, '')), `아닌 것을 묻는 말에 밑줄이 없어요: ${q.ask}`));
  }
  const longest = TOPICS.flatMap((t) => t.q).filter((q) => q.options.slice(1).every((o) => o.length < q.options[0].length));
  assert.ok(longest.length <= TOPICS.length * 0.5, `정답만 가장 긴 문제 ${longest.length}개`); // 우연이면 넷 중 하나
  for (const era of ERA_ORDER) {
    assert.ok(TOPICS.filter((t) => t.era === era && t.level === 'basic').length >= 4);
    assert.ok(TOPICS.filter((t) => t.era === era && t.level === 'deep').length >= 1);
  }
});

test('직업 설명과 생애록처럼 짧은 글은 명사형, 도감 설명과 알아 두기는 ‘~습니다’로 끝나요', () => {
  const polite = (t) => /[가-힣]요[.!]?$/.test(t ?? '');
  const formal = (t) => (t ?? '').replace(/\[\[[^|]*\||\]\]|<[^>]*>/g, '').trim().endsWith('니다.');
  assert.deepEqual(TOPICS.filter((t) => !formal(t.note)).map((t) => t.id), []);
  for (const [id, era] of Object.entries(ERAS)) {
    for (const j of Object.values(era.jobs)) assert.ok(!polite(j.desc) && !polite(j.log), `${id} ${j.name}`);
    for (const n of Object.values(era.nodes)) { if (typeof n.fact === 'string') assert.ok(formal(n.fact), n.fact); if (n.why && n.type !== 'quiz') assert.ok(!/[음함됨임짐남]\.$/.test(G.say({ life: { name: '솔', flags: {}, stats: RULES.start } }, n.why)), id); }
    for (const n of Object.values(era.nodes)) for (const c of n.choices ?? []) for (const r of [c.result, c.good, c.mid, c.bad]) assert.ok(!polite(r?.log), r?.log);
  }
});

test('퀴즈와 시대 설명은 ‘~습니다, ~습니까’로 말해요', () => {
  const soft = (t) => /[가-힣]요[.?]/.test((t ?? '').replace(/“[^”]*”/g, ''));
  for (const t of TOPICS) for (const q of t.q) assert.ok(!soft(q.ask) && !soft(q.why), q.ask);
  for (const [id, era] of Object.entries(ERAS)) assert.ok(!soft(era.since) && !soft(era.birthNote), id);
});

test('모든 시대를 무작위로 살아 봐도 끝까지 가고, 화면에 나갈 글이 온전해요', () => {
  const seen = new Set(); const jobs = new Map();
  const look = (s, v, formal) => {
    const text = G.say(s, v);
    assert.ok(text && !/\{(이름|어른|나)|undefined|NaN|\[object|\[\[|\]\]/.test(text), text);
    // '나'의 이야기는 큰따옴표 속 대사 말고는 '~해요'로 맞춰요. 책과 작품의 소개는 '~습니다'예요.
    assert.ok(formal || !/[가-힣](니다|했다|이다|한다|었다)\./.test(text.replace(/“[^”]*”/g, '')), text);
  };
  for (const [eraId, era] of Object.entries(ERAS)) {
    let early = 0; const N = 500;
    for (let i = 1; i <= N; i++) {
      const rand = rng(i * 7919 + eraId.length);
      const s = G.newGame(i * 31);
      s.soul.memories = Object.keys(MEMORIES).filter(() => rand() < 0.5).map((id) => ({ id, era: 'paleo', name: '솔', age: 20, scene: '솔이 겪은 어느 날' }));
      playLife(s, { rand, onStep: check, era: eraId });
      const b = s.soul.books[0];
      early += b.early;
      const all = era.flow.filter((id) => era.nodes[id]?.type === 'quiz' && !era.nodes[id].review && !era.nodes[id].retryAll && id !== 'q9').length;
      assert.ok(b.quizzes.length >= (b.early ? 1 : 2) && b.quizzes.length <= Math.ceil(all / 2) + 1, `${eraId} 퀴즈 ${b.quizzes.length}`); // 이웃한 둘 중 하나만 나와요
      assert.ok(b.quizzes.every((q) => q.right || q.again !== null || s.soul.review.includes(q.topic)), '틀린 문제는 이번 생이나 다음 생에 꼭 다시 만나요');
      const more = era.flow.includes('heir') ? 3 : 0; // 살림을 이을 사람과 그 뒤의 선택
      assert.equal(!!b.heir, more > 0); assert.ok(b.after.length >= 2);
      assert.ok(b.decisions >= (b.early ? 5 : 8) + more && b.decisions <= 15 + more, `${eraId} 결정 ${b.decisions}번`);
      assert.ok(b.wish.text && b.voice && b.job);
      jobs.set(b.job + eraId, true);
    }
    assert.ok(early / N > 0.02 && early / N < 0.2, `${eraId} 이른 죽음 ${early / N}`);
    for (const [id, n] of Object.entries(era.nodes)) if (!['fate', 'book'].includes(n.type) && !n.review && !n.retryAll) assert.ok(seen.has(`${eraId}.${id}`), `${eraId}.${id} 장면이 한 번도 안 나왔어요`);
    for (const j of Object.values(era.jobs)) assert.ok(jobs.has(j.name + eraId), `${eraId} ${j.name} 직업이 한 번도 안 나왔어요`);
  }
  function check(s) {
    const { life } = s;
    for (const k of ['health', 'morale', 'trust']) assert.ok(life.stats[k] >= 0 && life.stats[k] <= 100);
    assert.ok(life.stats.food >= 0 && life.stats.skill <= 10);
    if (s.screen === 'result') { if (life.result.text) look(s, life.result.text); assert.ok(G.worksOf(s, life.result).every(Boolean)); return; }
    if (s.screen !== 'node') return;
    const n = G.node(s);
    seen.add(`${life.era}.${n.id}`);
    look(s, n.title);
    if (n.text) look(s, n.text);
    if (n.fact) look(s, n.fact, true);
    G.worksOf(s, n).forEach((w) => { look(s, w.story, true); w.people.forEach((p) => assert.equal(p.length, 2)); });
    if (n.type === 'passage') { look(s, n.ages); (typeof n.lines === 'function' ? n.lines(life) : n.lines).forEach((l) => look(s, l, n.sky && l.startsWith('<b>'))); }
    if (n.type === 'quiz') assert.ok(G.quizView(s).story.some((k) => k.text.includes('class="key"')), `${life.quiz.topic} 읽은 이야기에 근거가 없어요`);
    if (n.type === 'job') assert.equal(G.jobs(s).length, 3);
    if (n.type === 'choice') {
      const list = G.choices(s);
      assert.ok(list.length >= 2 && list.length <= 5, n.id);
      for (const c of list) for (const o of G.outcomesOf(life, c)) { look(s, c.label); if (c.note) look(s, c.note); look(s, o.text); if (!o.heir) look(s, o.log); if (o.next) assert.ok(ERAS[life.era].nodes[o.next]); }
    }
  }
});

test('갑자기 죽지 않는 때: 방금 몸이 나아졌거나 30대에 시작했을 때', () => {
  const life = { stats: { health: 50 }, startAge: 0 };
  assert.ok(G.deathRisk(life) > 0);
  assert.equal(G.deathRisk({ ...life, cared: true }), 0);
  assert.equal(G.deathRisk({ ...life, startAge: 30 }), 0);
  const s = G.newGame(5);
  G.switchMode(s, 'free');
  for (let i = 0; i < 20; i++) {
    G.beginFree(s, 'joseon0', 'f', 30);
    for (const id of ['drum', 'farmbook', 'last']) assert.ok(!s.life.out.includes(id), id);
  }
});
test('고려 전기: 재산만 많이 모아도 내 물건을 알린 것이 돼요', () => {
  const { done } = ERAS.goryeo1.wishes.name;
  assert.equal(done({ stats: { skill: 2, wealth: 15 } }), 2);
  assert.equal(done({ stats: { skill: 2, wealth: 9 } }), 1);
});

test('자유 모드: 어느 시대든 10·20·30대부터 시작해 끝까지 가고, 스토리는 그대로 남아요', () => {
  const s = G.newGame(3);
  G.beginBirth(s); G.setGender(s, 'f');
  const story = JSON.stringify(s.life);
  G.switchMode(s, 'free');
  let n = 0;
  for (const era of ERA_ORDER) for (const age of [10, 20, 30]) for (let i = 0; i < 6; i++) {
    G.beginFree(s, era, i % 2 ? 'm' : 'f', age);
    playLife(s, { rand: rng(n + 1), born: true, onStep: (g) => { if (g.screen === 'node' && G.node(g).age) assert.ok(G.node(g).age >= age, `${era} ${age} ${G.node(g).id}`); } });
    assert.equal(s.soul.archive.length, Math.min(20, ++n));
    assert.ok(s.soul.archive.at(-1).job);
    G.reincarnate(s);
    assert.equal(s.screen, 'pick');
  }
  G.switchMode(s, 'story');
  assert.equal(JSON.stringify(s.life), story);
});

test('직업은 앞선 선택에 따라 달라져요', () => {
  const lives = (lean) => { const s = G.newGame(1); G.beginBirth(s, 'bronze'); Object.assign(s.life, { gender: 'f', talent: 'write', role: 'common', leanFrom: [{ k: lean, v: 5, text: '-' }] }); s.life.stats.trust = 60; return G.jobs(s)[0].id; };
  assert.equal(new Set(['craft', 'field', 'road', 'care', 'lead', 'guard'].map(lives)).size, 6);
});

test('전생에서 사슴을 나누면 기억이 생기고, 신석기 흉년에 새 선택지가 열려요', () => {
  let opened = null;
  const s = find((x) => x.soul.books[1].link?.used.length && x.soul.books[1].log.some((l) => l.age === 28),
    { plan: { deer: 'share' } },
    { memory: 'share', plan: { famine: 'share' }, onStep: (g) => { if (g.screen === 'node' && g.life.flags && G.node(g).id === 'famine') opened = G.choices(g).map((c) => c.id); } });
  assert.ok(opened.includes('share') && !opened.includes('honest') && !opened.includes('lesson'));
  assert.equal(opened[0], 'share', '기억 카드가 맨 위에 있어요');
  const [first, second] = s.soul.books;
  assert.ok(first.gained.includes('share'));
  assert.equal(second.link.from, first.name);
  assert.match(second.link.scene, new RegExp(first.name));
});

test('기억마다 신석기의 두 장면에서 새 선택지가 열려요', () => {
  for (const memory of Object.keys(MEMORIES)) {
    const nodes = Object.values(ERAS.neo.nodes).filter((n) => n.choices?.some((c) => c.memory === memory)).map((n) => n.id);
    assert.ok(nodes.length >= 2 && nodes.includes('famine'), `${memory}: ${nodes}`);
  }
});

test('소망 판정이 실제로 한 일과 맞아요', () => {
  const near = ERAS.neo.wishes.near.done; const full = ERAS.neo.wishes.full.done;
  assert.equal(near({ flags: { kept: true, joint: 'apart' }, stats: { trust: 100 } }), 1);
  assert.equal(near({ flags: { joint: 'apart' }, stats: { trust: 100 } }), 0);
  assert.equal(near({ flags: { joint: 'join', joined: true }, stats: { trust: 50 } }), 2);
  assert.equal(full({ flags: { visitor: 'refuse' }, stats: { food: 40 } }), 0);
  assert.equal(full({ flags: { visitor: 'refuse', fed: true, stored: true }, stats: { food: 40 } }), 1);
  assert.equal(full({ flags: { fed: true, gave: true }, stats: { food: 0 } }), 2);
});

test('구석기에서 끝내 틀린 문제는 신석기 어린 시절에 다시 만나요', () => {
  const s = G.newGame(9);
  playLife(s, { rand: rng(9), quiz: () => false });
  const missed = [...s.soul.review];
  assert.ok(missed.length >= 2);
  G.reincarnate(s);
  const met = [];
  playLife(s, { rand: rng(10), quiz: (v) => { if (v.kind === 'review' && !v.tried.length) met.push(v.topic.id); return true; } });
  assert.deepEqual(met, missed.slice(0, 2));
  assert.ok(met.every((id) => s.soul.codex[id] === 1));
});

test('시대마다 상태가 높을 때와 낮을 때만 열리는 선택지가 있고, 고르면 뒤에서 돌아와요', () => {
  for (const [id, era] of Object.entries(ERAS)) {
    const s = G.newGame(1); G.beginBirth(s, id);
    const life = { ...s.life, path: Object.keys(era.jobs)[0] };
    const later = (flags) => Object.values(era.nodes).flatMap((n) => [n.text, n.lines].map((x) => (typeof x === 'function' ? [x({ ...life, flags })].flat().join(' ') : ''))).join(' ');
    const opened = Object.values(era.nodes).flatMap((n) => (n.choices ?? []).filter((c) => c.shut).map((c) => [n, c]));
    assert.ok(opened.every(([, c]) => c.shut.includes('다면 고를 수 있었던 일')) && opened.some(([, c]) => /지쳐서|빠져서|덜 쌓여서|모자라서|서툴러서|적어서/.test(c.note)) && opened.some(([, c]) => !/지쳐서|빠져서|덜 쌓여서|모자라서|서툴러서|적어서/.test(c.note)) && opened.length >= 4, id);
    for (const [n, c] of opened) assert.notEqual(later({ [n.id]: c.id, ...G.outcomesOf(life, c)[0].flags }), later({}), `${id} ${n.id}.${c.id} 뒷이야기`);
  }
});

test('직업마다 후반의 큰일에서 그 직업만의 선택지가 하나씩 열리고, 얻는 것과 잃는 것이 함께 있어요', () => {
  for (const [id, era] of Object.entries(ERAS)) {
    const scenes = Object.values(era.nodes).filter((n) => n.choices?.some((c) => c.job));
    assert.equal(scenes.length, 1, id);
    const [n] = scenes;
    assert.ok(era.flow.indexOf(n.id) > era.flow.indexOf('work'), `${id} ${n.id}`);
    assert.deepEqual(n.choices.filter((c) => c.job).map((c) => c.job).sort(), Object.keys(era.jobs).sort(), id);
    const s = G.newGame(1); G.beginBirth(s, id); s.life.idx = era.flow.indexOf(n.id);
    for (const job of Object.keys(era.jobs)) {
      s.life.path = job;
      const mine = G.choices(s).filter((c) => c.job);
      assert.deepEqual(mine.map((c) => c.job), [job], `${id} ${job}`);
      const got = [mine[0].result ?? [mine[0].good, mine[0].bad]].flat().flatMap((o) => Object.values(o.fx));
      assert.ok(got.some((v) => v > 0) && got.some((v) => v < 0), `${id} ${job}`);
    }
  }
});

test('숨긴 잘못은 뒤 장면에서 돌아오고, 이번 생에 그 일을 했을 때만 털어놓을 수 있어요', () => {
  const wrongs = { bronze: ['work.rice', 'mine', 'dry', 'water', 'honest'], gojo: ['siege', 'hide', 'newhome', 'share', 'confess'], three: ['maro', 'pass', 'ally', 'letter', 'sorry'], ns: ['assassin', 'none', 'close', 'last', 'letter'],
    goryeo1: ['work.trade', 'mix', 'wall', 'divide', 'repay'], goryeo2: ['gate', 'lie', 'change', 'home', 'sorry'], goryeo3: ['boatrice', 'no', 'sister', 'land0', 'tell'], joseon0: ['drum', 'busy', 'mid', 'letter', 'sorry'],
    joseon1: ['maksae', 'tell', 'yulgok', 'bandit', 'sorry'], imjin: ['work.trade', 'drop', 'kwang', 'names', 'wrong'], joseon2: ['work.stone', 'paint', 'move0', 'signed', 'bridge'], open: ['work.talk', 'hush', 'school', 'donghak', 'own'],
    empire: ['work.shop', 'sell', 'treaty', 'night', 'truth'], colony: ['sword', 'quiet', null, 'child', 'echo'] };
  const more = [['gojo', ['work.iron', 'sword', 'newhome', 'share', 'hoe']], ['goryeo2', ['work.shell', 'blame', 'change', 'last', 'box']], ['imjin', ['work.fish', 'sell', 'kwang', 'names', 'melt']]];
  for (const [id, [node, bad, back, where, card]] of [...Object.entries(wrongs), ...more]) {
    const s = G.newGame(1); G.beginBirth(s, id); const { nodes, flow } = ERAS[id]; const at = (n) => flow.indexOf(n.split('.')[0]);
    assert.ok(nodes[node].choices.some((c) => c.id === bad), `${id} ${node}`);
    const life = (flags) => ({ ...s.life, memory: null, flags });
    const did = life({ [node]: bad }); const not = life({});
    if (back) {
      assert.ok(at(node) < at(back) && nodes[back].lines(did).length > nodes[back].lines(not).length, `${id} ${back}`);
      assert.ok(Object.values(nodes[back].fx(did)).reduce((a, b) => a + b, 0) < Object.values(nodes[back].fx(not)).reduce((a, b) => a + b, 0), `${id} ${back} 대가`);
    }
    const open = (l) => { s.life = l; l.idx = at(where); return G.choices(s).some((c) => c.id === card); };
    assert.ok(at(node) < at(where) && open(did) && !open(not), `${id} ${where}`);
  }
});

test('결과 표시가 장면 이름과 겹치지 않아요 (겹치면 하지 않은 일도 한 것으로 나와요)', () => {
  for (const [id, era] of Object.entries(ERAS)) {
    const s = G.newGame(1); G.beginBirth(s, id);
    const life = { ...s.life, path: Object.keys(era.jobs)[0] };
    for (const n of Object.values(era.nodes)) for (const c of n.choices ?? []) for (const o of G.outcomesOf(life, c)) {
      for (const f of Object.keys(o.flags ?? {})) assert.ok(!era.nodes[f], `${id} ${n.id}.${c.id} ${f}`);
    }
  }
});

test('선사 시대 이야기에는 따옴표 대사가 없고, 퀴즈마다 근거가 되는 이야기가 있어요', async () => {
  const { readFileSync } = await import('node:fs');
  const read = (id) => readFileSync(new URL(`../src/js/content/${id}.js`, import.meta.url), 'utf8');
  for (const id of ['paleo', 'neo']) assert.ok(!read(id).includes('“'), id);
  for (const id of ERA_ORDER) {
    const found = new Set(clues(read(id)));
    const all = TOPICS.filter((t) => t.era === id).flatMap((t) => [`${t.id}.a`, `${t.id}.b`]);
    assert.deepEqual(all.filter((x) => !found.has(x)), []);
    assert.deepEqual([...found].filter((x) => !all.includes(x)), []);
  }
});

test('이야기 글의 중요한 낱말은 화면마다 한 번 굵게 보이고, 적어 둔 낱말은 모두 그 시대에 나와요', async () => {
  const { readFileSync } = await import('node:fs');
  const key = (w) => `<strong class="key word">${w}</strong>`;
  const clue = '<strong class="key">일을 임오군란</strong>이라고 해요. 임오군란'; // 퀴즈의 근거에 이미 든 낱말
  const { text } = ERAS.open.nodes.soldiers;
  assert.ok(mark(text, KEYWORDS.open).includes(`새 군대인 ${key('별기군')}은`));
  assert.equal(mark('별기군과 신별기군, 별기군', ['별기군']), `${key('별기군')}과 신별기군, 별기군`);
  assert.equal(mark(clue, ['임오군란']), clue);
  for (const id of ERA_ORDER) {
    const source = readFileSync(new URL(`../src/js/content/${id}.js`, import.meta.url), 'utf8');
    assert.deepEqual((KEYWORDS[id] ?? ['없음']).filter((w) => !new RegExp(`(?<![가-힣])${w}`).test(source)), [], id);
  }
});

test('까닭이나 뜻을 묻는 퀴즈의 정답은 굵은 글씨를 그대로 옮긴 말이 아니에요', async () => {
  const { readFileSync } = await import('node:fs');
  const flat = (x) => x.replace(/[^가-힣0-9]/g, '');
  const copied = ERA_ORDER.flatMap((id) => {
    const bold = [...readFileSync(new URL(`../src/js/content/${id}.js`, import.meta.url), 'utf8').matchAll(/\[\[([\w-]+)\.([ab])\|([^\]]*)\]\]/g)];
    return bold.filter(([, t, v, text]) => { const q = TOPICS.find((x) => x.id === t).q['ab'.indexOf(v)]; return /까닭|뜻|바람|주장|어디에 썼/.test(q.ask) && flat(text).includes(flat(q.options[0])); }).map((m) => `${m[1]}.${m[2]}`);
  });
  assert.deepEqual([...new Set(copied)], []);
});

test('기억이 없어도 두 번째 생을 끝까지 살 수 있어요', () => {
  const s = find((x) => x.soul.memories.length === 0 && !x.soul.books.some((b) => b.early), { plan: { deer: 'dry', fever: 'apart', teach: 'chase' } },
    { onStep: (g) => { if (g.screen === 'node' && !g.soul.memories.length && G.node(g).id === 'famine') assert.ok(G.choices(g).every((c) => !c.memory)); } });
  assert.equal(s.soul.books[1].link, null);
});

test('윗마을과 약속하면 이듬해 봄에 약속과 밭일이 겹쳐요', () => {
  let met = false;
  find((x) => x.soul.books[1].link?.used[0]?.grade === 'good', { plan: { deer: 'share' } },
    { memory: 'share', plan: { famine: 'share' }, onStep: (g) => { if (g.screen === 'node' && G.node(g).id === 'promise') { met = true; assert.ok(g.life.flags.pact); } if (g.screen === 'node' && G.node(g).id === 'visitor') assert.ok(!g.life.flags.pact); } });
  assert.ok(met);
});

test('다음 생으로 능력치 보너스가 넘어가지 않아요', () => {
  for (let i = 1; i < 60; i++) {
    const s = G.newGame(i);
    playLife(s, { rand: rng(i), plan: { deer: 'share' } });
    G.reincarnate(s);
    const role = ERAS.neo.roles[s.life.role].fx; // 스토리 순서의 다음 시대
    for (const k in RULES.start) assert.equal(s.life.stats[k], RULES.start[k] + (role[k] ?? 0));
    G.setGender(s, 'f');
    const before = { ...s.life.stats };
    G.setMemory(s, 'share');
    assert.deepEqual(s.life.stats, before);
  }
});

test('퀴즈를 틀리면 손해를 보고, 다른 문제를 맞히면 일부 돌려받아요', () => {
  const asked = [];
  const s = G.newGame(5);
  let lost = 0; let back = 0;
  playLife(s, {
    rand: rng(5), quiz: (v) => { if (!v.tried.length) asked.push(v.topic.id); return v.kind === 'retry' || asked.length > 1; } /* 첫 문제만 끝내 틀려요 */,
    onStep: (g) => { const r = g.life.result; if (g.screen === 'result' && r.quiz) { const sum = Object.values(r.fx).reduce((a, b) => a + b, 0); if (r.right) back += sum; else lost -= sum; } },
  });
  assert.ok(lost > 0 && back > 0);
  const book = s.soul.books[0];
  const missed = book.quizzes.filter((q) => !q.right);
  assert.equal(asked.length, book.quizzes.length + 1);
  assert.ok(missed.length === 1 && missed[0].again && s.soul.codex[missed[0].topic] === 1);
});

test('저장했다가 다시 열어도 똑같이 이어져요', () => {
  const run = (save) => {
    let s = G.newGame(77);
    const rand = rng(3);
    G.beginBirth(s); G.setGender(s, 'm'); G.setWish(s, 'keep');
    for (let i = 0; i < 30 && s.screen !== 'book'; i++) {
      if (save) s = JSON.parse(JSON.stringify(s));
      const n = G.node(s);
      if (s.screen === 'result') G.next(s);
      else if (n.type === 'passage') G.advance(s);
      else if (n.type === 'mini') G.finishMini(s, 2);
      else if (n.type === 'quiz') G.answer(s, 0);
      else if (n.type === 'job') G.setJob(s, G.jobs(s)[1].id);
      else { const l = G.choices(s); G.choose(s, l[Math.floor(rand() * l.length)].id); }
    }
    return JSON.stringify(s);
  };
  assert.equal(run(true), run(false));
});

test('도감을 다 채우면 알아차리고, 처음부터 해도 도감과 생애록은 남아요', () => {
  const codex = Object.fromEntries(TOPICS.filter((t) => t.era === 'paleo').map((t) => [t.id, 1]));
  assert.ok(G.codexDone(codex, 'paleo'));
  assert.ok(!G.codexDone(codex, 'neo'));
  const again = G.restart({ soul: { codex, review: [], archive: [], books: [{ name: '솔' }] } });
  assert.deepEqual(again.soul.codex, codex);
  assert.equal(again.soul.archive[0].name, '솔');
});

test('이름은 직접 쓰고, 비워 두면 시대에 어울리는 이름이 돼요', () => {
  const s = G.newGame(1); G.beginBirth(s, 'joseon2');
  const given = s.life.name;
  G.setName(s, '   '); assert.equal(s.life.name, given);
  G.setName(s, '<img src=x onerror=1>'); assert.ok(!/[<>=]/.test(s.life.name));
  G.setName(s, ' 민준 '); assert.equal(s.life.name, '민준');
  G.setName(s, '가나다라마바사아자차'); assert.equal(s.life.name, '가나다라마바사아');
});

test('틀린 문제는 다른 일을 겪은 뒤에 다시 만나고, 퀴즈가 잇달아 나오지 않아요', () => {
  const total = {};
  for (const era of ERA_ORDER) for (let i = 1; i < 30; i++) {
    const s = G.newGame(i); let run = 0; let again = 0;
    playLife(s, { rand: rng(i * 31), era, quiz: (v) => s.life.quizzes.length > 1 || (s.life.quizzes.length === 1 && v.tried.length === 0), onStep: (g) => {
      if (g.screen !== 'node') return;
      const n = G.node(g);
      if (g.life.quiz?.tried && n.type === 'quiz') return; // 같은 문제를 바로 다시 푸는 것
      run = n.type === 'quiz' && !n.review && !n.retryAll ? run + 1 : 0;
      again += !!n.recall;
      assert.ok(run <= 1, `${era} 퀴즈가 ${run}번 잇달아 나와요`);
    } });
    total[era] = (total[era] ?? 0) + again;
  }
  for (const era of ERA_ORDER) assert.ok(total[era] >= 5, `${era} 다시 만난 문제 ${total[era]}`); // 첫 문제만 끝내 틀린 서른 생쯤에
});

test('슬기를 쓰면 안된 일을 되돌려 다시 하고, 적어도 반쯤은 돼요', () => {
  let tried = 0;
  for (let i = 1; i < 80 && tried < 10; i++) {
    const s = G.newGame(i); G.beginBirth(s, 'paleo'); G.setGender(s, 'f'); G.setWish(s, 'keep'); s.life.idx = ERAS.paleo.flow.indexOf('move');
    s.life.wit = 1;
    const before = JSON.stringify(s.life.stats);
    G.choose(s, 'cave');
    if (s.life.result.grade !== 'bad') { assert.equal(s.life.redo, null); continue; }
    tried += 1;
    G.redo(s);
    assert.equal(JSON.stringify(s.life.stats) === before, false);
    assert.ok(['good', 'mid'].includes(s.life.result.grade));
    assert.equal(s.life.wit, 0); assert.equal(s.life.redo, null); assert.equal(s.life.decisions, 1); assert.equal(s.life.log.length, 1);
  }
  assert.equal(tried, 10);
});

test('탁월하게 뗀 뗀석기는 사냥에서 도움이 돼요', () => {
  const at = (great) => { const s = G.newGame(1); G.beginBirth(s, 'paleo'); s.life.wish = 'keep'; const go = (id) => { s.life.idx = ERAS.paleo.flow.indexOf(id); }; go('knap'); G.finishMini(s, 3, great); go('hunt'); const { food } = s.life.stats; G.finishMini(s, 3); return { food: s.life.stats.food - food, p: G.odds(s.life, ERAS.paleo.nodes.deer.choices.find((c) => c.id === 'dry').check).p }; };
  assert.equal(at(1).food, at(0).food + 1);
  assert.equal(at(3).food, at(0).food + 2);
  assert.ok(at(3).p > at(1).p && at(1).p > at(0).p);
});

test('연도는 나이에 맞춰 흐르고, 글에 나온 해와 어긋나지 않아요', () => {
  const life = (era) => { const s = G.newGame(1); G.beginBirth(s, era); return s; };
  assert.equal(G.yearText(life('paleo')), '약 2만 년 전');
  for (const id of ERA_ORDER) {
    const era = ERAS[id]; const s = life(id);
    if (era.zero === undefined) continue;
    era.flow.forEach((x, i) => {
      const n = era.nodes[x];
      if (!n || n.sky || !['choice', 'mini', 'quiz', 'passage'].includes(n.type)) return; // 하늘에서는 먼 뒷날도 봐요
      s.life.idx = i;
      const [from, to = from] = G.yearText(s).match(/\d+/g).map(Number);
      const text = [n.title, G.say(s, n.text), ...(n.type === 'passage' ? [typeof n.lines === 'function' ? n.lines(s.life) : n.lines].flat() : [])].join(' ');
      const said = [...text.matchAll(/(\d{3,4})년/g)].map((m) => Number(m[1]));
      if (said.length) assert.ok(said.some((y) => y >= Math.min(from, to) && y <= Math.max(from, to)) || Math.max(...said) < from /* 지난 일 이야기 */, `${id}.${x} ${G.yearText(s)} / ${said}`);
    });
  }
});

test('퀴즈를 틀리면 손해를 보고, 고른 보기를 지운 채 다시 풀며, 세 번 틀리면 답을 봐요', () => {
  const s = G.newGame(4); G.beginBirth(s, 'joseon2'); G.setGender(s, 'm'); G.setWish(s, 'name' in ERAS.joseon2.wishes ? 'name' : Object.keys(ERAS.joseon2.wishes)[0]);
  s.life.stats.wealth = 5;
  s.life.known = TOPICS.map((t) => ({ ids: [`${t.id}.a`, `${t.id}.b`], text: `[[${t.id}|근거]]예요.` })); // 앞 이야기를 다 읽은 것으로 해요
  s.life.out = []; s.life.idx = ERAS.joseon2.flow.indexOf('q1') - 1; G.advance(s);
  const { topic } = s.life.quiz;
  G.answer(s, 2);
  assert.equal(s.life.stats.wealth, 4); assert.equal(s.soul.codex[topic], 0); assert.equal(s.life.wit, 0);
  G.next(s);
  assert.deepEqual(G.quizView(s).tried, [2]);
  assert.equal(s.life.quiz.topic, topic);
  const again = JSON.parse(JSON.stringify(s));
  G.answer(s, 0);
  assert.equal(s.life.stats.wealth, 4); assert.equal(s.soul.codex[topic], 1); assert.equal(s.life.pending.length, 0); assert.equal(s.life.wit, 0);
  G.answer(again, 1); assert.ok(again.life.result.more); // 두 번 틀려도 아직 풀 수 있어요
  G.next(again); assert.deepEqual(G.quizView(again).tried, [2, 1]);
  G.answer(again, 3); // 세 번 틀리면 답을 보고, 나중에 다른 모양으로 다시 만나요
  assert.ok(!again.life.result.more); assert.equal(again.life.stats.wealth, 2); assert.deepEqual(again.life.pending, [topic]);
  G.next(again); assert.notEqual(G.node(again).id, 'q1');
});

test('힌트에 정답이 그대로 나오지 않아요', () => {
  const s = G.newGame(1); G.beginBirth(s, 'paleo');
  for (const t of TOPICS) for (const variant of [0, 1]) { s.life.quiz = { topic: t.id, variant, kind: 'new', order: [0, 1, 2, 3] }; const v = G.quizView(s); assert.ok(v.hint && !v.hint.includes(t.q[variant].options[0]), t.id); }
});

test('미니게임 두 개가 바로 이어지지 않아요', () => {
  for (const e of Object.values(ERAS)) e.flow.forEach((id, i) => assert.ok(!(i && e.nodes[id]?.game && e.nodes[e.flow[i - 1]]?.game), `${e.name} ${id}`));
});

test('옛 기록: 도감에 있는 주제이고, 책 이름과 원문과 출처가 있어요', () => {
  for (const r of RECORDS) assert.ok(topic(r.at) && r.book && r.easy && r.raw && r.url.startsWith('https://'), r.at);
});

test('유물 사진: 파일과 출처가 있고, 나오는 자리가 실제로 있어요', () => {
  const record = readFileSync(new URL('../docs/photos.md', import.meta.url), 'utf8');
  assert.equal(new Set(PHOTOS.map((p) => p.file)).size, PHOTOS.length);
  for (const p of PHOTOS) {
    assert.ok(existsSync(new URL(`../src/assets/photo/${p.file}`, import.meta.url)), p.file);
    assert.ok(p.caption && p.alt && p.by && p.license && p.licenseUrl && p.source, p.file);
    assert.ok(record.includes(p.file) && record.includes(p.source), `${p.file} 기록`);
    for (const at of p.at) { if (at.startsWith('life:')) { assert.ok(ERAS[at.slice(5)], at); continue; } const [era, id] = at.split('.'); assert.ok(id ? ERAS[era].nodes[id]?.fact : topic(at), at); }
  }
});

test('돌아보기: 한 생에 한 번에서 네 번, 힘쓰기로 한 일은 바로 그리고 해가 지난 뒤에 한 번 더 늘어요', () => {
  let again = 0;
  for (const era of ERA_ORDER) for (let n = 1; n <= 20; n++) {
    const s = G.newGame(n * 31);
    let looks = 0; let chosen = null;
    playLife(s, { rand: rng(n), era, focus: (l) => (chosen = l[n % l.length].k), onStep: (g) => {
      if (g.life.result?.focus) { assert.equal(g.life.result.focus, chosen); again++; }
      if (g.screen === 'look') {
        looks++;
        for (const x of G.lookBack(g)) if (x.old !== x.now) assert.ok(x.why, `${era} ${x.k} 까닭이 없어요`);
        const copy = JSON.parse(JSON.stringify(g));
        G.setFocus(copy, 'trust');
        assert.ok(copy.life.stats.trust >= g.life.stats.trust && ['node', 'wish'].includes(copy.screen));
      }
    } });
    assert.ok(looks >= 1 && looks <= 4, `${era} ${looks}`);
  }
  assert.ok(again > 100);
});

test('돌아보기 전에 저장한 생도 이어서 할 수 있어요', () => {
  const s = G.newGame(3);
  let stripped = false;
  playLife(s, { rand: rng(3), era: 'three', onStep: (g) => { if (!stripped && g.life.idx === 3) { delete g.life.look; delete g.life.trace; delete g.life.focus; stripped = true; } } });
  assert.ok(stripped && s.screen === 'book');
});

test('상태가 새로 낮아지면 그 자리에서 알려요', () => {
  const s = G.newGame(5);
  playLife(s, { rand: rng(5), era: 'paleo', onStep: (g) => {
    if (g.screen !== 'result') return;
    const { life } = JSON.parse(JSON.stringify(g));
    const t = { ...g, life: { ...life, stats: { ...life.stats, trust: 28 }, result: { fx: { trust: -5 } } } };
    assert.deepEqual(G.warnings(t).map((w) => w.k), ['trust']);
    t.life.result.fx.trust = -1; // 전부터 낮았으면 되풀이하지 않아요
    assert.deepEqual(G.warnings(t), []);
  } });
});

test('일찍 죽어도 생애록에서 뒷날의 역사 이야기를 읽을 수 있어요', () => {
  const seen = new Set();
  for (const era of ERA_ORDER) for (let n = 1; n <= 40; n++) {
    const s = playLife(G.newGame(n * 17), { rand: rng(n), era });
    const b = s.soul.books.at(-1);
    if (!b.early) { assert.deepEqual(b.missed, []); continue; }
    if (b.missed.length) seen.add(era);
    for (const x of b.missed) assert.ok(x.when && !/undefined|\[\[|\{이름/.test(x.when + x.text), `${era} ${x.text}`);
  }
  assert.ok(seen.size >= 12, [...seen].join());
});

test('내려다보기: 어느 시대든 생이 끝나면 내가 남긴 것과 뒷날을 보고, 고른 일에 따라 달라져요', () => {
  for (const era of ERA_ORDER) {
    const shown = new Set();
    for (let n = 1; n <= 40; n++) {
      const s = playLife(G.newGame(n * 13), { rand: rng(n), era });
      const b = s.soul.books.at(-1);
      assert.ok(b.after.every((x) => !/undefined|\[\[|\{/.test(x)), era);
      shown.add(b.after.slice(0, 3).join());
    }
    assert.ok(shown.size >= 10, `${era} ${shown.size}`);
  }
});

test('살림을 이으면 재산은 그대로, 믿음은 반만 이어지고, 생애록에는 앞사람의 상태와 목표가 남아요', () => {
  for (const era of ERA_ORDER.filter((id) => ERAS[id].flow.includes('heir'))) for (const who of ['daughter', 'son', 'niece', 'raised']) {
    let before = null; let stage = null;
    const s = playLife(G.newGame(7), { rand: rng(7), era, plan: { heir: who }, onStep: (g) => {
      if (g.screen === 'node' && G.node(g).id === 'heir') { before = { ...g.life.stats }; stage = G.goal(g).stage; }
      if (g.screen === 'result' && G.node(g).id === 'heir') {
        assert.equal(g.life.stats.wealth, before.wealth); assert.equal(g.life.stats.trust, Math.round((before.trust + 50) / 2));
        assert.notEqual(g.life.heir.name, g.life.name);
      }
    } });
    const b = s.soul.books[0];
    assert.deepEqual(b.stats, before); assert.equal(b.wish.stage, stage); assert.ok(b.heir.log.length >= 2 && b.heir.log.length <= 3); // 선택과 미니게임
    assert.ok(s.life.asks >= RULES.quiz.asks || b.quizzes.some((q) => ERAS[era].nodes.q9.topics.includes(q.topic)), `${era} 다음 세대의 퀴즈`);
  }
});

test('내려다보기의 조건은 그 시대에 실제로 있는 장면과 선택지예요', () => {
  for (const id of ERA_ORDER) for (const n of Object.values(ERAS[id].nodes).filter((x) => x.sky)) {
    for (const [when] of n.left) for (const w of when.split('|').filter((x) => x.includes('='))) {
      const [scene, choice] = w.split('=');
      assert.ok(ERAS[id].nodes[scene]?.choices?.some((c) => c.id === choice), `${id}: ${w}`);
    }
  }
});

test('퀴즈를 틀린 화면에서 저장한 뒤 이야기가 바뀌어 자리가 밀려도 이어져요', () => {
  const s = G.newGame(3);
  let done = false;
  playLife(s, { rand: rng(3), era: 'three', quiz: () => false, onStep: (g) => {
    if (done || g.screen !== 'result' || !g.life.result.more) return;
    const t = JSON.parse(JSON.stringify(g));
    t.life.detour = null; t.life.idx = ERAS.three.flow.indexOf('teen'); // 퀴즈가 있던 자리에 이제 이야기 장면이 있어요
    G.next(t);
    assert.ok(t.screen !== 'node' || G.node(t).type !== 'passage' || t.life.result);
    assert.ok(t.screen === 'look' || t.life.idx > ERAS.three.flow.indexOf('teen'));
    done = true;
  } });
  assert.ok(done);
});

test('나이는 뒤로 가지 않아요', () => {
  for (const era of ERA_ORDER) for (let n = 1; n <= 10; n++) {
    let age = 0; let heir = false;
    playLife(G.newGame(n * 13), { rand: rng(n), era, onStep: (g) => {
      if (g.screen !== 'node') return;
      const x = G.node(g); const now = Number(x.age ?? G.say(g, x.ages).match(/\d+/)?.[0] ?? NaN);
      if (!!g.life.heir !== heir) { heir = !!g.life.heir; age = 0; }
      if (now) { assert.ok(now >= age, `${era} ${x.id} ${age} → ${now}`); age = now; }
    } });
  }
});

// ── 새 기억과 생애록 ──
const results = (c) => [c.result, c.good, c.mid, c.bad].filter((x) => x && typeof x !== 'function');
test('기억이 없어도 시대마다 새 기억을 얻어요. 고려부터는 병이 나기 전에도 얻어요', () => {
  for (const [id, era] of Object.entries(ERAS)) {
    const given = (n) => (n.choices ?? []).filter((c) => !c.memory).flatMap(results).filter((o) => o.memory);
    const before = era.flow.slice(0, era.flow.indexOf('fate')).filter((x) => era.nodes[x]).flatMap((x) => given(era.nodes[x]));
    const kinds = new Set(Object.values(era.nodes).flatMap(given).map((o) => o.memory));
    assert.ok(kinds.size, id);
    if (ERA_ORDER.indexOf(id) >= ERA_ORDER.indexOf('goryeo1')) assert.ok(before.length && kinds.size >= 3, `${id} ${[...kinds]}`);
    for (const o of Object.values(era.nodes).flatMap(given)) { assert.ok(MEMORIES[o.memory]); if (id !== 'paleo' && id !== 'neo') assert.ok(o.memoryScene, o.log); }
  }
});

test('생애록의 남은 사람은 내가 하지 않은 일을 말하지 않아요', () => {
  const says = (era, flags) => { const l = { flags, stats: { ...RULES.start }, early: false }; return ERAS[era].voice(l); };
  const never = [ // [시대, 그 표시가 켜지는 선택, 나오면 안 되는 말]
    ['joseon2', { 'work.pot': 'sign', nameKept: true, proud: true }, '화성'],
    ['joseon2', { 'work.inn': 'poor', shared: true }, '흉년'],
    ['empire', { water: 'carry', gave: true }, '아끼던 것'],
    ['empire', { school: 'window', taught: true }, '야학'],
    ['joseon0', { letter: 'mine', wrote: true }, '내 이름을 써 준'],
    ['joseon0', { farmbook: 'kid', taught: true }, '기역'],
    ['joseon0', { 'work.build': 'why', helped: true }, '북 치러'],
    ['joseon1', { maksae: 'plead', saved: true, friend: true }, '주먹밥'],
    ['joseon1', { 'work.exam': 'tell', opened: true }, '담장 안에서'],
    ['goryeo1', { flee: 'sled', refuge: true }, '업었지'],
    ['goryeo2', { fair: 'in', kept: true, proud: true }, '숨겨 준'],
    ['goryeo2', { 'work.inlay': 'mark', proud: true }, '고향을 물으면'],
    ['goryeo3', { cough: 'care', across: true }, '자루에 쌀'],
    ['goryeo3', { last3: 'kids', taught: true }, '다시 새기면'],
    ['imjin', { 'work.fish': 'find', keptNames: true }, '적은 책'],
    ['imjin', { 'work.inn': 'one', welcomed: true }, '국부터'],
    ['open', { donghak: 'letters', paper: true }, '태웠을'],
    ['colony', { words: 'school', taught: true }, '첫 글자'],
    ['colony', { 'work.sing': 'sing', cheer: true }, '따라 했어요'],
    ['ns', { assassin: 'care', freed: true }, '쇠사슬'],
    ['ns', { last: 'name', taught: true }, '별을 보고'],
    ['neo', { 'work.heal': 'guest', gave: true }, '씨앗'],
    ['bronze', { 'work.rice': 'weak', shared: true }, '곡식을 들고'],
    ['gojo', { envoy: 'truth', saved: true }, '손을 놓지'],
    ['three', { rank: 'all', tookIn: true, spoke: true }, '이름을 불러 준'],
  ];
  for (const [era, flags, word] of never) assert.ok(!says(era, flags).includes(word), `${era} ${word}: ${says(era, flags)}`);
  assert.ok(says('joseon2', { signed: 'name', nameKept: true }).includes('화성'));
  assert.ok(says('joseon2', { 'work.pot': 'sign', nameKept: true, proud: true }).includes('항아리'));
});

test('켜지 않은 야학을 켰다고 하지 않아요', () => {
  const life = (extra) => ({ name: '봄', decisions: 1, flags: { novel: 'sim' }, stats: { ...RULES.start }, ...extra });
  assert.ok(!/줄을 감/.test(ERAS.joseon2.nodes.last.choices.find((c) => c.id === 'true').label));
  assert.ok(!ERAS.empire.nodes.above.lines(life({ flags: { school: 'window', taught: true } })).join().includes('야학의 불빛'));
});

test('한 줄 쓰기가 있던 때 저장한 생도 하던 장면에서 이어져요', () => {
  const kept = { neo: 'evening', imjin: 'beam', colony: 'news' }; // 역사 이야기가 있어 글 장면으로 남긴 곳
  const was = { paleo: 'q2', bronze: 'work', gojo: 'work', three: 'tower', ns: 'where', goryeo1: 'lotus', goryeo2: 'work', goryeo3: 'boatrice', joseon0: 'work', joseon1: 'work', open: 'q2', empire: 'type' }; // 첫 쓰기 바로 뒤의 장면
  for (const id of ERA_ORDER) {
    const { flow } = ERAS[id]; const old = [...flow];
    old.splice(old.indexOf('death'), 0, 'write2');
    if (was[id]) old.splice(old.indexOf(was[id]), 0, 'write1');
    old.forEach((scene, idx) => {
      const s = G.newGame(1); G.beginBirth(s, id); G.setGender(s, 'm');
      Object.assign(s, { screen: 'node' }); Object.assign(s.life, { idx, writes: [], wish: Object.keys(ERAS[id].wishes)[0], path: Object.keys(ERAS[id].jobs)[0], out: [] });
      G.dropWriting(s);
      assert.ok(!s.life.writes);
      if (!scene.startsWith('write')) assert.equal(flow[s.life.idx], scene, `${id} ${scene}`);
      else if (s.screen === 'node') { assert.ok(G.node(s), `${id} ${scene}`); if (scene === 'write2') assert.equal(flow[s.life.idx], 'death'); }
    });
    assert.ok(!kept[id] || flow.includes(kept[id]));
  }
});

test('미니게임에서 해낸 일도 목표에 기록돼요', () => {
  const s = G.newGame(1); G.beginBirth(s, 'open'); s.life.wish = Object.keys(ERAS.open.wishes)[0];
  s.life.idx = ERAS.open.flow.indexOf('wire'); G.finishMini(s, 3);
  assert.equal(s.life.flags.sentWire, true);
});

test('내줄 식량이 없으면 재산으로 채우고, 그것도 없으면 몸으로 메워요', () => {
  const c = { result: { fx: { food: -3, trust: 5 } } };
  const life = { stats: { ...RULES.start, food: 1, wealth: 1 } };
  const [o] = G.outcomesOf(life, c);
  assert.deepEqual(o.fx, { food: -1, trust: 5, wealth: -1, health: -RULES.short }); assert.equal(o.short, true);
  assert.deepEqual(G.outcomesOf({ stats: { ...life.stats, food: 3 } }, c)[0].fx, { food: -3, trust: 5 });
});

test('돌다리를 놓은 사람에게만 다리 이야기가 지어낸 것이라고 알려요', () => {
  const s = G.newGame(1); G.beginBirth(s, 'joseon2'); const { why } = ERAS.joseon2.nodes.signed;
  assert.match(G.say(s, why), /나와 돌쇠 이야기는 지어낸 것/);
  s.life.flags['work.stone'] = 'paint'; assert.match(G.say(s, why), /나와 돌쇠, 다리 이야기는 지어낸 것/);
});

test('자유 모드에서는 시작하기 전에 끝난 목표와 쓸 곳 없는 기억을 고르지 않아요', () => {
  for (const [id, era] of Object.entries(ERAS)) for (const age of [10, 20, 30]) for (let seed = 1; seed <= 10; seed++) {
    const s = G.newGame(seed); s.soul.memories = Object.keys(MEMORIES).map((m) => ({ id: m }));
    G.switchMode(s, 'free'); G.beginFree(s, id, 'f', age);
    for (const m of G.useful(s)) assert.ok(G.opens(id, m.id, age).length);
    const list = G.wishesOf(s); assert.ok(list.length >= 2, era.name);
    G.setWish(s, list[seed % list.length][0]); assert.notEqual(G.goal(s).stage, 2, `${era.name} ${age}`);
  }
});

test('아무리 틀려도 한 생에서 퀴즈를 푸는 횟수는 일곱 번을 넘지 않고, 못 푼 문제는 다음 생으로 넘어가요', () => {
  for (let i = 1; i <= 8; i++) {
    const s = G.newGame(i); const r = rng(i);
    for (const era of ERA_ORDER) {
      let asks = 0; playLife(s, { rand: r, era, quiz: () => { asks++; return i % 2 ? false : r() < 0.4; } });
      assert.ok(asks <= RULES.quiz.asks - 1 + RULES.quiz.tries, `${era} ${asks}`); assert.equal(s.life.pending.length, s.life.early ? s.life.pending.length : 0);
    }
  }
});

test('이번 생의 잘못을 털어놓는 카드는 그 잘못을 한 사람에게만 나와요', () => {
  let n = 0;
  for (const era of Object.values(ERAS)) for (const x of Object.values(era.nodes)) for (const card of (x.choices ?? []).filter((c) => c.own)) {
    n++;
    const twin = x.choices.find((c) => c.id === card.id && c.memory);
    assert.equal(card.when({ flags: {}, memory: 'broken' }), false, card.label);
    if (twin) { assert.equal(twin.when({ flags: {} }), true); if (!['tell', 'truth'].includes(card.id)) assert.notEqual(twin.label, card.label); }
  }
  assert.ok(n >= 15, `${n}`);
});

test('자유 모드에서 건너뛴 날에는 숨긴 잘못을 하지 않은 것으로 해요', () => {
  for (const id of ERA_ORDER) for (let seed = 1; seed <= 40; seed++) {
    const s = G.newGame(seed); G.switchMode(s, 'free'); G.beginFree(s, id, seed % 2 ? 'f' : 'm', 30);
    G.setWish(s, G.wishesOf(s)[0][0]);
    for (const [k, v] of Object.entries(s.life.flags)) assert.ok(!WRONGS.has(`${k}=${v}`), `${id} ${k}=${v}`);
    assert.ok(!s.soul.memories.some((m) => m.id === 'broken'), id);
  }
});

test('전생 기억 카드는 힘든 점만큼 잃는 것이 있어요', () => {
  for (const [id, era] of Object.entries(ERAS)) for (const x of Object.values(era.nodes)) for (const c of (x.choices ?? []).filter((c) => c.memory)) {
    const all = c.result ? [c.result] : [c.good, c.mid, c.bad];
    for (const o of all.map((o) => (typeof o === 'function' ? o({ flags: {}, stats: RULES.start, path: Object.keys(era.jobs)[0] }) : o))) {
      const fx = typeof o.fx === 'function' ? o.fx({ flags: {}, stats: RULES.start }) : o.fx;
      assert.ok(Object.values(fx).some((v) => v < 0), `${id} ${c.label}`);
    }
  }
});

test('다리의 금을 숨긴 뒤 털어놓아도 바로 알린 것보다 이롭지 않고, 숨기고 입을 다물면 이름 남기기를 이루지 못해요', () => {
  const run = (work, signed, memory = null) => {
    const s = G.newGame(1); G.beginBirth(s, 'joseon2'); s.life.gender = 'm'; s.life.wish = 'name'; s.life.path = 'stone'; s.life.memory = memory; s.life.stats.trust = 50; s.life.stats.morale = 50; s.life.stats.wealth = 10; s.life.flags.picture = true;
    const { flow } = ERAS.joseon2; const go = (id) => { s.life.idx = flow.indexOf(id); s.screen = 'node'; };
    const { trust, morale, wealth } = s.life.stats;
    go('work'); G.choose(s, work);
    const paid = lazyFx(ERAS.joseon2.nodes.move0.fx, s.life); for (const k in paid) s.life.stats[k] += paid[k];
    go('signed'); assert.ok(G.choices(s).length <= 5); G.choose(s, signed);
    return { trust: s.life.stats.trust - trust, morale: s.life.stats.morale - morale, wealth: s.life.stats.wealth - wealth, goal: G.goal(s).stage };
  };
  const lazyFx = (f, l) => f(l);
  const tell = run('tell', 'name'); const late = run('paint', 'bridge');
  for (const k of ['trust', 'morale', 'wealth']) assert.ok(late[k] <= tell[k], `${k} ${late[k]} ${tell[k]}`);
  assert.equal(late.goal, 2); assert.equal(tell.goal, 2);
  assert.ok(run('paint', 'name').goal < 2);
  assert.equal(run('paint', 'bridge', 'broken').goal, 2); // 전생의 기억을 지녔어도 이번 생의 잘못을 털어놓을 수 있어요
});

test('수업용 짧은 길은 모두 석수의 다리에서 시작해 화성 장면 뒤에 멈춰요', () => {
  for (let seed = 1; seed <= 20; seed++) for (const [work, signed] of [['change', 'name'], ['tell', 'sum'], ['paint', 'bridge'], ['paint', 'name']]) {
    const s = G.newGame(seed); G.beginTry(s); const seen = [];
    for (let i = 0; s.screen !== 'tried'; i++) {
      assert.ok(i < 12 && ['node', 'result'].includes(s.screen), s.screen);
      if (s.screen === 'result') { G.next(s); continue; }
      const n = G.node(s); seen.push(n.title);
      if (n.type === 'passage') assert.match(n.lines(s.life).join(' '), work === 'paint' ? /무너졌어요/ : /그대로였어요/); // 무엇을 골라도 뒤에 돌아와요
      if (n.type === 'choice') G.choose(s, n.scene === 'wall' && n.age === 23 ? work : signed); else G.advance(s);
    }
    assert.deepEqual(seen, ['다리 밑의 금', '고을이 통째로 이사하는 날', '돌에 새기는 이름']);
    assert.equal(s.life.path, 'stone'); assert.equal(s.life.log.length, 2);
  }
});

test('목표를 일찍 이루면 새 목표를 하나 더 정하고, 처음 이룬 목표는 생애록에 남아요', () => {
  let seen = 0;
  for (let seed = 1; seed <= 60; seed++) {
    const s = G.newGame(seed); let first = null; let asked = 0;
    playLife(s, { rand: rng(seed), era: ERA_ORDER[seed % ERA_ORDER.length], onStep: (g) => {
      if (g.screen !== 'wish') return;
      asked++; first = g.life.wish;
      assert.equal(G.goal(g).stage, 2);
      const list = G.wishesOf(g);
      assert.ok(list.length > 0 && list.every(([id, w]) => id !== first && w.done(g.life) < 2));
    } });
    const b = s.soul.books[0];
    assert.ok(asked <= 1);
    assert.equal(b.first?.name ?? null, first && ERAS[b.era].wishes[first].name);
    if (first) { seen++; assert.ok(b.first.text && b.wish.name !== b.first.name); }
  }
  assert.ok(seen > 5, `${seen}`);
});

test('목표 설명에는 이루어지는 데 필요한 상태의 수가 그대로 적혀 있어요', () => {
  for (const [id, era] of Object.entries(ERAS)) for (const w of Object.values(era.wishes)) {
    const need = {};
    for (const [, k, v] of w.done.toString().matchAll(/stats\.(\w+) >= (\d+)/g)) need[k] = Math.max(need[k] ?? 0, Number(v));
    for (const [k, v] of Object.entries(need)) assert.match(w.desc, new RegExp(`(?<!\\d)${v}(?!\\d)`), `${id} ${w.name} ${k}`);
    assert.match(w.desc, /이루어집니다\./);
  }
});

test('삼국 시대부터는 성별과 신분에 맞는 이름을 뽑고, 이야기 속 이웃과 이름이 겹치지 않아요', () => {
  for (const id of ERA_ORDER.slice(ERA_ORDER.indexOf('three'))) {
    const { names } = ERAS[id];
    const story = readFileSync(`src/js/content/${id}.js`, 'utf8').split('\n').filter((l) => !l.startsWith('  names:')).join('\n');
    const people = [...new Set([...story.matchAll(/return '([가-힣]{2,4}): “/g)].map((m) => m[1]))];
    for (const x of [names.m, names.f, names.high.m, names.high.f].flat()) assert.ok(!people.includes(x), `${id} ${x}`);
    for (const gender of ['f', 'm']) for (let i = 1; i < 30; i++) {
      const s = G.newGame(i); G.beginBirth(s, id); G.setGender(s, gender);
      const { name, role } = s.life;
      assert.ok((ERAS[id].roles[role].rank === 2 ? names.high : names)[gender].includes(name), `${id} ${gender} ${name}`);
    }
    const s = G.newGame(1); G.beginBirth(s, id); G.setName(s, '민준'); G.setGender(s, 'm'); assert.equal(s.life.name, '민준');
  }
});

test('이야기는 내가 실제로 고른 일하고만 이어져요', () => {
  const text = (era, id, flags) => { const s = G.newGame(1); G.beginBirth(s, era); Object.assign(s.life.flags, flags); return [ERAS[era].nodes[id].text].flat().map((t) => (typeof t === 'function' ? t(s.life) : t)).join(' '); };
  const hide = text('colony', 'dawn', { manse: 'hide', kept: true });
  assert.ok(hide.includes('숨겼어요') && !hide.includes('나무 뒤'));
  assert.ok(text('colony', 'dawn', { manse: 'watch' }).includes('나무 뒤'));
  assert.ok(!text('joseon1', 'bandit', { maksae: 'plead', saved: true }).includes('주먹밥'));
  assert.ok(text('joseon1', 'bandit', { maksae: 'food', saved: true }).includes('주먹밥'));
  const flagsOf = (era, id, pickId) => [ERAS[era].nodes[id].choices.find((c) => c.id === pickId).result].map((x) => x.flags ?? {});
  assert.ok(flagsOf('goryeo2', 'gate', 'lie').every((f) => f.proud === false));
  assert.ok(flagsOf('empire', 'leave', 'send').every((f) => !f.hid));
});

test('이어지는 생에서는 앞에 쓴 이름이 다시 나오지 않아요', () => {
  const { m } = ERAS.goryeo2.names;
  for (let i = 1; i < 30; i++) {
    const s = G.newGame(i); s.soul.books.push({ name: m[0] }); G.beginBirth(s, 'goryeo2');
    assert.notEqual(s.life.given.m, m[0]);
  }
});

test('결과 화면에는 고르기 전에 읽은 글이 그대로 남아요', () => {
  const rand = rng(3); const s = G.newGame(3); let seen = 0;
  G.beginBirth(s); G.setGender(s, 'f'); G.setWish(s, G.wishesOf(s)[0][0]);
  for (let i = 0; i < 300 && s.screen !== 'book'; i++) {
    const n = s.screen === 'look' ? null : G.node(s);
    if (s.screen === 'result') G.next(s);
    else if (!n) G.setFocus(s, G.lookBack(s).find((x) => x.plus).k);
    else if (n.type === 'passage') G.advance(s);
    else if (n.type === 'quiz') G.answer(s, 0);
    else {
      const read = { title: G.say(s, n.title), text: G.say(s, n.text) };
      if (n.type === 'mini') G.finishMini(s, 2);
      else if (n.type === 'job') G.setJob(s, G.jobs(s)[0].id);
      else { const list = G.choices(s); G.choose(s, list[Math.floor(rand() * list.length)].id); }
      assert.equal(s.life.result.scene.title, read.title); assert.equal(s.life.result.scene.text, read.text); seen++;
    }
  }
  assert.ok(seen > 8);
});

test('장면 그림: 결과, 장면, 장소, 시대 순서로 찾고 다른 결과의 그림은 쓰지 않아요', () => {
  const at = { era: 'joseon2', scene: 'wall', node: 'crane', choice: 'jeong', grade: 'bad' };
  const all = ['joseon2/default', 'joseon2/locations/wall', 'joseon2/scenes/crane', 'joseon2/results/crane.jeong', 'joseon2/results/crane.jeong.bad'];
  for (let i = 1; i <= all.length; i++) assert.equal(imageOf(at, all.slice(0, i)), all[i - 1]);
  assert.equal(imageOf(at, ['joseon2/results/crane.jeong.good', 'joseon2/results/crane.other', 'joseon1/default', 'neo/locations/wall']), undefined);
  assert.equal(imageOf({ ...at, choice: undefined }, ['joseon2/results/crane.jeong']), undefined);
});

test('캐릭터 그림: 나이와 성별에 맞는 것만, 시대에 맞는 것부터 골라요', () => {
  assert.deepEqual([0, 6, 7, 12, 13, 19, 20, 49, 50, 80].map(ageName), ['baby', 'baby', 'child', 'child', 'youth', 'youth', 'adult', 'adult', 'old', 'old']);
  assert.equal(faceOf('neo', 'f', 30, ['characters/f.adult', 'characters/neo.f.adult']), 'characters/neo.f.adult');
  assert.equal(faceOf('neo', 'f', 30, ['characters/m.adult', 'characters/f.old', 'characters/bronze.f.adult']), undefined);
});

test('그림 이름: 넣어 둔 그림은 모두 게임에 나오는 이름이고, 틀린 이름은 찾아내요', async () => {
  assert.deepEqual((await imageList('src/assets/images')).problems, []);
  const good = goodNames();
  assert.ok(good.has('joseon2/scenes/crane') && good.has('common/title'));
  assert.ok(!good.has('joseon2/scenes/carne') && !good.has('joseon/default'));
});
