// 수원 두 세대 시제품의 규칙이에요. 화면과 떨어져 있어서 test/suwon.test.mjs가 화면 없이 끝까지 해 볼 수 있어요.
// 우연은 없어요. 같은 선택을 하면 늘 같은 결과가 나와서 "왜 이렇게 됐지?"를 거꾸로 짚을 수 있어요.
// 곡식 양과 물건값은 놀이에 맞춘 숫자예요. 하루 품삯 2전 5푼과 쌀 한 가마 5냥만 자료에서 가져왔어요.
export const N = {
  eat: 3, wage: 10, market: 4,
  price: { 1794: 10, 1796: 5, 1809: 12 },
  winter: { 1794: 3, 1809: 7 },
  shop: { calf: 20, well: 10, letters: 5 },
  loseField: 4, // 빚이 이만큼이면 밭을 넘겨요
};
export const HEIRS = { dal: '달래', bau: '바우' };
export const TRUST = ['서먹해요', '알고 지내요', '믿고 지내요', '한식구 같아요'];
export const trustWord = (n) => TRUST[Math.min(n, 3)];

export const newGame = () => ({
  v: 1, turn: 0, phase: 'intro', grain: 3, cash: 0, debt: 0, trust: { deok: 1, sun: 1 }, deokGone: false,
  paddy: 0, calf: false, well: false, letters: false, half: false,
  at: {}, log: [], lines: [], neighbors: [], used: [], seeded: null, news: null, lost: false, heir: null, tie: 0,
});

export const note = (s, id, year, text) => { if (!s.log.some((l) => l.id === id)) s.log.push({ id, year, text }); };
export const did = (s, id) => s.log.find((l) => l.id === id);

// 일손: 1대는 연이·복남·큰돌, 2대는 달래·바우·큰돌
export const workers = (s) => (s.turn < 4 ? ['yeon', 'bok', 'keun'] : ['dal', 'bau', 'keun']);
export const NAMES = { yeon: '연이', bok: '복남', keun: '큰돌', dal: '달래', bau: '바우' };
const step = (list, n) => list[Math.min(n, list.length - 1)];
const men = ['bok', 'keun'];

export const TURNS = [
  { year: 1794, when: '1794년 봄', title: '임금님이 성을 쌓는대요',
    fact: '1794년 정월에 화성 공사를 시작했어요. 일한 사람에게 품삯을 주었고, 막일을 한 사람은 하루 2전 5푼쯤 받았어요.',
    text: ['나라에서 일꾼을 모아요. 하루 품삯은 2전 5푼! 그런데 밭에 씨도 뿌려야 해요.', '하필 순돌이네 집은 성벽이 지나갈 자리에 있어요. 집을 옮겨야 한대요.'],
    places: () => [
      { id: 'field', name: '우리 밭', max: 2, gives: ['곡식 2가마', '곡식 3가마'] },
      { id: 'site', name: '성 공사장', max: 2, only: men, gives: [`돈 ${N.wage}냥`, `돈 ${N.wage * 2}냥`] },
      { id: 'move', name: '순돌이네 이사', max: 1, gives: ['이웃의 믿음'] },
    ],
    run(s, n, out) {
      crop(s, out, step([0, 2, 3], n.field), '밭에서'); pay(s, out, n.site, N.wage, '공사장 품삯으로');
      if (n.move) { s.trust.sun += 2; note(s, 'move', 1794, '순돌이네가 집을 옮길 때 기둥을 함께 날랐어요'); out.push(['순돌이네 기둥과 솥을 함께 날랐어요. 순돌이가 강아지까지 안겨 줬어요.', 'good']); }
      else note(s, 'nomove', 1794, '바빠서 순돌이네 이사를 돕지 못했어요');
      if (n.site) note(s, 'site', 1794, '성 공사장에 나가 품삯을 벌었어요');
      s.neighbors = [['덕이네', '밭이 없어서 온 식구가 공사장에 나갔어요. 쌀독이 처음으로 반이나 찼어요!'], ['순돌이네', n.move ? '집은 헐렸지만 기둥을 모두 살려 새 터로 옮겼어요.' : '집이 헐렸어요. 기둥 몇 개는 옮기지 못하고 두고 갔어요.']];
    } },
  { year: 1794, when: '1794년 여름', title: '비가 오지 않아요',
    fact: '1794년에는 큰 가뭄이 들었어요. 정조는 공사장 사람들에게 더위 약을 내렸어요.',
    text: ['논바닥이 거북 등처럼 갈라졌어요. 씨앗을 넣어도 물이 없어요.', '공사장에는 임금님이 더위 약을 보냈대요. 덕이네는 어린 덕이가 혼자 텃밭에 물을 날라요.'],
    places: () => [
      { id: 'field', name: '우리 밭', max: 2, gives: ['곡식 1가마', '곡식 2가마'] },
      { id: 'site', name: '성 공사장', max: 2, only: men, gives: [`돈 ${N.wage}냥`, `돈 ${N.wage * 2}냥`] },
      { id: 'water', name: '덕이네 물 긷기', max: 1, gives: ['이웃의 믿음'] },
    ],
    run(s, n, out) {
      crop(s, out, step([0, 1, 2], n.field), '바싹 마른 밭에서'); pay(s, out, n.site, N.wage, '공사장 품삯으로');
      if (n.water) { s.trust.deok += 1; note(s, 'water', 1794, '덕이와 함께 물을 길어 텃밭을 살렸어요'); out.push(['덕이와 물동이를 날랐어요. 반은 옷이 마셨지만 텃밭이 살았어요.', 'good']); }
      if (n.site) note(s, 'site', 1794, '성 공사장에 나가 품삯을 벌었어요');
      s.neighbors = [['덕이네', n.water ? '텃밭의 무가 살아남았어요. 공사장 품삯으로 하루하루 먹어요.' : '텃밭이 말라 버렸어요. 이제 공사장 품삯이 전부예요.'], ['순돌이네', '새 터에 지붕을 얹었어요. 공사장 가는 길목이라 국밥을 끓여 팔아요.']];
    }, next: 'winter' },
  { year: 1795, when: '1795년 봄', title: '성문 밖에 저수지를 파요',
    fact: '1795년 장안문 밖에 저수지 만석거를 만들었어요. 그 물로 농사짓는 나라 땅에서는 거둔 것의 절반을 냈어요.',
    text: ['장안문 밖 메마른 땅에 큰 저수지를 파요. 짐을 나른 만큼 품삯을 준대요.', '그 물로 새 논도 만들어요. 나라 땅이라 거둔 것의 절반을 내야 하지만, 지금 돌을 골라 두면 우리가 농사지을 수 있대요.'],
    places: () => [
      { id: 'field', name: '우리 밭', max: 2, gives: ['곡식 3가마', '곡식 4가마'] },
      { id: 'dig', name: '저수지 공사', max: 2, only: men, gives: [`돈 ${N.wage}냥`, `돈 ${N.wage * 2}냥`] },
      { id: 'newpaddy', name: '새 논 돌 고르기', max: 2, gives: ['내년부터 지을 논', '더 좋은 논'] },
    ],
    run(s, n, out) {
      crop(s, out, step([0, 3, 4], n.field), '비가 돌아온 밭에서'); pay(s, out, n.dig, N.wage, '저수지 품삯으로');
      if (n.newpaddy) { s.paddy = n.newpaddy; note(s, 'paddy', 1795, '저수지 옆 거친 땅에서 돌을 골라 논을 얻었어요'); out.push([`돌을 ${n.newpaddy === 2 ? '이백' : '백'} 바구니쯤 골라냈어요. 내년부터 우리가 농사지을 논이에요!`, 'good']); }
      else note(s, 'nopaddy', 1795, '품삯과 밭일이 급해 새 논을 얻지 않았어요');
      s.neighbors = [['덕이네', s.deokGone ? '집이 비었어요. 마당에 풀이 무릎까지 자랐어요.' : '새 논을 조금 얻었어요. 태어나서 처음으로 ‘우리가 지을 논’이 생겼어요.'], ['순돌이네', s.trust.sun >= 3 ? '살려 온 기둥으로 주막을 크게 지었어요. 일꾼들이 줄을 서요.' : '작은 주막을 열었어요. 빚을 내어 기둥을 새로 샀대요.']];
    } },
  { year: 1796, when: '1796년', title: '성이 다 되어 가요',
    fact: '화성은 1796년 9월에 완성됐어요. 처음에는 10년쯤 걸릴 거라고 보았대요.',
    text: ['올가을이면 화성 공사가 끝나요. 공사장 품삯도 이번이 마지막이에요.', '이제 열두 살 달래와 바우가 어른 몫을 하고 싶어 해요.'],
    places: (s) => [
      { id: 'field', name: '우리 밭', max: 2, gives: ['곡식 3가마', '곡식 4가마'] },
      { id: 'site', name: '성 공사장', max: 2, only: men, gives: [`돈 ${N.wage}냥`, `돈 ${N.wage * 2}냥`] },
      s.paddy ? { id: 'paddy', name: '저수지 옆 논', max: 2, gives: paddyGives(s, 1) }
        : { id: 'thatch', name: '순돌이네 지붕 잇기', max: 1, gives: ['이웃의 믿음'] },
    ],
    run(s, n, out) {
      crop(s, out, step([0, 3, 4], n.field), '밭에서'); paddy(s, out, n.paddy, 1); pay(s, out, n.site, N.wage, '마지막 공사 품삯으로');
      if (n.thatch) { s.trust.sun += 1; note(s, 'thatch', 1796, '순돌이네 주막 지붕을 함께 이었어요'); out.push(['순돌이네 주막 지붕에 새 볏짚을 얹었어요. 국밥을 세 그릇이나 얻어먹었어요.', 'good']); }
      if (n.site) note(s, 'site', 1794, '성 공사장에 나가 품삯을 벌었어요');
      s.neighbors = [['덕이네', s.deokGone ? '아직 소식이 없어요.' : '새 논의 쌀로 밥을 지었어요. 덕이가 밥그릇을 들고 동네를 한 바퀴 돌았어요.'], ['순돌이네', '공사가 끝나자 일꾼 손님이 뚝 끊겼어요. 이제 장날 손님을 기다려요.']];
    }, next: 'shop' },
  { year: 1809, when: '1809년 봄과 여름', title: '또 비가 오지 않아요',
    fact: '1809년에도 큰 가뭄이 들어 모내기가 늦어졌어요. 순조는 이 흉년이 1794년보다 심하다고 했어요.',
    text: ['스물다섯 살이 되었어요. 큰돌 아저씨가 하늘을 보며 말해요. “갑인년 가뭄 같구나.” 우리가 열 살 때, 1794년의 그 가뭄이에요.', '이번에는 돈을 벌 성 공사도 없어요. 물려받은 살림으로 버텨야 해요.'],
    places: (s) => [
      { id: 'field', name: s.half ? '반쪽 남은 밭' : '우리 밭', max: s.half ? 1 : 2, gives: fieldDry(s).slice(1).map((g) => `곡식 ${g}가마`), tag: s.well ? 'well' : null },
      ...(s.paddy ? [{ id: 'paddy', name: '저수지 옆 논', max: 2, gives: paddyGives(s, 0), tag: 'paddy' }] : []),
      { id: 'market', name: '장터 품팔이', max: 2, gives: [`돈 ${N.market}냥`, `돈 ${N.market * 2}냥`] },
      { id: 'ditch', name: '이웃과 물길 파기', max: 1, gives: ['이웃의 믿음'] },
    ],
    run(s, n, out) {
      crop(s, out, fieldDry(s)[n.field || 0], s.well ? '우물물을 준 밭에서' : '갈라진 밭에서'); paddy(s, out, n.paddy, 0);
      if (s.calf && (n.field || n.paddy)) { s.grain += 1; out.push(['소가 쟁기를 끌어 한 사람 몫을 더 했어요. 곡식 1가마를 더 거뒀어요.', 'good', 'calf']); }
      pay(s, out, n.market, N.market, '장터에서 짐을 날라');
      if (n.ditch) { s.trust.sun += 1; if (!s.deokGone) s.trust.deok += 1; note(s, 'ditch', 1809, '이웃과 함께 물길을 팠어요'); out.push(['이웃과 물길을 팠어요. 물은 쥐꼬리만큼 왔지만 다 같이 환호했어요.', 'good']); }
      s.neighbors = [['덕이네', s.deokGone ? '빈집 지붕이 내려앉았어요.' : '저수지 옆 논에 물이 조금 남아 있어요. 덕이가 밤새 논을 지켜요.'], ['순돌이네', '장날 손님이 줄었어요. 국밥에 고기 대신 시래기가 들어가요.']];
    }, next: 'seed' },
];
const fieldDry = (s) => { const w = s.well ? 1 : 0; return s.half ? [0, 1 + w] : [0, 1 + w, 2 + w * 2]; };
const paddyGives = (s, wet) => [1, 2].map((n) => `절반을 내고 ${paddyGet(s, n, wet)}가마`);
const paddyGet = (s, n, wet) => (n ? n + (s.paddy === 2 ? 1 : 0) + wet : 0);
function crop(s, out, g, from) { if (g) { s.grain += g; out.push([`${from} 곡식 ${g}가마를 거뒀어요.`, 'good', from.startsWith('우물') ? 'well' : null]); } }
function pay(s, out, n, w, from) { if (n) { s.cash += n * w; out.push([`${from} 돈 ${n * w}냥을 벌었어요.`, 'good']); } }
function paddy(s, out, n, wet) { const g = paddyGet(s, n, wet); if (g) { s.grain += g; out.push([`논에서 ${g * 2}가마를 거둬 나라에 ${g}가마를 냈어요. 우리 몫은 ${g}가마예요.`, 'good', wet ? null : 'paddy']); } }

// ---- 진행 ----
export const turn = (s) => TURNS[s.turn];
export const places = (s) => turn(s).places(s);
export const count = (s, id) => Object.values(s.at).filter((p) => p === id).length;
export function canPlace(s, who, id) { const p = places(s).find((x) => x.id === id); return !!p && (!p.only || p.only.includes(who)) && (s.at[who] === id || count(s, id) < p.max); }
export function place(s, who, id) { if (id === null) delete s.at[who]; else if (canPlace(s, who, id)) s.at[who] = id; }
export const ready = (s) => workers(s).every((w) => s.at[w]);
export function start(s) { s.phase = 'story'; }
export function toPlace(s) { s.phase = 'place'; s.at = {}; }

export function season(s) {
  const n = Object.fromEntries(places(s).map((p) => [p.id, count(s, p.id)]));
  const out = [];
  turn(s).run(s, n, out);
  s.grain -= N.eat;
  out.push([`우리 식구가 한 철 동안 ${N.eat}가마를 먹었어요.`, 'eat']);
  if (s.grain < 0) { // 모자라면 먼저 사고, 돈이 없으면 꾸어요
    const price = N.price[s.turn === 1 ? 1794 : s.turn === 4 ? 1809 : 1796];
    while (s.grain < 0 && s.cash >= price) { s.cash -= price; s.grain += 1; out.push([`곡식이 모자라 ${price}냥을 주고 1가마를 샀어요.`, 'bad']); }
    if (s.grain < 0) { const b = -s.grain; s.grain = 0; owe(s, b); out.push([`곡식이 모자라 김 첨지네에서 ${b}가마를 꾸었어요. 갚을 것은 ${b + Math.ceil(b / 2)}가마예요.`, 'bad']); }
  }
  s.lines = out; s.phase = 'result';
}
function owe(s, b) { s.debt += b + Math.ceil(b / 2); if (s.turn < 4) note(s, 'debt', turn(s).year, '김 첨지네에서 곡식을 꾸었어요'); }

export function afterResult(s) {
  const next = turn(s).next;
  s.used = [];
  if (next) s.phase = next; else { s.turn += 1; s.phase = 'story'; }
}

// ---- 겨울 셈판: 1794년과 1809년에 똑같은 판을 써요. 열리는 문만 달라요. ----
export const need = (s) => N.winter[turn(s).year];
export function doors(s) {
  const y = turn(s).year, price = N.price[y], first = y === 1794, used = (id) => s.used.includes(id);
  const list = [
    { id: 'buy', name: '장에서 곡식 사기', gives: `돈 ${price}냥 → 곡식 1가마`, open: s.cash >= price, why: s.cash >= price ? (first ? '보통 때의 두 배 값이에요.' : '갑인년보다도 비싸요.') : '돈이 모자라요.' },
  ];
  if (first) list.push({ id: 'lend', name: '덕이네에 꿔 주기', gives: '곡식 1가마를 줘요', open: s.grain >= 1 && !used('lend'), why: used('lend') ? '덕이 어머니가 빈 자루를 접으며 몇 번이나 돌아봤어요.' : '공사가 멈춰 덕이네 쌀독이 비었어요.', share: true });
  else {
    const d = s.trust.deok, t = s.trust.sun;
    list.push(s.deokGone ? { id: 'deok', name: '덕이네', gives: '빈집이에요', open: false, why: '1794년 겨울, 덕이네는 일감을 찾아 마을을 떠났어요.', cause: 'gone' }
      : { id: 'deok', name: '덕이네 문 두드리기', gives: d >= 3 ? '곡식 3가마' : '곡식 1가마', open: !used('deok') && d >= 2, why: did(s, 'lend') ? '“그 겨울에 꿔 준 한 가마, 이자까지 갚을게!”' : '“물동이 같이 날랐던 거 기억나?”', cause: did(s, 'lend') ? 'lend' : 'water' });
    const sunCause = did(s, 'move') ? 'move' : did(s, 'thatch') ? 'thatch' : did(s, 'ditch') ? 'ditch' : 'nomove';
    list.push({ id: 'sun', name: '순돌이네 주막', gives: t >= 3 ? '곡식 2가마' : t === 2 ? '곡식 1가마' : '도와줄 형편이 아니래요', open: !used('sun') && t >= 2, why: t >= 2 ? '“우리 집 기둥을 볼 때마다 자네 식구가 생각나.”'.replace('우리 집 기둥', sunCause === 'move' ? '우리 집 기둥' : sunCause === 'thatch' ? '이 지붕' : '그 물길') : '“미안하네. 우리도 이사하고 진 빚을 이제야 갚았어.”', cause: sunCause });
    if (s.calf) list.push({ id: 'calf', name: '소 팔기', gives: '곡식 2가마, 대신 소가 떠나요', open: true, why: '송아지 때부터 함께 산 소예요.', cause: 'calf' });
    list.push({ id: 'hwan', name: '관청에서 환곡 꾸기', gives: `곡식 2가마, 갚을 것 ${s.letters ? 2 : 3}가마`, open: !used('hwan'), why: s.letters ? '장부에 3가마로 잘못 적힌 것을 내가 읽고 바로잡았어요!' : '장부에 뭐라고 적는지 읽을 수가 없어요. 어쩐지 많아 보여요.', cause: s.letters ? 'letters' : null });
    if (s.grain > need(s)) list.push({ id: 'give', name: '굶는 이웃과 나누기', gives: '곡식 1가마를 줘요', open: true, why: '골목 끝 아이들이 우리 집 굴뚝을 보고 있어요.', share: true });
  }
  list.push({ id: 'borrow', name: '김 첨지네에서 꾸기', gives: '곡식 2가마, 갚을 것 3가마', open: s.grain < need(s), why: '봄에 꾸면 가을에 절반을 더 얹어 갚아요. 이런 빚을 장리라고 해요.' });
  return list;
}
export function knock(s, id) {
  const d = doors(s).find((x) => x.id === id);
  if (!d?.open) return;
  const price = N.price[turn(s).year];
  s.used.push(id);
  if (id === 'buy') { s.cash -= price; s.grain += 1; }
  if (id === 'lend') { s.grain -= 1; s.trust.deok += 2; note(s, 'lend', 1794, '흉년 겨울에 덕이네에 곡식 한 가마를 꿔 줬어요'); }
  if (id === 'deok') { s.grain += s.trust.deok >= 3 ? 3 : 1; note(s, 'gotDeok', 1809, '덕이가 곡식을 지고 왔어요'); }
  if (id === 'sun') { s.grain += s.trust.sun >= 3 ? 2 : 1; note(s, 'gotSun', 1809, '순돌이네가 곡식을 내어 줬어요'); }
  if (id === 'calf') { s.grain += 2; s.calf = false; note(s, 'soldCalf', 1809, '키우던 소를 팔아 곡식을 샀어요'); }
  if (id === 'hwan') { s.grain += 2; s.debt += s.letters ? 2 : 3; note(s, 'hwan', 1809, '관청에서 환곡을 꾸었어요'); }
  if (id === 'borrow') { s.grain += 2; owe(s, 2); }
  if (id === 'give') { s.grain -= 1; note(s, 'give', 1809, '굶는 이웃과 곡식을 나눴어요'); }
}
export function endWinter(s) {
  if (s.grain < need(s)) return;
  s.grain -= need(s);
  if (turn(s).year === 1794) {
    if (s.trust.deok < 2) { s.deokGone = true; note(s, 'gone', 1794, '덕이네를 돕지 못했고, 덕이네는 마을을 떠났어요'); }
    s.turn += 1; s.phase = 'story';
    s.news = s.deokGone ? '새벽에 덕이네가 짐을 지고 떠났어요. 덕이가 우리 집 쪽으로 손을 흔들었어요.' : '덕이네가 마을에 남았어요. 덕이가 고드름을 칼처럼 들고 놀러 왔어요.';
  } else { s.lost = s.debt >= N.loseField && !s.half; if (s.debt >= N.loseField && s.half) s.lost = true; s.phase = 'end'; }
}

// ---- 1796년: 무엇을 남길까 ----
export function shop(s) {
  const list = [
    { id: 'calf', name: '송아지 사기', cost: N.shop.calf, why: '크면 한 사람 몫의 일을 해요.', own: s.calf },
    { id: 'well', name: '밭에 우물 파기', cost: N.shop.well, why: '가물어도 밭에 줄 물이 생겨요.', own: s.well },
    { id: 'letters', name: '아이들 글과 셈 가르치기', cost: N.shop.letters, why: '달래와 바우가 장부를 읽을 수 있어요.', own: s.letters },
  ];
  if (s.debt) list.unshift({ id: 'debt', name: `빚 1가마 갚기 (남은 빚 ${s.debt}가마)`, cost: N.price[1796], why: '빚이 남으면 아이들이 이어받아요.' });
  if (s.grain) list.push({ id: 'sell', name: '곡식 1가마 팔기', cost: -N.price[1796], why: `곡식 ${s.grain}가마가 있어요. 팔면 5냥이에요.` });
  return list;
}
export function buy(s, id) {
  const it = shop(s).find((x) => x.id === id);
  if (!it || it.own || s.cash < it.cost) return;
  s.cash -= it.cost;
  if (id === 'debt') { s.debt -= 1; if (!s.debt) note(s, 'paid', 1796, '김 첨지네 빚을 다 갚았어요'); } else if (id === 'sell') s.grain -= 1;
  else { s[id] = true; note(s, id, 1796, { calf: '모은 돈으로 송아지를 샀어요', well: '모은 돈으로 밭에 우물을 팠어요', letters: '달래와 바우에게 글과 셈을 가르쳤어요' }[id]); }
}
export function closeShop(s) { s.phase = 'heir'; }
export function setHeir(s, h) {
  s.heir = h;
  if (s.debt) { s.half = true; note(s, 'half', 1796, '갚지 못한 빚 때문에 밭 절반을 김 첨지에게 넘겼어요'); s.debt = 0; }
  s.cash = Math.min(s.cash, 6); s.grain = 2; s.turn = 4; s.at = {}; s.phase = 'inherit';
}
// 물려받은 것과 그 까닭. cause는 기록의 id예요.
export function legacy(s) {
  const l = [s.half ? { k: '밭 반쪽', d: '나머지 반은 김 첨지네 것이 됐어요', c: 'half', bad: true } : { k: '밭 하나', d: s.well ? '한가운데에 우물이 있어요' : '비가 안 오면 물 줄 길이 없어요', c: s.well ? 'well' : null }];
  if (s.paddy) l.push({ k: '저수지 옆 논', d: '거둔 것의 절반은 나라에 내요', c: 'paddy' }); else l.push({ k: '논은 없어요', d: '저수지 옆 논은 다른 집이 지어요', c: 'nopaddy', bad: true });
  if (s.calf) l.push({ k: '소 한 마리', d: '송아지가 어느새 황소가 됐어요', c: 'calf' });
  if (s.letters) l.push({ k: '글과 셈', d: '장부를 읽을 수 있어요', c: 'letters' });
  l.push(s.deokGone ? { k: '덕이네 빈집', d: '덕이 소식은 아무도 몰라요', c: 'gone', bad: true } : { k: `덕이네와 ${s.trust.deok >= 3 ? '한식구 같은' : '믿고 지내는'} 사이`, d: '덕이는 제일 친한 친구예요', c: did(s, 'lend') ? 'lend' : 'water' });
  l.push(s.trust.sun >= 2 ? { k: `순돌이네와 ${s.trust.sun >= 3 ? '한식구 같은' : '믿고 지내는'} 사이`, d: '주막에 가면 국물을 더 줘요', c: did(s, 'move') ? 'move' : 'thatch' } : { k: '순돌이네와 서먹한 사이', d: '마주치면 인사만 해요', c: 'nomove', bad: true });
  return l;
}
export function toChild(s) { s.phase = 'story'; }

// ---- 1809년 여름: 메밀이냐 모냐 ----
export function seed(s, id) {
  const g = id === 'memil' ? 1 : s.paddy ? 2 : 0;
  s.grain += g; s.used = []; s.seeded = id;
  s.news = id === 'memil' ? '메밀은 늦게 심어도 자랐어요. 1가마를 거뒀어요.' : s.paddy ? '늦은 비에 저수지 물을 보태 모를 심었어요. 우리 몫으로 2가마를 거뒀어요!' : '비가 너무 늦었어요. 물 댈 저수지도 멀어 모가 다 말랐어요.';
  s.phase = 'winter';
}

// ---- 끝: 세 집의 기록 ----
export function record(s) {
  const y = (id) => did(s, id);
  const why = [];
  if (y('gotDeok')) why.push(y('lend') ? 'lend' : 'water');
  if (y('gotSun')) why.push(['move', 'thatch', 'ditch'].find(y));
  for (const id of ['paddy', 'well', 'letters', 'half', 'calf']) if (y(id) && !why.includes(id) && (id !== 'letters' || y('hwan'))) why.push(id);
  const ours = s.lost ? '겨울은 났지만 빚이 커져 밭을 넘겼어요. 이제 남의 땅을 빌려 농사지어요.' : s.debt ? `겨울을 났어요. 갚을 빚 ${s.debt}가마가 남았어요.` : y('give') ? '빚 없이 겨울을 났고, 이웃과 곡식도 나눴어요.' : '빚 없이 겨울을 났어요.';
  return [
    { name: '우리 집', was: '작은 밭 하나, 일손 셋', now: ours, why: why.slice(0, 3).map(y) },
    { name: '덕이네', was: '땅이 없어 품을 팔아요', now: s.deokGone ? '마을을 떠났어요. 어떻게 사는지 우리는 몰라요.' : y('gotDeok') ? '저수지 옆 논을 지으며 살아요. 흉년에 우리 집에 곡식을 지고 왔어요.' : '저수지 옆 논을 지으며 마을에 남았어요.', why: [y('gone') || y('lend') || y('water')] },
    { name: '순돌이네', was: '성벽이 지나갈 자리의 초가집', now: s.trust.sun >= 3 ? '주막을 하며 살아요. 우리 식구가 가면 늘 자리를 내줘요.' : '작은 주막을 해요. 이사할 때 진 빚을 오래 갚았어요.', why: [y('move') || y('nomove')] },
  ];
}
// 앞 세대의 일과 지금을 잇기. 답은 이번 판에서 정말 있었던 일이에요.
export function ties(s) {
  const y = (id) => did(s, id), t = [];
  if (y('gotDeok')) t.push({ q: '1809년 겨울, 덕이는 왜 우리 집에 곡식을 지고 왔을까요?', a: y('lend') ? 'lend' : 'water' });
  if (s.deokGone) t.push({ q: '1809년 겨울, 덕이네 집은 왜 비어 있었을까요?', a: 'gone' });
  if (y('half')) t.push({ q: '물려받은 밭은 왜 반쪽뿐이었을까요?', a: 'half' });
  if (s.paddy) t.push({ q: '가뭄인데 우리 논에는 어떻게 물이 있었을까요?', a: 'paddy' });
  if (s.well) t.push({ q: '바싹 마른 해에 우리 밭은 어떻게 곡식을 냈을까요?', a: 'well' });
  if (y('gotSun') && (y('move') || y('thatch'))) t.push({ q: '순돌이네는 왜 어려운데도 곡식을 내어 줬을까요?', a: y('move') ? 'move' : 'thatch' });
  if (!s.paddy) t.push({ q: '이번 가뭄에 우리는 왜 저수지 물을 쓰지 못했을까요?', a: 'nopaddy' });
  return t.slice(0, 2).map((x, i) => {
    const others = s.log.filter((l) => l.year < 1800 && l.id !== x.a && !RELATED[x.a]?.includes(l.id));
    const spare = [{ id: 'x1', year: 1794, text: '임금님이 성을 쌓으라고 했어요' }, { id: 'x2', year: 1796, text: '화성 공사가 끝났어요' }];
    const three = [y(x.a), ...others.slice(-2), ...spare].slice(0, 3);
    const k = (s.log.length + s.used.length + i * 2) % 3; // 정답 자리가 판마다 달라져요
    return { q: x.q, a: x.a, options: [...three.slice(3 - k), ...three.slice(0, 3 - k)] };
  });
}
const RELATED = { lend: ['water'], water: ['lend'], half: ['debt'], gone: ['debt'], move: ['thatch'], thatch: ['move'], nopaddy: ['site'], paddy: [], well: ['site'] };
