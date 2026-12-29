// 수원 두 세대 시제품의 화면이에요. 규칙은 rules.js, 그림은 scene.js에 있어요.
import * as R from './rules.js';
import { village, person, face, PIN } from './scene.js';

const KEY = 'suwon-proto', $ = (q) => document.querySelector(q);
const load = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장이 막혀 있어도 할 수 있어요 */ } };
let s = load(KEY), pick = null, wrong = [], solved = false;
if (s?.v !== 1) s = R.newGame();
let before = null; // 살림 숫자가 바뀐 것을 보여 주려고 기억해요

const isChild = () => ['inherit', 'end', 'tie', 'truth'].includes(s.phase) || s.turn === 4;
const btn = (act, label, cls = '') => `<button class="btn ${cls}" data-act="${act}">${label}</button>`;
const paras = (l) => l.map((t) => `<p>${t}</p>`).join('');
const cause = (id) => { const l = id && R.did(s, id); return l ? `<span class="cause"><b>${l.year}년${l.year < 1800 ? ' 연이네' : ''}</b> ${l.text}</span>` : ''; };

function top() {
  const k = isChild(), h = s.heir || 'dal', o = h === 'dal' ? 'bau' : 'dal';
  const node = (who, name, on) => `<span class="kin ${on ? 'on' : ''}">${face(who, 'calm')}<b>${name}</b></span>`;
  const num = (id, label, v, unit) => `<span class="stat ${before && before[id] !== v ? (v > before[id] ? 'up' : 'down') : ''}">${label} <b>${v}</b>${unit}</span>`;
  $('#top').innerHTML = `<div class="tree" aria-label="가계도"><span class="gen ${k ? '' : 'now'}">${node('yeon', '연이', !k)}${node('bok', '복남', false)}${node('keun', '큰돌', false)}</span><i>→</i><span class="gen ${k ? 'now' : ''}">${s.heir ? node(h, R.HEIRS[h], k) + node(o, R.HEIRS[o], false) : node('dalKid', '달래', false) + node('bauKid', '바우', false)}</span></div>
  <strong class="year">${s.phase === 'intro' ? '수원 · 1794년' : ['heir', 'inherit'].includes(s.phase) ? '1796년에서 1809년으로' : s.phase === 'winter' ? `${R.turn(s).year}년 겨울` : ['end', 'tie', 'truth'].includes(s.phase) ? '1810년' : R.turn(s).when}</strong>
  <div class="stats">${num('grain', '곡식', s.grain, '가마')}${num('cash', '돈', s.cash, '냥')}${s.debt ? num('debt', '빚', s.debt, '가마') : ''}</div>`;
  before = { grain: s.grain, cash: s.cash, debt: s.debt };
}

// 그림의 가로는 늘 다 보이고, 화면이 길면 하늘이 더 보여요.
function frame() { const m = $('#map'), h = Math.min(900, 800 * m.clientHeight / m.clientWidth); return { y: 560 - h, h }; }
function map() {
  const view = frame(), at = (x, y) => `left:clamp(64px, ${x / 8}%, calc(100% - 64px));top:${(100 * (y - view.y)) / view.h}%`;
  let pins = '';
  if (s.phase === 'place') pins = R.places(s).map((p) => { const n = R.count(s, p.id), [x, y] = PIN[p.id], can = pick && R.canPlace(s, pick, p.id);
    return `<button class="pin ${can ? 'can' : ''}" style="${at(x, y)}" data-place="${p.id}"><b>${p.name}</b><span class="slots">${Array.from({ length: p.max }, (_, i) => `<i class="${i < n ? 'full' : ''}"></i>`).join('')}</span><small>${n ? p.gives[n - 1] : p.gives[0]}</small></button>`; }).join('');
  const tags = ['place', 'heir', 'inherit'].includes(s.phase) ? '' : `<span class="tag ours" style="${at(140, 262)}">우리 집</span><span class="tag" style="${at(276, 254)}">${s.deokGone ? '덕이네 빈집' : '덕이네'}</span><span class="tag" style="${s.turn ? at(556, 246) : at(610, 200)}">순돌이네</span>`;
  $('#map').innerHTML = village(s, s.phase === 'intro' ? ['yeon', 'bok', 'keun'] : R.workers(s), view) + tags + pins + '<p id="say" hidden></p>';
}

const TAPS = {
  wall: () => ['아직 돌무더기와 깃발뿐이에요. 깃발을 따라 성벽이 지나가요.', '문이 반쯤 섰어요. 돌이 하나 올라갈 때마다 “영차!” 소리가 나요.', '장안문은 다 섰고 성벽이 옆으로 길어졌어요.', '성벽이 거의 다 이어졌어요. 장안문 지붕에는 참새가 먼저 이사 왔어요.', '아버지와 큰돌 아저씨가 돌을 나르던 성이에요. 이제 이끼가 꼈어요.'][s.turn],
  deok: () => (s.deokGone ? '문이 바람에 덜컹거려요. 아무도 없어요.' : `덕이네와는 ${R.trustWord(s.trust.deok)}.`),
  sun: () => `순돌이네와는 ${R.trustWord(s.trust.sun)}.`,
  home: () => `우리 집 쌀독에는 곡식이 ${s.grain}가마 있어요.`,
  dog: () => (s.turn < 4 ? '순돌이네가 준 강아지예요. 일손으로 안 쳐 줘서 억울하대요. 왈!' : '순돌이네가 준 강아지의 손주예요. 할머니와 똑같이 억울하게 생겼어요.'),
  ox: () => '음매. 풀을 씹느라 대답이 늦어요.',
};
let sayTimer;
function say(t) { const e = $('#say'); e.textContent = t; e.hidden = false; clearTimeout(sayTimer); sayTimer = setTimeout(() => { e.hidden = true; }, 3500); }

const PANELS = {
  intro: () => `<h1>수원, 두 세대의 살림</h1><p>1794년 봄, 임금님이 우리 마을에 성을 쌓기 시작해요.</p><p>연이네 살림을 맡아 <b>일손 세 사람</b>을 어디로 보낼지 정해요. 15년 뒤에는 아이가 자라 그 살림을 물려받아요.</p><p class="soft">연이네와 이웃은 지어낸 사람이고, 성과 가뭄은 진짜 있었던 일이에요.</p>${btn('start', '연이네 살림 시작하기')}`,
  story: () => { const t = R.turn(s), n = s.news; return `<h2>${t.title}</h2>${n && s.turn === 2 ? `<p class="news">${n}</p>` : ''}${paras(t.text)}<p class="fact"><b>진짜 있었던 일</b> ${t.fact}</p>${btn('toPlace', '일손 나누기')}`; },
  place: () => { const left = R.workers(s).filter((w) => !s.at[w]).length;
    return `<h2>누구를 어디로 보낼까요?</h2><p class="soft">사람을 누르고, 그림에서 보낼 곳을 눌러요. 다시 누르면 돌아와요.</p><div class="team">${R.workers(s).map((w) => { const p = R.places(s).find((x) => x.id === s.at[w]); return `<button class="mate ${pick === w ? 'on' : ''}" data-who="${w}">${face(w)}<b>${R.NAMES[w]}</b><span>${p ? p.name : '기다려요'}</span></button>`; }).join('')}</div>${s.turn < 4 ? '<p class="soft">공사장에는 복남이와 큰돌이가 가요. 연이는 밭과 논, 이웃 일을 맡아요.</p>' : ''}<p>한 철 동안 우리 식구는 곡식 <b>${R.N.eat}가마</b>를 먹어요. 지금 쌀독에는 <b>${s.grain}가마</b>가 있어요.</p>${btn('season', left ? `아직 ${left}명이 기다려요` : '이대로 한 철 보내기', left ? 'wait' : '')}`; },
  result: () => `<h2>${R.turn(s).when}, 이렇게 지냈어요</h2><ul class="lines">${s.lines.map(([t, k, c]) => `<li class="${k}">${t}${isChild() ? cause(c) : ''}</li>`).join('')}</ul><h3>같은 때 이웃집은</h3><dl class="near">${s.neighbors.map(([n, t]) => `<dt>${n}</dt><dd>${t}</dd>`).join('')}</dl>${btn('afterResult', { winter: '겨울 준비하기', shop: '살림 정리하기', seed: '늦은 비 소식 듣기' }[R.turn(s).next] ?? '다음 철로')}`,
  winter: () => { const first = s.turn === 1, need = R.need(s), ok = s.grain >= need;
    return `<h2>${first ? '공사가 멈췄어요' : '임금님도 갑인년을 말해요'}</h2>${s.news && !first ? `<p class="news">${s.news}</p>` : ''}<p>${first ? '흉년이 들자 임금님이 백성부터 살리라며 공사를 멈췄어요. 품삯도 뚝 끊겼어요.' : '새 임금 순조가 화성 백성에게 글을 보냈어요. 올해 흉년이 갑인년보다 더 심하대요.'}</p>
    <p class="gauge"><b>겨울을 나려면 곡식 ${need}가마</b><span class="sacks">${Array.from({ length: Math.max(need, s.grain) }, (_, i) => `<i class="${i < s.grain ? 'full' : ''} ${i >= need ? 'extra' : ''}"></i>`).join('')}</span>${ok ? '충분해요!' : `${need - s.grain}가마가 모자라요.`}</p>
    <div class="doors">${R.doors(s).map((d) => `<button data-door="${d.id}" ${d.open ? '' : 'disabled'} class="${d.share ? 'share' : ''}"><b>${d.name}</b><em>${s.used.includes(d.id) && !d.open ? '다녀왔어요' : d.gives}</em>${s.used.includes(d.id) && !d.open ? '' : `<span>${d.why}</span>${first ? '' : cause(d.cause)}`}</button>`).join('')}</div>${btn('endWinter', ok ? '겨울나기' : '아직 곡식이 모자라요', ok ? '' : 'wait')}`; },
  shop: () => `<h2>아이들에게 무엇을 남길까요?</h2><p>공사가 끝났어요! 그동안 모은 <b>${s.cash}냥</b>을 어디에 쓸까요? 여러 개를 골라도 돼요.</p><div class="doors">${R.shop(s).map((d) => `<button data-buy="${d.id}" ${d.own || s.cash < d.cost ? 'disabled' : ''}><b>${d.name}</b><em>${d.own ? '했어요' : d.cost < 0 ? `+${-d.cost}냥` : `${d.cost}냥`}</em><span>${d.why}</span></button>`).join('')}</div>${s.debt ? '<p class="warn">빚을 남기면 밭 절반을 넘겨야 해요.</p>' : ''}${btn('closeShop', '살림 정리 마치기')}`,
  heir: () => `<h2>열세 해가 흘렀어요</h2><p>1797년과 1798년에도 가뭄이 이어졌지만 수원은 저수지 덕분에 피해가 작았대요. 1800년에는 정조 임금이 세상을 떠났어요.</p><p>연이는 이제 허리가 아파요. “살림을 맡아 주겠니?” 한집에서 함께 자란 두 사람이 서로를 봐요.</p><div class="pair"><button data-heir="dal">${face('dal')}<b>딸 달래</b><span>목소리가 제일 커요</span></button><button data-heir="bau">${face('bau')}<b>조카 바우</b><span>큰돌의 아들이에요</span></button></div>`,
  inherit: () => `<h2>연이가 ${R.HEIRS[s.heir]}에게 물려준 것</h2><ul class="legacy">${R.legacy(s).map((l) => `<li class="${l.bad ? 'bad' : ''}"><b>${l.k}</b> ${l.d}${cause(l.c)}</li>`).join('')}</ul>${btn('toChild', '1809년, 내가 살림을 맡아요')}`,
  seed: () => `<h2>늦은 비가 내려요</h2><p>모내기 철이 한참 지나서야 비가 왔어요. 무엇을 심을까요?</p><div class="doors"><button data-seed="memil"><b>메밀 심기</b><span>늦게 심어도 빨리 자라요. 양은 적어요.</span></button><button data-seed="rice"><b>그래도 모 심기</b><span>${s.paddy ? '우리 논은 저수지 바로 옆이라 물을 조금 댈 수 있어요.' : '우리 밭 근처에는 물 댈 곳이 없어요.'}</span>${cause(s.paddy ? 'paddy' : 'nopaddy')}</button></div>`,
  end: () => { const prev = load(`${KEY}-last`); return `<h2>같은 가뭄, 다른 세 집</h2><p class="soft">1794년에서 1810년까지 살림이 이렇게 달라졌어요.</p><div class="record">${R.record(s).map((r) => `<article><h3>${r.name}</h3><p class="was">${r.was}</p><p>${r.now}</p>${r.why.filter(Boolean).map((w) => cause(w.id)).join('')}</article>`).join('')}</div>${prev ? `<p class="prev"><b>지난번 판에서는</b> ${prev}</p>` : ''}${btn('tie', '이웃 아이가 묻는 말에 답하기')}`; },
  tie: () => { const q = R.ties(s)[s.tie]; return `<div class="ask">${face('deok')}<h2>${q.q}</h2></div><p class="soft">15년 전 연이네 살림에서 까닭을 찾아봐요.</p><div class="doors">${q.options.map((o) => { const x = solved && o.id === q.a; return `<button data-tie="${o.id}" ${wrong.includes(o.id) || (solved && !x) ? 'disabled' : ''} class="${x ? 'right' : ''}"><b>${o.year}년</b><span>${o.text}</span></button>`; }).join('')}</div>${solved ? `<p class="news">맞아요! ${R.did(s, q.a).year}년의 일이 1809년까지 이어졌어요.</p>${btn('nextTie', s.tie ? '진짜 기록 보기' : '한 가지 더 물어볼래요')}` : wrong.length ? '<p class="warn">그 일도 있었지만 이번 일의 까닭은 아니에요. 물려받은 것을 떠올려 봐요.</p>' : ''}`; },
  truth: () => `<h2>진짜 기록에 남은 말</h2><blockquote>“금년은 본도의 흉황이 갑인년보다 더욱 극심하게 생겼으니, 진실로 백성에게 이로움이 있는 것이라면 내가 무엇을 아낄 것이 있겠는가?”<cite>『순조실록』, 1809년 11월 26일</cite></blockquote><p>순조가 화성 백성에게도 보낸 글이에요. <b>갑인년</b>이 바로 연이네가 겪은 1794년이에요. 임금은 화성에 돈 2천 냥을 보냈어요.</p>
    <figure><img src="../assets/photo/hwaseong.jpg" alt="성벽 위에 서 있는 수원 화성 서북각루"><figcaption>오늘날의 수원 화성 서북각루. 사진: 잉여빵, <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.ko" rel="noopener">CC BY-SA 3.0</a></figcaption></figure>
    <div class="sort"><div><h3>진짜 있었던 일</h3><ul><li>화성 공사와 품삯(1794~1796년)</li><li>1794년과 1809년의 큰 가뭄</li><li>흉년에 공사를 멈춘 일</li><li>저수지 만석거와 절반을 내는 논</li><li>성 북쪽에서 헐린 초가집 18채</li></ul></div><div><h3>지어낸 이야기</h3><ul><li>연이네, 덕이네, 순돌이네, 김 첨지</li><li>세 집이 주고받은 말과 곡식</li><li>거둔 곡식의 양과 물건값</li><li>1809년에 저수지 물이 얼마나 남았는지</li></ul></div></div>${btn('again', '다른 선택으로 다시 살아 보기')}`,
};

let lastPhase;
function draw() {
  save(KEY, s); top(); map();
  $('#panel').innerHTML = PANELS[s.phase]();
  document.body.dataset.phase = s.phase;
  const now = s.phase + s.turn + s.tie;
  if (now !== lastPhase) { $('#panel').scrollTop = 0; scrollTo(0, 0); $('#panel').focus({ preventScroll: true }); lastPhase = now; }
}
const nextFree = () => R.workers(s).find((w) => !s.at[w]) ?? null;
const ACTS = {
  start: () => R.start(s), toPlace: () => { R.toPlace(s); pick = nextFree(); },
  season: () => { if (R.ready(s)) R.season(s); }, afterResult: () => R.afterResult(s), endWinter: () => R.endWinter(s), closeShop: () => R.closeShop(s), toChild: () => R.toChild(s),
  tie: () => { s.phase = 'tie'; wrong = []; solved = false; },
  nextTie: () => { wrong = []; solved = false; if (s.tie) s.phase = 'truth'; else s.tie = 1; },
  again: () => { save(`${KEY}-last`, R.record(s).map((r) => `${r.name}: ${r.now}`).join(' ')); s = R.newGame(); before = null; },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'), d = b?.dataset;
  if (!b) { const t = e.target.closest('[data-tap]'); if (t && s.phase !== 'intro') say(TAPS[t.dataset.tap]()); return; }
  if (b.classList.contains('wait')) return say(s.phase === 'place' ? '아직 기다리는 사람이 있어요. 그림에서 보낼 곳을 눌러요.' : '곡식이 모자라요. 두드릴 문을 골라요.');
  if (d.act) ACTS[d.act]();
  else if (d.who) { if (s.at[d.who]) R.place(s, d.who, null); pick = d.who; }
  else if (d.place) { if (!pick) return say('모두 일하러 갔어요. 바꾸려면 오른쪽에서 사람을 눌러요.');
    if (!R.canPlace(s, pick, d.place)) { const p = R.places(s).find((x) => x.id === d.place); return say(R.count(s, d.place) >= p.max ? '여기는 일손이 다 찼어요.' : `${R.NAMES[pick]}는 여기 말고 다른 일을 맡아요.`); }
    R.place(s, pick, d.place); pick = nextFree(); }
  else if (d.door) R.knock(s, d.door); else if (d.buy) R.buy(s, d.buy); else if (d.heir) R.setHeir(s, d.heir); else if (d.seed) R.seed(s, d.seed);
  else if (d.tie) { if (d.tie === R.ties(s)[s.tie].a) solved = true; else wrong.push(d.tie); }
  draw();
});
addEventListener('resize', map);
if (s.phase === 'place') pick = nextFree();
draw();
