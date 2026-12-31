// 화면을 그리는 곳이에요. 규칙은 engine.js, 이야기는 content/, 그림은 images.js와 skin.js, 색은 game.css에 있어요.
import * as G from './engine.js';
import { ERAS, ERA_ORDER, TALENTS, MEMORIES } from './content/index.js';
import { TOPICS } from './content/quizzes.js';
import { photosAt } from './content/photos.js';
import { recordsAt } from './content/records.js';
import { GAMES, setSpeed } from './minigames.js';
import { art, faceArt, icon } from './skin.js';
import { faceOf } from './images.js';
import { FILES, preload, setPicture, url } from './picture.js';
import { saveBook } from './share.js';
import { KEYWORDS } from './content/keywords.js';
import { josa, mark } from './text.js';

const KEY = 'k-history-time-slip:v1';
const app = document.getElementById('app');
const dialog = document.getElementById('dialog');
const NAMES = { health: '건강', morale: '사기', trust: '신뢰', food: '식량', skill: '기술', wealth: '재산' };

// ── 저장 ──
let s = null;
let pace = 'tap'; // 이야기 넘기기: tap(단추로) / normal, fast(저절로)
const AUTO = { normal: 4500, fast: 1800 };
let canSave = true;
try {
  const saved = JSON.parse(localStorage.getItem(KEY));
  const old = saved?.state;
  if (old?.v === 3) s = old;
  else if (old?.soul) { // 앞선 버전의 저장은 이야기가 달라져 도감과 끝난 생애록만 이어받아요
    s = G.newGame(); s.soul.codex = old.soul.codex;
    if (old.v === 2) s.soul.archive = [...old.soul.archive, ...old.soul.books];
  }
  for (const x of [s, s?.parked]) if (x) G.dropWriting(x);
  // 생이 끝난 뒤의 되짚기에서 저장했으면, 그 앞에 새로 생긴 장면들을 지나 하던 자리로 가요
  for (const x of [s, s?.parked]) if (['node', 'result'].includes(x?.screen) && G.node(x)?.sky && (!x.life.result || x.life.result.quiz)) x.life.idx = G.eraOf(x).flow.indexOf('retry');
  // 이야기가 고쳐져 저장된 자리가 밀렸으면 다음 장면으로 넘겨요
  for (const x of [s, s?.parked]) if (x?.screen === 'node' && { quiz: !x.life.quiz, passage: !x.life.result }[G.node(x)?.type]) G.advance(x);
  pace = saved?.pace ?? 'tap';
} catch { /* 저장된 것이 없거나 읽을 수 없으면 새로 시작해요 */ }
const trying = new URLSearchParams(location.search).get('try') === 'bridge'; // 교사용 화면의 40분 수업 링크로 들어왔을 때. 이 기기에서 하던 이야기를 건드리지 않게 따로 하고 저장하지 않아요
if (trying) s = null;
function save() {
  if (trying) return;
  try { localStorage.setItem(KEY, JSON.stringify({ state: s, pace })); canSave = true; } catch { canSave = false; }
}

// ── 그리기 도우미 ──
const esc = (v) => String(v).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const $ = (q) => document.querySelector(q);
const [bar, head, more, body, article, footer] = ['#bar', '#app h1', '#more', '#app .body', '#app article', '#app footer'].map($);
let stopNow = () => {};
let atTitle = true;
// 화면이 막 바뀐 뒤 잠깐은 누름을 받지 않아요. 연달아 누르다 선택지나 퀴즈를 잘못 고르지 않게 해요.
let openAt = 0;
const hold = () => { openAt = performance.now() + 450; };
app.addEventListener('click', (e) => { if (performance.now() < openAt && !e.target.closest('#more, #pause')) { e.stopPropagation(); e.preventDefault(); } }, true);
// 화면 하나: 그림(pic), 상태(status), 제목(title), 이야기(html), 아래 단추(foot)
function show({ pic = null, status = '', title, html, foot = '', kind = '' }) {
  stopNow(); stopNow = () => {};
  hold();
  const now = $('.now'); // 어느 시대, 몇 년, 어디인지 위쪽에 늘 보여 줘요
  now.hidden = atTitle || !s?.life || !['node', 'result', 'birth', 'wish', 'past', 'memory', 'look'].includes(s.screen);
  $('.brand').hidden = !now.hidden;
  if (!now.hidden) now.innerHTML = `<strong>${G.eraOf(s).name}</strong> <span>${[G.yearText(s), G.eraOf(s).when.split(' · ')[1]].filter(Boolean).join(' · ')}</span>`;
  app.className = kind;
  setPicture(pic);
  bar.hidden = !status; bar.innerHTML = status;
  bar.querySelectorAll('[data-me]').forEach((b) => b.addEventListener('click', () => open_('me', b.dataset.me)));
  head.innerHTML = title;
  article.innerHTML = `${html}${canSave ? '' : '<p role="alert">이 브라우저에서는 저장할 수 없습니다. 창을 닫으면 처음부터 시작합니다.</p>'}`;
  footer.innerHTML = foot; footer.hidden = !foot;
  fit(); body.scrollTop = 0; article.scrollTop = 0; hint();
  head.focus({ preventScroll: true });
}
// ── 이야기 창의 스크롤 ──
// 글이 네 줄도 안 보일 만큼 좁으면 먼저 그림을 낮추고(low), 그래도 세 줄이 안 되면 글과 단추를 함께 스크롤해요(flow)
const scroller = () => (app.classList.contains('flow') ? body : article);
function fit() {
  if (app.classList.contains('playing')) return;
  const top = scroller().scrollTop;
  const line = parseFloat(getComputedStyle(article).lineHeight);
  for (const [step, lines] of [[[], 4], [['low'], 3], [['low', 'flow'], 0]]) {
    app.classList.remove('low', 'flow'); app.classList.add(...step);
    if (article.scrollHeight <= article.clientHeight + 2 || article.clientHeight >= line * lines) break;
  }
  scroller().scrollTop = top;
}
const smooth = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
function hint() {
  const box = scroller(); const rest = box.scrollHeight - box.clientHeight;
  more.hidden = rest < 3 || app.classList.contains('pages');
  more.textContent = box.scrollTop >= rest - 3 ? '처음으로 ↑' : box === body && footer.querySelector('.pick') ? '더 읽고 고르기 ↓' : '더 읽기 ↓'; // flow에서는 선택지도 아래에 있어요
}
more.addEventListener('click', () => { const box = scroller(); box.scrollTo({ top: more.textContent.startsWith('처음') ? 0 : box.scrollTop + box.clientHeight * 0.8, behavior: smooth() }); });
[body, article].forEach((x) => x.addEventListener('scroll', hint));
new ResizeObserver(() => { fit(); hint(); }).observe(app);
// 새로 나온 글의 첫 줄이 보이게 옮겨요
function reveal(el, behavior = 'auto') { const box = scroller(); box.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - 6, behavior }); hint(); }

const on = (q, fn) => app.querySelectorAll(q).forEach((el) => el.addEventListener('click', () => fn(el.dataset.id, el)));
const act = (fn) => { fn(); save(); render(); };
const btn = (text, attrs, quiet) => `<button type="button" class="btn${quiet ? ' quiet' : ''}" ${attrs}>${text}</button>`;
const chips = (fx) => {
  const list = Object.entries(fx ?? {}).filter(([, v]) => v);
  return list.length ? `<div class="chips">${list.map(([k, v]) => `<span class="chip ${v > 0 ? 'up' : 'down'}">${NAMES[k]} ${v > 0 ? '+' : '−'}${Math.abs(v)}</span>`).join('')}</div>` : '';
};
const warned = () => G.warnings(s).map(({ k, warn }) => `<p class="warn"><b>${NAMES[k]}${josa(NAMES[k], '이/가')} ${k === 'food' ? '모자랍니다' : '많이 낮아졌습니다'}.</b> ${warn}</p>`).join('');
const FOCUS = { health: '몸을 잘 돌보기', morale: '기운 내기', trust: '이웃을 자주 돕기', food: '먹을 것 모으기', wealth: '재산 모으기', skill: '솜씨 갈고닦기' };
const STAGE = ['아직 이루지 못함', '조금 이룸', '이룸'];
const photo = (id, all) => photosAt(id).slice(0, all ? 99 : 1).map((p) => // 유물·유적 사진과 출처. 도감에서는 모두, 다른 곳에서는 한 장만
  `<figure class="photo"><img src="assets/photo/${p.file}" alt="${esc(p.alt)}" width="${p.w}" height="${p.h}" loading="lazy">
    <figcaption>${p.caption}<small>사진: ${esc(p.by)} · <a href="${p.licenseUrl}" target="_blank" rel="noopener">${p.license}</a> · <a href="${p.source}" target="_blank" rel="noopener">원본</a> (줄이거나 자름)</small></figcaption></figure>`).join('');
const record = (id) => recordsAt(id).map((r) => // 옛 책과 문서의 구절을 쉬운 말로
  `<blockquote class="record"><b>옛 기록</b> ${r.easy}<small>${r.book.replace(/』, (.+)/, '』, $1에 쓴 책')} · 원문을 쉽게 풀어 쓴 글 · <a href="${r.url}" target="_blank" rel="noopener">원문 보기</a></small></blockquote>`).join('');
const place = (scene) => ({ scene, era: s?.life?.era ?? 'paleo' });
// 가계도: 자식 세대로 이어지는 시대에서 지금 누구로 사는지 보여 줘요
function tree() {
  const { life } = s; const { heir } = life;
  if (!G.eraOf(s).flow.includes('heir')) return '';
  const me = (name) => `<li class="on" aria-current="true"><b>${name}</b> 나</li>`;
  return `<ol class="tree" aria-label="가계도">${heir ? `<li>${heir.call} ${life.name}</li>${me(heir.name)}` : `<li>부모님</li>${me(life.name)}`}<li>다음 사람</li></ol>`;
}
// 그림 아래 상태창. 왼쪽을 누르면 인물 상세, 숫자를 누르면 그 설명이 나와요
function statusOf(age) {
  const { life } = s; const { heir } = life; const { stats } = life;
  const past = G.eraOf(s).flow.slice(0, life.idx + 1).map((id) => G.eraOf(s).nodes[id]).findLast((n) => n?.until ?? n?.age); // 퀴즈처럼 나이가 없는 장면은 바로 앞 장면의 나이로 얼굴을 그려요
  const years = Number(String(age).match(/(\d+)살/)?.[1] ?? past?.until ?? past?.age);
  const gender = heir?.gender ?? life.gender;
  const face = Number.isNaN(years) || !gender ? '' : `<span class="face">${((x) => (x ? `<img src="${url(x)}" alt="">` : faceArt(gender, years)))(faceOf(life.era, gender, years, FILES))}</span>`;
  const job = G.eraOf(s).jobs[life.path];
  const does = heir ? `${heir.call} ${life.name}의 뒤를 이음` : job ? job.name : '';
  const bars = ['health', 'morale', 'trust'];
  return `<button type="button" class="me" data-me="who" aria-label="${heir?.name ?? life.name} 자세히 보기">${face}<b>${heir?.name ?? life.name}</b>${age ? `<span>${age}</span>` : ''}${does ? `<span class="does">${does}</span>` : ''}</button>
    <div class="stats">${[...bars, 'food', ...(G.eraOf(s).wealth ? ['wealth'] : []), 'skill'].map((k) => `<button type="button" data-me="${k}"><span>${k === 'health' ? '<i>♥</i> ' : ''}${NAMES[k]} <b>${stats[k]}</b></span>${bars.includes(k) ? `<span class="gauge"><i style="width:${stats[k]}%"></i></span>` : ''}</button>`).join('')}</div>`;
}
const when = (n) => (n.ages ? G.say(s, n.ages) : n.age === undefined ? '' : `${n.age}살`);
function scene(n, view) {
  const { life } = s; const r = s.screen === 'result' && !life.result?.quiz ? life.result : null;
  const choice = r ? (n.type === 'mini' ? r.score ?? undefined : life.flags[n.id]) : undefined;
  show({ pic: { ...place(n.scene), node: n.id, choice, grade: r?.grade }, status: n.scene === 'sky' ? '' : statusOf(when(n)), ...view }); // 하늘에서는 상태를 보지 않아요
  const era = G.eraOf(s); // 이 장면의 결과와 바로 뒤의 장면
  preload([
    ...(s.screen === 'node' && n.type === 'choice' ? G.choices(s).flatMap((c) => (c.check ? ['good', 'mid', 'bad'] : [null]).map((grade) => ({ ...place(n.scene), node: n.id, choice: c.id, grade }))) : []),
    ...era.flow.slice(life.idx + 1).filter((id) => !life.out.includes(id)).slice(0, 2).map((id) => era.nodes[id] ?? era.nodes[`${id}.${life.path}`]).filter((x) => x?.scene).map((x) => ({ ...place(x.scene), node: x.id })),
  ]);
}
// 이야기 글에 나온 그 시대의 중요한 낱말을 굵게 해요. 한 화면에서 같은 낱말은 처음 한 번만 해요.
const teller = () => { const seen = new Set(); return (html) => mark(html, KEYWORDS[s.life.era], seen); };

// 책이나 작품 소개: 줄거리와 나오는 사람
const works = (x) => G.worksOf(s, x).map((w) => `<aside class="work"><h3>${w.icon} ${w.name}</h3><p>${w.story}</p>${w.people.length ? `<ul>${w.people.map(([who, what]) => `<li><b>${who}</b> ${what}</li>`).join('')}</ul>` : ''}</aside>`).join('');

// ── 화면 ──
const ORDER = ['첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한', '열두', '열세', '열네', '열다섯', '열여섯', '열일곱'];
const linked = ERA_ORDER.find((id) => id === new URLSearchParams(location.search).get('era')); // 교사용 화면의 시대 링크로 들어왔을 때
const ready = (mode) => { const x = s && (s.mode === mode ? s : s.parked); return x && !['prologue', 'pick'].includes(x.screen) ? x : null; };
// 이름과 짧은 설명이 있는 단추. up: 이름 위의 작은 글
const pickBtn = (attrs, label, meta = '', up = '') => `<div class="choice"><button type="button" class="pick" ${attrs}>${up ? `<span class="tag">${up}</span>` : ''}<span class="label">${label}</span>${meta ? `<span class="meta">${meta}</span>` : ''}</button></div>`;
function tryStart() {
  show({ pic: { era: 'joseon2', scene: 'wall' }, title: '금 간 다리',
    html: `<p class="when">조선 후기 · 1773년 수원</p>
    <p>나는 복돌이에요. 스물세 살이고, 돌을 다듬어 다리와 성을 쌓는 석수예요.</p>
    <p>이제 두 번 고릅니다. 정답은 없습니다. 고른 일이 뒤에 어떤 결과로 이어지는지 살펴봅니다.</p>
    <p class="soft">이름이나 기록은 모으지 않고, 이 기기에도 저장하지 않습니다.</p>`,
    foot: btn('시작하기', 'data-id="x"') });
  on('[data-id]', () => { atTitle = false; s = G.newGame(); act(() => G.beginTry(s)); });
}
function tried() {
  show({ pic: place('wall'), title: '수업 마무리',
    html: `<ul class="days">${s.life.log.map((l) => `<li><strong>${l.age}살</strong> ${l.text}</li>`).join('')}</ul>
    <h3>종이에 짧게 답을 씁니다</h3>
    <p>1. 다리에서 고른 일 때문에, 뒤에 누구에게 어떤 일이 생겼나요?</p>
    <p>2. ‘성을 쌓은 장인의 이름’과 ‘금 간 다리를 칠로 덮은 일’ 가운데, 진짜 옛 책에서 찾아볼 수 있는 것은 무엇일까요? 그렇게 생각한 까닭은요?</p>
    <details><summary>2번을 쓴 다음 확인하기</summary><p>장인의 이름이에요. 『화성성역의궤』라는 책에 장인들의 이름과 일한 날이 적혀 있어요. 복돌과 다리 이야기는 게임에서 지어냈어요. <a href="https://encykorea.aks.ac.kr/Article/E0064682" target="_blank" rel="noopener">한국민족문화대백과사전에서 보기</a></p></details>`,
    foot: btn('다르게 골라 보기', 'data-id="x"') });
  on('[data-id]', () => act(() => G.beginTry(s)));
}
function title() {
  if (trying) return tryStart();
  const story = ready('story'); const free = ready('free');
  const here = linked && free?.life?.era === linked;
  const at = (x) => (x.life ? `${ERAS[x.life.era].name}, ${x.life.name}` : '영혼 이야기');
  show({ pic: { era: 'paleo', scene: 'title' }, title: '70만 년째 환생 중이지만 매번 새롭습니다',
    html: `<p>구석기부터 다시 태어나며 역사 속 보통 사람의 삶을 삽니다. 전생에서 한 일 덕분에 다음 생에서 새로운 선택을 할 수 있습니다.</p>
    <p class="soft">하던 이야기는 이 기기에만 저장됩니다. 언제든 멈췄다가 이어서 할 수 있습니다.</p>`,
    foot: `${linked ? pickBtn('data-linked', `${ERAS[linked].name} ${here ? '이어서 하기' : '바로 살아 보기'}`, here ? at(free) : ERAS[linked].when) : ''}
      ${pickBtn('data-id="story"', `스토리 모드${story ? ' 이어서 하기' : ''}`, story ? at(story) : `구석기부터 ${ERAS[ERA_ORDER.at(-1)].name}까지 차례로 환생하며 기억을 쌓는 이야기`)}
      ${pickBtn('data-id="free"', `자유 모드${free ? ' 이어서 하기' : ''}`, free ? at(free) : '원하는 시대와 나이를 골라 한 생만 사는 이야기')}` });
  on('[data-id]', (id) => { atTitle = false; s ??= G.newGame(); act(() => G.switchMode(s, id)); });
  on('[data-linked]', () => { if (here) { atTitle = false; act(() => G.switchMode(s, 'free')); } else pick(linked); });
}
function pick(chosen = null) { // 자유 모드: 시대, 성별, 나이를 골라요
  let [era, gender, age] = [chosen, 'f', 10];
  const lost = chosen && ready('free')?.life; // 태어나기 전까지는 하던 생을 그대로 둬요
  const seg = (name, list) => `<div class="speed" role="group">${list.map(([v, l]) => `<button type="button" data-${name}="${v}">${l}</button>`).join('')}</div>`;
  show({ title: '어느 시대에 태어날까요?',
    html: `<div class="eras">${ERA_ORDER.map((id) => `<button type="button" class="option" data-era-id="${id}"><strong>${ERAS[id].name}</strong><br><span class="soft">${ERAS[id].when}</span></button>`).join('')}</div>
    <h3>성별</h3>${seg('gender', [['f', '여자'], ['m', '남자']])}
    <h3>시작하는 나이</h3>${seg('age', [[10, '10대'], [20, '20대'], [30, '30대']])}
    <p class="soft">높은 나이에서 시작할수록 이야기가 짧아집니다. 그 전에 있었던 일은 줄거리로 볼 수 있습니다. 태어난 집과 재능은 게임을 시작하면 알 수 있습니다.</p>
    ${lost ? `<p class="gain">새로 태어나면 자유 모드에서 하던 ‘${ERAS[lost.era].name}’ 이야기는 지워집니다.</p>` : ''}`,
    foot: `${btn('첫 화면으로', 'data-back', true)}${btn('태어나기', 'data-go disabled')}` });
  const go = app.querySelector('[data-go]');
  const mark = () => {
    app.querySelectorAll('[data-era-id]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.eraId === era));
    app.querySelectorAll('[data-gender]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.gender === gender));
    app.querySelectorAll('[data-age]').forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.age) === age));
    go.disabled = !era;
  };
  app.querySelectorAll('[data-era-id], [data-gender], [data-age]').forEach((b) => b.addEventListener('click', () => { era = b.dataset.eraId ?? era; gender = b.dataset.gender ?? gender; age = Number(b.dataset.age ?? age); mark(); }));
  go.addEventListener('click', () => { atTitle = false; s ??= G.newGame(); act(() => { G.switchMode(s, 'free'); G.beginFree(s, era, gender, age); }); });
  app.querySelector('[data-back]').addEventListener('click', () => { atTitle = true; render(); });
  mark();
}
function past() { // 자유 모드에서 건너뛴 어린 시절
  const { life } = s; const job = G.eraOf(s).jobs[life.path];
  show({ pic: place(G.eraOf(s).home), title: '지나온 날들',
    html: `<p class="when">${life.startAge}대가 되기까지</p>
    <ul class="days">${life.log.slice(-5).map((l) => `<li><strong>${l.age}살</strong> ${l.text}</li>`).join('') || '<li>아직은 이야기가 시작되기 전이에요.</li>'}</ul>
    ${job ? `<p class="gain">지금 하는 일: <b>${job.name}</b>. ${job.desc}</p>` : ''}
    ${G.learned(s).length ? `<h3>그동안 알게 된 것</h3><ul class="days">${G.learned(s).map((k) => `<li>${teller()(k.text)}</li>`).join('')}</ul>` : ''}`,
    foot: btn('여기서부터 살아가기', 'data-id="x"') });
  on('[data-id]', () => act(() => G.startNow(s)));
}
function prologue() {
  show({ pic: place('soul'), title: '또 눈을 떴어요',
    html: `<p>벌써 몇 번째인지 세다가 그만두었어요. 70만 년쯤 되면 원래 그래요. 이 땅에 사람이 살기 시작한 때부터, 나는 계속 다시 태어났거든요.</p>
    <p>그런데 문제가 하나 있어요. 눈만 뜨면 다 잊어버려요! 아, 이번부터는 조금 다를 것 같아요. <strong>아주 또렷한 순간 하나쯤은</strong> 다음 생까지 가져갈 수 있을 것 같거든요.</p>
    <p>저기, 불빛이 보여요. 누군가 태어나려나 봐요. 아마도 나예요.</p>`,
    foot: btn('태어나기', 'data-id="x"') });
  on('[data-id]', () => act(() => G.beginBirth(s)));
}
function birth() {
  const { life } = s; const era = G.eraOf(s); const role = era.roles[life.role]; const talent = TALENTS[life.talent];
  const both = !life.gender && life.given;
  show({ pic: place(era.home), title: s.mode === 'free' ? '새로운 생' : `${ORDER[s.soul.books.length]} 번째 생`,
    html: `${s.mode === 'story' && s.soul.books.length ? `<p class="gain">${era.since ?? ''} 나는 새 몸으로 다시 태어났어요.</p>` : ''}<p>${era.birth}</p>
    <ul class="why"><li><strong>${era.roleTitle}:</strong> ${role.name}. ${role.desc}</li><li><strong>타고난 재능:</strong> ${talent.name}. ${talent.desc}</li></ul>
    <p class="soft"><b>${G.yearText(s)}에 태어납니다.</b> ${era.birthNote}</p>
    <p class="soft">이름은 여덟 글자까지 쓸 수 있습니다. 비워 두면 ${both ? `여자아이는 ‘${life.given.f}’, 남자아이는 ‘${life.given.m}’${josa(life.given.m, '으로/로')}` : `이 시대에 어울리는 ‘${life.name}’${josa(life.name, '으로/로')}`} 정해집니다.${Array.isArray(era.names) ? '' : ' 옛 기록에 나오는 이름입니다.'}</p>`,
    foot: `<div class="name"><label for="name">이름을 지어 주세요</label><input id="name" type="text" maxlength="8" autocomplete="off" placeholder="${both ? '' : life.name}"></div>
      ${life.gender ? btn('계속하기', 'data-id="go"') : `${btn('여자아이로 태어나기', 'data-id="f"')}${btn('남자아이로 태어나기', 'data-id="m"')}`}` });
  on('[data-id]', (id) => { const name = app.querySelector('#name').value; act(() => { G.setName(s, name); if (id === 'go') G.afterBirth(s); else G.setGender(s, id); }); });
}
const helps = (id) => `이 기억이 도움 되는 장면: ${G.opens(s.life.era, id, s.life.startAge, s.life.out).map((x) => `‘${x}’`).join(', ')}`;
function memory() {
  let picked = null;
  const list = G.useful(s);
  if (list.length === 1) { // 한 장뿐이면 고를 것이 없으니 이야기로 보여 줘요
    const [m] = list; const d = MEMORIES[m.id];
    show({ pic: place('soul'), title: '손에 쥐고 온 기억',
      html: `<p>갓 태어난 ‘${s.life.name}’의 작은 손이 꼭 쥐어져 있어요. 펴 보니 전생의 기억 하나가 들어 있어요.</p>
      <p class="gain"><b>${d.name}</b>. ${m.scene}.</p>
      <p class="soft">${helps(m.id)}. 힘든 점: ${d.burden}</p>`,
      foot: btn('계속하기', 'data-go') });
    app.querySelector('[data-go]').addEventListener('click', () => act(() => G.setMemory(s, m.id)));
    return;
  }
  show({ pic: place('soul'), title: '손에 쥐고 갈 기억 하나',
    html: `<p>갓 태어난 ‘${s.life.name}’의 작은 손이 꼭 쥐어져 있어요. 전생의 기억 가운데 하나만 가지고 태어날 수 있습니다. 카드를 눌러 하나를 고릅니다.</p>
    <div class="cards">${list.map((m) => { const d = MEMORIES[m.id]; return `<button type="button" class="option" data-id="${m.id}" aria-pressed="false"><strong>${d.name}</strong><span>${m.scene}</span><span>${helps(m.id)}</span><span>힘든 점: ${d.burden}</span></button>`; }).join('')}</div>`,
    foot: `${btn('기억 없이 태어나기', 'data-none', true)}${btn('이 기억을 쥐고 태어나기', 'data-take disabled')}` });
  const take = app.querySelector('[data-take]');
  on('.option', (id) => { picked = id; app.querySelectorAll('.option').forEach((c) => c.setAttribute('aria-pressed', c.dataset.id === id)); take.disabled = false; });
  take.addEventListener('click', () => act(() => G.setMemory(s, picked)));
  app.querySelector('[data-none]').addEventListener('click', () => act(() => G.setMemory(s, null)));
}
function wish() {
  const era = G.eraOf(s);
  const old = s.life.wish && era.wishes[s.life.wish].name;
  const empty = !old && s.mode === 'story' && s.soul.books.length && !s.soul.memories.length;
  const list = G.wishesOf(s);
  if (list.length === 1) { // 남은 목표가 하나뿐이면 고를 것이 없으니 이야기로 보여 줘요
    const [id, w] = list[0];
    show({ pic: place(era.home), title: '새 목표가 생겼어요',
      html: `<p class="gain">목표 ‘${old}’${josa(old, '을/를')} 벌써 이루었어요! 이룬 것은 생애록에 그대로 남아요.</p>
      <p>‘${s.life.name}’${josa(s.life.name, '은/는')} 남은 날에 하고 싶은 일이 하나 더 떠올랐어요.</p>
      <p class="gain"><b>${w.name}</b>. ${w.desc}</p>`,
      foot: btn('계속하기', 'data-go') });
    app.querySelector('[data-go]').addEventListener('click', () => act(() => G.setWish(s, id)));
    return;
  }
  show({ pic: place(era.home), title: old ? '새 목표 정하기' : '이번 생의 목표',
    html: `${old ? `<p class="gain">목표 ‘${old}’${josa(old, '을/를')} 벌써 이루었어요! 이룬 것은 생애록에 그대로 남아요.</p>` : ''}
    ${empty ? '<p class="gain">지난 생에서 가져온 기억이 없습니다. 기억이 없어도 이번 생을 끝까지 살 수 있습니다. 누군가와 나누거나, 누군가를 돌보거나 가르치면 그 일이 다음 생의 기억이 됩니다.</p>' : ''}
    <p>‘${s.life.name}’${josa(s.life.name, '은/는')} ${old ? '남은 날에 무엇을 더' : '무엇을'} 이루며 살고 싶을까요? 살면서 목표를 이루면 알려 줍니다. 정답은 없습니다. 이루지 못해도 이야기는 끝까지 이어집니다.</p>`,
    foot: list.map(([id, w]) => pickBtn(`data-id="${id}"`, w.name, '자세히 보기')).join('') });
  on('.pick', (id) => open_('wish', id));
}

function look() { // 나이대가 바뀔 때: 그림과 막대로 지금 상태를 보고 힘쓸 일을 하나 골라요. 달라진 까닭과 숫자는 접어 둬요
  const { life } = s; const list = G.lookBack(s); const wish = G.eraOf(s).wishes[life.wish];
  const card = (x) => {
    const full = x.k === 'skill' ? 10 : ['food', 'wealth'].includes(x.k) ? Math.max(12, x.now + x.plus) : 100;
    const move = Math.sign(x.now - x.old);
    return `<button type="button" class="option" data-id="${x.k}" ${x.plus ? '' : 'disabled'}>${icon(x.k)}
      <span class="label">${NAMES[x.k]}${x.word === 'low' ? ` <span class="lv low">${x.name}</span>` : ''}${move ? ` <span class="move ${move > 0 ? 'up' : 'down'}">${move > 0 ? '▲<span> 늘어남</span>' : '▼<span> 줄어듦</span>'}</span>` : ''}</span>
      <span class="gauge ${x.word ?? ''}" role="img" aria-label="지금 ${x.now}, 고르면 ${x.now + x.plus}"><i style="width:${x.now / full * 100}%"></i><i class="more-if" style="width:${x.plus / full * 100}%"></i></span>
      <span class="do">${x.plus ? FOCUS[x.k] : '이미 가득 참'}</span></button>`;
  };
  show({ title: '앞으로 무엇에 힘쓸까요?', status: statusOf(`${G.node(s).until}살`), kind: 'look',
    html: `<p>하나를 고르면 <span class="swatch" role="img" aria-label="줄무늬 칸"></span>만큼 늘어납니다.</p>
    <div class="cards">${list.map(card).join('')}</div>
    <details><summary>왜 달라졌는지 보기</summary><ul class="why">${list.map((x) => `<li><b>${NAMES[x.k]}</b> ${x.old === x.now ? `${x.now}, 그대로` : `${x.old} → ${x.now}${x.why ? `. ${x.why} ${x.v > 0 ? '+' : '−'}${Math.abs(x.v)}` : ''}`}${x.warn ? `. <span class="lv low">${x.warn}</span>` : ''}</li>`).join('')}</ul>
    <p class="soft">이번 생의 목표 ‘${wish.name}’: ${STAGE[G.goal(s).stage]}.</p>${list[0].again ? '<p class="soft">고른 것은 해가 지나면 한 번 더 늘어납니다.</p>' : ''}</details>` });
  on('.option', (id) => act(() => G.setFocus(s, id)));
}
function passage(n) {
  const tell = teller();
  const { life } = s; const { fx, hungry, earned } = life.result;
  const lines = (typeof n.lines === 'function' ? n.lines(life) : n.lines).map((l) => tell(G.say(s, l)));
  scene(n, { title: G.say(s, n.title),
    html: `<div aria-live="polite">${lines.map((l) => `<p class="line yet${n.sky && l.startsWith('<b>') ? ' fact' : ''}">${l}</p>`).join('')}</div>
    <div class="after yet">${hungry ? '<p>먹을 것이 모자라 배를 곯았어요. 몸이 약해졌어요.</p>' : ''}${earned ? `<p class="soft">‘${G.eraOf(s).jobs[life.path].name}’ 일을 하며 ${{ trust: '사람들의 믿음을 얻었어요', morale: '기운을 얻었어요', health: '몸이 튼튼해졌어요' }[earned] ?? `${NAMES[earned]}${josa(NAMES[earned], '을/를')} 벌었어요`}.</p>` : ''}${life.result.faded ? '<p class="soft">해가 지나며 사람들이 나를 전보다 조금 덜 믿어요.</p>' : ''}${life.result.focus ? `<p class="gain">‘${FOCUS[life.result.focus]}’에 계속 힘쓴 덕분에 ${NAMES[life.result.focus]}${josa(NAMES[life.result.focus], '이/가')} 더 늘었어요.</p>` : ''}${chips(fx)}${warned()}${works(n)}</div>`,
    foot: `${btn('한꺼번에 보기', 'data-all', true)}${btn('', 'data-next')}` });
  const hidden = () => [...app.querySelectorAll('.line.yet')];
  const button = app.querySelector('[data-next]'); const all = app.querySelector('[data-all]'); let timer;
  const step = () => {
    clearTimeout(timer);
    const line = hidden()[0]; line?.classList.remove('yet');
    const left = hidden().length;
    button.textContent = left ? '다음 이야기' : '계속하기';
    if (!left) { app.querySelector('.after').classList.remove('yet'); all.remove(); hold(); }
    fit();
    if (line) { const box = scroller(); if (box.scrollHeight > box.clientHeight) reveal(line, line.previousElementSibling ? smooth() : 'auto'); }
    hint();
    if (left && AUTO[pace]) timer = setTimeout(step, AUTO[pace]);
  };
  button.addEventListener('click', () => (hidden().length ? step() : act(() => G.advance(s))));
  all.addEventListener('click', () => { const first = hidden()[0]; hidden().slice(1).forEach((p) => p.classList.remove('yet')); step(); reveal(first); });
  stopNow = () => clearTimeout(timer);
  step();
}

// 얻는 것과 잃는 것을 짧게 보여 줘요
const effect = (keys, sign, name) => (keys.length ? `<span>${name ? `${name}: ` : ''}${keys.map((k) => NAMES[k]).join('·')} ${sign}</span>` : '');
function stakes(c) { // cost: 고르면 어떻게 되든 잃는 것, win: 잘되면 얻는 것, lose: 안되면 더 잃는 것
  const outs = G.outcomesOf(s.life, c).map((o) => o.fx ?? {});
  const keys = Object.keys(NAMES);
  const cost = keys.filter((k) => outs.every((fx) => fx[k] < 0));
  if (!c.check) return { cost: [], win: keys.filter((k) => outs[0][k] > 0), lose: cost }; // 결과가 정해진 일
  return { cost, win: keys.filter((k) => outs[0][k] > 0), lose: keys.filter((k) => outs[2][k] < 0 && !cost.includes(k)) };
}
// 성공할 가능성: 낮으면 빨강, 보통이면 파랑, 높으면 초록. 칸 수로도 알 수 있어요 (색은 game.css)
const CHANCE = { low: '낮음', even: '보통', high: '높음' };
const details = (o) => `<p>가능성이 달라진 까닭</p><ul class="steps">${o.reasons.map((r) => `<li class="${r.up ? 'hot' : 'cold'}"><b>${r.up ? '높아짐' : '낮아짐'}</b><span>${r.text}</span></li>`).join('')}</ul>`;
const memoryOf = (c) => c.memory && s.soul.memories.find((m) => m.id === c.memory);
function choice(n) {
  const tell = teller();
  const cards = G.choices(s).map((c) => {
    const o = c.check && G.odds(s.life, c.check); const label = G.say(s, c.label);
    const { cost, win, lose } = stakes(c); const short = G.outcomesOf(s.life, c).find((x) => x.short);
    const name = c.job && G.eraOf(s).jobs[c.job].name;
    const why = c.memory ? '전생의 기억이 떠올라 고를 수 있음' : c.job ? `${name}${josa(name, '이라서/라서')} 할 수 있는 일` : c.shut ? G.say(s, c.note) : ''; // 특별한 선택지가 열린 까닭
    const fx = [effect(win, '+', o && '성공'), effect(lose, '−', o && '실패'), effect(cost, '−', '언제나')].join('');
    return `<div class="choice"><button type="button" class="pick" data-id="${c.id}">
      ${why ? `<span class="tag">${why}</span>` : ''}<span class="label">${label}</span>
      ${o ? `<span class="chance ${o.word}"><i></i><i></i><i></i> 성공 가능성 ${CHANCE[o.word]}</span>` : ''}${fx ? `<span class="fx">${fx}</span>` : ''}${c.note && !c.shut ? `<span class="meta">${G.say(s, c.note)}</span>` : ''}${short ? `<span class="meta">${short.fx.health > 0 ? '가진 것이 모자라 조금만 나음' : '내줄 것이 모자라 몸으로 메워야 함'}</span>` : ''}</button>
      ${o?.reasons.length || memoryOf(c) ? `<button type="button" class="more" data-why="${c.id}" aria-label="${label} 자세히 보기">?</button>` : ''}</div>`;
  }).join('');
  scene(n, { title: G.say(s, n.title), html: `<p>${tell(G.say(s, n.text))}</p>${works(n)}${n.why ? `<p class="soft tip">${tell(G.say(s, n.why))}</p>` : ''}`, foot: cards });
  on('.pick', (id) => act(() => G.choose(s, id)));
  app.querySelectorAll('[data-why]').forEach((b) => b.addEventListener('click', () => open_('why', b.dataset.why)));
}
function job(n) { // 앞선 선택을 더해 나온 일 셋 가운데 하나를 골라요
  const tell = teller();
  const list = G.jobs(s); const all = G.eraOf(s).jobs; const { life } = s;
  const shut = Object.values(all).filter((j) => j.need && !j.need(life) && j.need({ ...life, gender: life.gender === 'm' ? 'f' : 'm' })).map((j) => j.name); // 성별 때문에 빠진 일은 까닭을 알려 줘요
  scene(n, { title: G.say(s, n.title), kind: 'jobs',
    html: `<p>${tell(G.say(s, n.text))}</p>${shut.length ? `<p class="soft">그때는 대개 ${life.gender === 'm' ? '여자' : '남자'}가 맡던 일이라 이번 생에는 고를 수 없습니다: ${shut.join(', ')}.</p>` : ''}<p class="soft tip">${n.why}</p>`,
    foot: list.map((j, i) => pickBtn(`data-id="${j.id}"`, all[j.id].name, `${all[j.id].desc}<span class="because">${(j.reasons.length ? j.reasons : ['해 본 적은 없지만 자리가 비어 있음.']).map((x) => `<span>${x}</span>`).join('')}</span>`, i ? '' : '가장 어울리는 일')).join('') });
  on('.pick', (id) => act(() => G.setJob(s, id)));
}
function mini(n) {
  const tell = teller();
  const game = GAMES[n.game]; const opts = n.opts ?? {};
  scene(n, { title: G.say(s, n.title), html: `<p>${tell(G.say(s, n.text))}</p><p class="gain">${opts.how ?? game.how}</p><p class="soft tip">${tell(G.say(s, n.why))}</p>`,
    foot: `${btn('시작하기', 'data-start="1"')}${btn('천천히 하기', 'data-start="0.6"', true)}${btn('이야기로 넘기기', 'data-pass', true)}` });
  const done = (score, great) => act(() => G.finishMini(s, score, great));
  on('[data-start]', (_, b) => { // 하는 동안에는 그림과 상태를 접고 넓게 써요
    footer.querySelectorAll('[data-start]').forEach((x) => x.remove()); setSpeed(Number(b.dataset.start));
    app.className = 'playing'; article.innerHTML = `<p class="gain">${opts.how ?? game.how}</p><div class="box"></div>`; article.scrollTop = 0; hint();
    stopNow = game.play(article.querySelector('.box'), done, opts); hint();
  });
  app.querySelector('[data-pass]').addEventListener('click', () => done(null));
}
function quiz(n) {
  const v = G.quizView(s);
  const [level, name, intro] = {
    retry: ['다시 만난 문제', '이번에는 맞혀 봐요', '지난번에 틀린 문제를 다르게 묻겠습니다. ' + (n.retryAll ? '맞히면 도감이 열립니다.' : '맞히면 잃은 것을 조금 돌려받습니다.')],
    review: ['전생에서 틀린 문제', n.title, n.text],
    new: [v.topic.level === 'deep' ? '맞혀 봐요 · 조금 어려워요' : '맞혀 봐요', G.say(s, n.title), G.say(s, n.text)],
  }[v.kind];
  const again = v.tried.length > 0;
  scene(n, { title: again ? '한 번 더 풀어 봐요' : name, kind: 'quiz',
    html: `<p class="level">${level}</p>${again ? (v.left === 1 || !v.story.length ? `<p class="fact"><b>힌트</b> ${v.hint}</p>` : '') : `<p>${intro}</p>`}
    <p class="ask">${v.ask}</p>${again && v.story.length ? `<p>${btn('중요 스토리 보기', 'data-story', true)}</p>` : ''}`,
    foot: v.options.map((o) => `<div class="choice"><button type="button" class="pick" data-id="${o.i}" ${v.tried.includes(o.i) ? 'disabled' : ''}><span class="label">${o.text}</span></button></div>`).join('') });
  on('.pick', (id) => act(() => G.answer(s, Number(id))));
  app.querySelector('[data-story]')?.addEventListener('click', () => open_('story'));
}
function result(n) {
  const tell = teller();
  const r = s.life.result;
  if (r.quiz) {
    const v = G.quizView(s);
    if (r.more) scene(n, { title: '아쉬워요, 틀렸어요', kind: 'quiz', html: `<p class="ask">${v.ask}</p>
      <div class="option wrong">내가 고른 답: ${v.options.find((o) => o.i === r.picked).text}</div>${chips(r.fx)}
      <p>${v.story.length ? '답은 지나온 이야기 속에 있습니다. 다시 읽고' : '힌트를 보고'} 풀어 보세요. 이 문제는 ${v.left}번 더 풀 수 있습니다.</p>`,
      foot: v.story.length ? btn('바로 다시 풀기', 'data-next', true) + btn('중요 스토리 보기', 'data-story') : btn('힌트 보고 다시 풀기', 'data-next') });
    else scene(n, { title: r.right ? '맞았어요!' : '아쉬워요, 틀렸어요', kind: 'quiz', html: `<p class="ask">${v.ask}</p>
      <div class="cards">${v.options.map((o) => `<div class="option ${o.i === 0 ? 'right' : o.i === r.picked ? 'wrong' : ''}">${o.i === 0 ? '정답: ' : o.i === r.picked ? '내가 고른 답: ' : ''}${o.text}</div>`).join('')}</div>
      <p>${v.why}</p>${chips(r.fx)}${r.wit ? '<p class="gain"><b>슬기</b>를 얻었습니다! 하던 일이 실패하면 배운 것을 떠올려 한 번 더 해 볼 수 있습니다.</p>' : ''}${record(v.topic.id)}${photo(v.topic.id)}<p class="soft">${r.right ? `도감에서 ‘${v.topic.name}’ 설명이 열렸습니다.` : v.kind === 'retry' ? '도감의 설명은 아직 잠겨 있습니다. 다음 생의 어린 시절에 다시 묻겠습니다.' : v.kind === 'review' ? '도감의 설명은 아직 잠겨 있습니다. 위의 설명을 기억해 두세요.' : '나중에 같은 내용을 다른 문제로 다시 묻겠습니다. 위의 설명을 기억해 두세요.'}</p>`,
      foot: btn('계속하기', 'data-next') });
  } else {
    const word = { good: '성공!', mid: '반만 성공했어요.', bad: '실패했어요.' }[r.grade];
    const { scene: old } = r; // 고르기 전에 읽은 글. 예전 저장에는 없어요
    scene(n, { title: old?.title ?? G.say(s, n.title), html: `${old ? `${old.text ? `<p>${tell(old.text)}</p>` : ''}${old.why ? `<p class="soft tip">${tell(old.why)}</p>` : ''}` : ''}
      <div class="outcome" tabindex="-1">${n.type === 'mini' ? '' : `<p><b class="mine">내 선택</b> ${r.label}</p>`}
      <p><b class="mine">결과</b> ${word ? `<b class="grade ${r.grade}">${r.again ? '다시 해 봤더니 ' : ''}${word}</b> ` : ''}${tell(r.text)}</p>${r.more ? `<p><strong>${r.more}</strong></p>` : ''}${r.short ? `<p>${r.fx.health > 0 ? '가진 것이 모자라서 몸이 조금만 나았어요.' : '내줄 것이 모자라서, 끼니를 거르고 남의 일을 해서 갚았어요.'}</p>` : ''}${chips(r.fx)}${warned()}</div>
      ${r.gained && !s.life.try ? `<p class="gain">이 일은 다음 생에서도 떠오를 거예요. 기억 카드 <b>‘${MEMORIES[r.gained].name}’</b>${josa(MEMORIES[r.gained].name, '을/를')} 얻었어요.</p>` : ''}
      ${r.closer ? `<p class="step">이번 생의 목표 ‘${G.eraOf(s).wishes[s.life.wish].name}’에 한 걸음 다가갔어요.</p>` : ''}
      ${s.life.heir && n.id === 'heir' ? '<p class="gain">환생한 것이 아니라 같은 집의 식구로 이어 삽니다. 먹을 것과 재산은 그대로 받습니다. <b>이웃의 믿음은 앞사람과 달리 보통에 가깝게</b> 시작합니다. 나머지는 내가 쌓아야 합니다.</p>' : ''}
      ${works(r)}${n.fact ? `<p class="fact"><b>알아 두기</b> ${tell(G.say(s, n.fact))}</p>${photo(`${s.life.era}.${n.id}`)}` : ''}`,
      foot: `${s.life.redo ? btn('슬기를 써서 다시 해 보기', 'data-redo', true) : ''}${btn('다음 이야기', 'data-next')}` });
    const out = article.querySelector('.outcome'); out.focus({ preventScroll: true }); reveal(out);
  }
  app.querySelector('[data-next]').addEventListener('click', () => act(() => G.next(s)));
  app.querySelector('[data-redo]')?.addEventListener('click', () => act(() => G.redo(s)));
  app.querySelector('[data-story]')?.addEventListener('click', () => open_('story'));
}

// ── 생애록 ──
const topicName = (id) => TOPICS.find((t) => t.id === id).name;
const quizMark = (q) => (q.right ? '맞음' : q.again ? '다시 풀어 맞음' : '다음에 다시 풀 문제');
function linkText(b) {
  if (!b.link) return '';
  const name = MEMORIES[b.link.id].name;
  const { used } = b.link;
  const end = used.length ? `그 기억 덕분에 할 수 있었던 일이에요. ${used.map((u) => `${u.age}살, ${u.text}`).join(' ')}` : '하지만 이번 생에서는 그 기억이 떠오른 선택을 고르지 않았어요.';
  return `${b.link.scene}. 그 기억 ‘${name}’${josa(name, '이/가')} ${b.name}에게 이어졌어요. ${end}`;
}
const gainedText = (id) => `<b>${MEMORIES[id].name}</b>${MEMORIES[id].spark}`;
function bookHtml(b, end = '') { // end: 마지막 장에 덧붙일 것
  const era = ERAS[b.era]; const best = b.log.filter((l) => l.key); const rest = b.log.filter((l) => !l.key);
  const scenes = [rest[0], ...best, ...rest.slice(-2)].filter(Boolean).slice(0, 4).sort((x, y) => x.age - y.age);
  const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const part = (head, body) => `<h3>${head}</h3>${body}`;
  const split = (head, items, max = 170) => { // 긴 목록은 한 장에 max자쯤까지만 담고 다음 장으로 넘겨요
    const pages = [[]]; let size = 0;
    for (const i of items ?? []) {
      const n = i.replace(/<[^>]+>/g, '').length;
      if (size && size + n > max) { pages.push([]); size = 0; }
      pages.at(-1).push(i); size += n;
    }
    return size ? pages.map((p, i) => part(`${head}${pages.length > 1 ? ` <small>${i + 1}/${pages.length}</small>` : ''}`, list(p))) : [];
  };
  const pages = [
    part('기억에 남는 일', `${list(scenes.map((l) => `<b>${l.age}살</b>${l.text}`))}<blockquote>${b.voice}</blockquote>`),
    ...(b.link ? [part('이어진 기억', `<p class="link">${linkText(b)}</p>`)] : []),
    `${b.first ? part(`먼저 이룬 목표: ${b.first.name}`, `<p><strong>이룸.</strong> ${b.first.text}</p>`) : ''}${part(`${b.first ? '새로 정한 목표' : '이번 생의 목표'}: ${b.wish.name}`, `<p><strong>${['이루지 못함', '조금 이룸', '이룸'][b.wish.stage]}.</strong> ${b.wish.text}</p>`)}`,
    ...split('내가 남긴 것과 그 뒤', b.after),
    ...(b.heir ? split(`살림을 이은 사람: ${b.heir.who} ${b.heir.name}`, b.heir.log.map((l) => `<b>${l.age}살</b>${l.text}`).concat(b.heir.after.map((x) => `<b>그 뒤</b>${x}`))) : []),
    ...split('더 오래 살았다면 겪었을 일', b.missed?.map((x) => `<b>${x.when}</b>${x.text}`)),
    ...split('고르지 않은 길', b.roads.map((r) => `<b>${r.title}</b>‘${r.took}’${josa(r.took.at(-1), '을/를')} 골랐어요.<br>${r.others.map((o) => (o.road ? `‘${o.label}’였다면? ${o.road}` : `${o.label}도 있었어요.`)).join('<br>')}`), 0),
    ...(b.writes?.length ? [part('내가 남긴 말', b.writes.map((w) => `<p class="soft">${w.age}살, ${w.ask}</p><blockquote>${esc(w.text)}</blockquote>`).join(''))] : []),
    `${part('배운 것', list(b.quizzes.map((q) => `<b>${topicName(q.topic)}</b>${quizMark(q)}`)))}`,
    `${b.gained.length ? part('남은 기억', list([...new Set(b.gained)].map(gainedText))) : ''}${part('살면서 한 일 모두', `<details><summary>${b.log.length}가지 일 펼쳐 보기</summary>${list(b.log.map((l) => `<b>${l.age}살</b>${l.text}`))}</details>`)}${end}`,
  ];
  return `<div class="book flip" tabindex="0" role="group" aria-label="${b.name}의 생애록">${pages.map((p) => `<section>${p}</section>`).join('')}</div>
    <div class="turn"><button type="button" class="btn quiet" data-turn="-1">이전 장</button><span aria-live="polite"></span><button type="button" class="btn" data-turn="1">다음 장</button></div>`;
}
// 생애록을 카드뉴스처럼 한 장씩 넘겨요. 단추로도, 손가락으로 밀어서도 넘길 수 있어요. done: 마지막 장에서 ‘다음 장’ 자리에 나올 단추
function flip(root, done) {
  const box = root.querySelector('.flip'); const [prev, count, next] = root.querySelector('.turn').children;
  const total = box.children.length; let now = 0; let timer;
  const mark = () => {
    count.textContent = `${now + 1} / ${total}`;
    prev.style.visibility = now ? '' : 'hidden'; next.style.visibility = now < total - 1 || done ? '' : 'hidden';
    next.textContent = done && now === total - 1 ? done.label : '다음 장';
    for (const page of box.children) page.scrollTop = 0; // 새 장은 첫 줄부터 보여 줘요
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView();
  };
  const turn = (by) => {
    now = Math.max(0, Math.min(total - 1, now + by)); mark(); hold();
    box.scrollTo({ left: now * box.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  prev.addEventListener('click', () => turn(-1)); next.addEventListener('click', () => (now < total - 1 ? turn(1) : done.go()));
  box.addEventListener('scroll', () => { // 밀기가 멈추면 어느 장인지 다시 세요
    clearTimeout(timer);
    timer = setTimeout(() => { const at = Math.round(box.scrollLeft / box.clientWidth); if (box.clientWidth && at !== now) { now = at; mark(); hold(); } }, 120);
  });
  new ResizeObserver(() => { box.scrollLeft = now * box.clientWidth; }).observe(box); // 화면을 돌리거나 접었다 펴도 보던 장에 있어요
  mark();
}
const bookHead = (b) => `${ERAS[b.era].name} · ${ERAS[b.era].when.split(' · ')[1]} · ${b.age}살까지 · ${ERAS[b.era].roles[b.role].name}${b.job ? ` · ${b.job}` : ''}`;
function imageInfo(b) {
  const css = getComputedStyle(document.documentElement);
  const plain = (t) => t.replace(/<[^>]+>/g, '');
  const best = b.log.filter((l) => l.key);
  return {
    title: `${b.name}의 생애록`, sub: bookHead(b), era: ERAS[b.era].name, page: css.getPropertyValue('--page').trim(), accent: css.getPropertyValue('--accent').trim(),
    sections: [
      { head: '기억에 남는 일', lines: [...best, ...b.log.filter((l) => !l.key).slice(-3)].sort((x, y) => x.age - y.age).map((l) => `${l.age}살  ${l.text}`) },
      { head: '남은 사람의 기억', lines: [b.voice] },
      ...(b.link ? [{ head: '이어진 기억', lines: [plain(linkText(b))] }] : []),
      ...(b.first ? [{ head: `먼저 이룬 목표: ${b.first.name}`, lines: [b.first.text] }] : []),
      { head: `${b.first ? '새로 정한 목표' : '이번 생의 목표'}: ${b.wish.name}`, lines: [b.wish.text] },
      ...(b.heir ? [{ head: `살림을 이은 사람: ${b.heir.who} ${b.heir.name}`, lines: b.heir.log.map((l) => `${l.age}살  ${l.text}`) }] : []),
      { head: '중요한 선택', lines: b.roads.map((r) => `${r.title} → ${r.took}`) },
      { head: '배운 것', lines: b.quizzes.map((q) => `${topicName(q.topic)}: ${quizMark(q)}`) },
      ...(b.writes?.length ? [{ head: '내가 남긴 말', lines: b.writes.map((w) => `“${w.text}”`) }] : []),
    ],
  };
}
function book() {
  const free = s.mode === 'free'; const b = (free ? s.soul.archive : s.soul.books).at(-1); const last = !free && s.soul.books.length === ERA_ORDER.length;
  show({ title: `${b.name}의 생애록`, kind: 'pages', html: `<p class="when">${bookHead(b)}</p>${bookHtml(b, '<button class="btn quiet" data-image>결과 그림 저장하기</button>')}` });
  app.querySelector('[data-image]').addEventListener('click', () => saveBook(imageInfo(b), `${b.name}의 생애록.png`));
  const label = free ? '다른 시대 고르기' : last ? '영혼 이야기 보기' : `${ERAS[ERA_ORDER[s.soul.books.length]].name}에 다시 태어나기`;
  flip(article, { label, go: () => act(() => G.reincarnate(s)) }); // 끝까지 넘겨야 다음 생으로 가요
}
function soul() {
  const { books, codex } = s.soul; const links = books.filter((b) => b.link?.used.length);
  const open = TOPICS.filter((t) => codex[t.id]).length;
  show({ pic: place('soul'), title: `${ORDER[books.length - 1]} 번의 삶이 모두 나였어요`,
    html: `<p>${ERAS[books[0].era].name}의 ${books[0].name}에서 ${ERAS[books.at(-1).era].name}의 ${books.at(-1).name}까지, 참 많이도 태어났어요. 이제 조금 알 것 같아요. 역사는 이름난 사람만이 아니라, 이렇게 하루를 살아 낸 사람들이 이어 온 거예요.</p>
    <div class="book"><section><h3>내가 살았던 사람들</h3><ul>${books.map((b) => `<li><b>${ERAS[b.era].name}</b>${b.name}${b.job ? `, ${b.job}` : ''}. ${b.voice}</li>`).join('')}</ul></section></div>
    ${links.length ? links.slice(-4).map((b) => `<p class="link">${linkText(b)}</p>`).join('') : '<p class="link">이번에는 전생의 기억으로 열린 선택을 고르지 않았습니다. ‘전생의 기억이 떠올라’라고 적힌 선택지를 고르면 기억이 이어집니다.</p>'}
    <p>도감 ${TOPICS.length}가지 가운데 ${open}가지가 열렸습니다.</p>
    <p class="soft">다시 시작해도 도감과 생애록은 남습니다.</p>`,
    foot: `${btn('도감 보기', 'data-id="codex"', true)}${btn('처음부터 다시 살아 보기', 'data-id="again"')}` });
  on('[data-id]', (id) => (id === 'codex' ? open_('codex') : act(() => { s = G.restart(s); })));
}

// ── 위쪽 단추 ──
// 이름표를 누르면 나오는 짧은 설명
function about() {
  const { life } = s; const era = G.eraOf(s); const job = era.jobs[life.path]; const goal = G.goal(s); const st = life.stats;
  const role = era.roles[life.role]; const gender = { f: '여자', m: '남자' }[life.heir?.gender ?? life.gender];
  const age = when(G.node(s));
  return [
    ['who', [gender, age].filter(Boolean).join(' · '), `${era.roleTitle}: ${role.name}. ${role.desc}${tree()}`],
    ['health', `건강 ${st.health}`, '몸이 튼튼한 정도입니다. 낮으면 큰 병을 이기기 어렵고, 먹을 것이 모자라면 줄어듭니다.'],
    ['morale', `사기 ${st.morale}`, '기운과 자신감입니다. 70이 넘으면 어떤 일이든 성공하기 조금 쉬워지고, 30보다 낮으면 어려워집니다.'],
    ['trust', `신뢰 ${st.trust}`, '사람들이 나를 믿는 정도입니다. 높으면 부탁하고 설득하는 일이 잘됩니다. 해가 지나면 조금씩 줄어듭니다.'],
    ['food', `식량 ${st.food}`, '모아 둔 먹을 것입니다. 해가 지날 때마다 먹고, 모자라면 건강이 나빠집니다.'],
    ...(era.wealth ? [['wealth', `재산 ${st.wealth}`, '모아 둔 돈과 물건입니다. 식량이 모자라면 재산으로 사 먹습니다.']] : []),
    ['skill', `기술 ${st.skill}`, '배우고 익힌 솜씨입니다. 10까지 늘고, 높을수록 솜씨가 필요한 일이 잘됩니다.'],
    ...(life.heir ? [] : [['talent', `타고난 재능: ${TALENTS[life.talent].name}`, TALENTS[life.talent].desc],
    ...(job ? [['job', `하는 일: ${job.name}`, `${job.desc.slice(0, -1)}입니다. 이 일에 맞는 선택은 더 잘되고, 해마다 얻는 것도 있습니다.`]] : []),
    ['goal', `이번 생의 목표: ${era.wishes[life.wish].name}`, `${era.wishes[life.wish].desc} 지금까지는 ${STAGE[goal.stage]}.${life.first ? ` ‘${era.wishes[life.first].name}’${josa(era.wishes[life.first].name, '은/는')} 먼저 이루었습니다.` : ''}`],
    ]),
    ...(life.memory && !life.heir ? [['memory', `전생의 기억: ${MEMORIES[life.memory].name}`, '맞는 장면에서 새 선택지가 열립니다.']] : []),
    ...(life.wit ? [['wit', '슬기', '퀴즈를 맞혀 얻은 것입니다. 하던 일이 실패하면 한 번 더 해 볼 수 있습니다.']] : []),
    ...(life.tool ? [['tool', '잘 드는 뗀석기', '돌을 아주 잘 떼어 만든 날카로운 도구입니다. 사냥과 고기 손질이 더 잘됩니다.']] : []),
  ];
}
const DIALOGS = {
  wish: (id) => { // 목표를 누르면 설명을 크게 보여 주고, 여기서 정해요
    const w = G.eraOf(s).wishes[id];
    return [w.name, `<p class="goal">${w.desc}</p><div class="row">${btn('다른 목표 보기', 'data-back', true)}${btn('이 목표로 정하기', `data-wish="${id}"`)}</div>`];
  },
  me: (id) => { // 누른 것을 맨 위에 보여 줘요
    const list = about().sort((a, b) => (b[0] === id) - (a[0] === id));
    return [s.life.heir?.name ?? s.life.name, `<dl class="about">${list.map(([k, name, text]) => `<div class="${k === id ? 'on' : ''}"><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>`];
  },
  why: (id) => { // 선택지의 ? 단추: 가능성이 달라진 까닭과 떠오른 기억
    const c = G.choices(s).find((x) => x.id === id); const o = c.check && G.odds(s.life, c.check); const old = memoryOf(c);
    return [G.say(s, c.label), `${old ? `<p class="gain">${MEMORIES[c.memory].spark} ${ERAS[old.era]?.name ?? ''}, ${old.scene}이에요.</p>` : ''}${o?.reasons.length ? details(o) : ''}`];
  },
  story: () => { // 틀린 문제의 근거가 된 장면들을 이어서 다시 읽어요
    const v = G.quizView(s);
    return ['중요 스토리', `<p><strong>${v.ask}</strong></p><ol class="story">${v.story.map((k) => `<li><div class="art">${art(k.scene, k.era)}</div><div><p class="when">${ERAS[k.era].name} · ${k.when}</p><h3>${k.title}</h3><p>${k.text}</p></div></li>`).join('')}</ol>
      <div class="row"><button class="btn" data-solve>다시 풀러 가기</button></div>`];
  },
  line: () => {
    const now = ERA_ORDER.indexOf(s.life.era);
    return ['시대 연표', `<ol class="line-up">${ERA_ORDER.map((id, i) => `<li class="${i === now ? 'on' : ''}" ${i === now ? 'aria-current="true"' : ''}><strong>${ERAS[id].name}</strong> <span>${ERAS[id].when.split(' · ')[0]}</span>${i === now ? `<br><b>지금 여기${ERAS[id].zero === undefined ? '' : `, ${G.yearText(s)}`}</b>` : ''}</li>`).join('')}</ol>`];
  },
  codex: () => {
    const codex = s?.soul.codex ?? {};
    return ['도감', ERA_ORDER.map((id) => {
      const list = TOPICS.filter((t) => t.era === id); const n = list.filter((t) => codex[t.id]).length; const full = G.codexDone(codex, id);
      return `<h3>${ERAS[id].name} ${n}/${list.length}${full ? ` · 칭호 ‘${ERAS[id].name} 이야기꾼’` : ''}</h3>
        ${full ? '<p>모두 채웠어요! 금빛 테두리와 칭호를 얻었어요.</p>' : ''}
        <div class="codex ${full ? 'full' : ''}">${list.map((t) => (codex[t.id] ? `<div class="entry"><span class="icon">${t.icon}</span><br><strong>${t.name}</strong><br>${t.note}${record(t.id)}${photo(t.id, true)}</div>` : `<div class="entry shut"><strong>${t.id in codex ? t.name : '아직 만나지 못함'}</strong><br>${t.id in codex ? '퀴즈를 맞히면 설명이 열립니다.' : '살다 보면 만나게 됩니다.'}</div>`)).join('')}</div>${n && photosAt('life:' + id).length ? `<h4>${ERAS[id].name} 사람들의 생활</h4><div class="codex life">${photo('life:' + id, true)}</div>` : ''}`;
    }).join('')];
  },
  books: () => ['지난 생', s && [...s.soul.archive, ...s.soul.books].length ? [...s.soul.archive, ...s.soul.books].reverse().map((b) => `<details class="past"><summary><strong>${b.name}</strong> ${bookHead(b)}</summary>${bookHtml(b)}</details>`).join('') : '<p>아직 끝난 생이 없습니다. 첫 번째 생을 마치면 여기에 남습니다.</p>'],
  menu: () => ['설정', `<h3>이야기 넘기기</h3><div class="speed" role="group" aria-label="이야기 넘기기">${[['tap', '단추로'], ['normal', '저절로 천천히'], ['fast', '저절로 빠르게']].map(([v, l]) => `<button type="button" data-pace="${v}" aria-pressed="${v === pace}">${l}</button>`).join('')}</div>
    <p>하던 이야기는 이 기기에 저절로 저장됩니다. 다른 기기에서는 이어서 할 수 없습니다.</p>
    <p>주인공과 친구들, 그리고 사람들이 나누는 말은 지어낸 것입니다. 역사 속 사건과 이름난 사람, ‘알아 두기’의 내용은 실제 역사입니다.</p>
    <p>처음부터 다시 하면 스토리 모드가 구석기부터 새로 시작되고, 지금 살고 있는 생은 지워집니다. 도감과 끝난 생애록은 남습니다.</p>
    <div class="row"><button class="btn quiet" data-title>첫 화면으로 가기</button><button class="btn quiet" data-reset>처음부터 다시 하기</button></div>`],
};
function open_(id, arg) {
  const [head, body] = DIALOGS[id](arg); const shown = performance.now(); // 연달아 눌러 목표가 바로 정해지지 않게 견줘요
  dialog.innerHTML = `<div class="dhead"><h2>${head}</h2><button type="button" data-close>닫기</button></div>${body}`;
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.querySelectorAll('[data-pace]').forEach((b) => b.addEventListener('click', () => { pace = b.dataset.pace; save(); dialog.querySelectorAll('[data-pace]').forEach((x) => x.setAttribute('aria-pressed', x === b)); }));
  dialog.querySelectorAll('.past').forEach((x) => flip(x));
  dialog.querySelector('[data-back]')?.addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-wish]')?.addEventListener('click', (e) => { if (performance.now() < shown + 450) return; dialog.close(); act(() => G.setWish(s, e.target.dataset.wish)); });
  dialog.querySelector('[data-solve]')?.addEventListener('click', () => { dialog.close(); if (s.screen === 'result') act(() => G.next(s)); });
  dialog.querySelector('[data-title]')?.addEventListener('click', () => { dialog.close(); atTitle = true; render(); });
  dialog.querySelector('[data-reset]')?.addEventListener('click', (e) => {
    if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = '지금 살고 있는 생을 정말 지우시겠습니까? 한 번 더 누르면 지워집니다'; return; }
    s = s ? G.restart(s) : null; save(); dialog.close(); atTitle = true; render();
  });
  dialog.showModal(); dialog.scrollTop = 0;
}
const menu = $('#menu'); // 좁은 화면에서는 메뉴를 접어 둬요
const fold = (on) => { $('#nav').classList.toggle('open', on); menu.setAttribute('aria-expanded', on); };
menu.addEventListener('click', () => fold(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', (e) => { if (e.target !== menu) fold(false); });
const full = $('#full'); // 전체 화면을 지원하지 않는 기기(아이폰)에서는 단추를 숨겨요
full.hidden = !document.fullscreenEnabled;
full.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})));
document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => open_(b.dataset.open)));

function render() {
  if (atTitle || !s) return title();
  if (s.screen === 'node' || s.screen === 'result') {
    const n = G.node(s);
    if (s.screen === 'result') return result(n);
    return { passage, choice, job, mini, quiz }[n.type](n);
  }
  return { prologue, pick, past, look, birth, memory, wish, book, soul, tried }[s.screen]();
}
render();
