// 수원 시제품을 화면 없이 끝까지 해 봐요: node --test test/suwon.test.mjs   (표까지 보려면 앞에 REPORT=1)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../src/suwon/rules.js';

export function options(s) { // 이번 철에 일손을 나누는 모든 방법 (결과가 같은 것은 하나로)
  const out = new Map(), w = R.workers(s), p = R.places(s).map((x) => x.id);
  for (const a of p) for (const b of p) for (const c of p) {
    s.at = {}; [a, b, c].forEach((id, i) => R.place(s, w[i], id));
    if (R.ready(s)) out.set([a, b, c].sort().join(), { ...s.at });
  }
  s.at = {}; return [...out.values()];
}
const copy = (s) => structuredClone(s);
const go = (s, at) => { R.toPlace(s); s.at = at; R.season(s); assert.ok(s.grain >= 0 && s.cash >= 0); R.afterResult(s); };
// 겨울: 열린 문을 order 차례대로 두드려요
export function winter(s, order) { for (let i = 0; s.grain < R.need(s) && i < 30; i++) { const d = order.map((id) => R.doors(s).find((x) => x.id === id && x.open && !x.share)).find(Boolean); R.knock(s, d.id); } assert.ok(s.grain >= R.need(s)); }
const CHILD = ['deok', 'sun', 'buy', 'calf', 'hwan', 'borrow'];

function all() {
  const ends = [];
  const s0 = R.newGame(); R.start(s0);
  for (const a of options(s0)) { const s1 = copy(s0); go(s1, a);
    for (const b of options(s1)) { const s2 = copy(s1); go(s2, b);
      for (const lend of [0, 1]) { const s3 = copy(s2);
        if (lend) { if (!s3.grain) { if (R.doors(s3).find((d) => d.id === 'buy').open) R.knock(s3, 'buy'); else R.knock(s3, 'borrow'); } R.knock(s3, 'lend'); }
        winter(s3, ['buy', 'borrow']); R.endWinter(s3);
        for (const c of options(s3)) { const s4 = copy(s3); go(s4, c);
          { const s5 = s4;
            for (const list of [['calf', 'well', 'letters'], ['well', 'letters', 'calf'], ['letters', 'well'], []]) { const s6 = copy(s5);
              while (s6.debt && s6.cash >= 5) R.buy(s6, 'debt');
              while (s6.debt && s6.grain) { R.buy(s6, 'sell'); R.buy(s6, 'debt'); }
              list.forEach((id) => R.buy(s6, id)); R.closeShop(s6); R.setHeir(s6, 'dal'); R.legacy(s6).forEach((l) => l.c && assert.ok(R.did(s6, l.c), l.c)); R.toChild(s6);
              let best = null;
              for (const e of options(s6)) for (const sd of ['memil', 'rice']) { const s7 = copy(s6); go(s7, e); R.seed(s7, sd); winter(s7, CHILD); R.endWinter(s7);
                const v = s7.grain - s7.debt - (s7.lost ? 5 : 0) + (s7.calf ? 2 : 0); if (!best || v > best.v) best = { s: s7, v }; }
              ends.push({ ...best, path: [a, b, c].map((x) => Object.values(x).join('+')).join(' / ') + (lend ? ' +꿔줌' : '') + ' [' + list + ']' });
            } } } } } }
  return ends;
}
const ends = all();

test('어떤 길로 가도 막히지 않고 끝나고, 까닭이 기록에 있다', () => {
  assert.ok(ends.length > 1000);
  for (const { s } of ends) {
    assert.equal(s.phase, 'tie');
    for (const r of R.record(s)) assert.ok(r.why.every(Boolean), JSON.stringify(r));
    const t = R.ties(s); assert.equal(t.length, 2);
    for (const q of t) { assert.equal(new Set(q.options.map((o) => o.id)).size, 3, JSON.stringify(q)); assert.ok(q.options.some((o) => o.id === q.a)); }
  }
});
test('앞 세대의 선택이 뒤 세대의 결과를 바꾼다', () => {
  const vs = ends.map((e) => e.v); assert.ok(Math.max(...vs) - Math.min(...vs) >= 8);
  assert.ok(ends.some((e) => e.s.deokGone) && ends.some((e) => !e.s.deokGone) && ends.some((e) => e.s.lost) && ends.some((e) => e.s.half));
});
// 남길 것을 가장 알맞게 골랐을 때끼리, 이웃을 도운 집과 살림에 힘쓴 집을 견줘요
const key = (e) => e.path.replace(/ \[.*/, ''), bestShop = {};
for (const e of ends) if (!(bestShop[key(e)]?.v >= e.v)) bestShop[key(e)] = e;
const mean = (f) => { const l = Object.values(bestShop).filter((e) => f(e.s)); return l.reduce((a, e) => a + e.v, 0) / l.length; };
test('덕이네를 돕는 길만 유리하지 않다', () => {
  const gap = mean((s) => !s.deokGone) - mean((s) => s.deokGone);
  assert.ok(Math.abs(gap) < 0.75, `차이 ${gap}`);
});
if (process.env.REPORT) {
  console.log('알맞게 남겼을 때: 남음', mean((s) => !s.deokGone).toFixed(2), '떠남', mean((s) => s.deokGone).toFixed(2), '꿔줌', mean((s) => R.did(s, 'lend')).toFixed(2), '안 꿔줌', mean((s) => !R.did(s, 'lend')).toFixed(2));
  const has = { '논': (s) => s.paddy, '우물': (s) => s.well, '송아지': (s) => R.did(s, 'calf'), '글': (s) => s.letters, '덕이네 꿔줌': (s) => R.did(s, 'lend'), '이사 도움': (s) => R.did(s, 'move'), '물 긷기': (s) => R.did(s, 'water'), '밭 반쪽': (s) => s.half, '덕이네 떠남': (s) => s.deokGone };
  const avg = (l) => (l.reduce((a, e) => a + e.v, 0) / l.length).toFixed(2);
  console.log('길', ends.length, '평균', avg(ends), '밭 잃음', ends.filter((e) => e.s.lost).length, '빚 없음', ends.filter((e) => !e.s.debt).length);
  for (const [k, f] of Object.entries(has)) console.log(k, '있음', ends.filter((e) => f(e.s)).length, avg(ends.filter((e) => f(e.s))), '없음', avg(ends.filter((e) => !f(e.s))));
  const top = [...ends].sort((a, b) => b.v - a.v); const good = top.filter((e) => e.v >= top[0].v - 1);
  console.log('최고', top[0].v, '비슷하게 좋은 길', good.length); for (const [k, f] of Object.entries(has)) console.log('  그중', k, Math.round(100 * good.filter((e) => f(e.s)).length / good.length) + '%');
  top.slice(0, 4).concat(top.slice(-3)).forEach((e) => console.log(e.v, e.path));
  const h = {}; ends.forEach((e) => (h[e.v] = (h[e.v] || 0) + 1)); console.log(h);
}
