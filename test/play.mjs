// 화면 없이 게임을 끝까지 진행해 주는 도우미
import * as G from '../src/js/engine.js';
import { ERAS } from '../src/js/content/index.js';

export function rng(seed) { let x = seed >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

// plan: { 장면id: 선택id }, 없는 장면은 무작위로 골라요.
export function playLife(s, { rand, plan = {}, quiz = () => rand() < 0.7, mini = () => Math.floor(rand() * 4), memory, era, born, focus = (l) => l[Math.floor(rand() * l.length)].k, onStep = () => {} }) {
  if (!s.life || s.life.wish) G.beginBirth(s, era);
  onStep(s);
  if (born) G.afterBirth(s); else G.setGender(s, rand() < 0.5 ? 'f' : 'm');
  if (s.screen === 'memory') { onStep(s); G.setMemory(s, memory === undefined ? s.soul.memories[Math.floor(rand() * s.soul.memories.length)].id : memory); }
  const wishes = Object.keys(ERAS[s.life.era].wishes);
  G.setWish(s, wishes[Math.floor(rand() * wishes.length)]);
  if (s.screen === 'past') G.startNow(s);
  for (let guard = 0; s.screen !== 'book'; guard++) {
    if (guard > 200) throw new Error('끝나지 않아요');
    onStep(s);
    const n = G.node(s);
    if (s.screen === 'result') { G.next(s); continue; }
    if (s.screen === 'wish') { const l = G.wishesOf(s); G.setWish(s, l[Math.floor(rand() * l.length)][0]); continue; }
    if (s.screen === 'look') { const l = G.lookBack(s).filter((x) => x.plus); G.setFocus(s, focus(l)); continue; }
    if (n.type === 'passage') G.advance(s);
    else if (n.type === 'mini') G.finishMini(s, mini(n));
    else if (n.type === 'write') G.write(s, rand() < 0.5 ? '불빛이 따뜻했다.' : '');
    else if (n.type === 'quiz') { const v = G.quizView(s); G.answer(s, quiz(v) ? 0 : v.options.find((o) => o.i !== 0).i); }
    else if (n.type === 'job') { const l = G.jobs(s); G.setJob(s, plan.job && l.some((j) => j.id === plan.job) ? plan.job : l[Math.floor(rand() * l.length)].id); }
    else {
      const list = G.choices(s);
      const want = plan[n.id] && list.find((c) => c.id === plan[n.id]);
      G.choose(s, (want || list[Math.floor(rand() * list.length)]).id);
    }
  }
  onStep(s);
  return s;
}
