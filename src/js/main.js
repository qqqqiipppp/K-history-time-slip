// 화면을 그리는 곳이에요. 규칙은 engine.js, 이야기는 content/, 그림과 색은 skin.js와 skin.css에 있어요.
import * as G from './engine.js';
import { ERAS, ERA_ORDER, TALENTS, MEMORIES } from './content/index.js';
import { TOPICS } from './content/quizzes.js';
import { GAMES } from './minigames.js';
import { art } from './skin.js';
import { saveBook } from './share.js';
import { josa } from './text.js';

const KEY = 'k-history-time-slip:v1';
const app = document.getElementById('app');
const dialog = document.getElementById('dialog');
const NAMES = { health: '건강', morale: '사기', trust: '신뢰', food: '식량', skill: '기술' };

// ── 저장 ──
let s = null;
let speed = 'normal';
let canSave = true;
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  if (saved?.state?.v === 1) { s = saved.state; speed = saved.speed ?? 'normal'; }
} catch { /* 저장된 것이 없거나 읽을 수 없으면 새로 시작해요 */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify({ state: s, speed })); canSave = true; } catch { canSave = false; }
}

// ── 그리기 도우미 ──
const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
let stopNow = () => {};
let atTitle = true;
function show(html, { two = false, era = s?.life?.era ?? 'paleo' } = {}) {
  stopNow(); stopNow = () => {};
  document.documentElement.dataset.era = era;
  app.innerHTML = `<div class="stage ${two ? 'two' : 'one'}">${html}</div>${canSave ? '' : '<p role="alert">이 브라우저에서는 저장할 수 없어요. 창을 닫으면 처음부터 시작해요.</p>'}`;
  window.scrollTo(0, 0);
  const head = app.querySelector('h1, h2');
  if (head) { head.tabIndex = -1; head.focus({ preventScroll: true }); }
}
const on = (q, fn) => app.querySelectorAll(q).forEach((el) => el.addEventListener('click', () => fn(el.dataset.id, el)));
const act = (fn) => { fn(); save(); render(); };
const chips = (fx) => {
  const list = Object.entries(fx ?? {}).filter(([, v]) => v);
  return list.length ? `<div class="chips">${list.map(([k, v]) => `<span class="chip ${v > 0 ? 'up' : 'down'}">${NAMES[k]} ${v > 0 ? '+' : '−'}${Math.abs(v)}</span>`).join('')}</div>` : '';
};
const picture = (scene) => `<div class="art">${art(scene, s?.life?.era ?? 'paleo')}</div>`;
function side(scene) {
  const { life } = s;
  return `<div class="side">${picture(scene)}
    <div class="who"><strong>${life.name}</strong><span>${TALENTS[life.talent].name} · 소망: ${G.eraOf(s).wishes[life.wish].name}</span></div>
    <div class="stats">${['health', 'morale', 'trust'].map((k) => `<div class="stat">${NAMES[k]} <b>${life.stats[k]}</b><div class="bar"><i style="width:${life.stats[k]}%"></i></div></div>`).join('')}</div>
    <div class="own"><span>식량 <b>${life.stats.food}</b></span><span>기술 <b>${life.stats.skill}</b></span>${life.memory ? `<span>기억: ${MEMORIES[life.memory].name}</span>` : ''}</div></div>`;
}
const scene = (n, body) => show(side(n.scene) + `<div class="panel">${body}</div>`, { two: true, era: n.scene === 'soul' ? 'soul' : s.life.era });
const when = (n) => `<p class="when">${n.ages ? G.say(s, n.ages) : `${n.age}살`}</p>`;

// ── 화면 ──
function title() {
  const going = s && s.screen !== 'prologue';
  show(`<div class="art">${art('title', 'paleo')}</div><div class="panel">
    <h1>70만 년째 환생 중이지만 매번 새롭습니다</h1>
    <p>구석기부터 다시 태어나며 역사 속 보통 사람의 삶을 살아요. 전생에서 한 일이 다음 생의 새 선택지를 열어요.</p>
    <div class="row">${going ? `<button class="btn" data-id="go">이어서 하기</button>` : '<button class="btn" data-id="new">첫 번째 생 시작하기</button>'}</div>
    <p class="soft">지금은 스토리 모드의 구석기와 신석기, 두 번의 삶을 해 볼 수 있어요. 진행은 이 기기에만 저장돼요.</p></div>`);
  on('[data-id]', (id) => { atTitle = false; if (id === 'new') s = G.newGame(); save(); render(); });
}
function prologue() {
  show(`${picture('soul')}<div class="panel"><h2>또 눈을 떴습니다</h2>
    <p>벌써 몇 번째인지 세다가 그만두었어요. 70만 년쯤 되면 원래 그래요. 이 땅에 사람이 살기 시작한 때부터, 나는 계속 다시 태어났거든요.</p>
    <p>그런데 문제가 하나 있어요. 눈만 뜨면 다 잊어버려요! 아, 이번부터는 조금 다를 것 같아요. <strong>아주 또렷한 순간 하나쯤은</strong> 다음 생까지 가져갈 수 있을 것 같거든요.</p>
    <p>저기, 불빛이 보여요. 누군가 태어나려나 봐요. 아마도 나예요.</p>
    <div class="row"><button class="btn" data-id="x">태어나기</button></div></div>`, { era: 'soul' });
  on('[data-id]', () => act(() => G.beginBirth(s)));
}
function birth() {
  const { life } = s; const era = G.eraOf(s); const role = era.roles[life.role]; const talent = TALENTS[life.talent];
  show(`${picture(life.era === 'neo' ? 'village' : 'camp')}<div class="panel"><p class="when">${era.name} · ${era.when}</p>
    <h2>${['첫', '두'][s.soul.books.length]} 번째 생, ‘${life.name}’</h2><p>${era.birth}</p>
    <ul class="why"><li><strong>${era.roleTitle}:</strong> ${role.name}. ${role.desc}</li><li><strong>타고난 재능:</strong> ${talent.name}. ${talent.desc}</li></ul>
    <p class="soft">${era.birthNote}</p>
    <h3>어떤 아이로 태어날까요?</h3>
    <div class="row"><button class="btn" data-id="f">여자아이</button><button class="btn" data-id="m">남자아이</button></div></div>`);
  on('[data-id]', (id) => act(() => G.setGender(s, id)));
}
function memory() {
  let picked = null;
  show(`${picture('soul')}<div class="panel"><h2>손에 쥐고 갈 기억 하나</h2>
    <p>갓 태어난 ‘${s.life.name}’의 작은 손이 꼭 쥐어져 있어요. 전생의 기억 가운데 하나만 쥘 수 있어요. 카드를 누른 다음 정해요.</p>
    <div class="cards">${s.soul.memories.map((m) => { const d = MEMORIES[m.id]; return `<div class="card" data-card="${m.id}"><button type="button" class="pick" data-id="${m.id}"><span class="label">${d.name}</span><span class="meta">${m.scene}</span><span class="meta">열리는 길: ${d.opens}</span><span class="meta">부담: ${d.burden}</span></button></div>`; }).join('')}</div>
    <div class="row"><button class="btn" data-take disabled>이 기억을 쥐고 태어나기</button><button class="btn quiet" data-none>모두 놓고 태어나기</button></div></div>`, { era: 'soul' });
  const take = app.querySelector('[data-take]');
  on('.pick', (id) => { picked = id; app.querySelectorAll('.card').forEach((c) => c.classList.toggle('on', c.dataset.card === id)); take.disabled = false; });
  take.addEventListener('click', () => act(() => G.setMemory(s, picked)));
  app.querySelector('[data-none]').addEventListener('click', () => act(() => G.setMemory(s, null)));
}
function wish() {
  const era = G.eraOf(s);
  const empty = s.soul.books.length && !s.soul.memories.length;
  show(`${picture(s.life.era === 'neo' ? 'village' : 'camp')}<div class="panel"><h2>이번 생의 소망</h2>
    ${empty ? '<p class="gain">지난 생에서는 또렷한 기억을 남기지 못했어요. 괜찮아요, 이번 생도 끝까지 살 수 있어요. 누군가와 나누거나, 약속하거나, 가르친 일이 기억으로 남는 것 같아요.</p>' : ''}
    <p>‘${s.life.name}’${josa(s.life.name, '은/는')} 어떤 삶을 바랄까요? 정답은 없어요. 이루지 못해도 이야기는 남아요.</p>
    <div class="cards">${Object.entries(era.wishes).map(([id, w]) => `<div class="card"><button type="button" class="pick" data-id="${id}"><span class="label">${w.name}</span><span class="meta">${w.desc}</span></button></div>`).join('')}</div></div>`);
  on('.pick', (id) => act(() => G.setWish(s, id)));
}

function passage(n) {
  const { life } = s; const { fx, hungry } = life.result;
  const lines = (typeof n.lines === 'function' ? n.lines(life) : n.lines).map((l) => G.say(s, l));
  const PACE = { normal: 2200, fast: 700 };
  scene(n, `${when(n)}<h2>${G.say(s, n.title)}</h2><ul class="days" aria-live="polite"></ul>
    <div class="after" hidden>${hungry ? '<p>먹을 것이 모자라 배를 곯았어요. 몸이 약해졌어요.</p>' : ''}${chips(fx)}</div>
    <div class="speed" role="group" aria-label="빠르기"><button type="button" data-speed="normal">보통</button><button type="button" data-speed="fast">빠르게</button><button type="button" data-skip>다음 선택까지</button></div>
    <div class="row"><button class="btn" data-next hidden>계속하기</button></div>`);
  const box = app.querySelector('.days'); let i = 0; let timer;
  const press = () => app.querySelectorAll('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.speed === speed));
  const add = () => { const li = document.createElement('li'); li.textContent = lines[i++]; box.append(li); if (i === lines.length) end(); else timer = setTimeout(add, PACE[speed]); };
  const end = () => { clearTimeout(timer); app.querySelector('.after').hidden = false; app.querySelector('.speed').hidden = true; app.querySelector('.speed').style.display = 'none'; const b = app.querySelector('[data-next]'); b.hidden = false; b.focus({ preventScroll: true }); };
  app.querySelectorAll('[data-speed]').forEach((b) => b.addEventListener('click', () => { speed = b.dataset.speed; save(); press(); clearTimeout(timer); add(); }));
  // 넘겨도 지난 일은 모두 보여 주고, 다음 선택 앞에서 멈춰요.
  app.querySelector('[data-skip]').addEventListener('click', () => { clearTimeout(timer); while (i < lines.length) { const li = document.createElement('li'); li.textContent = lines[i++]; box.append(li); } end(); });
  app.querySelector('[data-next]').addEventListener('click', () => act(() => G.advance(s)));
  stopNow = () => clearTimeout(timer);
  press(); add();
}

function hints(c) { // 결과 자료에서 얻을 수 있는 것과 부담을 뽑아요
  const outs = G.outcomesOf(s.life, c);
  const up = new Set(); const down = new Set();
  outs.forEach((o, i) => Object.entries(o.fx ?? {}).forEach(([k, v]) => { if (v > 0 && (!c.check || i < 2)) up.add(NAMES[k]); if (v < 0) down.add(NAMES[k]); }));
  return { up: [...up].join(', '), down: [...down].join(', ') };
}
function choice(n) {
  const cards = G.choices(s).map((c) => {
    const o = c.check && G.odds(s.life, c.check); const { up, down } = hints(c);
    const old = c.memory && s.soul.memories.find((m) => m.id === c.memory);
    return `<div class="card ${c.memory ? 'memory' : ''}"><button type="button" class="pick" data-id="${c.id}">
      ${c.memory ? `<span class="tag">전생 기억 · ${MEMORIES[c.memory].spark}</span>` : ''}<span class="label">${c.label}</span>
      <span class="meta">${o ? `<span class="word ${o.word}">${o.word}</span>` : ''}${up ? `<span>${o ? '잘되면' : '얻을 것'}: ${up}</span>` : ''}${down ? `<span>${o ? '안되면' : '부담'}: ${down}</span>` : ''}${c.note ? `<span>${c.note}</span>` : ''}</span></button>
      <details><summary>자세히 보기</summary><div>${old ? `<p>${ERAS[old.era]?.name ?? ''}, ${old.scene}이 떠올랐어요.</p>` : ''}${o ? (o.reasons.length ? `<p>지금 ‘${o.word}’인 까닭이에요.</p><ul class="why">${o.reasons.map((r) => `<li>${r.up ? '▲ 유리해요' : '▼ 불리해요'} — ${r.text}</li>`).join('')}</ul>` : `<p>지금은 특별히 도와주거나 막는 것이 없어서 ‘${o.word}’이에요.</p>`) + '<p>잘되거나, 반쯤 되거나, 잘 안될 수 있어요.</p>' : '<p>운에 기대지 않는 선택이에요. 고르면 그대로 이루어져요.</p>'}</div></details></div>`;
  }).join('');
  scene(n, `${when(n)}<h2>${G.say(s, n.title)}</h2><p>${G.say(s, n.text)}</p><p class="soft">${G.say(s, n.why)}</p><div class="cards">${cards}</div>`);
  on('.pick', (id) => act(() => G.choose(s, id)));
}
function mini(n) {
  const game = GAMES[n.game];
  scene(n, `${when(n)}<h2>${G.say(s, n.title)}</h2><p>${G.say(s, n.text)}</p><p class="soft">${n.why}</p>
    <div class="box"><p class="gain">${game.how}</p></div><div class="row"><button class="btn" data-start>시작하기</button><button class="btn quiet" data-pass>이야기로 넘기기</button></div>`);
  const done = (score) => act(() => G.finishMini(s, score));
  const row = app.querySelector('.row');
  app.querySelector('[data-start]').addEventListener('click', (e) => { e.target.hidden = true; e.target.style.display = 'none'; const box = app.querySelector('.box'); stopNow = game.play(box, done); box.scrollIntoView({ block: 'center' }); });
  row.querySelector('[data-pass]').addEventListener('click', () => done(1));
}
function writing(n) {
  scene(n, `${when(n)}<h2>${n.title}</h2><p>${n.text}</p><label for="line">한 줄 쓰기 (60자까지, 이 기기에만 저장돼요)</label>
    <textarea id="line" maxlength="60"></textarea><div class="row"><button class="btn" data-id="ok">남기기</button><button class="btn quiet" data-id="skip">건너뛰기</button></div>`);
  on('[data-id]', (id) => { const text = id === 'ok' ? app.querySelector('textarea').value : ''; act(() => G.write(s, text)); });
}
function quiz(n) {
  const v = G.quizView(s);
  const intro = v.retry ? '지난번에 헷갈린 것이 다른 모습으로 다시 나왔어요. 맞히면 잃은 것을 조금 돌려받아요.' : n.text;
  scene(n, `<p class="level">${v.retry ? '다시 만난 문제' : v.topic.level === 'deep' ? '심화 문제' : '기본 문제'}</p><h2>${v.retry ? '다시 떠오른 물음' : n.title}</h2><p class="soft">${intro}</p>
    <p><strong>${v.ask}</strong></p><div class="cards">${v.options.map((o) => `<button type="button" class="option" data-id="${o.i}">${o.text}</button>`).join('')}</div>`);
  on('.option', (id) => act(() => G.answer(s, Number(id))));
}
function result(n) {
  const r = s.life.result;
  if (r.quiz) {
    const v = G.quizView(s);
    scene(n, `<p class="grade ${r.right ? 'good' : 'bad'}">${r.right ? '맞았어요!' : '아쉬워요, 틀렸어요.'}</p><h2>${v.ask}</h2>
      <div class="cards">${v.options.map((o) => `<div class="option ${o.i === 0 ? 'right' : o.i === r.picked ? 'wrong' : ''}">${o.i === 0 ? '정답: ' : o.i === r.picked ? '내가 고른 답: ' : ''}${o.text}</div>`).join('')}</div>
      <p>${v.why}</p>${chips(r.fx)}<p class="soft">${r.right ? `도감에서 ‘${v.topic.name}’ 설명이 열렸어요.` : v.retry ? '도감에는 아직 잠겨 있어요. 다음 생에서 또 만날 수 있어요.' : '조금 뒤에 다른 모양의 문제로 다시 만나요. 까닭을 기억해 두세요.'}</p>
      <div class="row"><button class="btn" data-next>계속하기</button></div>`);
  } else {
    const word = { good: '잘되었어요!', mid: '반쯤 되었어요.', bad: '잘 안되었어요.' }[r.grade];
    scene(n, `${when(n)}${word ? `<p class="grade ${r.grade}">${word}</p>` : ''}<h2>${r.label}</h2><p>${r.text}</p>${chips(r.fx)}
      ${r.gained ? `<p class="gain">이 순간이 영혼에 새겨졌어요. 기억 카드 <b>‘${MEMORIES[r.gained].name}’</b>${josa(MEMORIES[r.gained].name, '을/를')} 얻었어요.</p>` : ''}
      <div class="row"><button class="btn" data-next>계속하기</button></div>`);
  }
  const b = app.querySelector('[data-next]');
  b.addEventListener('click', () => act(() => G.next(s)));
}

// ── 생애록 ──
const topicName = (id) => TOPICS.find((t) => t.id === id).name;
const quizMark = (q) => (q.right ? '맞음' : q.again ? '다시 풀어 맞음' : '다시 볼 것');
function linkText(b) {
  if (!b.link) return '';
  const name = MEMORIES[b.link.id].name;
  const used = b.link.used;
  const end = !used ? '하지만 이번 생에서는 그 기억을 따라가지 않았어요. 다른 길을 골랐어요.'
    : used.grade === 'bad' ? `${used.age}살 흉년에 그 기억이 새 길을 열어 주었어요. 뜻대로 되지는 않았지만, 먼저 손을 내밀었어요.`
      : `${used.age}살 흉년에 그 기억이 새 길을 열어 주었어요. 그 덕분에 윗마을과 약속을 맺고 겨울을 넘겼어요.`;
  return `${b.link.scene}. 그 기억 ‘${name}’${josa(name, '이/가')} ${b.name}에게 이어졌어요. ${end}`;
}
function bookHtml(b) {
  const era = ERAS[b.era]; const best = b.log.filter((l) => l.key); const rest = b.log.filter((l) => !l.key);
  const scenes = [rest[0], ...best, ...rest.slice(-2)].filter(Boolean).slice(0, 4).sort((x, y) => x.age - y.age);
  const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  return `<div class="book">
    <section>${list(scenes.map((l) => `<b>${l.age}살</b>${l.text}`))}<blockquote>${b.voice}</blockquote></section>
    ${b.link ? `<section><h3>이어진 기억</h3><p class="link">${linkText(b)}</p></section>` : ''}
    <section><h3>이번 생의 소망: ${b.wish.name}</h3><p><strong>${['이루지 못했어요', '조금 이루었어요', '이루었어요'][b.wish.stage]}.</strong> ${b.wish.text}</p></section>
    <section><h3>가지 않은 길</h3>${list(b.roads.map((r) => `<b>${r.title}</b>‘${r.took}’${josa(r.took.at(-1), '을/를')} 골랐어요.<br>${r.others.map((o) => (o.road ? `‘${o.label}’였다면? ${o.road}` : `${o.label}도 있었어요.`)).join('<br>')}`))}</section>
    <section><h3>배운 것</h3>${list(b.quizzes.map((q) => `<b>${topicName(q.topic)}</b>${quizMark(q)}`))}</section>
    ${b.gained.length ? `<section><h3>남은 기억</h3>${list(b.gained.map((id) => `<b>${MEMORIES[id].name}</b>${MEMORIES[id].opens}`))}</section>` : ''}
    <section><h3>모든 발자취</h3><details><summary>${b.log.length}가지 일 펼쳐 보기</summary>${list(b.log.map((l) => `<b>${l.age}살</b>${l.text}`))}</details></section>
    ${b.writes.length ? `<section><h3>내가 남긴 말</h3>${b.writes.map((w) => `<p class="soft">${w.age}살, ${w.ask}</p><blockquote>${esc(w.text)}</blockquote>`).join('')}</section>` : ''}
    </div>`;
}
const bookHead = (b) => `${ERAS[b.era].name} · ${ERAS[b.era].when.split(' · ')[1]} · ${b.age}살까지 · ${TALENTS[b.talent].name} · ${ERAS[b.era].roles[b.role].name}`;
function imageInfo(b) {
  const css = getComputedStyle(document.documentElement);
  const plain = (t) => t.replace(/<[^>]+>/g, '');
  const best = b.log.filter((l) => l.key);
  return {
    title: `${b.name}의 생애록`, sub: bookHead(b), era: ERAS[b.era].name, page: css.getPropertyValue('--page').trim(), accent: css.getPropertyValue('--accent').trim(),
    sections: [
      { head: '기억에 남는 일', lines: [...best, ...b.log.filter((l) => !l.key).slice(-3)].sort((x, y) => x.age - y.age).map((l) => `${l.age}살  ${l.text}`) },
      { head: '남은 사람의 한마디', lines: [b.voice] },
      ...(b.link ? [{ head: '이어진 기억', lines: [plain(linkText(b))] }] : []),
      { head: `소망: ${b.wish.name}`, lines: [b.wish.text] },
      { head: '중요한 선택', lines: b.roads.map((r) => `${r.title} → ${r.took}`) },
      { head: '배운 것', lines: b.quizzes.map((q) => `${topicName(q.topic)}: ${quizMark(q)}`) },
      ...(b.writes.length ? [{ head: '내가 남긴 말', lines: b.writes.map((w) => `“${w.text}”`) }] : []),
    ],
  };
}
function book() {
  const b = s.soul.books.at(-1); const last = s.soul.books.length === ERA_ORDER.length;
  show(`${picture(b.era === 'neo' ? 'river' : 'night')}<div class="panel"><p class="when">${bookHead(b)}</p><h2>${b.name}의 생애록</h2>${bookHtml(b)}
    <div class="row"><button class="btn quiet" data-id="image">결과 그림 저장하기</button><button class="btn" data-id="next">${last ? '영혼 이야기 보기' : '다시 태어나기'}</button></div></div>`, { era: b.era });
  on('[data-id]', (id) => (id === 'image' ? saveBook(imageInfo(b), `${b.name}의 생애록.png`) : act(() => G.reincarnate(s))));
}
function soul() {
  const { books, codex } = s.soul; const link = books.find((b) => b.link);
  const open = TOPICS.filter((t) => codex[t.id]).length;
  show(`${picture('soul')}<div class="panel"><h2>두 번의 삶, 하나의 영혼</h2>
    ${books.map((b) => `<section class="book"><section><h3>${ERAS[b.era].name}의 ${b.name}, ${b.age}살까지</h3>${b.roads.map((r) => `<p><strong>${r.title}</strong> ${r.took}</p>`).join('')}<blockquote>${b.voice}</blockquote></section></section>`).join('')}
    <p class="link">${link ? linkText(link) : '이번에는 기억 없이 두 삶을 살았어요. 그래도 두 사람 모두 자기 힘으로 겨울을 넘겼어요. 다른 선택을 하면 기억이 이어질 수 있어요.'}</p>
    <p>도감 ${TOPICS.length}가지 가운데 ${open}가지가 열렸어요. 다음 시대는 아직 준비하고 있어요.</p>
    <div class="row"><button class="btn quiet" data-id="codex">도감 보기</button><button class="btn" data-id="again">다른 삶을 살아 보기</button></div>
    <p class="soft">다시 시작해도 도감은 남아요. 두 생애록은 새로 써요.</p></div>`, { era: 'soul' });
  on('[data-id]', (id) => (id === 'codex' ? open_('codex') : act(() => { s = G.restart(s); })));
}

// ── 위쪽 단추 ──
const DIALOGS = {
  codex: () => {
    const codex = s?.soul.codex ?? {};
    return ['도감', ERA_ORDER.map((id) => {
      const list = TOPICS.filter((t) => t.era === id); const n = list.filter((t) => codex[t.id]).length; const full = G.codexDone(codex, id);
      return `<h3>${ERAS[id].name} ${n}/${list.length}${full ? ` · 칭호 ‘${ERAS[id].name} 이야기꾼’` : ''}</h3>
        ${full ? '<p>모두 채웠어요! 금빛 테두리와 칭호를 얻었어요.</p>' : ''}
        <div class="codex ${full ? 'full' : ''}">${list.map((t) => (codex[t.id] ? `<div class="entry"><span class="icon">${t.icon}</span><br><strong>${t.name}</strong><br>${t.note}</div>` : `<div class="entry shut"><strong>${t.id in codex ? t.name : '아직 만나지 못했어요'}</strong><br>${t.id in codex ? '퀴즈를 맞히면 설명이 열려요.' : '살다 보면 만나게 돼요.'}</div>`)).join('')}</div>`;
    }).join('')];
  },
  books: () => ['지난 생', s?.soul.books.length ? s.soul.books.map((b) => `<h2>${b.name}의 생애록</h2><p>${bookHead(b)}</p>${bookHtml(b)}<br>`).join('') : '<p>아직 끝난 생이 없어요. 첫 번째 생을 마치면 여기에 남아요.</p>'],
  menu: () => ['설정', `<p>진행은 자동으로 이 기기에 저장돼요. 다른 기기로는 옮겨지지 않아요.</p>
    <p>처음부터 다시 하면 지금 생과 지난 생애록이 지워져요. 도감은 남아요.</p>
    <div class="row"><button class="btn quiet" data-reset>처음부터 다시 하기</button></div>`],
};
function open_(id) {
  const [head, body] = DIALOGS[id]();
  dialog.innerHTML = `<div class="dhead"><h2>${head}</h2><button type="button" data-close>닫기</button></div>${body}`;
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-reset]')?.addEventListener('click', (e) => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = '정말 지울까요? 한 번 더 누르면 지워요'; return; }
    s = s ? G.restart(s) : null; save(); dialog.close(); atTitle = true; render();
  });
  dialog.showModal(); dialog.scrollTop = 0;
}
document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => open_(b.dataset.open)));

function render() {
  if (atTitle || !s) return title();
  if (s.screen === 'node' || s.screen === 'result') {
    const n = G.node(s);
    if (s.screen === 'result') return result(n);
    return { passage, choice, mini, write: writing, quiz }[n.type](n);
  }
  return { prologue, birth, memory, wish, book, soul }[s.screen]();
}
render();
